from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import desc, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.database import get_db
from app.models import AIInteraction, Diagnosis, Encounter, Patient, TreatmentPlan, User
from app.schemas import AIFeedbackRequest, AIInteractionOut
from app.security import require_roles
from app.services.ai_service import (
    anonymize_encounter_context,
    anonymize_patient_context,
    generate_clinical_suggestion,
    generate_patient_summary,
)
from app.services.audit import record_audit

router = APIRouter(prefix="/ai", tags=["AI Clinical Assistant"])


@router.post("/patients/{patient_id}/summary", response_model=AIInteractionOut)
async def summarize_patient(
    patient_id: str,
    request: Request,
    current_user: User = Depends(require_roles("DOCTOR")),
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
            selectinload(Encounter.diagnoses).joinedload(Diagnosis.icd10),
            selectinload(Encounter.lab_results),
            selectinload(Encounter.treatment_plans).selectinload(TreatmentPlan.items),
        )
        .where(Encounter.patient_id == patient_id)
        .order_by(desc(Encounter.admitted_at))
        .limit(6)
    ).all()

    anonymized = anonymize_patient_context(patient, encounters)
    try:
        ai_output, model_name, latency_ms = await generate_patient_summary(anonymized)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Dịch vụ AI tạm thời gián đoạn ({exc}). Bác sĩ vui lòng tiếp tục quy trình khám bình thường.",
        )

    interaction = AIInteraction(
        patient_id=patient.id,
        encounter_id=encounters[0].id if encounters else None,
        doctor_id=current_user.id,
        interaction_type="PATIENT_SUMMARY",
        anonymized_input=anonymized,
        ai_output=ai_output,
        model_name=model_name,
        latency_ms=latency_ms,
    )
    db.add(interaction)
    db.flush()
    record_audit(
        db,
        user_id=current_user.id,
        action="AI_PATIENT_SUMMARY",
        resource_type="PATIENT",
        resource_id=patient.id,
        details={"model": model_name, "latency_ms": latency_ms},
        ip_address=request.client.host if request.client else None,
    )
    db.commit()
    db.refresh(interaction)
    return interaction


@router.post("/encounters/{encounter_id}/suggest", response_model=AIInteractionOut)
async def suggest_clinical(
    encounter_id: str,
    request: Request,
    current_user: User = Depends(require_roles("DOCTOR")),
    db: Session = Depends(get_db),
):
    encounter = db.scalar(
        select(Encounter)
        .options(
            joinedload(Encounter.patient).selectinload(Patient.allergies),
            selectinload(Encounter.vital_signs),
            selectinload(Encounter.lab_results),
        )
        .where(Encounter.id == encounter_id)
    )
    if not encounter:
        raise HTTPException(status_code=404, detail="Không tìm thấy đợt khám")

    anonymized = anonymize_encounter_context(encounter)
    try:
        ai_output, model_name, latency_ms = await generate_clinical_suggestion(anonymized)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Dịch vụ AI tạm thời gián đoạn ({exc}). Bác sĩ vui lòng tiếp tục quy trình khám bình thường.",
        )

    interaction = AIInteraction(
        encounter_id=encounter.id,
        patient_id=encounter.patient_id,
        doctor_id=current_user.id,
        interaction_type="CLINICAL_SUGGESTION",
        anonymized_input=anonymized,
        ai_output=ai_output,
        model_name=model_name,
        latency_ms=latency_ms,
    )
    db.add(interaction)
    db.flush()
    record_audit(
        db,
        user_id=current_user.id,
        action="AI_CLINICAL_SUGGESTION",
        resource_type="ENCOUNTER",
        resource_id=encounter.id,
        details={"model": model_name, "latency_ms": latency_ms},
        ip_address=request.client.host if request.client else None,
    )
    db.commit()
    db.refresh(interaction)
    return interaction


@router.get("/encounters/{encounter_id}/history", response_model=list[AIInteractionOut])
def encounter_ai_history(
    encounter_id: str,
    _: User = Depends(require_roles("DOCTOR", "ADMIN")),
    db: Session = Depends(get_db),
):
    stmt = (
        select(AIInteraction)
        .where(AIInteraction.encounter_id == encounter_id)
        .order_by(desc(AIInteraction.created_at))
    )
    return db.scalars(stmt).all()


@router.patch("/interactions/{interaction_id}/feedback", response_model=AIInteractionOut)
def submit_ai_feedback(
    interaction_id: str,
    payload: AIFeedbackRequest,
    current_user: User = Depends(require_roles("DOCTOR")),
    db: Session = Depends(get_db),
):
    item = db.get(AIInteraction, interaction_id)
    if not item:
        raise HTTPException(status_code=404, detail="Không tìm thấy lịch sử gợi ý AI")
    item.feedback_rating = payload.feedback_rating
    item.feedback_note = payload.feedback_note
    record_audit(
        db,
        user_id=current_user.id,
        action="AI_FEEDBACK",
        resource_type="AI_INTERACTION",
        resource_id=item.id,
        details={"rating": payload.feedback_rating},
    )
    db.commit()
    db.refresh(item)
    return item
