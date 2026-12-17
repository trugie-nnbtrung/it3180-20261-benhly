from datetime import date, datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: str
    password: str


class DepartmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    code: str
    name: str
    is_active: bool


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    email: str
    full_name: str
    role: str
    department_id: str | None = None
    department: DepartmentOut | None = None
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Admin ----------
class UserCreate(BaseModel):
    email: str
    password: str = Field(min_length=6)
    full_name: str
    role: str = Field(pattern="^(ADMIN|NURSE|DOCTOR|ANALYST)$")
    department_id: str | None = None


class UserUpdate(BaseModel):
    full_name: str | None = None
    role: str | None = Field(default=None, pattern="^(ADMIN|NURSE|DOCTOR|ANALYST)$")
    department_id: str | None = None
    is_active: bool | None = None


class DepartmentCreate(BaseModel):
    code: str
    name: str


class DepartmentUpdate(BaseModel):
    code: str | None = None
    name: str | None = None
    is_active: bool | None = None


class ICD10Create(BaseModel):
    code: str
    name_vi: str
    name_en: str
    category: str


class ICD10Update(BaseModel):
    name_vi: str | None = None
    name_en: str | None = None
    category: str | None = None


class ICD10Out(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    code: str
    name_vi: str
    name_en: str
    category: str


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str | None
    user_name: str | None = None
    action: str
    resource_type: str
    resource_id: str | None
    details: dict[str, Any]
    ip_address: str | None
    created_at: datetime


# ---------- Patients ----------
class AllergyCreate(BaseModel):
    allergen_name: str
    allergen_type: str = "DRUG"
    severity: str = "MODERATE"
    reaction: str | None = None


class AllergyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    allergen_name: str
    allergen_type: str
    severity: str
    reaction: str | None


class PatientCreate(BaseModel):
    full_name: str
    date_of_birth: date
    gender: str = Field(pattern="^(MALE|FEMALE|OTHER)$")
    phone: str | None = None
    national_id: str | None = None
    address: str | None = None
    blood_type: str | None = None
    chronic_conditions: list[str] = Field(default_factory=list)


class PatientUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    address: str | None = None
    blood_type: str | None = None
    chronic_conditions: list[str] | None = None


class PatientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    patient_code: str
    full_name: str
    date_of_birth: date
    gender: str
    phone: str | None
    national_id: str | None
    address: str | None
    blood_type: str | None
    chronic_conditions: list[str]
    created_at: datetime
    allergies: list[AllergyOut] = Field(default_factory=list)


# ---------- Encounters ----------
class VitalSignCreate(BaseModel):
    heart_rate: int | None = None
    temperature: float | None = None
    systolic_bp: int | None = None
    diastolic_bp: int | None = None
    respiratory_rate: int | None = None
    spo2: float | None = None
    height_cm: float | None = None
    weight_kg: float | None = None


class VitalSignOut(VitalSignCreate):
    model_config = ConfigDict(from_attributes=True)
    id: str
    recorded_at: datetime
    bmi: float | None = None
    alerts: list[str] = Field(default_factory=list)


class LabResultCreate(BaseModel):
    test_code: str
    test_name: str
    value_text: str
    value_num: float | None = None
    unit: str | None = None
    reference_range: str | None = None
    abnormal_flag: str = Field(default="NORMAL", pattern="^(NORMAL|LOW|HIGH|CRITICAL)$")


class LabResultOut(LabResultCreate):
    model_config = ConfigDict(from_attributes=True)
    id: str
    performed_at: datetime


class DiagnosisCreate(BaseModel):
    icd10_code: str
    is_primary: bool = True
    notes: str | None = None


class DiagnosisOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    icd10_code: str
    icd10: ICD10Out | None = None
    is_primary: bool
    notes: str | None
    created_at: datetime


class PrescriptionItemCreate(BaseModel):
    drug_name: str
    dosage: str
    frequency: str
    duration_days: int = 7
    notes: str | None = None


class PrescriptionItemOut(PrescriptionItemCreate):
    model_config = ConfigDict(from_attributes=True)
    id: str


class TreatmentPlanCreate(BaseModel):
    plan_summary: str
    non_drug_instructions: str | None = None
    follow_up_date: date | None = None
    items: list[PrescriptionItemCreate] = Field(default_factory=list)


class TreatmentPlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    plan_summary: str
    non_drug_instructions: str | None
    follow_up_date: date | None
    created_at: datetime
    items: list[PrescriptionItemOut] = Field(default_factory=list)


class EncounterCreate(BaseModel):
    patient_id: str
    department_id: str
    doctor_id: str | None = None
    encounter_type: str = Field(default="OUTPATIENT", pattern="^(OUTPATIENT|INPATIENT)$")
    severity: str = Field(default="MILD", pattern="^(MILD|MODERATE|SEVERE|CRITICAL)$")
    chief_complaint: str | None = None
    symptoms: str | None = None


class EncounterUpdate(BaseModel):
    status: str | None = Field(default=None, pattern="^(WAITING|IN_PROGRESS|COMPLETED|DISCHARGED)$")
    severity: str | None = Field(default=None, pattern="^(MILD|MODERATE|SEVERE|CRITICAL)$")
    doctor_id: str | None = None
    chief_complaint: str | None = None
    symptoms: str | None = None
    clinical_notes: str | None = None
    discharged_at: datetime | None = None


class EncounterSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    encounter_code: str
    patient_id: str
    patient_name: str | None = None
    patient_code: str | None = None
    department_id: str
    department_name: str | None = None
    doctor_id: str | None
    doctor_name: str | None = None
    encounter_type: str
    status: str
    severity: str
    chief_complaint: str | None
    admitted_at: datetime
    discharged_at: datetime | None
    primary_diagnosis: str | None = None


class EncounterDetailOut(EncounterSummaryOut):
    symptoms: str | None
    clinical_notes: str | None
    patient: PatientOut
    vital_signs: list[VitalSignOut] = Field(default_factory=list)
    lab_results: list[LabResultOut] = Field(default_factory=list)
    diagnoses: list[DiagnosisOut] = Field(default_factory=list)
    treatment_plans: list[TreatmentPlanOut] = Field(default_factory=list)


# ---------- AI ----------
class AIFeedbackRequest(BaseModel):
    feedback_rating: str = Field(pattern="^(HELPFUL|NOT_HELPFUL)$")
    feedback_note: str | None = None


class AIInteractionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    encounter_id: str | None
    patient_id: str
    doctor_id: str
    interaction_type: str
    ai_output: dict[str, Any]
    model_name: str
    latency_ms: int
    feedback_rating: str | None
    feedback_note: str | None
    created_at: datetime
