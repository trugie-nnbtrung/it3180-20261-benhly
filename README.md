# 🏥 CPAS — Hệ thống Quản lý và Phân tích Dữ liệu Bệnh lý tại Bệnh viện

> Đồ án môn **Nhập môn Công nghệ phần mềm (IT3180)** — Học kỳ 2026.1 — Mã lớp `172879` — **GVHD: Nguyễn Nhất Hải** — **Nhóm 4** — Đại học Bách khoa Hà Nội (HUST)

Ứng dụng web nội bộ bệnh viện phục vụ quản lý toàn diện hồ sơ bệnh lý và phân tích dữ liệu lâm sàng: quản lý hồ sơ bệnh nhân, tiền sử bệnh nền & cảnh báo dị ứng, tiếp đón & quản lý đợt khám/điều trị, chỉ số sinh tồn, kết quả cận lâm sàng, chẩn đoán chuẩn **ICD-10**, phác đồ điều trị/đơn thuốc, **Trợ lý AI hỗ trợ quyết định lâm sàng** (ẩn danh PII tự động), Dashboard phân tích bệnh lý xuất **CSV**, phân quyền **RBAC** 4 vai trò và nhật ký truy cập **Audit Log**.

---

## 📑 Mục lục

- [Kiến trúc tổng quan](#-kiến-trúc-tổng-quan)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Tính năng theo module](#-tính-năng-theo-module)
- [Tài liệu đồ án](#-tài-liệu-đồ-án)
- [Yêu cầu môi trường](#-yêu-cầu-môi-trường)
- [Cài đặt & chạy](#-cài-đặt--chạy)
- [Kiểm thử tự động](#-kiểm-thử-tự-động)
- [Tài khoản mẫu](#-tài-khoản-mẫu)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Quy ước API](#-quy-ước-api)
- [Phân quyền](#-phân-quyền)
- [Thành viên nhóm](#-thành-viên-nhóm)

---

## 🏗 Kiến trúc tổng quan

Dự án áp dụng kiến trúc 3 tầng tách biệt giữa Frontend, Backend API và Tầng dữ liệu / AI, giao tiếp qua REST API:

```
┌───────────────────────────┐       REST / JSON        ┌─────────────────────────────┐
│  Frontend (Next.js 15)    │ ───────────────────────▶ │  Backend (FastAPI · Python) │
│  React 19 · port 3000     │ ◀─────────────────────── │  port 8000 · /api/v1        │
└───────────────────────────┘    JWT Bearer Token      └──────┬───────────────┬──────┘
                                                              │               │
                                             SQLAlchemy ORM   │               │ PII Anonymizer
                                                              ▼               ▼
                                               ┌──────────────────┐   ┌────────────────────┐
                                               │ PostgreSQL /     │   │ LLM API            │
                                               │ SQLite (Dev)     │   │ (Gemini / OpenAI / │
                                               └──────────────────┘   │  Mock Provider)    │
                                                                      └────────────────────┘
```

- **Backend** chạy ở cổng **8000**, mọi endpoint nằm dưới tiền tố `/api/v1` (Swagger UI tự động tại `/docs`).
- **Frontend** chạy ở cổng **3000** (Next.js App Router), CORS đã được cấu hình cho phép từ Backend.
- Xác thực bằng **JWT Bearer Token** (mật khẩu băm `PBKDF2-SHA256`), hỗ trợ 4 vai trò nội bộ: `ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`.
- Mọi yêu cầu gửi tới **LLM API** đều đi qua tầng **PII Anonymizer** phía Backend (loại bỏ họ tên, SĐT, CCCD, địa chỉ, mã bệnh nhân) và tuân thủ nguyên tắc **Human-in-the-loop** (AI chỉ đưa ra gợi ý tham khảo, bác sĩ là người kiểm chứng và xác nhận).

---

## 🛠 Công nghệ sử dụng

### Backend
- **Python 3.11+** + **FastAPI** + **Uvicorn**
- **SQLAlchemy 2.0** (ORM) + **PostgreSQL 16** *(hoặc SQLite cục bộ chạy ngay không cần cài DB)*
- **Pydantic v2** + **pydantic-settings** (validate DTO & Structured Output)
- **PyJWT** + **PBKDF2-SHA256** (xác thực JWT & phân quyền RBAC)
- **HTTPX** (async client gọi Gemini API / OpenAI API với cơ chế timeout & fallback)
- **unittest** + **FastAPI TestClient** (kiểm thử tích hợp tự động)

### Frontend
- **Next.js 15** (App Router) + **React 19** + **TypeScript 5**
- **Tailwind CSS v3** (giao diện y tế tối ưu, sidebar cố định)
- **Recharts** (biểu đồ đường, biểu đồ cột phân tích bệnh lý)
- **Lucide React** (bộ icon chuẩn)

---

## ✨ Tính năng theo module

| # | Module | Tính năng chính |
|---|--------|-----------------|
| 1 | **Trang giới thiệu & Xác thực** | Landing Page giới thiệu sản phẩm & đội ngũ; đăng nhập JWT, ẩn/hiện mật khẩu, nút đăng nhập nhanh 4 vai trò demo |
| 2 | **Hồ sơ Bệnh nhân (EMR)** | CRUD hồ sơ hành chính, bệnh nền mãn tính, quản lý cảnh báo dị ứng (thêm/xóa), bộ lọc đa tiêu chí (từ khóa, giới tính, nhóm máu, độ tuổi, bệnh nền, tác nhân dị ứng) & **Dòng thời gian bệnh lý (Medical Timeline)** |
| 3 | **Đợt khám & Điều trị** | Mở đợt khám ngoại trú/nội trú, lọc theo trạng thái (`WAITING`, `IN_PROGRESS`, `COMPLETED`, `DISCHARGED`), ghi nhận chỉ số sinh tồn (tự tính **BMI** & cảnh báo sốt cao/SpO2 thấp/HA cao), nhập kết quả xét nghiệm (cờ `NORMAL`/`LOW`/`HIGH`/`CRITICAL`) |
| 4 | **Chẩn đoán & Phác đồ** | Gắn/xóa chẩn đoán theo danh mục chuẩn **ICD-10**, kê phác đồ điều trị & đơn thuốc, hoàn tất/xuất viện đợt khám |
| 5 | **Trợ lý AI Lâm sàng** | **Tóm tắt hồ sơ bệnh án** đa lượt khám; **Gợi ý chẩn đoán phân biệt ICD-10**, xét nghiệm nên chỉ định, hướng phác đồ & cảnh báo dị ứng; áp dụng mã ICD-10 1 chạm; đánh giá phản hồi bác sĩ (`HELPFUL`/`NOT_HELPFUL`) & xem lịch sử tương tác AI |
| 6 | **Phân tích & Báo cáo** | KPI tổng quan (lượt khám, tỷ lệ ca nặng/nguy kịch, thời gian nằm viện TB **ALOS**, tỷ lệ tái khám 30 ngày), biểu đồ xu hướng theo tháng, Top 10 mã bệnh ICD-10, phân bố theo khoa & nhóm tuổi, lọc đa chiều và **xuất báo cáo CSV** |
| 7 | **Quản trị Hệ thống** | CRUD đầy đủ + chỉnh sửa trực tiếp (inline) + bộ lọc nhỏ cho **Tài khoản nhân viên** (tạo/sửa/khóa/mở/xóa), **Danh mục Khoa/Phòng** và **Danh mục mã ICD-10** có kiểm tra ràng buộc dữ liệu |
| 8 | **Bảo mật & Audit Log** | Phân quyền RBAC ở mọi endpoint, kiểm chứng ẩn danh PII trước khi gọi AI và tự động ghi nhật ký truy cập (**Audit Log**) cho mọi thao tác nhạy cảm |

---

## 📚 Tài liệu đồ án

Toàn bộ tài liệu phân tích, thiết kế và kiểm thử theo quy trình Công nghệ phần mềm được lưu trong thư mục `docs/`:

- [`docs/01-SRS.md`](docs/01-SRS.md) — Đặc tả yêu cầu phần mềm (SRS), ma trận RBAC, quy trình nghiệp vụ & phân công nhóm 5 thành viên
- [`docs/02-System-Design.md`](docs/02-System-Design.md) — Kiến trúc tổng thể, Use Case, ERD 13 bảng PostgreSQL, Sequence Diagram luồng AI & đặc tả REST API
- [`docs/03-Test-Plan.md`](docs/03-Test-Plan.md) — Kế hoạch kiểm thử và bảng 11 ca kiểm thử (Test Cases) ánh xạ theo yêu cầu `FR-*` / `NFR-*`
- [`docs/04-Final-Report.md`](docs/04-Final-Report.md) / [`docs/04-Final-Report.docx`](docs/04-Final-Report.docx) — **Báo cáo tổng kết đồ án học phần IT3180** (bản Markdown & bản Microsoft Word chuẩn học thuật HUST)

---

## 📋 Yêu cầu môi trường

| Thành phần | Phiên bản |
|------------|-----------|
| Python | **≥ 3.11** |
| Node.js | **≥ 20** |
| PostgreSQL / Docker | **PostgreSQL 16** *(Tuỳ chọn — mặc định dùng SQLite cục bộ chạy ngay)* |

---

## 🚀 Cài đặt & chạy

### 1. Chạy Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

> Khi khởi động lần đầu, Backend tự động tạo 13 bảng CSDL và **tự seed** dữ liệu mẫu (5 khoa, 12 mã ICD-10, 5 tài khoản nhân viên, 15 bệnh nhân, 42 đợt khám phân bố trong 6 tháng).
>
> - API sẵn sàng tại: **http://127.0.0.1:8000**
> - Tài liệu Swagger UI: **http://127.0.0.1:8000/docs**

### 2. Chạy Frontend (Next.js)

```powershell
cd frontend
npm.cmd install        # hoặc: npm install (Linux/macOS)
npm.cmd run dev        # hoặc: npm run dev
```

Mở trình duyệt tại **http://localhost:3000**.

### 3. (Tuỳ chọn) Chạy với PostgreSQL & LLM API thật (Gemini / OpenAI)

1. Khởi chạy PostgreSQL 16 bằng Docker Compose:
   ```powershell
   docker compose up -d db
   ```
2. Tạo file `backend/.env` từ [`backend/.env.example`](backend/.env.example) và cấu hình:
   ```env
   DATABASE_URL=postgresql+psycopg://cpas:cpas_password@localhost:5432/cpas_db

   # Chọn chế độ AI: mock (mặc định) | gemini | openai
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_gemini_api_key
   ```
3. Cài driver PostgreSQL (nếu chuyển sang PostgreSQL): `.\.venv\Scripts\python.exe -m pip install "psycopg[binary]"`, sau đó khởi động lại Backend.

---

## 🧪 Kiểm thử tự động

Chạy bộ 6 nhóm kiểm thử tích hợp Backend (Auth, RBAC 4 vai trò, Bệnh nhân/Dị ứng/Timeline, Luồng khám + cảnh báo sinh hiệu, **kiểm chứng ẩn danh PII**, Analytics & xuất CSV):

```powershell
backend\.venv\Scripts\python.exe backend\tests\test_api.py
```

Kiểm chứng biên dịch & kiểu tĩnh TypeScript cho Frontend:

```powershell
npm.cmd --prefix frontend run build
```

---

## 🔑 Tài khoản mẫu

Hệ thống tự seed 4 vai trò mẫu (có sẵn nút **Đăng nhập nhanh** tại `/login`):

| Vai trò | Email | Mật khẩu | Ghi chú |
|---------|-------|----------|---------|
| **Bác sĩ (`DOCTOR`)** | `doctor@hospital.vn` | `doctor123` | Khám bệnh, chẩn đoán ICD-10, kê phác đồ & Trợ lý AI |
| **Điều dưỡng (`NURSE`)** | `nurse@hospital.vn` | `nurse123` | Tiếp đón bệnh nhân, quản lý dị ứng, sinh hiệu & xét nghiệm |
| **Phân tích (`ANALYST`)** | `analyst@hospital.vn` | `analyst123` | Dashboard phân tích bệnh lý toàn viện & xuất CSV |
| **Quản trị (`ADMIN`)** | `admin@hospital.vn` | `admin123` | Quản lý tài khoản, khoa, ICD-10 & xem Audit Log |

---

## 📂 Cấu trúc thư mục

```
it3180-20261-benhly/
├── docker-compose.yml             # Cấu hình PostgreSQL 16
├── docs/                          # Tài liệu đồ án CNPM
│   ├── 01-SRS.md                  # Đặc tả yêu cầu phần mềm
│   ├── 02-System-Design.md        # Thiết kế kiến trúc, Use Case, ERD, API
│   ├── 03-Test-Plan.md            # Kế hoạch & bộ ca kiểm thử
│   ├── 04-Final-Report.md         # Báo cáo tổng kết đồ án học phần IT3180 (Markdown)
│   └── 04-Final-Report.docx       # Báo cáo tổng kết đồ án học phần IT3180 (Word)
│
├── backend/                       # FastAPI Backend
│   ├── requirements.txt
│   ├── .env.example
│   ├── app/
│   │   ├── main.py                # Khởi tạo FastAPI, CORS, lifespan seed DB
│   │   ├── config.py              # Cấu hình biến môi trường (Pydantic Settings)
│   │   ├── database.py            # SQLAlchemy engine & SessionLocal
│   │   ├── models.py              # 13 bảng thực thể CSDL quan hệ
│   │   ├── schemas.py             # Pydantic DTO Request/Response
│   │   ├── security.py            # PBKDF2-SHA256, JWT & RBAC (require_roles)
│   │   ├── seed.py                # Sinh dữ liệu bệnh lý giả lập tự động
│   │   ├── routers/               # REST API: auth, admin, patients, encounters, ai, analytics
│   │   └── services/              # ai_service.py (PII Anonymizer + LLM), audit.py
│   └── tests/
│       └── test_api.py            # Bộ kiểm thử tích hợp tự động (6 nhóm test)
│
└── frontend/                      # Next.js 15 + React 19 + TypeScript
    ├── package.json
    ├── next.config.ts
    └── src/
        ├── lib/api.ts             # HTTP client tự động đính kèm JWT & xử lý lỗi
        ├── components/AppShell.tsx # Layout + Sidebar cố định phân quyền theo vai trò
        └── app/
            ├── page.tsx           # Landing Page giới thiệu sản phẩm & thành viên
            ├── login/page.tsx     # Đăng nhập + ẩn/hiện mật khẩu + 4 nút demo nhanh
            ├── patients/page.tsx  # Hồ sơ bệnh nhân + Bộ lọc đa tiêu chí + Timeline & Dị ứng
            ├── encounters/        # Danh sách đợt khám & Chi tiết khám lâm sàng + Trợ lý AI
            ├── analytics/page.tsx # Dashboard biểu đồ Recharts & xuất báo cáo CSV
            └── admin/page.tsx     # Quản trị Users, Khoa, ICD-10 (CRUD + lọc) & Audit Log
```

---

## 🔌 Quy ước API

- **Base path:** `http://127.0.0.1:8000/api/v1` (Swagger Docs tại `/docs`)
- **Xác thực:** Gắn header `Authorization: Bearer <access_token>` (Frontend tự động đính kèm qua `apiFetch`).
- **Định dạng dữ liệu:** JSON chuẩn hóa bằng Pydantic v2 (riêng `/analytics/export` trả `text/csv` có UTF-8 BOM để mở trực tiếp bằng Excel không lỗi font tiếng Việt).
- **Mã lỗi thường gặp:**
  - `400 Bad Request` — Dữ liệu vi phạm nghiệp vụ hoặc ràng buộc khóa ngoại
  - `401 Unauthorized` — Thiếu token hoặc phiên đăng nhập hết hạn
  - `403 Forbidden` — Vai trò hiện tại không có quyền truy cập
  - `404 Not Found` — Không tìm thấy bản ghi
  - `422 Unprocessable Entity` — Sai định dạng đầu vào Pydantic
  - `503 Service Unavailable` — LLM API bên ngoài tạm gián đoạn (graceful fallback)

---

## 🔐 Phân quyền

| Vai trò | Quyền hạn chính |
|---------|-----------------|
| **ADMIN** | Quản lý tài khoản nhân viên (CRUD, khóa/mở), danh mục Khoa/Phòng, danh mục ICD-10, xem danh sách bệnh nhân & đợt khám, xem Dashboard và giám sát **Audit Log** |
| **NURSE** | Tiếp nhận & quản lý hồ sơ bệnh nhân, bệnh nền, dị ứng, xem Timeline, mở đợt khám, ghi nhận chỉ số sinh tồn & kết quả xét nghiệm |
| **DOCTOR** | Toàn bộ quyền khám lâm sàng, xem Timeline, gọi **Trợ lý AI** (tóm tắt & gợi ý), thêm/xóa chẩn đoán ICD-10, lập phác đồ/đơn thuốc, hoàn tất đợt khám & xem Dashboard |
| **ANALYST** | Truy cập Dashboard phân tích dữ liệu bệnh lý toàn viện theo bộ lọc khoa/thời gian và xuất báo cáo CSV *(không truy cập PII bệnh nhân chi tiết)* |

Phân quyền được kiểm soát ở **2 tầng**: Dependency `require_roles(...)` ở mọi endpoint Backend và ẩn/hiện menu + nút thao tác theo vai trò trên Frontend.

---

## 👥 Thành viên nhóm

> **Nhóm 4** — Học phần **IT3180 (Nhập môn Công nghệ phần mềm)** — Học kỳ 2026.1 — Mã lớp `172879` — **GVHD: Nguyễn Nhất Hải** — Đại học Bách khoa Hà Nội

| STT | MSSV | Họ và tên | Email |
|-----|------|-----------|-------|
| 1 | `202416528` | Trần Long Khánh | `Khanh.TL2416528@sis.hust.edu.vn` |
| 2 | `202416381` | Dương Phương Tú | `Tu.DP2416381@sis.hust.edu.vn` |
| 3 | `202416374` | Nguyễn Ngọc Bảo Trung | `Trung.NNB2416374@sis.hust.edu.vn` |
| 4 | `202416572` | Đặng Xuân Nam | `Nam.dx2416572@sis.hust.edu.vn` |
| 5 | `202416164` | Lê Minh Đức | `Duc.LM2416164@sis.hust.edu.vn` |

---

<p align="center">
  <i>Đồ án môn Nhập môn Công nghệ phần mềm (IT3180 · Lớp 172879 · HK 2026.1 · GVHD: Nguyễn Nhất Hải · Nhóm 4) — Đại học Bách khoa Hà Nội</i>
</p>
