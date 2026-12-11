import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.database import get_db
from app.models import (
    Diagnosis,
    Encounter,
    ICD10Code,
    LabResult,
    Patient,
    PrescriptionItem,
    TreatmentPlan,
    User,
    VitalSign,
)
from app.schemas import (
    DiagnosisCreate,
    DiagnosisOut,
    EncounterCreate,
    EncounterDetailOut,
    EncounterSummaryOut,
    EncounterUpdate,
    LabResultCreate,
    LabResultOut,
    PatientOut,
    TreatmentPlanCreate,
    TreatmentPlanOut,
    VitalSignCreate,
    VitalSignOut,
)
from app.security import require_roles
from app.services.audit import record_audit

router = APIRouter(prefix="/encounters", tags=["Encounters"])


def _format_vital(v: VitalSign) -> VitalSignOut:
    bmi = None
    if v.height_cm and v.weight_kg and v.height_cm > 0:
        h_m = v.height_cm / 100.0
        bmi = round(v.weight_kg / (h_m * h_m), 1)

    alerts = []
    if v.temperature is not None and v.temperature >= 38.5:
        alerts.append(f"Sốt cao ({v.temperature}°C)")
    if v.spo2 is not None and v.spo2 < 95:
        alerts.append(f"SpO2 thấp ({v.spo2}%)")
    if v.systolic_bp is not None and v.systolic_bp >= 140:
        alerts.append(f"Huyết áp cao ({v.systolic_bp}/{v.diastolic_bp or '-'} mmHg)")
    if v.heart_rate is not None and (v.heart_rate > 100 or v.heart_rate < 55):
        alerts.append(f"Nhịp tim bất thường ({v.heart_rate} bpm)")

    return VitalSignOut(
        id=v.id,
        heart_rate=v.heart_rate,
        temperature=v.temperature,
        systolic_bp=v.systolic_bp,
        diastolic_bp=v.diastolic_bp,
        respiratory_rate=v.respiratory_rate,
        spo2=v.spo2,
        height_cm=v.height_cm,
        weight_kg=v.weight_kg,
        recorded_at=v.recorded_at,
        bmi=bmi,
        alerts=alerts,
    )


def _generate_encounter_code(db: Session) -> str:
    for _ in range(10):
        code = f"ENC-{secrets.randbelow(900000) + 100000}"
        if not db.scalar(select(Encounter).where(Encounter.encounter_code == code)):
            return code
    return f"ENC-{secrets.token_hex(4).upper()}"


@router.get("", response_model=list[EncounterSummaryOut])
def list_encounters(
    status_filter: str | None = Query(default=None, alias="status"),
    department_id: str | None = None,
    limit: int = Query(default=60, ge=1, le=200),
    _: User = Depends(require_roles("ADMIN", "NURSE", "DOCTOR", "ANALYST")),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Encounter)
        .options(
            joinedload(Encounter.patient),
            joinedload(Encounter.department),
            joinedload(Encounter.doctor),
            selectinload(Encounter.diagnoses).joinedload(Diagnosis.icd10),
        )
        .order_by(desc(Encounter.admitted_at))
        .limit(limit)
    )
    if status_filter:
        stmt = stmt.where(Encounter.status == status_filter)
    if department_id:
        stmt = stmt.where(Encounter.department_id == department_id)

    rows = db.scalars(stmt).all()
    results = []
    for e in rows:
        primary = next((d for d in e.diagnoses if d.is_primary), e.diagnoses[0] if e.diagnoses else None)
        primary_text = f"{primary.icd10_code} - {primary.icd10.name_vi}" if primary and primary.icd10 else None
        results.append(
            EncounterSummaryOut(
                id=e.id,
                encounter_code=e.encounter_code,
                patient_id=e.patient_id,
                patient_name=e.patient.full_name if e.patient else None,
                patient_code=e.patient.patient_code if e.patient else None,
                department_id=e.department_id,
                department_name=e.department.name if e.department else None,
                doctor_id=e.doctor_id,
                doctor_name=e.doctor.full_name if e.doctor else None,
                encounter_type=e.encounter_type,
                status=e.status,
                severity=e.severity,
                chief_complaint=e.chief_complaint,
                admitted_at=e.admitted_at,
                discharged_at=e.discharged_at,
                primary_diagnosis=primary_text,
            )
        )
    return results


@router.post("", response_model=EncounterSummaryOut, status_code=status.HTTP_201_CREATED)
def create_encounter(
    payload: EncounterCreate,
    request: Request,
    current_user: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    patient = db.get(Patient, payload.patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Không tìm thấy bệnh nhân")

    encounter = Encounter(
        encounter_code=_generate_encounter_code(db),
        patient_id=payload.patient_id,
        department_id=payload.department_id,
        doctor_id=payload.doctor_id or (current_user.id if current_user.role == "DOCTOR" else None),
        encounter_type=payload.encounter_type,
        severity=payload.severity,
        chief_complaint=payload.chief_complaint,
        symptoms=payload.symptoms,
        status="IN_PROGRESS" if current_user.role == "DOCTOR" else "WAITING",
    )
    db.add(encounter)
    db.flush()
    record_audit(
        db,
        user_id=current_user.id,
        action="CREATE_ENCOUNTER",
        resource_type="ENCOUNTER",
        resource_id=encounter.id,
        details={"encounter_code": encounter.encounter_code, "patient_id": payload.patient_id},
        ip_address=request.client.host if request.client else None,
    )
    db.commit()

    e = db.scalar(
        select(Encounter)
        .options(
            joinedload(Encounter.patient),
            joinedload(Encounter.department),
            joinedload(Encounter.doctor),
        )
        .where(Encounter.id == encounter.id)
    )
    return EncounterSummaryOut(
        id=e.id,
        encounter_code=e.encounter_code,
        patient_id=e.patient_id,
        patient_name=e.patient.full_name,
        patient_code=e.patient.patient_code,
        department_id=e.department_id,
        department_name=e.department.name if e.department else None,
        doctor_id=e.doctor_id,
        doctor_name=e.doctor.full_name if e.doctor else None,
        encounter_type=e.encounter_type,
        status=e.status,
        severity=e.severity,
        chief_complaint=e.chief_complaint,
        admitted_at=e.admitted_at,
        discharged_at=e.discharged_at,
    )


@router.get("/{encounter_id}", response_model=EncounterDetailOut)
def get_encounter(
    encounter_id: str,
    current_user: User = Depends(require_roles("ADMIN", "NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    e = db.scalar(
        select(Encounter)
        .options(
            joinedload(Encounter.patient).selectinload(Patient.allergies),
            joinedload(Encounter.department),
            joinedload(Encounter.doctor),
            selectinload(Encounter.vital_signs),
            selectinload(Encounter.lab_results),
            selectinload(Encounter.diagnoses).joinedload(Diagnosis.icd10),
            selectinload(Encounter.treatment_plans).selectinload(TreatmentPlan.items),
        )
        .where(Encounter.id == encounter_id)
    )
    if not e:
        raise HTTPException(status_code=404, detail="Không tìm thấy đợt khám")

    primary = next((d for d in e.diagnoses if d.is_primary), e.diagnoses[0] if e.diagnoses else None)
    primary_text = f"{primary.icd10_code} - {primary.icd10.name_vi}" if primary and primary.icd10 else None

    return EncounterDetailOut(
        id=e.id,
        encounter_code=e.encounter_code,
        patient_id=e.patient_id,
        patient_name=e.patient.full_name,
        patient_code=e.patient.patient_code,
        department_id=e.department_id,
        department_name=e.department.name if e.department else None,
        doctor_id=e.doctor_id,
        doctor_name=e.doctor.full_name if e.doctor else None,
        encounter_type=e.encounter_type,
        status=e.status,
        severity=e.severity,
        chief_complaint=e.chief_complaint,
        symptoms=e.symptoms,
        clinical_notes=e.clinical_notes,
        admitted_at=e.admitted_at,
        discharged_at=e.discharged_at,
        primary_diagnosis=primary_text,
        patient=PatientOut.model_validate(e.patient),
        vital_signs=[_format_vital(v) for v in sorted(e.vital_signs, key=lambda x: x.recorded_at, reverse=True)],
        lab_results=[LabResultOut.model_validate(l) for l in sorted(e.lab_results, key=lambda x: x.performed_at, reverse=True)],
        diagnoses=[DiagnosisOut.model_validate(d) for d in e.diagnoses],
        treatment_plans=[TreatmentPlanOut.model_validate(tp) for tp in sorted(e.treatment_plans, key=lambda x: x.created_at, reverse=True)],
    )


@router.patch("/{encounter_id}", response_model=EncounterSummaryOut)
def update_encounter(
    encounter_id: str,
    payload: EncounterUpdate,
    current_user: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    e = db.get(Encounter, encounter_id)
    if not e:
        raise HTTPException(status_code=404, detail="Không tìm thấy đợt khám")
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(e, field, value)
    if data.get("status") in {"COMPLETED", "DISCHARGED"} and e.discharged_at is None:
        e.discharged_at = datetime.now(timezone.utc)

    record_audit(
        db,
        user_id=current_user.id,
        action="UPDATE_ENCOUNTER",
        resource_type="ENCOUNTER",
        resource_id=e.id,
        details={"updated_fields": list(data.keys())},
    )
    db.commit()

    e = db.scalar(
        select(Encounter)
        .options(
            joinedload(Encounter.patient),
            joinedload(Encounter.department),
            joinedload(Encounter.doctor),
        )
        .where(Encounter.id == encounter_id)
    )
    return EncounterSummaryOut(
        id=e.id,
        encounter_code=e.encounter_code,
        patient_id=e.patient_id,
        patient_name=e.patient.full_name,
        patient_code=e.patient.patient_code,
        department_id=e.department_id,
        department_name=e.department.name if e.department else None,
        doctor_id=e.doctor_id,
        doctor_name=e.doctor.full_name if e.doctor else None,
        encounter_type=e.encounter_type,
        status=e.status,
        severity=e.severity,
        chief_complaint=e.chief_complaint,
        admitted_at=e.admitted_at,
        discharged_at=e.discharged_at,
    )


@router.post("/{encounter_id}/vitals", response_model=VitalSignOut, status_code=status.HTTP_201_CREATED)
def add_vital_sign(
    encounter_id: str,
    payload: VitalSignCreate,
    current_user: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    if not db.get(Encounter, encounter_id):
        raise HTTPException(status_code=404, detail="Không tìm thấy đợt khám")
    vital = VitalSign(encounter_id=encounter_id, **payload.model_dump())
    db.add(vital)
    record_audit(
        db,
        user_id=current_user.id,
        action="ADD_VITAL_SIGN",
        resource_type="ENCOUNTER",
        resource_id=encounter_id,
    )
    db.commit()
    db.refresh(vital)
    return _format_vital(vital)


@router.post("/{encounter_id}/labs", response_model=LabResultOut, status_code=status.HTTP_201_CREATED)
def add_lab_result(
    encounter_id: str,
    payload: LabResultCreate,
    current_user: User = Depends(require_roles("NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    if not db.get(Encounter, encounter_id):
        raise HTTPException(status_code=404, detail="Không tìm thấy đợt khám")
    lab = LabResult(encounter_id=encounter_id, **payload.model_dump())
    db.add(lab)
    record_audit(
        db,
        user_id=current_user.id,
        action="ADD_LAB_RESULT",
        resource_type="ENCOUNTER",
        resource_id=encounter_id,
        details={"test_code": payload.test_code, "abnormal_flag": payload.abnormal_flag},
    )
    db.commit()
    db.refresh(lab)
    return lab


@router.post("/{encounter_id}/diagnoses", response_model=DiagnosisOut, status_code=status.HTTP_201_CREATED)
def add_diagnosis(
    encounter_id: str,
    payload: DiagnosisCreate,
    current_user: User = Depends(require_roles("DOCTOR")),
    db: Session = Depends(get_db),
):
    if not db.get(Encounter, encounter_id):
        raise HTTPException(status_code=404, detail="Không tìm thấy đợt khám")
    code = payload.icd10_code.upper().strip()
    if not db.get(ICD10Code, code):
        raise HTTPException(status_code=400, detail=f"Mã ICD-10 '{code}' không tồn tại trong danh mục")

    diag = Diagnosis(
        encounter_id=encounter_id,
        icd10_code=code,
        is_primary=payload.is_primary,
        notes=payload.notes,
    )
    db.add(diag)
    record_audit(
        db,
        user_id=current_user.id,
        action="ADD_DIAGNOSIS",
        resource_type="ENCOUNTER",
        resource_id=encounter_id,
        details={"icd10_code": code, "is_primary": payload.is_primary},
    )
    db.commit()
    return db.scalar(
        select(Diagnosis).options(joinedload(Diagnosis.icd10)).where(Diagnosis.id == diag.id)
    )


@router.delete("/{encounter_id}/diagnoses/{diagnosis_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_diagnosis(
    encounter_id: str,
    diagnosis_id: str,
    current_user: User = Depends(require_roles("DOCTOR")),
    db: Session = Depends(get_db),
):
    diag = db.scalar(
        select(Diagnosis).where(Diagnosis.id == diagnosis_id, Diagnosis.encounter_id == encounter_id)
    )
    if not diag:
        raise HTTPException(status_code=404, detail="Không tìm thấy chẩn đoán")
    db.delete(diag)
    record_audit(
        db,
        user_id=current_user.id,
        action="DELETE_DIAGNOSIS",
        resource_type="ENCOUNTER",
        resource_id=encounter_id,
        details={"icd10_code": diag.icd10_code},
    )
    db.commit()


@router.post("/{encounter_id}/treatment-plan", response_model=TreatmentPlanOut, status_code=status.HTTP_201_CREATED)
def create_treatment_plan(
    encounter_id: str,
    payload: TreatmentPlanCreate,
    current_user: User = Depends(require_roles("DOCTOR")),
    db: Session = Depends(get_db),
):
    if not db.get(Encounter, encounter_id):
        raise HTTPException(status_code=404, detail="Không tìm thấy đợt khám")
    tp = TreatmentPlan(
        encounter_id=encounter_id,
        plan_summary=payload.plan_summary,
        non_drug_instructions=payload.non_drug_instructions,
        follow_up_date=payload.follow_up_date,
    )
    db.add(tp)
    db.flush()
    for item in payload.items:
        db.add(PrescriptionItem(treatment_plan_id=tp.id, **item.model_dump()))
    record_audit(
        db,
        user_id=current_user.id,
        action="CREATE_TREATMENT_PLAN",
        resource_type="ENCOUNTER",
        resource_id=encounter_id,
        details={"drug_count": len(payload.items)},
    )
    db.commit()
    return db.scalar(
        select(TreatmentPlan).options(selectinload(TreatmentPlan.items)).where(TreatmentPlan.id == tp.id)
    )
