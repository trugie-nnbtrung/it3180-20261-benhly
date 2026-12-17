"""Bộ kiểm thử tự động toàn diện cho CPAS Backend (Auth, RBAC, EMR, PII Anonymizer, AI, Analytics)."""

import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient

from app.main import app


class CPASIntegrationTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client_cm = TestClient(app)
        cls.client = cls.client_cm.__enter__()
        cls.doctor_headers = cls._login("doctor@hospital.vn", "doctor123")
        cls.nurse_headers = cls._login("nurse@hospital.vn", "nurse123")
        cls.analyst_headers = cls._login("analyst@hospital.vn", "analyst123")
        cls.admin_headers = cls._login("admin@hospital.vn", "admin123")

    @classmethod
    def tearDownClass(cls):
        cls.client_cm.__exit__(None, None, None)

    @classmethod
    def _login(cls, email: str, password: str) -> dict[str, str]:
        r = cls.client.post("/api/v1/auth/login", json={"email": email, "password": password})
        assert r.status_code == 200, f"Login failed for {email}: {r.text}"
        return {"Authorization": f"Bearer {r.json()['access_token']}"}

    def test_01_auth_and_unauthenticated_access(self):
        # Health check
        self.assertEqual(self.client.get("/health").status_code, 200)
        # Wrong password -> 401
        r_bad = self.client.post(
            "/api/v1/auth/login",
            json={"email": "doctor@hospital.vn", "password": "wrong-password"},
        )
        self.assertEqual(r_bad.status_code, 401)
        # No token -> 401
        self.assertEqual(self.client.get("/api/v1/patients").status_code, 401)
        # /auth/me works
        me = self.client.get("/api/v1/auth/me", headers=self.doctor_headers)
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["role"], "DOCTOR")

    def test_02_rbac_matrix(self):
        enc_id = self.client.get("/api/v1/encounters", headers=self.doctor_headers).json()[0]["id"]
        # Nurse cannot invoke AI clinical suggestion
        self.assertEqual(
            self.client.post(f"/api/v1/ai/encounters/{enc_id}/suggest", headers=self.nurse_headers).status_code,
            403,
        )
        # Analyst cannot read patient list or encounters (PII protection)
        self.assertEqual(
            self.client.get("/api/v1/patients", headers=self.analyst_headers).status_code,
            403,
        )
        self.assertEqual(
            self.client.get("/api/v1/encounters", headers=self.analyst_headers).status_code,
            403,
        )
        # Doctor & Nurse cannot access admin user list or audit logs
        self.assertEqual(
            self.client.get("/api/v1/admin/users", headers=self.doctor_headers).status_code,
            403,
        )
        self.assertEqual(
            self.client.get("/api/v1/admin/users", headers=self.nurse_headers).status_code,
            403,
        )
        self.assertEqual(
            self.client.get("/api/v1/admin/audit-logs", headers=self.doctor_headers).status_code,
            403,
        )
        # Nurse cannot add ICD-10 diagnosis or export analytics CSV
        self.assertEqual(
            self.client.post(
                f"/api/v1/encounters/{enc_id}/diagnoses",
                headers=self.nurse_headers,
                json={"icd10_code": "J18.9", "is_primary": True},
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.get("/api/v1/analytics/export", headers=self.doctor_headers).status_code,
            403,
        )
        # Admin can view audit logs
        r_logs = self.client.get("/api/v1/admin/audit-logs", headers=self.admin_headers)
        self.assertEqual(r_logs.status_code, 200)
        self.assertIsInstance(r_logs.json(), list)

    def test_03_patient_allergy_and_timeline(self):
        # Create patient as Nurse
        p_res = self.client.post(
            "/api/v1/patients",
            headers=self.nurse_headers,
            json={
                "full_name": "Nguyễn Kiểm Thử PII",
                "date_of_birth": "1988-05-12",
                "gender": "MALE",
                "phone": "0988777666",
                "national_id": "001088009999",
                "blood_type": "A+",
                "chronic_conditions": ["Tăng huyết áp"],
            },
        )
        self.assertEqual(p_res.status_code, 201, p_res.text)
        patient = p_res.json()
        pid = patient["id"]

        # Add allergy
        a_res = self.client.post(
            f"/api/v1/patients/{pid}/allergies",
            headers=self.nurse_headers,
            json={
                "allergen_name": "Penicillin",
                "allergen_type": "DRUG",
                "severity": "SEVERE",
                "reaction": "Sốc phản vệ",
            },
        )
        self.assertEqual(a_res.status_code, 201)
        aid = a_res.json()["id"]

        # Timeline
        tl = self.client.get(f"/api/v1/patients/{pid}/timeline", headers=self.doctor_headers)
        self.assertEqual(tl.status_code, 200)
        self.assertEqual(len(tl.json()["patient"]["allergies"]), 1)

        # Delete allergy
        del_res = self.client.delete(
            f"/api/v1/patients/{pid}/allergies/{aid}", headers=self.nurse_headers
        )
        self.assertEqual(del_res.status_code, 204)

    def test_04_encounter_clinical_workflow_and_vital_alerts(self):
        patient_id = self.client.get("/api/v1/patients", headers=self.doctor_headers).json()[0]["id"]
        dept_id = self.client.get("/api/v1/departments", headers=self.doctor_headers).json()[0]["id"]

        # Create encounter
        enc_res = self.client.post(
            "/api/v1/encounters",
            headers=self.nurse_headers,
            json={
                "patient_id": patient_id,
                "department_id": dept_id,
                "encounter_type": "INPATIENT",
                "severity": "SEVERE",
                "chief_complaint": "Sốt cao, ho có đờm, khó thở",
                "symptoms": "Sốt 39.4°C, SpO2 91%",
            },
        )
        self.assertEqual(enc_res.status_code, 201, enc_res.text)
        enc_id = enc_res.json()["id"]

        # Add abnormal vitals -> check BMI and alerts
        v_res = self.client.post(
            f"/api/v1/encounters/{enc_id}/vitals",
            headers=self.nurse_headers,
            json={
                "temperature": 39.4,
                "heart_rate": 112,
                "systolic_bp": 145,
                "diastolic_bp": 90,
                "spo2": 91.0,
                "height_cm": 170,
                "weight_kg": 68,
            },
        )
        self.assertEqual(v_res.status_code, 201)
        v_data = v_res.json()
        self.assertEqual(v_data["bmi"], 23.5)
        self.assertTrue(len(v_data["alerts"]) >= 3)

        # Add lab result
        l_res = self.client.post(
            f"/api/v1/encounters/{enc_id}/labs",
            headers=self.nurse_headers,
            json={
                "test_code": "CRP",
                "test_name": "CRP định lượng",
                "value_text": "48.2",
                "unit": "mg/L",
                "reference_range": "< 5.0",
                "abnormal_flag": "HIGH",
            },
        )
        self.assertEqual(l_res.status_code, 201)

        # Add ICD-10 diagnosis as Doctor
        d_res = self.client.post(
            f"/api/v1/encounters/{enc_id}/diagnoses",
            headers=self.doctor_headers,
            json={"icd10_code": "J18.9", "is_primary": True, "notes": "Viêm phổi cộng đồng"},
        )
        self.assertEqual(d_res.status_code, 201)

        # Create treatment plan
        tp_res = self.client.post(
            f"/api/v1/encounters/{enc_id}/treatment-plan",
            headers=self.doctor_headers,
            json={
                "plan_summary": "Kháng sinh đường uống + hạ sốt + theo dõi SpO2",
                "items": [
                    {
                        "drug_name": "Levofloxacin 500mg",
                        "dosage": "1 viên",
                        "frequency": "1 lần/ngày",
                        "duration_days": 7,
                    }
                ],
            },
        )
        self.assertEqual(tp_res.status_code, 201)

        # Mark completed
        upd = self.client.patch(
            f"/api/v1/encounters/{enc_id}",
            headers=self.doctor_headers,
            json={"status": "COMPLETED"},
        )
        self.assertEqual(upd.status_code, 200)
        self.assertEqual(upd.json()["status"], "COMPLETED")

    def test_05_ai_pii_anonymization_and_feedback(self):
        from app.database import SessionLocal
        from app.models import AIInteraction

        enc = self.client.get("/api/v1/encounters", headers=self.doctor_headers).json()[0]
        patient = self.client.get(
            f"/api/v1/patients/{enc['patient_id']}", headers=self.doctor_headers
        ).json()

        # Call AI clinical suggestion
        ai_res = self.client.post(
            f"/api/v1/ai/encounters/{enc['id']}/suggest", headers=self.doctor_headers
        )
        self.assertEqual(ai_res.status_code, 200, ai_res.text)
        ai_data = ai_res.json()
        self.assertIn("disclaimer", ai_data["ai_output"])
        self.assertIn("differential_diagnoses", ai_data["ai_output"])

        # Verify PII is NOT present in anonymized_input stored in DB
        with SessionLocal() as db:
            record = db.get(AIInteraction, ai_data["id"])
            raw_input = str(record.anonymized_input)
            self.assertNotIn(patient["full_name"], raw_input)
            self.assertNotIn(patient["patient_code"], raw_input)
            if patient.get("phone"):
                self.assertNotIn(patient["phone"], raw_input)

        # Submit doctor feedback
        fb = self.client.patch(
            f"/api/v1/ai/interactions/{ai_data['id']}/feedback",
            headers=self.doctor_headers,
            json={"feedback_rating": "HELPFUL", "feedback_note": "Gợi ý sát triệu chứng"},
        )
        self.assertEqual(fb.status_code, 200)
        self.assertEqual(fb.json()["feedback_rating"], "HELPFUL")

    def test_06_analytics_and_csv_export(self):
        ov = self.client.get("/api/v1/analytics/overview?days=180", headers=self.analyst_headers)
        self.assertEqual(ov.status_code, 200)
        self.assertGreaterEqual(ov.json()["total_encounters"], 20)

        top = self.client.get("/api/v1/analytics/top-diseases", headers=self.analyst_headers)
        self.assertEqual(top.status_code, 200)
        self.assertGreater(len(top.json()), 0)

        trends = self.client.get("/api/v1/analytics/trends", headers=self.analyst_headers)
        self.assertEqual(trends.status_code, 200)

        demo = self.client.get("/api/v1/analytics/demographics", headers=self.analyst_headers)
        self.assertEqual(demo.status_code, 200)
        self.assertEqual(len(demo.json()["age_groups"]), 5)

        csv_res = self.client.get("/api/v1/analytics/export", headers=self.analyst_headers)
        self.assertEqual(csv_res.status_code, 200)
        self.assertIn("MaDotKham", csv_res.text)


if __name__ == "__main__":
    unittest.main(verbosity=2)
