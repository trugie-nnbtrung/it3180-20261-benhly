import secrets
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import desc, or_, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.database import get_db
from app.models import Diagnosis, Encounter, Patient, PatientAllergy, TreatmentPlan, User
from app.schemas import AllergyCreate, AllergyOut, PatientCreate, PatientOut, PatientUpdate
from app.security import require_roles
from app.services.audit import record_audit

router = APIRouter(prefix="/patients", tags=["Patients"])


def _generate_patient_code(db: Session) -> str:
    for _ in range(10):
        code = f"BN-{secrets.randbelow(900000) + 100000}"
        if not db.scalar(select(Patient).where(Patient.patient_code == code)):
            return code
    return f"BN-{secrets.token_hex(4).upper()}"


def _calc_age(dob: date) -> int:
    today = date.today()
    return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))


@router.get("", response_model=list[PatientOut])
def list_patients(
    q: str = Query(default="", max_length=100),
    gender: str | None = Query(default=None),
    blood_type: str | None = Query(default=None),
    min_age: int | None = Query(default=None, ge=0, le=150),
    max_age: int | None = Query(default=None, ge=0, le=150),
    has_allergy: bool | None = Query(default=None),
    allergen: str = Query(default="", max_length=100),
    has_chronic: bool | None = Query(default=None),
    chronic: str = Query(default="", max_length=100),
    limit: int = Query(default=100, ge=1, le=200),
    _: User = Depends(require_roles("ADMIN", "NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    stmt = select(Patient).options(selectinload(Patient.allergies))
    if q.strip():
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Patient.patient_code.ilike(like),
                Patient.full_name.ilike(like),
                Patient.phone.ilike(like),
                Patient.national_id.ilike(like),
            )
        )
    if gender:
        stmt = stmt.where(Patient.gender == gender)
    if blood_type:
        stmt = stmt.where(Patient.blood_type == blood_type)

    rows = db.scalars(stmt.order_by(desc(Patient.created_at))).all()

    filtered: list[Patient] = []
    allergen_q = allergen.strip().lower()
    chronic_q = chronic.strip().lower()

    for p in rows:
        age = _calc_age(p.date_of_birth)
        if min_age is not None and age < min_age:
            continue
        if max_age is not None and age > max_age:
            continue
        if has_allergy is True and len(p.allergies) == 0:
            continue
        if has_allergy is False and len(p.allergies) > 0:
            continue
        if allergen_q and not any(
            allergen_q in (a.allergen_name or "").lower()
            or allergen_q in (a.reaction or "").lower()
            for a in p.allergies
        ):
            continue
        chronics = p.chronic_conditions or []
        if has_chronic is True and len(chronics) == 0:
            continue
        if has_chronic is False and len(chronics) > 0:
            continue
        if chronic_q and not any(chronic_q in c.lower() for c in chronics):
            continue

        filtered.append(p)
        if len(filtered) >= limit:
            break

    return filtered


@router.post("", response_model=PatientOut, status_code=status.HTTP_201_CREATED)
def create_patient(
    payload: PatientCreate,
    request: Request,
    current_user: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    patient = Patient(
        patient_code=_generate_patient_code(db),
        full_name=payload.full_name.strip(),
        date_of_birth=payload.date_of_birth,
        gender=payload.gender,
        phone=payload.phone,
        national_id=payload.national_id,
        address=payload.address,
        blood_type=payload.blood_type,
        chronic_conditions=payload.chronic_conditions,
    )
    db.add(patient)
    db.flush()
    record_audit(
        db,
        user_id=current_user.id,
        action="CREATE_PATIENT",
        resource_type="PATIENT",
        resource_id=patient.id,
        details={"patient_code": patient.patient_code},
        ip_address=request.client.host if request.client else None,
    )
    db.commit()
    return db.scalar(
        select(Patient).options(selectinload(Patient.allergies)).where(Patient.id == patient.id)
    )


@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(
    patient_id: str,
    request: Request,
    current_user: User = Depends(require_roles("ADMIN", "NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    patient = db.scalar(
        select(Patient).options(selectinload(Patient.allergies)).where(Patient.id == patient_id)
    )
    if not patient:
        raise HTTPException(status_code=404, detail="Không tìm thấy bệnh nhân")
    record_audit(
        db,
        user_id=current_user.id,
        action="VIEW_PATIENT",
        resource_type="PATIENT",
        resource_id=patient.id,
        ip_address=request.client.host if request.client else None,
    )
    db.commit()
    return patient


@router.patch("/{patient_id}", response_model=PatientOut)
def update_patient(
    patient_id: str,
    payload: PatientUpdate,
    current_user: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    patient = db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Không tìm thấy bệnh nhân")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(patient, field, value)
    record_audit(
        db,
        user_id=current_user.id,
        action="UPDATE_PATIENT",
        resource_type="PATIENT",
        resource_id=patient.id,
    )
    db.commit()
    return db.scalar(
        select(Patient).options(selectinload(Patient.allergies)).where(Patient.id == patient.id)
    )


@router.post("/{patient_id}/allergies", response_model=AllergyOut, status_code=status.HTTP_201_CREATED)
def add_allergy(
    patient_id: str,
    payload: AllergyCreate,
    current_user: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    if not db.get(Patient, patient_id):
        raise HTTPException(status_code=404, detail="Không tìm thấy bệnh nhân")
    allergy = PatientAllergy(patient_id=patient_id, **payload.model_dump())
    db.add(allergy)
    record_audit(
        db,
        user_id=current_user.id,
        action="ADD_ALLERGY",
        resource_type="PATIENT",
        resource_id=patient_id,
        details={"allergen": payload.allergen_name, "severity": payload.severity},
    )
    db.commit()
    db.refresh(allergy)
    return allergy


@router.delete("/{patient_id}/allergies/{allergy_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_allergy(
    patient_id: str,
    allergy_id: str,
    current_user: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    allergy = db.scalar(
        select(PatientAllergy).where(
            PatientAllergy.id == allergy_id, PatientAllergy.patient_id == patient_id
        )
    )
    if not allergy:
        raise HTTPException(status_code=404, detail="Không tìm thấy thông tin dị ứng")
    db.delete(allergy)
    record_audit(
        db,
        user_id=current_user.id,
        action="DELETE_ALLERGY",
        resource_type="PATIENT",
        resource_id=patient_id,
        details={"allergen": allergy.allergen_name},
    )
    db.commit()


@router.get("/{patient_id}/timeline")
def get_patient_timeline(
    patient_id: str,
    _: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    patient = db.scalar(
        select(Patient).options(selectinload(Patient.allergies)).where(Patient.id == patient_id)
    )
    if not patient:
        raise HTTPException(status_code=404, detail="Không tìm thấy bệnh nhân")

    encounters = db.scalars(
        select(Encounter)
        .options(
            joinedload(Encounter.department),
            joinedload(Encounter.doctor),
            selectinload(Encounter.diagnoses).joinedload(Diagnosis.icd10),
            selectinload(Encounter.lab_results),
            selectinload(Encounter.vital_signs),
            selectinload(Encounter.treatment_plans).selectinload(TreatmentPlan.items),
        )
        .where(Encounter.patient_id == patient_id)
        .order_by(desc(Encounter.admitted_at))
    ).all()

    return {
        "patient": PatientOut.model_validate(patient),
        "encounters": [
            {
                "id": e.id,
                "encounter_code": e.encounter_code,
                "encounter_type": e.encounter_type,
                "status": e.status,
                "severity": e.severity,
                "department_name": e.department.name if e.department else None,
                "doctor_name": e.doctor.full_name if e.doctor else None,
                "chief_complaint": e.chief_complaint,
                "admitted_at": e.admitted_at,
                "discharged_at": e.discharged_at,
                "diagnoses": [
                    {
                        "icd10_code": d.icd10_code,
                        "name_vi": d.icd10.name_vi if d.icd10 else "",
                        "is_primary": d.is_primary,
                    }
                    for d in e.diagnoses
                ],
                "abnormal_lab_count": sum(1 for l in e.lab_results if l.abnormal_flag != "NORMAL"),
                "prescription_count": sum(len(tp.items) for tp in e.treatment_plans),
            }
            for e in encounters
        ],
    }
