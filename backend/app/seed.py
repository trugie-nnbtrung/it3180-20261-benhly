import random
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import (
    Department,
    Diagnosis,
    Encounter,
    ICD10Code,
    LabResult,
    Patient,
    PatientAllergy,
    PrescriptionItem,
    TreatmentPlan,
    User,
    VitalSign,
)
from app.security import hash_password

DEPARTMENTS = [
    ("NOI", "Khoa Nội tổng hợp"),
    ("TIM", "Khoa Tim mạch"),
    ("HOHAP", "Khoa Hô hấp"),
    ("TIEUHOA", "Khoa Tiêu hóa"),
    ("NOITIET", "Khoa Nội tiết"),
]

ICD10_LIST = [
    ("J18.9", "Viêm phổi, không đặc hiệu", "Pneumonia, unspecified", "Hô hấp"),
    ("J20.9", "Viêm phế quản cấp, không đặc hiệu", "Acute bronchitis, unspecified", "Hô hấp"),
    ("J45.9", "Hen phế quản, không đặc hiệu", "Asthma, unspecified", "Hô hấp"),
    ("I10", "Tăng huyết áp vô căn (nguyên phát)", "Essential (primary) hypertension", "Tim mạch"),
    ("I25.1", "Bệnh tim thiếu máu cục bộ mạn tính", "Atherosclerotic heart disease", "Tim mạch"),
    ("I50.9", "Suy tim, không đặc hiệu", "Heart failure, unspecified", "Tim mạch"),
    ("K29.7", "Viêm dạ dày, không đặc hiệu", "Gastritis, unspecified", "Tiêu hóa"),
    ("K21.9", "Bệnh trào ngược dạ dày - thực quản", "Gastro-esophageal reflux disease", "Tiêu hóa"),
    ("E11.9", "Đái tháo đường týp 2 không có biến chứng", "Type 2 diabetes mellitus", "Nội tiết"),
    ("E78.5", "Rối loạn chuyển hóa lipid máu", "Hyperlipidemia, unspecified", "Nội tiết"),
    ("N39.0", "Nhiễm khuẩn đường tiết niệu", "Urinary tract infection", "Tiết niệu"),
    ("R69", "Nguyên nhân bệnh lý chưa xác định", "Illness, unspecified", "Khác"),
]

SAMPLE_PATIENTS = [
    ("Nguyễn Văn An", date(1962, 4, 15), "MALE", "0912345601", "O+", ["Tăng huyết áp", "Đái tháo đường týp 2"], [("Penicillin", "DRUG", "SEVERE", "Phát ban toàn thân, khó thở")]),
    ("Trần Thị Bích", date(1978, 8, 22), "FEMALE", "0912345602", "A+", ["Hen phế quản"], [("Aspirin", "DRUG", "MODERATE", "Co thắt phế quản nhẹ")]),
    ("Lê Minh Cường", date(1985, 11, 3), "MALE", "0912345603", "B+", [], []),
    ("Phạm Thị Dung", date(1955, 2, 10), "FEMALE", "0912345604", "AB+", ["Tăng huyết áp", "Rối loạn lipid máu"], [("Sulfonamide", "DRUG", "MODERATE", "Mẩn ngứa")]),
    ("Hoàng Quốc Đạt", date(1992, 6, 19), "MALE", "0912345605", "O+", [], []),
    ("Vũ Thị Hoa", date(1970, 9, 28), "FEMALE", "0912345606", "A+", ["Đái tháo đường týp 2"], []),
    ("Đặng Văn Hùng", date(1949, 1, 5), "MALE", "0912345607", "O-", ["Suy tim mạn", "Tăng huyết áp"], [("NSAIDs", "DRUG", "SEVERE", "Phù mặt, suy thận cấp")]),
    ("Bùi Thanh Lan", date(1998, 12, 14), "FEMALE", "0912345608", "B+", [], [("Hải sản", "FOOD", "MILD", "Nổi mề đay")]),
    ("Đỗ Quang Minh", date(1981, 3, 27), "MALE", "0912345609", "A+", ["Viêm dạ dày mạn"], []),
    ("Ngô Thị Ngọc", date(1966, 7, 11), "FEMALE", "0912345610", "O+", ["Rối loạn lipid máu"], []),
    ("Dương Văn Phúc", date(1974, 5, 30), "MALE", "0912345611", "B-", ["Tăng huyết áp"], []),
    ("Lý Thị Quỳnh", date(2005, 10, 8), "FEMALE", "0912345612", "A+", ["Hen phế quản"], []),
    ("Tạ Hữu Sơn", date(1958, 11, 21), "MALE", "0912345613", "O+", ["Đái tháo đường týp 2", "Tăng huyết áp"], [("Amoxicillin", "DRUG", "SEVERE", "Sốc phản vệ độ 2")]),
    ("Phan Thị Thảo", date(1989, 4, 2), "FEMALE", "0912345614", "AB+", [], []),
    ("Trịnh Đức Tuấn", date(1964, 8, 16), "MALE", "0912345615", "A-", ["Bệnh mạch vành"], []),
]

CLINICAL_SCENARIOS = [
    ("HOHAP", "J18.9", "INPATIENT", "SEVERE", "Sốt cao, ho có đờm, khó thở", "Sốt 39.2°C 3 ngày, ho đờm vàng, SpO2 92%, ran ẩm đáy phổi phải.", 39.2, 108, 128, 80, 24, 92.0, "WBC", "Bạch cầu", "15.8", "G/L", "4.0 - 10.0", "HIGH", "Levofloxacin 500mg", "1 viên", "1 lần/ngày", 7),
    ("HOHAP", "J20.9", "OUTPATIENT", "MILD", "Ho khan kéo dài, rát họng", "Ho khan 5 ngày, sốt nhẹ 37.8°C, không khó thở.", 37.8, 86, 120, 75, 18, 98.0, "CRP", "CRP định lượng", "12.4", "mg/L", "< 5.0", "HIGH", "Acetylcysteine 200mg", "1 gói", "3 lần/ngày", 5),
    ("TIM", "I10", "OUTPATIENT", "MODERATE", "Đau đầu vùng chẩm, chóng mặt", "Huyết áp đo tại nhà 160/95 mmHg, hay mệt mỏi buổi sáng.", 36.7, 82, 162, 96, 17, 98.0, "CHOL", "Cholesterol toàn phần", "6.2", "mmol/L", "< 5.2", "HIGH", "Amlodipine 5mg", "1 viên", "1 lần/ngày sáng", 30),
    ("TIM", "I50.9", "INPATIENT", "CRITICAL", "Khó thở khi nằm, phù hai chi dưới", "Khó thở tăng dần 1 tuần, phù mềm ấn lõm 2 cẳng chân, SpO2 90%.", 36.9, 112, 148, 92, 26, 90.0, "BNP", "NT-proBNP", "2450", "pg/mL", "< 125", "CRITICAL", "Furosemide 40mg", "1 viên", "1 lần/ngày sáng", 14),
    ("TIEUHOA", "K29.7", "OUTPATIENT", "MILD", "Đau âm ỉ vùng thượng vị, ợ chua", "Đau tăng khi đói hoặc ăn đồ cay nóng, buồn nôn nhẹ.", 36.6, 78, 118, 74, 16, 99.0, "HP", "Test nhanh H. pylori", "Dương tính", "", "Âm tính", "HIGH", "Esomeprazole 40mg", "1 viên", "1 lần/ngày trước ăn sáng", 14),
    ("NOITIET", "E11.9", "OUTPATIENT", "MODERATE", "Khát nước nhiều, tiểu đêm, tê bì tay chân", "Đường huyết mao mạch buổi sáng 11.4 mmol/L.", 36.5, 80, 134, 84, 17, 98.0, "HBA1C", "HbA1c", "8.6", "%", "4.0 - 6.0", "HIGH", "Metformin 850mg", "1 viên", "2 lần/ngày sau ăn", 30),
    ("NOI", "E78.5", "OUTPATIENT", "MILD", "Khám định kỳ phát hiện mỡ máu cao", "Không đau ngực, không khó thở, BMI thừa cân.", 36.6, 76, 130, 82, 16, 99.0, "LDL", "LDL-Cholesterol", "4.4", "mmol/L", "< 3.4", "HIGH", "Atorvastatin 20mg", "1 viên", "1 lần/ngày tối", 30),
    ("NOI", "N39.0", "OUTPATIENT", "MODERATE", "Tiểu buốt, tiểu rắt, đau hạ vị", "Sốt nhẹ 38.1°C, nước tiểu đục.", 38.1, 92, 122, 78, 18, 98.0, "URINE", "Bạch cầu niệu", "+++", "", "Âm tính", "HIGH", "Ciprofloxacin 500mg", "1 viên", "2 lần/ngày", 7),
]


def seed_if_empty(db: Session) -> None:
    if db.scalar(select(func.count(User.id))) > 0:
        return

    rng = random.Random(42)

    # 1. Departments
    dept_map: dict[str, Department] = {}
    for code, name in DEPARTMENTS:
        dept = Department(code=code, name=name)
        db.add(dept)
        dept_map[code] = dept
    db.flush()

    # 2. ICD-10
    for code, name_vi, name_en, category in ICD10_LIST:
        db.add(ICD10Code(code=code, name_vi=name_vi, name_en=name_en, category=category))

    # 3. Users (4 demo accounts + 1 extra doctor)
    demo_users = [
        ("admin@hospital.vn", "admin123", "Nguyễn Quản Trị", "ADMIN", "NOI"),
        ("nurse@hospital.vn", "nurse123", "Trần Điều Dưỡng", "NURSE", "NOI"),
        ("doctor@hospital.vn", "doctor123", "BS. Lê Minh Khoa", "DOCTOR", "HOHAP"),
        ("doctor2@hospital.vn", "doctor123", "BS. Phạm Tim Mạch", "DOCTOR", "TIM"),
        ("analyst@hospital.vn", "analyst123", "Hoàng Phân Tích", "ANALYST", None),
    ]
    doctors: list[User] = []
    for email, pw, name, role, dept_code in demo_users:
        u = User(
            email=email,
            password_hash=hash_password(pw),
            full_name=name,
            role=role,
            department_id=dept_map[dept_code].id if dept_code else None,
        )
        db.add(u)
        if role == "DOCTOR":
            doctors.append(u)
    db.flush()

    # 4. Patients & Allergies
    patients: list[Patient] = []
    for idx, (full_name, dob, gender, phone, blood, chronics, allergies) in enumerate(SAMPLE_PATIENTS, start=1):
        p = Patient(
            patient_code=f"BN-{100000 + idx}",
            full_name=full_name,
            date_of_birth=dob,
            gender=gender,
            phone=phone,
            national_id=f"0010{idx:08d}",
            address="Hà Nội, Việt Nam",
            blood_type=blood,
            chronic_conditions=chronics,
        )
        db.add(p)
        db.flush()
        for allergen, atype, sev, reaction in allergies:
            db.add(
                PatientAllergy(
                    patient_id=p.id,
                    allergen_name=allergen,
                    allergen_type=atype,
                    severity=sev,
                    reaction=reaction,
                )
            )
        patients.append(p)

    # 5. Historical Encounters (42 encounters over the last 160 days for rich analytics)
    now = datetime.now(timezone.utc)
    for i in range(42):
        patient = patients[i % len(patients)]
        sc = CLINICAL_SCENARIOS[i % len(CLINICAL_SCENARIOS)]
        (
            dept_code,
            icd_code,
            enc_type,
            severity,
            complaint,
            symptoms,
            temp,
            hr,
            sbp,
            dbp,
            rr,
            spo2,
            lab_code,
            lab_name,
            lab_val,
            lab_unit,
            lab_ref,
            lab_flag,
            drug_name,
            dosage,
            freq,
            days_dur,
        ) = sc

        days_ago = rng.randint(1, 155) if i >= 4 else i
        admitted_at = now - timedelta(days=days_ago, hours=rng.randint(1, 12))
        is_active = i < 4
        status = "IN_PROGRESS" if i < 2 else ("WAITING" if i < 4 else ("DISCHARGED" if enc_type == "INPATIENT" else "COMPLETED"))
        discharged_at = None if is_active else admitted_at + timedelta(days=rng.randint(2, 7) if enc_type == "INPATIENT" else 0, hours=3)

        enc = Encounter(
            encounter_code=f"ENC-{202600 + i + 1}",
            patient_id=patient.id,
            department_id=dept_map[dept_code].id,
            doctor_id=doctors[i % len(doctors)].id,
            encounter_type=enc_type,
            status=status,
            severity=severity,
            chief_complaint=complaint,
            symptoms=symptoms,
            clinical_notes="Bệnh nhân tỉnh, tiếp xúc tốt. Đã chỉ định cận lâm sàng và theo dõi sát.",
            admitted_at=admitted_at,
            discharged_at=discharged_at,
        )
        db.add(enc)
        db.flush()

        db.add(
            VitalSign(
                encounter_id=enc.id,
                heart_rate=hr,
                temperature=temp,
                systolic_bp=sbp,
                diastolic_bp=dbp,
                respiratory_rate=rr,
                spo2=spo2,
                height_cm=165.0,
                weight_kg=64.0,
                recorded_at=admitted_at,
            )
        )
        db.add(
            LabResult(
                encounter_id=enc.id,
                test_code=lab_code,
                test_name=lab_name,
                value_text=lab_val,
                unit=lab_unit,
                reference_range=lab_ref,
                abnormal_flag=lab_flag,
                performed_at=admitted_at + timedelta(hours=1),
            )
        )
        if not is_active:
            db.add(Diagnosis(encounter_id=enc.id, icd10_code=icd_code, is_primary=True, notes="Chẩn đoán xác định sau cận lâm sàng."))
            tp = TreatmentPlan(
                encounter_id=enc.id,
                plan_summary=f"Điều trị theo phác đồ chuẩn cho {icd_code}, theo dõi đáp ứng sau {days_dur} ngày.",
                non_drug_instructions="Nghỉ ngơi hợp lý, uống đủ nước, tuân thủ lịch tái khám.",
                follow_up_date=(admitted_at + timedelta(days=days_dur)).date(),
            )
            db.add(tp)
            db.flush()
            db.add(
                PrescriptionItem(
                    treatment_plan_id=tp.id,
                    drug_name=drug_name,
                    dosage=dosage,
                    frequency=freq,
                    duration_days=days_dur,
                )
            )

    db.commit()
