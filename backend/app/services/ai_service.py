import json
import time
from datetime import date
from typing import Any

import httpx

from app.config import settings
from app.models import Encounter, Patient

DISCLAIMER = (
    "Thông tin chỉ mang tính chất tham khảo hỗ trợ quyết định lâm sàng. "
    "Bác sĩ là người trực tiếp kiểm chứng và chịu trách nhiệm cuối cùng."
)


def _calc_age(dob: date) -> int:
    today = date.today()
    return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))


def anonymize_patient_context(patient: Patient, encounters: list[Encounter]) -> dict[str, Any]:
    """Loại bỏ toàn bộ PII (họ tên, CCCD, SĐT, địa chỉ, mã BN) trước khi gửi LLM."""
    recent_encounters = []
    for enc in encounters[:6]:
        recent_encounters.append(
            {
                "type": enc.encounter_type,
                "status": enc.status,
                "severity": enc.severity,
                "date": enc.admitted_at.strftime("%Y-%m-%d") if enc.admitted_at else None,
                "chief_complaint": enc.chief_complaint,
                "symptoms": enc.symptoms,
                "diagnoses": [
                    f"{d.icd10_code} - {d.icd10.name_vi if d.icd10 else ''}"
                    for d in enc.diagnoses
                ],
                "abnormal_labs": [
                    f"{l.test_name}: {l.value_text} {l.unit or ''} ({l.abnormal_flag})"
                    for l in enc.lab_results
                    if l.abnormal_flag != "NORMAL"
                ],
                "prescriptions": [
                    f"{item.drug_name} ({item.dosage}, {item.frequency})"
                    for tp in enc.treatment_plans
                    for item in tp.items
                ],
            }
        )

    return {
        "age": _calc_age(patient.date_of_birth),
        "gender": patient.gender,
        "blood_type": patient.blood_type,
        "chronic_conditions": patient.chronic_conditions or [],
        "allergies": [
            {
                "allergen": a.allergen_name,
                "type": a.allergen_type,
                "severity": a.severity,
                "reaction": a.reaction,
            }
            for a in patient.allergies
        ],
        "recent_encounters": recent_encounters,
    }


def anonymize_encounter_context(encounter: Encounter) -> dict[str, Any]:
    patient = encounter.patient
    latest_vital = encounter.vital_signs[-1] if encounter.vital_signs else None
    return {
        "age": _calc_age(patient.date_of_birth),
        "gender": patient.gender,
        "blood_type": patient.blood_type,
        "chronic_conditions": patient.chronic_conditions or [],
        "allergies": [
            {
                "allergen": a.allergen_name,
                "type": a.allergen_type,
                "severity": a.severity,
                "reaction": a.reaction,
            }
            for a in patient.allergies
        ],
        "encounter_type": encounter.encounter_type,
        "severity": encounter.severity,
        "chief_complaint": encounter.chief_complaint,
        "symptoms": encounter.symptoms,
        "clinical_notes": encounter.clinical_notes,
        "latest_vitals": (
            {
                "heart_rate": latest_vital.heart_rate,
                "temperature": latest_vital.temperature,
                "systolic_bp": latest_vital.systolic_bp,
                "diastolic_bp": latest_vital.diastolic_bp,
                "respiratory_rate": latest_vital.respiratory_rate,
                "spo2": latest_vital.spo2,
            }
            if latest_vital
            else None
        ),
        "lab_results": [
            {
                "test_name": l.test_name,
                "value": f"{l.value_text} {l.unit or ''}".strip(),
                "reference_range": l.reference_range,
                "abnormal_flag": l.abnormal_flag,
            }
            for l in encounter.lab_results
        ],
    }


def _mock_patient_summary(context: dict[str, Any]) -> dict[str, Any]:
    age = context["age"]
    gender_vi = "Nam" if context["gender"] == "MALE" else "Nữ" if context["gender"] == "FEMALE" else "Khác"
    chronics = context.get("chronic_conditions") or []
    allergies = context.get("allergies") or []
    encs = context.get("recent_encounters") or []

    all_diags = []
    all_labs = []
    all_drugs = []
    for e in encs:
        all_diags.extend(e.get("diagnoses", []))
        all_labs.extend(e.get("abnormal_labs", []))
        all_drugs.extend(e.get("prescriptions", []))

    return {
        "disclaimer": DISCLAIMER,
        "patient_overview": (
            f"Bệnh nhân {gender_vi}, {age} tuổi, nhóm máu {context.get('blood_type') or 'chưa rõ'}. "
            f"Tiền sử bệnh nền: {', '.join(chronics) if chronics else 'Chưa ghi nhận'}. "
            f"Số đợt khám gần đây được tổng hợp: {len(encs)}."
        ),
        "key_problems": list(dict.fromkeys(all_diags))[:5] or ["Chưa có chẩn đoán ICD-10 trước đó"],
        "notable_lab_trends": list(dict.fromkeys(all_labs))[:5] or ["Chưa ghi nhận chỉ số xét nghiệm bất thường"],
        "active_medications": list(dict.fromkeys(all_drugs))[:6] or ["Chưa có đơn thuốc gần đây"],
        "safety_alerts": [
            f"CẢNH BÁO DỊ ỨNG ({a['severity']}): {a['allergen']} — phản ứng: {a.get('reaction') or 'Chưa mô tả'}"
            for a in allergies
        ]
        or ["Chưa ghi nhận tiền sử dị ứng thuốc/thực phẩm."],
    }


def _mock_clinical_suggestion(context: dict[str, Any]) -> dict[str, Any]:
    text = f"{context.get('chief_complaint') or ''} {context.get('symptoms') or ''} {context.get('clinical_notes') or ''}".lower()
    vitals = context.get("latest_vitals") or {}
    allergies = context.get("allergies") or []
    chronics = context.get("chronic_conditions") or []

    diffs = []
    labs = []
    treatments = []
    alerts = []

    if any(k in text for k in ["ho", "sốt", "khó thở", "đờm", "phổi"]) or (vitals.get("spo2") and vitals["spo2"] < 95):
        diffs.append(
            {
                "icd10_code": "J18.9",
                "disease_name": "Viêm phổi, không đặc hiệu",
                "confidence": "HIGH",
                "reasoning": "Triệu chứng đường hô hấp dưới kết hợp dấu hiệu nhiễm trùng / giảm oxy máu.",
            }
        )
        diffs.append(
            {
                "icd10_code": "J20.9",
                "disease_name": "Viêm phế quản cấp",
                "confidence": "MEDIUM",
                "reasoning": "Cần phân biệt nếu X-quang phổi không có hình ảnh đông đặc nhu mô.",
            }
        )
        labs.extend(
            [
                {"test_name": "Chụp X-quang ngực thẳng", "reason": "Đánh giá tổn thương nhu mô phổi."},
                {"test_name": "CRP định lượng & Công thức máu", "reason": "Đánh giá mức độ phản ứng viêm và nhiễm khuẩn."},
            ]
        )
        treatments.extend(
            [
                "Cân nhắc kháng sinh kinh nghiệm theo phác đồ viêm phổi cộng đồng (kiểm tra kỹ tiền sử dị ứng).",
                "Hạ sốt, bù nước điện giải, theo dõi SpO2 và nhịp thở định kỳ.",
            ]
        )

    if any(k in text for k in ["ngực", "huyết áp", "đánh trống ngực", "chóng mặt"]) or (
        vitals.get("systolic_bp") and vitals["systolic_bp"] >= 140
    ):
        diffs.append(
            {
                "icd10_code": "I10",
                "disease_name": "Tăng huyết áp vô căn (nguyên phát)",
                "confidence": "HIGH",
                "reasoning": "Huyết áp tâm thu tăng cao hoặc triệu chứng tim mạch kèm theo.",
            }
        )
        labs.extend(
            [
                {"test_name": "Điện tâm đồ (ECG 12 chuyển đạo)", "reason": "Loại trừ rối loạn nhịp hoặc thiếu máu cơ tim."},
                {"test_name": "Bilan lipid máu & Creatinine", "reason": "Đánh giá yếu tố nguy cơ tim mạch và chức năng thận."},
            ]
        )
        treatments.extend(
            [
                "Kiểm soát huyết áp mục tiêu bằng thuốc hạ áp phù hợp bệnh nền.",
                "Tư vấn chế độ ăn giảm muối (<5g/ngày), theo dõi huyết áp tại nhà.",
            ]
        )

    if any(k in text for k in ["đau bụng", "buồn nôn", "tiêu chảy", "thượng vị", "ợ chua"]):
        diffs.append(
            {
                "icd10_code": "K29.7",
                "disease_name": "Viêm dạ dày, không đặc hiệu",
                "confidence": "HIGH",
                "reasoning": "Đau vùng thượng vị và rối loạn tiêu hóa trên.",
            }
        )
        labs.append({"test_name": "Nội soi dạ dày / Test H. pylori", "reason": "Xác định tổn thương niêm mạc và tình trạng nhiễm HP."})
        treatments.append("Cân nhắc thuốc ức chế bơm proton (PPI), bảo vệ niêm mạc dạ dày và điều chỉnh chế độ ăn.")

    if any(k in text for k in ["khát", "tiểu nhiều", "đường huyết", "tê bì"]) or any(
        "đái tháo đường" in c.lower() or "tiểu đường" in c.lower() for c in chronics
    ):
        diffs.append(
            {
                "icd10_code": "E11.9",
                "disease_name": "Đái tháo đường týp 2 không có biến chứng",
                "confidence": "MEDIUM",
                "reasoning": "Liên quan tiền sử chuyển hóa hoặc triệu chứng tăng đường huyết.",
            }
        )
        labs.append({"test_name": "Glucose máu đói & HbA1c", "reason": "Đánh giá kiểm soát đường huyết trung bình 3 tháng."})

    if not diffs:
        diffs.append(
            {
                "icd10_code": "R69",
                "disease_name": "Nguyên nhân bệnh lý chưa xác định rõ — cần theo dõi thêm",
                "confidence": "LOW",
                "reasoning": "Triệu chứng hiện tại chưa đặc hiệu, cần bổ sung khám thực thể và cận lâm sàng cơ bản.",
            }
        )
        labs.append({"test_name": "Công thức máu toàn bộ & Sinh hóa cơ bản", "reason": "Sàng lọc tình trạng viêm, chức năng gan thận."})
        treatments.append("Điều trị triệu chứng hỗ trợ, theo dõi sát diễn tiến lâm sàng và tái khám khi có dấu hiệu bất thường.")

    for a in allergies:
        alerts.append(
            f"CẢNH BÁO DỊ ỨNG ({a['severity']}): Bệnh nhân dị ứng {a['allergen']} "
            f"({a.get('reaction') or 'cần tránh tuyệt đối nhóm thuốc liên quan'})."
        )
    if vitals.get("temperature") and vitals["temperature"] >= 39.0:
        alerts.append(f"CẢNH BÁO SINH HIỆU: Sốt cao {vitals['temperature']}°C — cần hạ sốt và đánh giá nguy cơ nhiễm khuẩn nặng.")
    if vitals.get("spo2") and vitals["spo2"] < 94:
        alerts.append(f"CẢNH BÁO SINH HIỆU: SpO2 thấp ({vitals['spo2']}%) — cân nhắc hỗ trợ oxy ngay.")
    if not alerts:
        alerts.append("Chưa phát hiện cảnh báo dị ứng thuốc nghiêm trọng trong hồ sơ.")

    return {
        "disclaimer": DISCLAIMER,
        "differential_diagnoses": diffs[:3],
        "recommended_labs": labs[:4],
        "treatment_suggestions": treatments[:4],
        "safety_alerts": alerts,
    }


async def _call_gemini(prompt: str) -> dict[str, Any]:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_model}:generateContent?key={settings.gemini_api_key}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
    }
    async with httpx.AsyncClient(timeout=settings.ai_timeout_seconds) as client:
        resp = await client.post(url, json=payload)
        resp.raise_for_status()
        data = resp.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(text)


async def _call_openai(prompt: str) -> dict[str, Any]:
    url = "https://api.openai.com/v1/chat/completions"
    headers = {"Authorization": f"Bearer {settings.openai_api_key}"}
    payload = {
        "model": settings.openai_model,
        "response_format": {"type": "json_object"},
        "temperature": 0.2,
        "messages": [
            {"role": "system", "content": "Bạn là trợ lý hỗ trợ quyết định lâm sàng y khoa bằng tiếng Việt. Luôn trả về JSON hợp lệ."},
            {"role": "user", "content": prompt},
        ],
    }
    async with httpx.AsyncClient(timeout=settings.ai_timeout_seconds) as client:
        resp = await client.post(url, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
        return json.loads(data["choices"][0]["message"]["content"])


async def generate_patient_summary(context: dict[str, Any]) -> tuple[dict[str, Any], str, int]:
    start = time.perf_counter()
    provider = settings.ai_provider.lower()
    prompt = (
        "Hãy tóm tắt hồ sơ bệnh án đã ẩn danh sau bằng tiếng Việt dưới dạng JSON với các trường: "
        "disclaimer, patient_overview (string), key_problems (list[string]), notable_lab_trends (list[string]), "
        "active_medications (list[string]), safety_alerts (list[string]).\n"
        f"Dữ liệu: {json.dumps(context, ensure_ascii=False)}"
    )

    if provider == "gemini" and settings.gemini_api_key:
        output = await _call_gemini(prompt)
        model_name = settings.gemini_model
    elif provider == "openai" and settings.openai_api_key:
        output = await _call_openai(prompt)
        model_name = settings.openai_model
    else:
        output = _mock_patient_summary(context)
        model_name = "cpas-clinical-mock-v1"

    output.setdefault("disclaimer", DISCLAIMER)
    latency_ms = int((time.perf_counter() - start) * 1000)
    return output, model_name, latency_ms


async def generate_clinical_suggestion(context: dict[str, Any]) -> tuple[dict[str, Any], str, int]:
    start = time.perf_counter()
    provider = settings.ai_provider.lower()
    prompt = (
        "Dựa trên dữ liệu lâm sàng đã ẩn danh sau, hãy đưa ra gợi ý tham khảo cho bác sĩ bằng tiếng Việt dưới dạng JSON với các trường: "
        "disclaimer (string), differential_diagnoses (list[{icd10_code, disease_name, confidence, reasoning}]), "
        "recommended_labs (list[{test_name, reason}]), treatment_suggestions (list[string]), safety_alerts (list[string]). "
        "Kiểm tra kỹ danh sách dị ứng và bệnh nền để đưa vào safety_alerts.\n"
        f"Dữ liệu: {json.dumps(context, ensure_ascii=False)}"
    )

    if provider == "gemini" and settings.gemini_api_key:
        output = await _call_gemini(prompt)
        model_name = settings.gemini_model
    elif provider == "openai" and settings.openai_api_key:
        output = await _call_openai(prompt)
        model_name = settings.openai_model
    else:
        output = _mock_clinical_suggestion(context)
        model_name = "cpas-clinical-mock-v1"

    output.setdefault("disclaimer", DISCLAIMER)
    latency_ms = int((time.perf_counter() - start) * 1000)
    return output, model_name, latency_ms
