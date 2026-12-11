# CPAS — Hệ thống Quản lý và Phân tích Dữ liệu Bệnh lý (IT3180)

Hệ thống nội bộ bệnh viện cho học phần **Công nghệ phần mềm (IT3180)**, xây dựng bằng **Next.js (TypeScript) + FastAPI (Python) + PostgreSQL**, tích hợp **Trợ lý AI hỗ trợ lâm sàng (Gemini / OpenAI API)** với cơ chế ẩn danh PII và kiểm soát Human-in-the-loop.

## Tài liệu đồ án
* [01-SRS.md](./docs/01-SRS.md) — Đặc tả yêu cầu phần mềm (SRS) & phân công nhóm 5 thành viên
* [02-System-Design.md](./docs/02-System-Design.md) — Kiến trúc, Use Case, ERD, Sequence Diagram & đặc tả REST API

## Tài khoản Demo (tự động khởi tạo khi chạy lần đầu)
| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| Bác sĩ (Khám bệnh + Trợ lý AI) | `doctor@hospital.vn` | `doctor123` |
| Điều dưỡng (Tiếp đón, sinh hiệu, xét nghiệm) | `nurse@hospital.vn` | `nurse123` |
| Chuyên viên phân tích (Dashboard + CSV) | `analyst@hospital.vn` | `analyst123` |
| Quản trị viên (Users, Audit Log) | `admin@hospital.vn` | `admin123` |

## Hướng dẫn chạy nhanh

### 1. Chạy Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
* Mặc định dùng SQLite cục bộ (`cpas_dev.db`) để chạy ngay không cần cài PostgreSQL.
* Khi chạy với **PostgreSQL** (`docker compose up -d db`), tạo file `backend/.env` từ `backend/.env.example` và đặt `DATABASE_URL=postgresql+psycopg://cpas:cpas_password@localhost:5432/cpas_db`.
* Để dùng **Gemini / OpenAI API thật**, đặt `AI_PROVIDER=gemini` kèm `GEMINI_API_KEY=...` (hoặc `AI_PROVIDER=openai` kèm `OPENAI_API_KEY=...`) trong `backend/.env`. Mặc định `AI_PROVIDER=mock` hoạt động ổn định cho demo & kiểm thử.
* Tài liệu Swagger API tự động tại: `http://127.0.0.1:8000/docs`

### 2. Chạy Frontend (Next.js)
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Truy cập giao diện tại: `http://localhost:3000`
