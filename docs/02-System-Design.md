# TÀI LIỆU THIẾT KẾ HỆ THỐNG (SYSTEM DESIGN)

**Tên đề tài:** Xây dựng hệ thống quản lý và phân tích dữ liệu bệnh lý tại một bệnh viện (CPAS)  
**Học phần:** Công nghệ phần mềm (IT3180)  
**Phiên bản:** 1.0  
**Tham chiếu:** [01-SRS.md](./01-SRS.md)

---

## 1. Kiến trúc tổng thể hệ thống (System Architecture)

Hệ thống áp dụng kiến trúc **Client–Server tách biệt (Decoupled 3-Tier Architecture)** kết hợp tầng dịch vụ AI trung gian (AI Orchestration Layer) nhằm đảm bảo bảo mật dữ liệu y tế và dễ dàng mở rộng.

```mermaid
flowchart LR
    subgraph Client ["Frontend (Next.js / React / TypeScript)"]
        UI_EMR["EMR & Clinical UI"]
        UI_AI["AI Assistant Panel"]
        UI_ANA["Analytics Dashboard"]
        UI_ADM["Admin & Audit UI"]
    end

    subgraph Backend ["Backend API (FastAPI / Python)"]
        MW["Auth & RBAC Middleware + Audit Logger"]
        R_CORE["Core Routers (Patients, Encounters, Admin)"]
        R_ANA["Analytics Router"]
        R_AI["AI Clinical Service"]
        PII["PII Anonymizer & Prompt Builder"]
        ORM["SQLAlchemy ORM + Alembic"]
    end

    subgraph Data ["Data & External Services"]
        PG[("PostgreSQL Database")]
        LLM["LLM API (Gemini / OpenAI)"]
    end

    UI_EMR --> MW
    UI_AI --> MW
    UI_ANA --> MW
    UI_ADM --> MW

    MW --> R_CORE
    MW --> R_ANA
    MW --> R_AI

    R_CORE --> ORM
    R_ANA --> ORM
    R_AI --> PII
    R_AI --> ORM
    PII --> LLM
    ORM --> PG
```

### Tổ chức mã nguồn theo lớp
* **Backend (`FastAPI`):**
  * `routers/` — Tiếp nhận HTTP request, xác thực đầu vào bằng Pydantic, kiểm tra phân quyền RBAC.
  * `services/` — Xử lý nghiệp vụ (tạo đợt khám, tính BMI/cảnh báo sinh hiệu, tổng hợp thống kê, ẩn danh dữ liệu & gọi LLM).
  * `models/` — Định nghĩa thực thể ORM (SQLAlchemy 2.0) ánh xạ với PostgreSQL.
  * `schemas/` — Định nghĩa DTO (Request/Response) và Structured Output Schema cho LLM.
* **Frontend (`Next.js App Router`):**
  * `app/` — Phân trang theo vai trò (`/patients`, `/encounters`, `/analytics`, `/admin`).
  * `components/` — Các thành phần dùng lại (Timeline bệnh án, bảng sinh hiệu, AI Drawer, biểu đồ Recharts).
  * `lib/` — HTTP client tự động đính kèm JWT, xử lý lỗi và phân quyền giao diện.

---

## 2. Biểu đồ Use Case tổng quan

```mermaid
flowchart LR
    ADMIN["Quản trị viên (ADMIN)"]
    NURSE["Điều dưỡng (NURSE)"]
    DOCTOR["Bác sĩ (DOCTOR)"]
    ANALYST["Chuyên viên phân tích (ANALYST)"]

    subgraph SYS ["Hệ thống CPAS"]
        UC1("Đăng nhập & Quản lý phiên")
        UC2("Quản lý người dùng, khoa & ICD-10")
        UC3("Xem nhật ký hệ thống (Audit Log)")
        UC4("Quản lý hồ sơ bệnh nhân, tiền sử & dị ứng")
        UC5("Mở đợt khám, nhập sinh hiệu & xét nghiệm")
        UC6("Khám lâm sàng, chẩn đoán ICD-10 & kê phác đồ")
        UC7("Tóm tắt bệnh án & Gợi ý lâm sàng bằng AI")
        UC8("Xem Dashboard phân tích & Xuất báo cáo")
    end

    ADMIN --> UC1
    ADMIN --> UC2
    ADMIN --> UC3
    ADMIN --> UC8

    NURSE --> UC1
    NURSE --> UC4
    NURSE --> UC5

    DOCTOR --> UC1
    DOCTOR --> UC4
    DOCTOR --> UC5
    DOCTOR --> UC6
    DOCTOR --> UC7
    DOCTOR --> UC8

    ANALYST --> UC1
    ANALYST --> UC8
```

---

## 3. Thiết kế Cơ sở dữ liệu (PostgreSQL & ERD)

### 3.1. Sơ đồ thực thể liên kết (ERD)

```mermaid
erDiagram
    departments ||--o{ users : "has"
    departments ||--o{ encounters : "handles"
    users ||--o{ encounters : "attends_as_doctor"
    users ||--o{ ai_interactions : "requests"
    users ||--o{ audit_logs : "performs"

    patients ||--o{ patient_allergies : "has"
    patients ||--o{ encounters : "undergoes"

    encounters ||--o{ vital_signs : "records"
    encounters ||--o{ lab_results : "contains"
    encounters ||--o{ diagnoses : "receives"
    encounters ||--o{ treatment_plans : "defines"
    encounters ||--o{ ai_interactions : "assisted_by"

    icd10_codes ||--o{ diagnoses : "classifies"
    treatment_plans ||--o{ prescription_items : "includes"

    departments {
        uuid id PK
        varchar code UK
        varchar name
        boolean is_active
    }

    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar role
        uuid department_id FK
        boolean is_active
        timestamp created_at
    }

    icd10_codes {
        varchar code PK
        varchar name_vi
        varchar name_en
        varchar category
    }

    patients {
        uuid id PK
        varchar patient_code UK
        varchar full_name
        date date_of_birth
        varchar gender
        varchar phone
        varchar national_id
        text address
        varchar blood_type
        jsonb chronic_conditions
        timestamp created_at
    }

    patient_allergies {
        uuid id PK
        uuid patient_id FK
        varchar allergen_name
        varchar allergen_type
        varchar severity
        text reaction
    }

    encounters {
        uuid id PK
        varchar encounter_code UK
        uuid patient_id FK
        uuid department_id FK
        uuid doctor_id FK
        varchar encounter_type
        varchar status
        varchar severity
        text chief_complaint
        text symptoms
        text clinical_notes
        timestamp admitted_at
        timestamp discharged_at
    }

    vital_signs {
        uuid id PK
        uuid encounter_id FK
        int heart_rate
        decimal temperature
        int systolic_bp
        int diastolic_bp
        int respiratory_rate
        decimal spo2
        decimal height_cm
        decimal weight_kg
        timestamp recorded_at
    }

    lab_results {
        uuid id PK
        uuid encounter_id FK
        varchar test_code
        varchar test_name
        varchar value_text
        decimal value_num
        varchar unit
        varchar reference_range
        varchar abnormal_flag
        timestamp performed_at
    }

    diagnoses {
        uuid id PK
        uuid encounter_id FK
        varchar icd10_code FK
        boolean is_primary
        text notes
        timestamp created_at
    }

    treatment_plans {
        uuid id PK
        uuid encounter_id FK
        text plan_summary
        text non_drug_instructions
        date follow_up_date
        timestamp created_at
    }

    prescription_items {
        uuid id PK
        uuid treatment_plan_id FK
        varchar drug_name
        varchar dosage
        varchar frequency
        int duration_days
        text notes
    }

    ai_interactions {
        uuid id PK
        uuid encounter_id FK
        uuid doctor_id FK
        varchar interaction_type
        jsonb anonymized_input
        jsonb ai_output
        varchar model_name
        int latency_ms
        varchar feedback_rating
        text feedback_note
        timestamp created_at
    }

    audit_logs {
        uuid id PK
        uuid user_id FK
        varchar action
        varchar resource_type
        varchar resource_id
        jsonb details
        varchar ip_address
        timestamp created_at
    }
```

### 3.2. Các ràng buộc & Chỉ mục (Indexes) quan trọng
* **Giá trị Enum chuẩn hóa:**
  * `users.role`: `ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`
  * `encounters.encounter_type`: `OUTPATIENT` (Ngoại trú), `INPATIENT` (Nội trú)
  * `encounters.status`: `WAITING`, `IN_PROGRESS`, `COMPLETED`, `DISCHARGED`
  * `encounters.severity`: `MILD`, `MODERATE`, `SEVERE`, `CRITICAL`
  * `lab_results.abnormal_flag`: `NORMAL`, `LOW`, `HIGH`, `CRITICAL`
  * `ai_interactions.interaction_type`: `PATIENT_SUMMARY`, `CLINICAL_SUGGESTION`
* **Chỉ mục (Indexes) phục vụ hiệu năng (`NFR-01`):**
  * `idx_patients_search` trên `(patient_code, full_name, phone)` để tìm kiếm nhanh bệnh nhân.
  * `idx_encounters_analytics` trên `(department_id, admitted_at, status, severity)` phục vụ truy vấn Dashboard.
  * `idx_diagnoses_icd10` trên `(icd10_code, encounter_id)` phục vụ thống kê Top mã bệnh.
  * `idx_audit_logs_created` trên `(created_at DESC, user_id)` phục vụ tra cứu nhật ký.

---

## 4. Biểu đồ tuần tự — Luồng Trợ lý AI hỗ trợ lâm sàng

```mermaid
sequenceDiagram
    actor Doctor as Bác sĩ
    participant FE as Next.js Frontend
    participant API as FastAPI Backend
    participant DB as PostgreSQL
    participant PII as PII Anonymizer
    participant LLM as LLM API (Gemini/OpenAI)

    Doctor->>FE: Nhấn "Gợi ý chẩn đoán & phác đồ AI"
    FE->>API: POST /api/v1/ai/encounters/{id}/suggest (JWT)
    API->>API: Kiểm tra quyền DOCTOR
    API->>DB: Truy vấn hồ sơ, dị ứng, sinh hiệu, xét nghiệm, triệu chứng
    DB-->>API: Dữ liệu đợt khám đầy đủ
    API->>PII: Loại bỏ PII (họ tên, SĐT, CCCD, địa chỉ) & tạo Prompt
    PII-->>API: Structured Medical Context (đã ẩn danh)
    API->>LLM: Gửi Prompt + JSON Schema (timeout 15s)
    alt LLM phản hồi thành công
        LLM-->>API: JSON (chẩn đoán phân biệt, xét nghiệm, phác đồ, cảnh báo)
        API->>DB: Lưu bản ghi vào ai_interactions & audit_logs
        API-->>FE: 200 OK (Kết quả gợi ý + disclaimer tham khảo)
        FE-->>Doctor: Hiển thị gợi ý & cảnh báo dị ứng
        Doctor->>FE: Kiểm chứng, chỉnh sửa & xác nhận lưu chẩn đoán/đơn thuốc
    else LLM lỗi / Timeout
        LLM-->>API: Error / Timeout
        API-->>FE: 503 Service Unavailable (thông báo thân thiện)
        FE-->>Doctor: Hiển thị thông báo AI tạm gián đoạn, tiếp tục khám bình thường
    end
```

---

## 5. Thiết kế RESTful API (API Specification)

Tất cả API sử dụng tiền tố `/api/v1`, trả về định dạng JSON và được tài liệu hóa tự động qua OpenAPI (`/docs`) của FastAPI.

### 5.1. Xác thực (`Auth`)
| Method | Endpoint | Roles | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | Đăng nhập, trả về Access Token & thông tin user |
| `POST` | `/auth/refresh` | Authenticated | Làm mới Access Token |
| `GET` | `/auth/me` | Authenticated | Lấy thông tin người dùng hiện tại |

### 5.2. Quản trị (`Admin`)
| Method | Endpoint | Roles | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET/POST` | `/admin/users` | `ADMIN` | Danh sách / tạo mới tài khoản nhân viên |
| `PATCH` | `/admin/users/{id}` | `ADMIN` | Cập nhật vai trò, khoa, trạng thái khóa |
| `GET/POST` | `/departments` | All / `ADMIN` | Danh sách khoa (All đọc) / thêm mới (`ADMIN`) |
| `GET/POST` | `/icd10` | All / `ADMIN` | Tìm kiếm nhanh mã ICD-10 / thêm mã bệnh |
| `GET` | `/admin/audit-logs` | `ADMIN` | Tra cứu nhật ký truy cập hồ sơ bệnh án |

### 5.3. Bệnh nhân (`Patients`)
| Method | Endpoint | Roles | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/patients` | `ADMIN`, `NURSE`, `DOCTOR` | Tìm kiếm, phân trang danh sách bệnh nhân |
| `POST` | `/patients` | `NURSE`, `DOCTOR` | Tạo hồ sơ hành chính bệnh nhân mới |
| `GET/PATCH` | `/patients/{id}` | `NURSE`, `DOCTOR` | Xem chi tiết / cập nhật thông tin & bệnh nền |
| `POST/DELETE` | `/patients/{id}/allergies` | `NURSE`, `DOCTOR` | Thêm / xóa thông tin dị ứng của bệnh nhân |
| `GET` | `/patients/{id}/timeline` | `NURSE`, `DOCTOR` | Lấy dòng thời gian toàn bộ đợt khám, xét nghiệm, đơn thuốc |

### 5.4. Đợt khám & Bệnh lý (`Encounters`)
| Method | Endpoint | Roles | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET/POST` | `/encounters` | `NURSE`, `DOCTOR` | Danh sách đợt khám (lọc theo khoa, trạng thái) / mở đợt khám |
| `GET/PATCH` | `/encounters/{id}` | `NURSE`, `DOCTOR` | Xem chi tiết / cập nhật triệu chứng, trạng thái, xuất viện |
| `POST` | `/encounters/{id}/vitals` | `NURSE`, `DOCTOR` | Ghi nhận chỉ số sinh tồn (tự tính BMI & cờ bất thường) |
| `POST` | `/encounters/{id}/labs` | `NURSE`, `DOCTOR` | Nhập kết quả xét nghiệm cận lâm sàng |
| `POST/DELETE` | `/encounters/{id}/diagnoses` | `DOCTOR` | Thêm / xóa chẩn đoán ICD-10 cho đợt khám |
| `POST/PUT` | `/encounters/{id}/treatment-plan` | `DOCTOR` | Lập / cập nhật phác đồ điều trị và danh sách thuốc |

### 5.5. Trợ lý AI (`AI Clinical Assistant`)
| Method | Endpoint | Roles | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/ai/patients/{id}/summary` | `DOCTOR` | Tóm tắt lịch sử bệnh án của bệnh nhân |
| `POST` | `/ai/encounters/{id}/suggest` | `DOCTOR` | Gợi ý chẩn đoán phân biệt, xét nghiệm, phác đồ & cảnh báo |
| `GET` | `/ai/encounters/{id}/history` | `DOCTOR` | Xem lịch sử các lần gọi AI trong đợt khám |
| `PATCH` | `/ai/interactions/{id}/feedback` | `DOCTOR` | Gửi đánh giá của bác sĩ (`HELPFUL` / `NOT_HELPFUL`) |

### 5.6. Phân tích & Báo cáo (`Analytics`)
| Method | Endpoint | Roles | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/analytics/overview` | `ANALYST`, `ADMIN`, `DOCTOR` | KPI tổng quan (số ca, tỷ lệ nặng, ALOS, tái nhập viện 30 ngày) |
| `GET` | `/analytics/top-diseases` | `ANALYST`, `ADMIN`, `DOCTOR` | Top 10 mã bệnh ICD-10 theo khoa/thời gian |
| `GET` | `/analytics/trends` | `ANALYST`, `ADMIN`, `DOCTOR` | Xu hướng số ca mắc theo tuần/tháng |
| `GET` | `/analytics/demographics` | `ANALYST`, `ADMIN`, `DOCTOR` | Phân bố bệnh lý theo nhóm tuổi và giới tính |
| `GET` | `/analytics/export` | `ANALYST`, `ADMIN` | Xuất dữ liệu phân tích ra tệp CSV |

---

## 6. Thiết kế Tầng AI (Prompt & Structured Output)

### 6.1. Nguyên tắc ẩn danh dữ liệu (PII Anonymization)
Trước khi gọi LLM API, hàm `anonymize_clinical_context()` chỉ trích xuất các trường y khoa thuần túy:
* **Giữ lại:** Tuổi (tính từ ngày sinh), giới tính, nhóm máu, danh sách bệnh nền, danh sách dị ứng, chỉ số sinh tồn, kết quả xét nghiệm (kèm cờ bất thường), triệu chứng và ghi chú lâm sàng.
* **Loại bỏ hoàn toàn:** Họ tên, mã bệnh nhân, số CCCD, số điện thoại, địa chỉ, tên bác sĩ.

### 6.2. Cấu trúc JSON đầu ra (Structured Output)
Sử dụng chế độ JSON Schema của LLM API kết hợp validate bằng Pydantic để đảm bảo Frontend luôn nhận được dữ liệu đúng định dạng:

```json
{
  "disclaimer": "Thông tin chỉ mang tính chất tham khảo hỗ trợ quyết định lâm sàng. Bác sĩ là người kiểm chứng và chịu trách nhiệm cuối cùng.",
  "differential_diagnoses": [
    {
      "icd10_code": "J18.9",
      "disease_name": "Viêm phổi, không đặc hiệu",
      "confidence": "HIGH",
      "reasoning": "Bệnh nhân sốt cao 39.2°C, ho đờm, SpO2 93%, bạch cầu tăng cao."
    }
  ],
  "recommended_labs": [
    {
      "test_name": "Chụp X-quang ngực thẳng",
      "reason": "Đánh giá tổn thương nhu mô phổi và mức độ lan tỏa."
    }
  ],
  "treatment_suggestions": [
    "Cân nhắc kháng sinh kinh nghiệm theo phác đồ viêm phổi cộng đồng",
    "Hạ sốt, bù nước điện giải và theo dõi sát SpO2"
  ],
  "safety_alerts": [
    "CẢNH BÁO DỊ ỨNG: Bệnh nhân có tiền sử dị ứng Penicillin (mức độ nặng) — tránh nhóm Beta-lactam có phản ứng chéo."
  ]
}
```

### 6.3. Cơ chế dự phòng (Fallback & Mock Mode)
* Thiết lập timeout `15 giây` khi gọi LLM API; nếu lỗi mạng/quota, trả HTTP `503` kèm thông báo thân thiện để không chặn quy trình khám bệnh.
* Hỗ trợ biến môi trường `AI_PROVIDER=mock` (ngoài `gemini` / `openai`) để nhóm vẫn có thể phát triển, chạy kiểm thử tự động và demo ổn định kể cả khi chưa cấu hình API Key.
