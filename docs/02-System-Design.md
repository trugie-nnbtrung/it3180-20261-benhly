# TÀI LIỆU MÔ TẢ THIẾT KẾ PHẦN MỀM
## (Software Design Description – SDD)

**Dự án:** Hệ thống Quản lý và Phân tích Dữ liệu Bệnh lý tại Bệnh viện (**CPAS** – Clinical Pathology & Analytics System)  
**Phiên bản tài liệu:** v1.2 (rà soát đồng bộ 100% với mã nguồn hiện tại: Backend `FastAPI` gồm 6 router, 2 service, 13 bảng/Entity chuẩn hóa, 4 vai trò nội bộ `ADMIN`/`NURSE`/`DOCTOR`/`ANALYST`, tầng AI ẩn danh PII hỗ trợ `mock`/`gemini`/`openai`, bộ lọc bệnh nhân đa tiêu chí, quản trị CRUD + lọc inline và Audit Log; Frontend `Next.js 15` gồm 7 màn hình + Landing Page giới thiệu sản phẩm)  
**Môn học:** Nhập môn Công nghệ phần mềm (IT3180) — Học kỳ 2026.1 — Mã lớp `172879` — **Nhóm 4**  
**Đơn vị:** Đại học Bách khoa Hà Nội (HUST)

---

## MỤC LỤC

1. [Tổng quan](#1-tổng-quan)
2. [Định nghĩa và thuật ngữ](#2-định-nghĩa-và-thuật-ngữ)
3. [Phân tích yêu cầu](#3-phân-tích-yêu-cầu)
4. [Use case](#4-use-case)
5. [Thiết kế kiến trúc](#5-thiết-kế-kiến-trúc)
6. [Thiết kế lớp](#6-thiết-kế-lớp)
7. [Thiết kế cơ sở dữ liệu](#7-thiết-kế-cơ-sở-dữ-liệu)
8. [Thiết kế giao diện](#8-thiết-kế-giao-diện)
9. [Activity diagram](#9-activity-diagram)
10. [Sequence diagram](#10-sequence-diagram)
11. [Thiết kế bảo mật](#11-thiết-kế-bảo-mật)
12. [Kết luận](#12-kết-luận)

---

## 1. TỔNG QUAN

### 1.1 Phạm vi hệ thống

Phần mềm **Quản lý và Phân tích Dữ liệu Bệnh lý (CPAS)** là hệ thống web **nội bộ bệnh viện** giúp số hóa quy trình lưu trữ hồ sơ bệnh án điện tử (EMR), chuẩn hóa chẩn đoán theo danh mục quốc tế **ICD-10**, tích hợp **Trợ lý AI hỗ trợ quyết định lâm sàng (CDS)** và cung cấp bảng điều khiển phân tích dữ liệu bệnh lý cho ban lãnh đạo nhằm nâng cao chất lượng khám chữa bệnh và tối ưu chi phí vận hành.

**Trong phạm vi (In-scope):**
- Trang giới thiệu tổng quan sản phẩm & nhóm thực hiện; đăng nhập nội bộ phân quyền 4 vai trò (`ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`).
- Quản lý hồ sơ hành chính bệnh nhân, tiền sử bệnh nền mãn tính, quản lý cảnh báo dị ứng thuốc/thực phẩm, lọc đa tiêu chí và xem dòng thời gian bệnh lý (Medical Timeline).
- Quản lý toàn bộ vòng đời đợt khám ngoại trú/nội trú: mở đợt khám, ghi nhận chỉ số sinh tồn (tự tính BMI và cảnh báo bất thường), nhập kết quả xét nghiệm cận lâm sàng, thêm/xóa chẩn đoán theo mã ICD-10, lập phác đồ điều trị & đơn thuốc, hoàn tất/xuất viện.
- Tích hợp **Trợ lý AI hỗ trợ lâm sàng** qua Backend: tóm tắt hồ sơ bệnh án đa lượt khám, gợi ý chẩn đoán phân biệt ICD-10, gợi ý xét nghiệm bổ sung, hướng phác đồ tham khảo, cảnh báo dị ứng/sinh hiệu; áp dụng mã chẩn đoán 1 chạm, đánh giá phản hồi bác sĩ và lưu lịch sử tương tác AI.
- Phân tích & trực quan hóa dữ liệu bệnh lý: KPI tổng quan (tổng lượt khám, tỷ lệ ca nặng/nguy kịch, thời gian nằm viện trung bình ALOS, tỷ lệ tái khám 30 ngày), biểu đồ xu hướng theo tháng, Top 10 mã bệnh ICD-10, phân bố theo khoa & nhóm tuổi, lọc đa chiều và xuất báo cáo CSV.
- Quản trị hệ thống nội bộ: CRUD + tìm kiếm/lọc trực tiếp cho tài khoản nhân viên (tạo/sửa/khóa/mở/xóa), danh mục Khoa/Phòng và danh mục mã bệnh ICD-10; tự động ghi nhật ký truy cập (**Audit Log**).

**Ngoài phạm vi (Out-of-scope):**
- Cổng thông tin dành cho bệnh nhân tự đăng ký, đặt lịch khám hoặc xem bệnh án từ xa.
- Thanh toán viện phí, bảo hiểm y tế (BHYT) và quản lý kho dược phẩm.
- Kết nối trực tiếp thiết bị xét nghiệm / chẩn đoán hình ảnh chuẩn DICOM/HL7 thực tế.
- AI **không** tự động kê đơn hay chốt chẩn đoán thay bác sĩ (bắt buộc tuân thủ nguyên tắc *Human-in-the-loop*).

### 1.2 Mục đích tài liệu

Tài liệu SDD đặc tả chi tiết thiết kế kỹ thuật của hệ thống CPAS, dùng làm:
- Cơ sở chuyển giao giữa giai đoạn phân tích yêu cầu ([01-SRS.md](./01-SRS.md)) và giai đoạn hiện thực mã nguồn.
- Tài liệu hướng dẫn thống nhất cho 5 thành viên về kiến trúc, mô hình lớp, lược đồ CSDL, REST API và giao diện.
- Căn cứ cho kiểm thử hệ thống ([03-Test-Plan.md](./03-Test-Plan.md)) và nghiệm thu đồ án học phần IT3180.

### 1.3 Đối tượng sử dụng tài liệu

| Đối tượng | Cách sử dụng |
|---|---|
| Giảng viên hướng dẫn / Hội đồng chấm | Đánh giá tính đầy đủ, nhất quán giữa phân tích, thiết kế và mã nguồn |
| Lập trình viên Backend | Triển khai router, service, ORM model, RBAC, PII Anonymizer & LLM client |
| Lập trình viên Frontend | Xây dựng các trang Next.js App Router, form nghiệp vụ và biểu đồ Recharts |
| Người thiết kế CSDL | Quản lý 13 bảng PostgreSQL/SQLite, khóa ngoại và các index phân tích |
| Kiểm thử viên (QA) | Đối chiếu kịch bản kiểm thử tự động và kiểm thử giao diện end-to-end |

### 1.4 Các bên liên quan

- **Ban lãnh đạo / Bộ phận phân tích bệnh viện:** khai thác Dashboard thống kê xu hướng bệnh lý và báo cáo chất lượng điều trị.
- **Bác sĩ điều trị:** sử dụng hồ sơ bệnh án điện tử và Trợ lý AI để rút ngắn thời gian tra cứu, giảm sai sót bỏ sót dị ứng.
- **Điều dưỡng / Nhân viên tiếp đón:** tiếp nhận bệnh nhân, cập nhật sinh hiệu và kết quả cận lâm sàng.
- **Quản trị viên hệ thống:** vận hành tài khoản, danh mục khoa/ICD-10 và kiểm soát nhật ký truy cập.
- **Nhóm phát triển (Nhóm 4 – IT3180):** thiết kế, xây dựng, kiểm thử và bảo trì phần mềm.

### 1.5 Công nghệ sử dụng

| Tầng | Công nghệ |
|---|---|
| Frontend | **Next.js 15** (App Router) + **React 19** + **TypeScript 5** + **Tailwind CSS 3** + **Recharts 2** + **Lucide React** |
| Backend | **Python 3.11+** + **FastAPI** + **Uvicorn** + **SQLAlchemy 2.0** + **Pydantic v2** (`pydantic-settings`) |
| Giao tiếp | **REST API** (JSON over HTTP, OpenAPI/Swagger tự động tại `/docs`) |
| CSDL | **PostgreSQL 16** (Docker Compose) / **SQLite** (môi trường phát triển cục bộ không cần cài DB) |
| Bảo mật | **JWT** (`PyJWT`, thuật toán HS256) + **PBKDF2-SHA256** (120.000 vòng lặp) + **RBAC** + **PII Anonymizer** |
| Tích hợp AI | **HTTPX Async Client** gọi **Gemini API** / **OpenAI API** (JSON Structured Output) kèm chế độ **Mock** dự phòng |
| Kiểm thử | Python `unittest` + `FastAPI TestClient` (Backend) và `tsc --noEmit` / `next build` (Frontend) |
| Quản lý mã nguồn | Git + GitHub (`it3180-20261-benhly`) |
| Cổng chạy mặc định | Backend: **8000** (`/api/v1`) · Frontend: **3000** |

---

## 2. ĐỊNH NGHĨA VÀ THUẬT NGỮ

### 2.1 Thuật ngữ nghiệp vụ y tế

| Thuật ngữ | Định nghĩa |
|---|---|
| **EMR (Electronic Medical Record)** | Hồ sơ bệnh án điện tử lưu trữ lịch sử khám và điều trị của bệnh nhân trong nội bộ bệnh viện |
| **ICD-10** | Bảng phân loại bệnh quốc tế lần thứ 10 (International Classification of Diseases, 10th Revision) dùng chuẩn hóa mã bệnh |
| **Encounter (Đợt khám/điều trị)** | Một lượt khám ngoại trú (`OUTPATIENT`) hoặc đợt nằm viện nội trú (`INPATIENT`) của bệnh nhân |
| **Vital Signs (Chỉ số sinh tồn)** | Mạch, nhiệt độ, huyết áp tâm thu/tâm trương, nhịp thở, SpO2, chiều cao, cân nặng, BMI |
| **Lab Results (Cận lâm sàng)** | Kết quả xét nghiệm sinh hóa, huyết học, vi sinh kèm khoảng tham chiếu và cờ bất thường (`NORMAL`, `LOW`, `HIGH`, `CRITICAL`) |
| **Medical Timeline** | Trục thời gian tổng hợp toàn bộ lịch sử đợt khám, chẩn đoán, xét nghiệm bất thường và đơn thuốc của bệnh nhân |
| **CDS (Clinical Decision Support)** | Hệ thống hỗ trợ ra quyết định lâm sàng cho bác sĩ |
| **ALOS (Average Length of Stay)** | Thời gian nằm viện trung bình (tính theo ngày) của các ca điều trị nội trú đã xuất viện |
| **Tái khám 30 ngày (30-day Readmission)** | Tỷ lệ bệnh nhân quay lại khám/nhập viện trong vòng 30 ngày kể từ lần khám trước |

### 2.2 Thuật ngữ kỹ thuật

| Thuật ngữ | Định nghĩa |
|---|---|
| **App Router** | Cơ chế định tuyến dựa trên thư mục của Next.js 15 |
| **REST API** | Giao diện lập trình theo kiến trúc REST, trao đổi dữ liệu JSON qua HTTP |
| **Router (FastAPI)** | Tầng tiếp nhận HTTP request, validate đầu vào qua Pydantic và kiểm tra quyền |
| **Service** | Tầng xử lý logic nghiệp vụ chuyên biệt (`ai_service.py`, `audit.py`) |
| **ORM Model** | Lớp Python kế thừa `SQLAlchemy DeclarativeBase` ánh xạ 1-1 sang bảng CSDL |
| **Schema (DTO)** | Lớp Pydantic v2 kiểm tra dữ liệu đầu vào và chuẩn hóa JSON trả về (ẩn `password_hash`) |
| **Structured Output** | Cơ chế buộc LLM trả kết quả JSON tuân theo lược đồ định nghĩa sẵn |

### 2.3 Thuật ngữ bảo mật & AI

| Thuật ngữ | Định nghĩa |
|---|---|
| **JWT** | JSON Web Token — chuỗi mã hóa ký số xác thực phiên làm việc (`sub`, `role`, `iat`, `exp`) |
| **PBKDF2-SHA256** | Hàm dẫn xuất khóa kèm salt ngẫu nhiên 16 byte và 120.000 vòng băm để lưu mật khẩu an toàn |
| **RBAC** | Role-Based Access Control — kiểm soát truy cập dựa trên 4 vai trò nội bộ |
| **PII (Personally Identifiable Information)** | Thông tin định danh cá nhân (họ tên, mã BN, số CCCD, SĐT, địa chỉ) |
| **PII Anonymizer** | Bộ lọc tại Backend loại bỏ hoàn toàn PII trước khi gửi ngữ cảnh lâm sàng sang LLM API |
| **Human-in-the-loop** | Nguyên tắc con người kiểm soát cuối cùng — AI chỉ gợi ý tham khảo, bác sĩ kiểm chứng và xác nhận |
| **Audit Log** | Nhật ký lưu vết mọi thao tác quan trọng đối với hồ sơ bệnh án và quản trị hệ thống |

---

## 3. PHÂN TÍCH YÊU CẦU

### 3.1 Actor của hệ thống

Hệ thống tập trung cho nội bộ bệnh viện với đúng **4 actor**:

| Actor | Mã vai trò | Mô tả & Quyền hạn chính |
|---|---|---|
| **Quản trị viên** | `ADMIN` | Quản trị tài khoản nhân viên (tạo/sửa/khóa/mở/xóa), danh mục Khoa/Phòng, danh mục ICD-10; xem danh sách bệnh nhân, đợt khám, Dashboard phân tích & xuất CSV; giám sát Audit Log |
| **Điều dưỡng / Tiếp đón** | `NURSE` | Quản lý hồ sơ hành chính bệnh nhân, bệnh nền, dị ứng; xem Timeline; mở đợt khám; ghi nhận chỉ số sinh tồn và kết quả xét nghiệm cận lâm sàng |
| **Bác sĩ** | `DOCTOR` | Toàn bộ nghiệp vụ khám lâm sàng: xem hồ sơ & Timeline, nhập sinh hiệu/xét nghiệm, thêm/xóa chẩn đoán ICD-10, lập phác đồ/đơn thuốc, hoàn tất đợt khám, sử dụng **Trợ lý AI** & đánh giá phản hồi, xem Dashboard |
| **Chuyên viên phân tích** | `ANALYST` | Truy cập Dashboard phân tích dữ liệu bệnh lý toàn viện theo khoa/thời gian và xuất báo cáo CSV *(không truy cập danh sách PII bệnh nhân chi tiết)* |

*(Trang giới thiệu sản phẩm `/`, màn hình đăng nhập `/login`, API `POST /api/v1/auth/login` và `GET /health` là các tuyến công khai không yêu cầu JWT).*

### 3.2 Danh sách module chức năng

Hệ thống được tổ chức thành **7 module**:

```
CPAS — Hệ thống Quản lý và Phân tích Dữ liệu Bệnh lý
├── M1. Trang giới thiệu, Xác thực & Phân quyền
│   ├── F1.1 Trang giới thiệu sản phẩm & thông tin nhóm (Landing Page)
│   ├── F1.2 Đăng nhập JWT (hỗ trợ ẩn/hiện mật khẩu & 4 nút demo nhanh)
│   ├── F1.3 Kiểm soát phiên làm việc & Đăng xuất
│   └── F1.4 Kiểm soát phân quyền RBAC 2 tầng (Backend + Frontend)
├── M2. Quản trị Hệ thống & Danh mục chuẩn
│   ├── F2.1 CRUD tài khoản nhân viên, lọc theo tên/email/vai trò/trạng thái, khóa/mở khóa
│   ├── F2.2 CRUD danh mục Khoa/Phòng & lọc nhanh (chặn xóa khi còn dữ liệu liên kết)
│   └── F2.3 CRUD danh mục mã bệnh chuẩn ICD-10 & lọc theo từ khóa/nhóm bệnh
├── M3. Quản lý Hồ sơ Bệnh nhân (EMR Core)
│   ├── F3.1 Tạo & cập nhật hồ sơ hành chính, nhóm máu, danh sách bệnh nền mãn tính
│   ├── F3.2 Quản lý cảnh báo dị ứng thuốc/thực phẩm (thêm/xóa, phân mức MILD/MODERATE/SEVERE)
│   ├── F3.3 Lọc hồ sơ bệnh nhân đa tiêu chí (từ khóa, giới tính, nhóm máu, độ tuổi, bệnh nền, dị ứng)
│   └── F3.4 Xem Dòng thời gian bệnh lý (Medical Timeline) của bệnh nhân
├── M4. Quản lý Đợt khám & Điều trị Lâm sàng
│   ├── F4.1 Mở đợt khám ngoại trú/nội trú, lọc theo trạng thái & cập nhật trạng thái/xuất viện
│   ├── F4.2 Ghi nhận chỉ số sinh tồn (tự tính BMI & cảnh báo sốt cao, SpO2 thấp, HA cao, mạch bất thường)
│   ├── F4.3 Nhập kết quả xét nghiệm cận lâm sàng kèm cờ bất thường (NORMAL/LOW/HIGH/CRITICAL)
│   ├── F4.4 Thêm / xóa chẩn đoán theo danh mục mã ICD-10
│   └── F4.5 Lập phác đồ điều trị & kê đơn thuốc chi tiết
├── M5. Trợ lý AI Hỗ trợ Quyết định Lâm sàng
│   ├── F5.1 Tự động ẩn danh PII trước khi xây dựng ngữ cảnh lâm sàng gửi LLM
│   ├── F5.2 Tóm tắt hồ sơ bệnh án đa lượt khám (Patient Summary)
│   ├── F5.3 Gợi ý chẩn đoán phân biệt ICD-10, xét nghiệm bổ sung, phác đồ & cảnh báo an toàn
│   ├── F5.4 Áp dụng nhanh mã ICD-10 gợi ý (bác sĩ kiểm chứng trước khi lưu)
│   └── F5.5 Lưu lịch sử tương tác AI & ghi nhận đánh giá của bác sĩ (HELPFUL / NOT_HELPFUL)
├── M6. Phân tích Dữ liệu Bệnh lý & Báo cáo
│   ├── F6.1 KPI tổng quan (số ca, số bệnh nhân, tỷ lệ ca nặng, ALOS, tỷ lệ tái khám 30 ngày)
│   ├── F6.2 Biểu đồ xu hướng ca bệnh theo tháng (tổng số ca & ca nặng/nguy kịch)
│   ├── F6.3 Biểu đồ Top 10 mã bệnh ICD-10 phổ biến, phân bố theo Khoa & nhóm tuổi
│   └── F6.4 Bộ lọc theo Khoa/khoảng thời gian & xuất báo cáo CSV (UTF-8 BOM)
└── M7. Nhật ký Truy cập Hệ thống (Audit Log)
    ├── F7.1 Tự động ghi vết đăng nhập, xem/sửa bệnh án, gọi AI, xuất CSV & thao tác Admin
    └── F7.2 Tra cứu nhật ký truy cập mới nhất dành riêng cho Quản trị viên
```

### 3.3 Yêu cầu chức năng (Functional Requirements)

| Mã | Yêu cầu | Module |
|---|---|---|
| FR-01 | Người dùng đăng nhập bằng email + mật khẩu; hệ thống xác thực PBKDF2-SHA256 và cấp JWT | M1 |
| FR-02 | Mọi API được bảo vệ kiểm tra vai trò RBAC (`ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`) | M1 |
| FR-03 | Admin quản lý (tạo, sửa, khóa/mở khóa, xóa an toàn) tài khoản nhân viên, lọc theo tên/email/vai trò/trạng thái | M2 |
| FR-04 | Admin quản lý (tạo, sửa, xóa an toàn) danh mục Khoa/Phòng và danh mục mã bệnh ICD-10 kèm bộ lọc | M2 |
| FR-05 | Điều dưỡng/Bác sĩ tạo và cập nhật hồ sơ hành chính, nhóm máu và danh sách bệnh nền mãn tính của bệnh nhân | M3 |
| FR-06 | Điều dưỡng/Bác sĩ thêm/xóa thông tin dị ứng của bệnh nhân; banner cảnh báo đỏ hiển thị nổi bật khi khám | M3 |
| FR-07 | Tìm kiếm và lọc bệnh nhân kết hợp đa tiêu chí: từ khóa, giới tính, nhóm máu, nhóm tuổi, bệnh nền và dị ứng | M3 |
| FR-08 | Hiển thị dòng thời gian bệnh lý (Medical Timeline) gồm tất cả các đợt khám, chẩn đoán, số XN bất thường và thuốc | M3 |
| FR-09 | Tạo đợt khám ngoại trú/nội trú, lọc theo trạng thái và cập nhật trạng thái sang `COMPLETED`/`DISCHARGED` | M4 |
| FR-10 | Ghi nhận chỉ số sinh tồn; Backend tự tính BMI và trả danh sách cảnh báo khi vượt ngưỡng sinh lý | M4 |
| FR-11 | Ghi nhận kết quả xét nghiệm cận lâm sàng kèm khoảng tham chiếu và cờ bất thường | M4 |
| FR-12 | Bác sĩ thêm mới và xóa chẩn đoán theo mã ICD-10 trong đợt khám | M4 |
| FR-13 | Bác sĩ lập phác đồ điều trị kèm danh sách thuốc (liều dùng, tần suất, số ngày) | M4 |
| FR-14 | Bác sĩ yêu cầu AI tóm tắt lịch sử tối đa 6 đợt khám gần nhất của bệnh nhân | M5 |
| FR-15 | Bác sĩ yêu cầu AI gợi ý tối đa 3 chẩn đoán phân biệt ICD-10, xét nghiệm cần làm, hướng phác đồ và cảnh báo an toàn | M5 |
| FR-16 | Bác sĩ áp dụng 1 chạm mã ICD-10 gợi ý (sau khi kiểm chứng), xem lịch sử gọi AI và gửi phản hồi đánh giá | M5 |
| FR-17 | Dashboard hiển thị KPI tổng quan (số lượt khám, tỷ lệ nặng, ALOS, tái khám 30 ngày) và 4 biểu đồ trực quan | M6 |
| FR-18 | Lọc Dashboard theo Khoa và khoảng thời gian (30/90/180/365 ngày); xuất tệp CSV cho `ANALYST`/`ADMIN` | M6 |
| FR-19 | Hệ thống tự động ghi nhận Audit Log cho các thao tác nhạy cảm; Admin tra cứu lịch sử thao tác | M7 |

### 3.4 Yêu cầu phi chức năng (Non-Functional Requirements)

| Mã | Nhóm | Yêu cầu |
|---|---|---|
| NFR-01 | **Hiệu năng** | API CRUD phản hồi `< 500ms`; truy vấn Dashboard phân tích `< 2s`; gọi AI timeout tối đa `15s` |
| NFR-02 | **Bảo mật mật khẩu** | Mật khẩu băm bằng `PBKDF2-SHA256` (salt ngẫu nhiên 16 byte, 120.000 vòng), tuyệt đối không lưu plain text |
| NFR-03 | **Bảo mật phiên** | JWT ký `HS256` có thời hạn mặc định 480 phút (8 giờ — tương ứng 1 ca trực bệnh viện) |
| NFR-04 | **Ẩn danh PII** | Dữ liệu gửi sang LLM API (`anonymized_input`) **tuyệt đối không chứa** họ tên, mã BN, SĐT, CCCD, địa chỉ |
| NFR-05 | **Human-in-the-loop** | Mọi phản hồi AI đều kèm nhãn `disclaimer`; AI không tự ghi chẩn đoán hay đơn thuốc vào CSDL |
| NFR-06 | **Độ tin cậy (Fallback)** | Khi LLM API lỗi hoặc timeout, hệ thống trả HTTP `503` thân thiện, không làm gián đoạn quy trình khám bệnh; hỗ trợ chế độ `AI_PROVIDER=mock` |
| NFR-07 | **Toàn vẹn dữ liệu** | Không cho phép xóa Khoa đang có nhân viên/đợt khám, mã ICD-10 đã dùng trong chẩn đoán hoặc tài khoản đã gắn dữ liệu khám/AI |
| NFR-08 | **Khả dụng (UX)** | Giao diện tiếng Việt chuẩn UTF-8, thanh Sidebar cố định khi cuộn trang, phân màu rõ ràng cho mức độ nghiêm trọng và cảnh báo dị ứng |
| NFR-09 | **Khả năng bảo trì** | Kiến trúc phân lớp rõ ràng, tài liệu OpenAPI tự động (`/docs`), tương thích cả SQLite (dev) và PostgreSQL 16 (production) |

### 3.5 Bảng phân quyền RBAC

| Chức năng | ADMIN | NURSE | DOCTOR | ANALYST |
|---|:---:|:---:|:---:|:---:|
| Đăng nhập / Xem thông tin cá nhân (`/auth/me`) | ✔ | ✔ | ✔ | ✔ |
| Quản lý tài khoản, Khoa/Phòng, mã ICD-10 (CRUD) | ✔ | Đọc danh mục | Đọc danh mục | Đọc danh mục |
| Tra cứu nhật ký hệ thống (Audit Log) | ✔ | | | |
| Xem & lọc danh sách bệnh nhân | ✔ | ✔ | ✔ | |
| Thêm/sửa bệnh nhân, quản lý dị ứng & xem Timeline | | ✔ | ✔ | |
| Mở đợt khám, nhập sinh hiệu & kết quả xét nghiệm | | ✔ | ✔ | |
| Thêm/xóa chẩn đoán ICD-10, kê phác đồ & hoàn tất đợt khám | | | ✔ | |
| Sử dụng Trợ lý AI (Tóm tắt, Gợi ý, Đánh giá phản hồi) | | | ✔ | |
| Xem lịch sử tương tác AI của đợt khám | ✔ | | ✔ | |
| Xem Dashboard phân tích dữ liệu bệnh lý | ✔ | | ✔ | ✔ |
| Xuất báo cáo thống kê CSV | ✔ | | | ✔ |

---

## 4. USE CASE

### 4.1 Sơ đồ use case tổng quan

```mermaid
flowchart LR
    ADMIN["Quản trị viên (ADMIN)"]
    NURSE["Điều dưỡng (NURSE)"]
    DOCTOR["Bác sĩ (DOCTOR)"]
    ANALYST["Phân tích (ANALYST)"]

    subgraph CPAS ["Hệ thống CPAS"]
        UC1("UC01: Đăng nhập & Quản lý phiên")
        UC2("UC02: Quản trị Tài khoản, Khoa & ICD-10")
        UC3("UC03: Giám sát Nhật ký Truy cập (Audit Log)")
        UC4("UC04: Quản lý Hồ sơ Bệnh nhân, Dị ứng & Lọc đa tiêu chí")
        UC5("UC05: Xem Dòng thời gian Bệnh lý (Timeline)")
        UC6("UC06: Mở đợt khám, ghi Sinh hiệu & Xét nghiệm")
        UC7("UC07: Chẩn đoán ICD-10, kê Phác đồ & Hoàn tất khám")
        UC8("UC08: Tóm tắt bệnh án bằng AI")
        UC9("UC09: Gợi ý chẩn đoán, xét nghiệm & phác đồ bằng AI")
        UC10("UC10: Xem Dashboard Phân tích Bệnh lý")
        UC11("UC11: Xuất báo cáo thống kê CSV")
    end

    ADMIN --> UC1
    ADMIN --> UC2
    ADMIN --> UC3
    ADMIN --> UC4
    ADMIN --> UC10
    ADMIN --> UC11

    NURSE --> UC1
    NURSE --> UC4
    NURSE --> UC5
    NURSE --> UC6

    DOCTOR --> UC1
    DOCTOR --> UC4
    DOCTOR --> UC5
    DOCTOR --> UC6
    DOCTOR --> UC7
    DOCTOR --> UC8
    DOCTOR --> UC9
    DOCTOR --> UC10

    ANALYST --> UC1
    ANALYST --> UC10
    ANALYST --> UC11
```

### 4.2 Phân rã use case theo nhóm nghiệp vụ

**Nhóm A — Quản lý Hồ sơ Bệnh nhân & Khám Lâm sàng (M3 + M4)**

```mermaid
flowchart LR
    NURSE["Điều dưỡng"]
    DOCTOR["Bác sĩ"]

    A1("Tìm kiếm & lọc bệnh nhân đa tiêu chí")
    A2("Tạo / cập nhật hồ sơ bệnh nhân & bệnh nền")
    A3("Thêm / xóa thông tin dị ứng")
    A4("Xem Medical Timeline")
    A5("Mở đợt khám mới")
    A6("Ghi nhận chỉ số sinh tồn & xem cảnh báo BMI")
    A7("Nhập kết quả cận lâm sàng")
    A8("Thêm / xóa chẩn đoán ICD-10")
    A9("Lập phác đồ điều trị & đơn thuốc")
    A10("Hoàn tất đợt khám")

    NURSE --> A1
    NURSE --> A2
    NURSE --> A3
    NURSE --> A4
    NURSE --> A5
    NURSE --> A6
    NURSE --> A7

    DOCTOR --> A1
    DOCTOR --> A2
    DOCTOR --> A3
    DOCTOR --> A4
    DOCTOR --> A5
    DOCTOR --> A6
    DOCTOR --> A7
    DOCTOR --> A8
    DOCTOR --> A9
    DOCTOR --> A10
```

**Nhóm B — Trợ lý AI Lâm sàng & Phân tích Bệnh lý (M5 + M6)**

```mermaid
flowchart LR
    DOCTOR["Bác sĩ"]
    ANALYST["Phân tích"]
    ADMIN["Quản trị viên"]

    B1("Gọi AI tóm tắt lịch sử bệnh án")
    B2("Gọi AI gợi ý chẩn đoán, xét nghiệm & phác đồ")
    B3("Áp dụng mã ICD-10 gợi ý")
    B4("Đánh giá chất lượng gợi ý AI")
    B5("Xem lịch sử tương tác AI")
    B6("Xem KPI & 4 biểu đồ bệnh lý")
    B7("Lọc Dashboard theo Khoa & Thời gian")
    B8("Xuất báo cáo CSV")

    DOCTOR --> B1
    DOCTOR --> B2
    DOCTOR --> B3
    DOCTOR --> B4
    DOCTOR --> B5
    DOCTOR --> B6
    DOCTOR --> B7

    ANALYST --> B6
    ANALYST --> B7
    ANALYST --> B8

    ADMIN --> B5
    ADMIN --> B6
    ADMIN --> B7
    ADMIN --> B8
```

### 4.3 Đặc tả chi tiết các use case trọng tâm

#### UC01 — Đăng nhập hệ thống
| Mục | Nội dung |
|---|---|
| **Actor** | `ADMIN`, `NURSE`, `DOCTOR`, `ANALYST` |
| **Tiền điều kiện** | Tài khoản tồn tại trong `users` và có `is_active = TRUE` |
| **Hậu điều kiện** | Hệ thống cấp JWT Access Token, ghi `AuditLog(LOGIN)` và điều hướng trang chính theo vai trò |
| **Luồng chính** | 1. Người dùng vào `/login` nhập email + mật khẩu (có thể bật xem mật khẩu hoặc chọn nút demo nhanh)<br>2. Frontend gọi `POST /api/v1/auth/login`<br>3. Backend đối chiếu mật khẩu băm PBKDF2-SHA256 và kiểm tra `is_active`<br>4. Backend tạo JWT (`sub = user.id`, `role = user.role`, `exp = +8h`), ghi Audit Log và trả `TokenResponse`<br>5. Frontend lưu token vào `localStorage`; chuyển `ANALYST` sang `/analytics`, các vai trò khác sang `/encounters` |
| **Ngoại lệ** | Sai email/mật khẩu → `401 Unauthorized`; Tài khoản đã bị khóa (`is_active = FALSE`) → `403 Forbidden` |

#### UC04 — Lọc hồ sơ bệnh nhân đa tiêu chí & Quản lý dị ứng
| Mục | Nội dung |
|---|---|
| **Actor** | `NURSE`, `DOCTOR` (đầy đủ), `ADMIN` (chỉ xem & lọc) |
| **Tiền điều kiện** | Đã đăng nhập với quyền hợp lệ |
| **Luồng chính** | 1. Người dùng mở `/patients` và nhập tổ hợp bộ lọc (từ khóa, giới tính, nhóm máu, nhóm tuổi, có/không bệnh nền, tên bệnh nền, có/không dị ứng, tên tác nhân dị ứng)<br>2. Frontend gọi `GET /api/v1/patients?...`<br>3. Backend lọc theo SQL (`q`, `gender`, `blood_type`) và lọc chính xác tuổi/bệnh nền/dị ứng, trả danh sách khớp<br>4. Điều dưỡng/Bác sĩ mở ngăn kéo **Timeline & Dị ứng** để thêm/xóa bản ghi `patient_allergies` và xem lịch sử đợt khám |

#### UC06 & UC07 — Khám lâm sàng, Sinh hiệu, Xét nghiệm, Chẩn đoán ICD-10 & Phác đồ
| Mục | Nội dung |
|---|---|
| **Actor** | `NURSE` (mở đợt khám, sinh hiệu, xét nghiệm), `DOCTOR` (đầy đủ gồm chẩn đoán, phác đồ, hoàn tất) |
| **Luồng chính** | 1. Điều dưỡng mở đợt khám (`POST /api/v1/encounters`) và nhập chỉ số sinh tồn (`POST /encounters/{id}/vitals`) → Backend tự tính `bmi` và phát sinh danh sách `alerts` nếu nhiệt độ ≥ 38.5°C, SpO2 < 95%, HA tâm thu ≥ 140 hoặc mạch ngoài [55, 100]<br>2. Nhập kết quả cận lâm sàng (`POST /encounters/{id}/labs`) kèm cờ bất thường<br>3. Bác sĩ mở chi tiết đợt khám `/encounters/[id]`, quan sát banner cảnh báo dị ứng đỏ nếu có, chọn mã ICD-10 để thêm chẩn đoán (`POST /encounters/{id}/diagnoses`) hoặc xóa chẩn đoán nhầm (`DELETE /encounters/{id}/diagnoses/{diag_id}`)<br>4. Bác sĩ lập phác đồ điều trị & đơn thuốc (`POST /encounters/{id}/treatment-plan`) và bấm **Hoàn tất đợt khám** (`PATCH /encounters/{id}`, `status = COMPLETED`) |

#### UC09 — Gợi ý chẩn đoán, xét nghiệm & phác đồ bằng AI
| Mục | Nội dung |
|---|---|
| **Actor** | `DOCTOR` |
| **Tiền điều kiện** | Bác sĩ đang mở một đợt khám hợp lệ |
| **Hậu điều kiện** | Bản ghi `ai_interactions` (chứa ngữ cảnh ẩn danh, kết quả JSON, `model_name`, `latency_ms`) và `audit_logs` được lưu |
| **Luồng chính** | 1. Bác sĩ bấm **Gợi ý chẩn đoán & phác đồ** trên cột Trợ lý AI<br>2. Frontend gọi `POST /api/v1/ai/encounters/{id}/suggest`<br>3. Backend nạp đợt khám + dị ứng + sinh hiệu + xét nghiệm, chạy `anonymize_encounter_context()` để loại bỏ toàn bộ PII<br>4. Backend gọi LLM Provider (`gemini`/`openai`/`mock`, timeout `15s`) yêu cầu trả JSON theo lược đồ chuẩn<br>5. Backend lưu `ai_interactions` + `audit_logs`, trả kết quả kèm `disclaimer`<br>6. Frontend hiển thị danh sách chẩn đoán phân biệt kèm nút **Áp dụng** (bác sĩ xác nhận trước khi thêm vào hồ sơ), danh sách xét nghiệm gợi ý, hướng phác đồ, cảnh báo dị ứng và nút đánh giá **Hữu ích / Chưa ổn** |
| **Ngoại lệ** | LLM lỗi mạng/hết quota/timeout → Backend trả `503 Service Unavailable`, Frontend thông báo thân thiện, bác sĩ tiếp tục khám bình thường |

#### UC10 & UC11 — Xem Dashboard Phân tích & Xuất báo cáo CSV
| Mục | Nội dung |
|---|---|
| **Actor** | `ANALYST`, `ADMIN` (xem + xuất CSV); `DOCTOR` (chỉ xem) |
| **Luồng chính** | 1. Người dùng mở `/analytics`, chọn bộ lọc **Khoa** và **Khoảng thời gian** (`30`/`90`/`180`/`365` ngày)<br>2. Frontend gọi song song 4 API `/analytics/overview`, `/top-diseases`, `/trends`, `/demographics`<br>3. Hiển thị 4 thẻ KPI và 4 biểu đồ Recharts<br>4. `ANALYST`/`ADMIN` bấm **Xuất CSV** → gọi `GET /api/v1/analytics/export`, Backend ghi Audit Log và trả luồng `text/csv` mã hóa `utf-8-sig` (UTF-8 BOM) tương thích Excel tiếng Việt |

---

## 5. THIẾT KẾ KIẾN TRÚC

### 5.1 Kiến trúc tổng quan

Hệ thống tuân theo kiến trúc **3 tầng tách biệt (Decoupled 3-Tier Architecture)** kết hợp tầng dịch vụ AI trung gian (AI Orchestration & PII Filter Layer):

```mermaid
flowchart TB
    subgraph Client ["Tầng Client — Next.js 15 / React 19 (Port 3000)"]
        UI_PUB["Landing Page & Login"]
        UI_EMR["Patients & Encounters UI"]
        UI_AI["AI Assistant Panel"]
        UI_ANA["Analytics Dashboard (Recharts)"]
        UI_ADM["Admin CRUD & Audit Log"]
        API_CL["lib/api.ts (JWT Bearer Client)"]
    end

    subgraph Server ["Tầng Server — FastAPI / Python (Port 8000 · /api/v1)"]
        SEC["security.py (JWT + RBAC require_roles)"]
        R_CORE["Routers: auth, admin, patients, encounters"]
        R_ANA["Router: analytics"]
        R_AI["Router: ai"]
        SVC_AI["services/ai_service.py (PII Anonymizer + LLM Client)"]
        SVC_AUD["services/audit.py (Audit Logger)"]
        ORM["SQLAlchemy 2.0 ORM (models.py + database.py)"]
    end

    subgraph Data ["Tầng Dữ liệu & Dịch vụ ngoài"]
        DB[("PostgreSQL 16 / SQLite")]
        LLM["LLM API (Gemini / OpenAI / Mock)"]
    end

    UI_PUB --> API_CL
    UI_EMR --> API_CL
    UI_AI --> API_CL
    UI_ANA --> API_CL
    UI_ADM --> API_CL

    API_CL -- "HTTP / JSON + JWT" --> SEC
    SEC --> R_CORE
    SEC --> R_ANA
    SEC --> R_AI

    R_CORE --> ORM
    R_CORE --> SVC_AUD
    R_ANA --> ORM
    R_ANA --> SVC_AUD
    R_AI --> SVC_AI
    R_AI --> ORM
    R_AI --> SVC_AUD
    SVC_AUD --> ORM
    SVC_AI -- "Anonymized Context (JSON)" --> LLM
    ORM --> DB
```

### 5.2 Luồng kiến trúc AI ẩn danh PII & Cơ chế dự phòng

1. **Tách biệt khóa API:** Frontend không bao giờ gọi trực tiếp Gemini/OpenAI API và không nắm giữ `GEMINI_API_KEY`/`OPENAI_API_KEY`.
2. **Ẩn danh bắt buộc (`anonymize_patient_context` / `anonymize_encounter_context`):** Trước khi tạo prompt, Backend chỉ giữ lại `age` (tính từ ngày sinh), `gender`, `blood_type`, `chronic_conditions`, `allergies`, `latest_vitals`, `lab_results`, `chief_complaint`, `symptoms`, `clinical_notes`. Các trường `full_name`, `patient_code`, `phone`, `national_id`, `address` bị loại bỏ hoàn toàn.
3. **Structured Output & Fallback:** Yêu cầu LLM trả `application/json` với timeout `15s`. Hỗ trợ biến môi trường `AI_PROVIDER=mock | gemini | openai`: chế độ `mock` phân tích trực tiếp triệu chứng/sinh hiệu/dị ứng theo luật lâm sàng cơ bản để đảm bảo nhóm phát triển, kiểm thử tự động và demo luôn ổn định.

### 5.3 Kiến trúc Backend — Cấu trúc thư mục

```
backend/
├── requirements.txt           # Danh sách thư viện Python
├── .env.example               # Mẫu cấu hình DATABASE_URL, JWT, AI_PROVIDER
├── app/
│   ├── main.py                # Khởi tạo FastAPI, CORS, lifespan create_all + seed_if_empty
│   ├── config.py              # Pydantic BaseSettings đọc biến môi trường
│   ├── database.py            # SQLAlchemy engine, SessionLocal, Base, get_db()
│   ├── security.py            # PBKDF2-SHA256, create_access_token, get_current_user, require_roles
│   ├── models.py              # 13 thực thể ORM SQLAlchemy 2.0
│   ├── schemas.py             # Pydantic v2 DTO Request/Response
│   ├── seed.py                # Tự sinh dữ liệu giả lập khi CSDL trống
│   ├── routers/               # 6 module REST API (/api/v1)
│   │   ├── auth.py            # Đăng nhập, /auth/me
│   │   ├── admin.py           # CRUD users, departments, icd10 & audit-logs
│   │   ├── patients.py        # CRUD bệnh nhân, lọc đa tiêu chí, dị ứng, timeline
│   │   ├── encounters.py      # Đợt khám, sinh hiệu, xét nghiệm, chẩn đoán, phác đồ
│   │   ├── ai.py              # Tóm tắt hồ sơ, gợi ý lâm sàng, lịch sử & phản hồi AI
│   │   └── analytics.py       # KPI overview, top-diseases, trends, demographics, export CSV
│   └── services/
│       ├── ai_service.py      # PII Anonymizer, Prompt Builder, Gemini/OpenAI/Mock provider
│       └── audit.py           # Hàm record_audit() ghi AuditLog đồng nhất
└── tests/
    └── test_api.py            # 6 nhóm kiểm thử tích hợp tự động (unittest + TestClient)
```

### 5.4 Kiến trúc Frontend — Cấu trúc thư mục

```
frontend/
├── package.json               # Next.js 15, React 19, Tailwind CSS, Recharts, Lucide
├── next.config.ts             # reactStrictMode: true, devIndicators: false
└── src/
    ├── lib/api.ts             # apiFetch() tự đính JWT, tự chuyển /login khi 401, helpers localStorage
    ├── components/
    │   └── AppShell.tsx       # Sidebar cố định (sticky h-screen) hiển thị menu theo vai trò RBAC
    └── app/
        ├── layout.tsx         # RootLayout (lang="vi", metadata CPAS)
        ├── page.tsx           # SC-01: Landing Page giới thiệu sản phẩm & 5 thành viên Nhóm 4
        ├── login/page.tsx     # SC-02: Đăng nhập + bật/tắt xem mật khẩu + 4 nút demo nhanh
        ├── patients/page.tsx  # SC-03: Danh sách bệnh nhân + lọc đa tiêu chí + Drawer Timeline/Dị ứng
        ├── encounters/
        │   ├── page.tsx       # SC-04: Danh sách đợt khám, lọc trạng thái & mở đợt khám mới
        │   └── [id]/page.tsx  # SC-05: Chi tiết đợt khám, sinh hiệu, XN, ICD-10, phác đồ & Trợ lý AI
        ├── analytics/page.tsx # SC-06: Dashboard KPI + 4 biểu đồ Recharts + lọc + xuất CSV
        └── admin/page.tsx     # SC-07: CRUD + lọc inline cho Users, Khoa, ICD-10 & Audit Log
```

### 5.5 Quy ước REST API

- **Tiền tố (Base Path):** `http://127.0.0.1:8000/api/v1` (riêng health check tại `GET /health`).
- **Xác thực:** Header `Authorization: Bearer <access_token>`.
- **Mã trạng thái chuẩn:** `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request` (lỗi nghiệp vụ/ràng buộc), `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `422 Unprocessable Entity` (Pydantic validation), `503 Service Unavailable` (LLM gián đoạn).
- **Ẩn dữ liệu nhạy cảm:** Mọi response đều ánh xạ qua Pydantic schema, không bao giờ trả `password_hash` hay PII chưa ẩn danh.

### 5.6 Danh sách REST API chi tiết

**1. Xác thực (`auth.py`)**
| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | PUBLIC | Đăng nhập, trả JWT + thông tin User |
| `GET` | `/api/v1/auth/me` | Authenticated | Lấy thông tin tài khoản hiện tại kèm khoa |

**2. Quản trị & Danh mục chuẩn (`admin.py`)**
| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `GET` | `/api/v1/departments` | Authenticated | Lấy danh sách khoa/phòng |
| `POST` | `/api/v1/departments` | `ADMIN` | Thêm khoa/phòng mới |
| `PATCH` | `/api/v1/departments/{dept_id}` | `ADMIN` | Chỉnh sửa mã/tên/trạng thái khoa |
| `DELETE` | `/api/v1/departments/{dept_id}` | `ADMIN` | Xóa khoa (chặn nếu còn nhân viên/đợt khám) |
| `GET` | `/api/v1/icd10?q=` | Authenticated | Tìm kiếm danh mục mã bệnh ICD-10 |
| `POST` | `/api/v1/icd10` | `ADMIN` | Thêm mã ICD-10 mới |
| `PATCH` | `/api/v1/icd10/{code}` | `ADMIN` | Chỉnh sửa tên tiếng Việt/Anh, nhóm bệnh |
| `DELETE` | `/api/v1/icd10/{code}` | `ADMIN` | Xóa mã ICD-10 (chặn nếu đã dùng trong chẩn đoán) |
| `GET` | `/api/v1/admin/users?role=` | `ADMIN` | Lấy danh sách tài khoản nhân viên |
| `POST` | `/api/v1/admin/users` | `ADMIN` | Tạo tài khoản nhân viên mới |
| `PATCH` | `/api/v1/admin/users/{user_id}` | `ADMIN` | Cập nhật họ tên, vai trò, khoa, khóa/mở khóa |
| `DELETE` | `/api/v1/admin/users/{user_id}` | `ADMIN` | Xóa tài khoản (chặn tự xóa hoặc đã gắn dữ liệu khám/AI) |
| `GET` | `/api/v1/admin/audit-logs?limit=` | `ADMIN` | Tra cứu nhật ký truy cập mới nhất |

**3. Hồ sơ Bệnh nhân (`patients.py`)**
| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `GET` | `/api/v1/patients` | `ADMIN`, `NURSE`, `DOCTOR` | Lọc bệnh nhân đa tiêu chí (`q`, `gender`, `blood_type`, `min_age`, `max_age`, `has_allergy`, `allergen`, `has_chronic`, `chronic`) |
| `POST` | `/api/v1/patients` | `NURSE`, `DOCTOR` | Tạo hồ sơ bệnh nhân mới (tự sinh mã `BN-xxxxxx`) |
| `GET` | `/api/v1/patients/{id}` | `ADMIN`, `NURSE`, `DOCTOR` | Xem chi tiết hồ sơ bệnh nhân (ghi Audit Log) |
| `PATCH` | `/api/v1/patients/{id}` | `NURSE`, `DOCTOR` | Cập nhật thông tin hành chính & bệnh nền |
| `POST` | `/api/v1/patients/{id}/allergies` | `NURSE`, `DOCTOR` | Thêm thông tin dị ứng |
| `DELETE` | `/api/v1/patients/{id}/allergies/{allergy_id}` | `NURSE`, `DOCTOR` | Xóa thông tin dị ứng |
| `GET` | `/api/v1/patients/{id}/timeline` | `NURSE`, `DOCTOR` | Lấy dòng thời gian toàn bộ đợt khám, chẩn đoán, XN & đơn thuốc |

**4. Đợt khám & Bệnh lý (`encounters.py`)**
| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `GET` | `/api/v1/encounters?status=&department_id=` | `ADMIN`, `NURSE`, `DOCTOR` | Danh sách đợt khám theo bộ lọc |
| `POST` | `/api/v1/encounters` | `NURSE`, `DOCTOR` | Mở đợt khám mới (tự sinh `ENC-xxxxxx`) |
| `GET` | `/api/v1/encounters/{id}` | `ADMIN`, `NURSE`, `DOCTOR` | Chi tiết đợt khám kèm sinh hiệu, XN, chẩn đoán, phác đồ |
| `PATCH` | `/api/v1/encounters/{id}` | `NURSE`, `DOCTOR` | Cập nhật triệu chứng, mức độ, trạng thái/xuất viện |
| `POST` | `/api/v1/encounters/{id}/vitals` | `NURSE`, `DOCTOR` | Ghi nhận sinh hiệu (trả kèm BMI & cảnh báo bất thường) |
| `POST` | `/api/v1/encounters/{id}/labs` | `NURSE`, `DOCTOR` | Nhập kết quả cận lâm sàng |
| `POST` | `/api/v1/encounters/{id}/diagnoses` | `DOCTOR` | Thêm chẩn đoán theo mã ICD-10 |
| `DELETE` | `/api/v1/encounters/{id}/diagnoses/{diag_id}` | `DOCTOR` | Xóa chẩn đoán ICD-10 khỏi đợt khám |
| `POST` | `/api/v1/encounters/{id}/treatment-plan` | `DOCTOR` | Lập phác đồ điều trị kèm danh sách thuốc |

**5. Trợ lý AI Lâm sàng (`ai.py`)**
| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `POST` | `/api/v1/ai/patients/{id}/summary` | `DOCTOR` | Tóm tắt hồ sơ bệnh án đa lượt khám (ẩn danh PII) |
| `POST` | `/api/v1/ai/encounters/{id}/suggest` | `DOCTOR` | Gợi ý chẩn đoán phân biệt, xét nghiệm, phác đồ & cảnh báo |
| `GET` | `/api/v1/ai/encounters/{id}/history` | `DOCTOR`, `ADMIN` | Lịch sử các lần tương tác AI của đợt khám |
| `PATCH` | `/api/v1/ai/interactions/{id}/feedback` | `DOCTOR` | Ghi nhận đánh giá bác sĩ (`HELPFUL` / `NOT_HELPFUL`) |

**6. Phân tích & Báo cáo (`analytics.py`)**
| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `GET` | `/api/v1/analytics/overview?days=&department_id=` | `ANALYST`, `ADMIN`, `DOCTOR` | KPI tổng quan, phân bố theo khoa & mức độ |
| `GET` | `/api/v1/analytics/top-diseases` | `ANALYST`, `ADMIN`, `DOCTOR` | Top mã bệnh ICD-10 phổ biến nhất |
| `GET` | `/api/v1/analytics/trends` | `ANALYST`, `ADMIN`, `DOCTOR` | Xu hướng tổng số ca và ca nặng theo tháng |
| `GET` | `/api/v1/analytics/demographics` | `ANALYST`, `ADMIN`, `DOCTOR` | Phân bố bệnh nhân theo 5 nhóm tuổi và giới tính |
| `GET` | `/api/v1/analytics/export` | `ANALYST`, `ADMIN` | Xuất báo cáo CSV (UTF-8 BOM) & ghi Audit Log |

---

## 6. THIẾT KẾ LỚP

### 6.1 Tổng quan các lớp thực thể

Hệ thống có **13 lớp Entity** (định nghĩa tại `backend/app/models.py`), chia thành 5 nhóm:

| Nhóm | Các lớp Entity |
|---|---|
| Tổ chức & Tài khoản | `Department`, `User` |
| Danh mục chuẩn & Bệnh nhân | `ICD10Code`, `Patient`, `PatientAllergy` |
| Đợt khám & Cận lâm sàng | `Encounter`, `VitalSign`, `LabResult` |
| Chẩn đoán & Điều trị | `Diagnosis`, `TreatmentPlan`, `PrescriptionItem` |
| AI & Nhật ký bảo mật | `AIInteraction`, `AuditLog` |

**Nguyên tắc thiết kế:** Lớp ORM chỉ biểu diễn dữ liệu và quan hệ. Các nghiệp vụ tính toán (BMI, cảnh báo sinh hiệu, lọc đa tiêu chí, ẩn danh PII, gọi LLM, tổng hợp KPI/CSV và ghi Audit Log) nằm trong tầng Router/Service.

### 6.2 Sơ đồ lớp — Tổ chức, Bệnh nhân & Đợt khám

```mermaid
classDiagram
    class Department {
        +String id
        +String code
        +String name
        +Boolean is_active
    }
    class User {
        +String id
        +String email
        +String password_hash
        +String full_name
        +String role
        +String department_id
        +Boolean is_active
        +DateTime created_at
    }
    class Patient {
        +String id
        +String patient_code
        +String full_name
        +Date date_of_birth
        +String gender
        +String phone
        +String national_id
        +String address
        +String blood_type
        +JSON chronic_conditions
        +DateTime created_at
    }
    class PatientAllergy {
        +String id
        +String patient_id
        +String allergen_name
        +String allergen_type
        +String severity
        +String reaction
    }
    class Encounter {
        +String id
        +String encounter_code
        +String patient_id
        +String department_id
        +String doctor_id
        +String encounter_type
        +String status
        +String severity
        +String chief_complaint
        +String symptoms
        +String clinical_notes
        +DateTime admitted_at
        +DateTime discharged_at
    }

    Department "1" --> "0..*" User : has
    Department "1" --> "0..*" Encounter : handles
    User "0..1" --> "0..*" Encounter : attends
    Patient "1" --> "0..*" PatientAllergy : has
    Patient "1" --> "0..*" Encounter : undergoes
```

### 6.3 Sơ đồ lớp — Lâm sàng, Chẩn đoán, Điều trị, AI & Audit

```mermaid
classDiagram
    class Encounter {
        +String id
        +String encounter_code
        +String status
    }
    class VitalSign {
        +String id
        +Integer heart_rate
        +Float temperature
        +Integer systolic_bp
        +Integer diastolic_bp
        +Integer respiratory_rate
        +Float spo2
        +Float height_cm
        +Float weight_kg
        +DateTime recorded_at
    }
    class LabResult {
        +String id
        +String test_code
        +String test_name
        +String value_text
        +Float value_num
        +String unit
        +String reference_range
        +String abnormal_flag
        +DateTime performed_at
    }
    class ICD10Code {
        +String code
        +String name_vi
        +String name_en
        +String category
    }
    class Diagnosis {
        +String id
        +String icd10_code
        +Boolean is_primary
        +String notes
        +DateTime created_at
    }
    class TreatmentPlan {
        +String id
        +String plan_summary
        +String non_drug_instructions
        +Date follow_up_date
        +DateTime created_at
    }
    class PrescriptionItem {
        +String id
        +String drug_name
        +String dosage
        +String frequency
        +Integer duration_days
        +String notes
    }
    class AIInteraction {
        +String id
        +String interaction_type
        +JSON anonymized_input
        +JSON ai_output
        +String model_name
        +Integer latency_ms
        +String feedback_rating
        +String feedback_note
        +DateTime created_at
    }
    class AuditLog {
        +String id
        +String user_id
        +String action
        +String resource_type
        +String resource_id
        +JSON details
        +String ip_address
        +DateTime created_at
    }

    Encounter "1" --> "0..*" VitalSign : records
    Encounter "1" --> "0..*" LabResult : contains
    Encounter "1" --> "0..*" Diagnosis : receives
    ICD10Code "1" --> "0..*" Diagnosis : classifies
    Encounter "1" --> "0..*" TreatmentPlan : defines
    TreatmentPlan "1" --> "0..*" PrescriptionItem : includes
    Encounter "0..1" --> "0..*" AIInteraction : assisted_by
```

---

## 7. THIẾT KẾ CƠ SỞ DỮ LIỆU

### 7.1 Sơ đồ thực thể quan hệ (ERD)

```mermaid
erDiagram
    departments ||--o{ users : "has"
    departments ||--o{ encounters : "handles"
    users ||--o{ encounters : "attends_as_doctor"
    users ||--o{ ai_interactions : "requests"
    users ||--o{ audit_logs : "performs"

    patients ||--o{ patient_allergies : "has"
    patients ||--o{ encounters : "undergoes"
    patients ||--o{ ai_interactions : "subject_of"

    encounters ||--o{ vital_signs : "records"
    encounters ||--o{ lab_results : "contains"
    encounters ||--o{ diagnoses : "receives"
    encounters ||--o{ treatment_plans : "defines"
    encounters ||--o{ ai_interactions : "assisted_by"

    icd10_codes ||--o{ diagnoses : "classifies"
    treatment_plans ||--o{ prescription_items : "includes"

    departments {
        varchar id PK
        varchar code UK
        varchar name
        boolean is_active
    }
    users {
        varchar id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar role
        varchar department_id FK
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
        varchar id PK
        varchar patient_code UK
        varchar full_name
        date date_of_birth
        varchar gender
        varchar phone
        varchar national_id
        text address
        varchar blood_type
        json chronic_conditions
        timestamp created_at
    }
    patient_allergies {
        varchar id PK
        varchar patient_id FK
        varchar allergen_name
        varchar allergen_type
        varchar severity
        text reaction
    }
    encounters {
        varchar id PK
        varchar encounter_code UK
        varchar patient_id FK
        varchar department_id FK
        varchar doctor_id FK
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
        varchar id PK
        varchar encounter_id FK
        int heart_rate
        float temperature
        int systolic_bp
        int diastolic_bp
        int respiratory_rate
        float spo2
        float height_cm
        float weight_kg
        timestamp recorded_at
    }
    lab_results {
        varchar id PK
        varchar encounter_id FK
        varchar test_code
        varchar test_name
        varchar value_text
        float value_num
        varchar unit
        varchar reference_range
        varchar abnormal_flag
        timestamp performed_at
    }
    diagnoses {
        varchar id PK
        varchar encounter_id FK
        varchar icd10_code FK
        boolean is_primary
        text notes
        timestamp created_at
    }
    treatment_plans {
        varchar id PK
        varchar encounter_id FK
        text plan_summary
        text non_drug_instructions
        date follow_up_date
        timestamp created_at
    }
    prescription_items {
        varchar id PK
        varchar treatment_plan_id FK
        varchar drug_name
        varchar dosage
        varchar frequency
        int duration_days
        text notes
    }
    ai_interactions {
        varchar id PK
        varchar encounter_id FK
        varchar patient_id FK
        varchar doctor_id FK
        varchar interaction_type
        json anonymized_input
        json ai_output
        varchar model_name
        int latency_ms
        varchar feedback_rating
        text feedback_note
        timestamp created_at
    }
    audit_logs {
        varchar id PK
        varchar user_id FK
        varchar action
        varchar resource_type
        varchar resource_id
        json details
        varchar ip_address
        timestamp created_at
    }
```

### 7.2 Danh sách 13 bảng CSDL

| STT | Tên bảng | Mục đích |
|---|---|---|
| 1 | `departments` | Danh mục các khoa/phòng chuyên môn của bệnh viện |
| 2 | `users` | Tài khoản nhân viên y tế nội bộ và phân quyền RBAC |
| 3 | `icd10_codes` | Bảng chuẩn mã bệnh quốc tế ICD-10 |
| 4 | `patients` | Hồ sơ hành chính, nhóm máu và bệnh nền mãn tính |
| 5 | `patient_allergies` | Danh sách dị ứng thuốc/thực phẩm kèm mức độ nghiêm trọng |
| 6 | `encounters` | Các đợt khám ngoại trú / điều trị nội trú |
| 7 | `vital_signs` | Chỉ số sinh tồn theo từng lần đo trong đợt khám |
| 8 | `lab_results` | Kết quả cận lâm sàng kèm cờ bất thường |
| 9 | `diagnoses` | Chẩn đoán xác định gắn với mã ICD-10 |
| 10 | `treatment_plans` | Phác đồ điều trị và hẹn tái khám |
| 11 | `prescription_items` | Chi tiết từng thuốc trong phác đồ điều trị |
| 12 | `ai_interactions` | Lưu vết ngữ cảnh ẩn danh, kết quả AI, độ trễ và phản hồi bác sĩ |
| 13 | `audit_logs` | Nhật ký bảo mật theo dõi thao tác trên hồ sơ bệnh án & quản trị |

### 7.3 Chi tiết các bảng trọng tâm & Chỉ mục (Indexes)

- **Khóa chính:** Dùng chuỗi UUID 36 ký tự (`String(36)`) cho 12 bảng và mã chuẩn `code` (`String(16)`) cho `icd10_codes` — tương thích hoàn toàn giữa **PostgreSQL 16** và **SQLite**.
- **Miền giá trị chuẩn hóa:**
  - `users.role`: `ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`
  - `patients.gender`: `MALE`, `FEMALE`, `OTHER`
  - `patient_allergies.severity`: `MILD`, `MODERATE`, `SEVERE`
  - `encounters.encounter_type`: `OUTPATIENT`, `INPATIENT`
  - `encounters.status`: `WAITING`, `IN_PROGRESS`, `COMPLETED`, `DISCHARGED`
  - `encounters.severity`: `MILD`, `MODERATE`, `SEVERE`, `CRITICAL`
  - `lab_results.abnormal_flag`: `NORMAL`, `LOW`, `HIGH`, `CRITICAL`
  - `ai_interactions.interaction_type`: `PATIENT_SUMMARY`, `CLINICAL_SUGGESTION`
  - `ai_interactions.feedback_rating`: `HELPFUL`, `NOT_HELPFUL`
- **Các chỉ mục (Indexes) tối ưu truy vấn (`NFR-01`):**
  - `idx_encounters_analytics` trên `(department_id, admitted_at, status, severity)` phục vụ tăng tốc 4 API Dashboard.
  - `idx_diagnoses_icd10` trên `(icd10_code, encounter_id)` phục vụ thống kê Top 10 mã bệnh.
  - `idx_audit_logs_created` trên `(created_at, user_id)` phục vụ tra cứu Audit Log.
  - Index đơn trên `patients(patient_code, full_name, phone)`, `users(email, role)`, `icd10_codes(category)`.

### 7.4 Các quy tắc toàn vẹn dữ liệu

- **Cascade có kiểm soát:** Xóa `TreatmentPlan` tự xóa `PrescriptionItem`; xóa `Patient` tự xóa `PatientAllergy` & `Encounter`.
- **Bảo vệ tham chiếu khi quản trị xóa:**
  - Không cho xóa `Department` khi còn `User` hoặc `Encounter` liên kết.
  - Không cho xóa `ICD10Code` khi đã xuất hiện trong `Diagnosis`.
  - Không cho xóa `User` khi đã đứng tên bác sĩ trong `Encounter` hoặc đã tạo `AIInteraction` (khuyến nghị khóa `is_active = FALSE`); nếu tài khoản mới chưa có dữ liệu khám thì đặt `audit_logs.user_id = NULL` trước khi xóa.

---

## 8. THIẾT KẾ GIAO DIỆN

### 8.1 Danh sách màn hình

| Mã | Đường dẫn | Tên màn hình | Người dùng |
|---|---|---|---|
| **SC-01** | `/` | Trang giới thiệu sản phẩm (Landing Page) & Đội ngũ Nhóm 4 | Công khai |
| **SC-02** | `/login` | Đăng nhập nội bộ (ẩn/hiện mật khẩu + 4 nút demo nhanh) | Công khai |
| **SC-03** | `/patients` | Quản lý Hồ sơ Bệnh nhân (Bộ lọc đa tiêu chí + Drawer Timeline & Dị ứng) | `ADMIN`, `NURSE`, `DOCTOR` |
| **SC-04** | `/encounters` | Danh sách Đợt khám & Mở đợt khám mới | `ADMIN`, `NURSE`, `DOCTOR` |
| **SC-05** | `/encounters/[id]` | Chi tiết Đợt khám lâm sàng & Bảng Trợ lý AI | `ADMIN`, `NURSE`, `DOCTOR` |
| **SC-06** | `/analytics` | Dashboard Phân tích Dữ liệu Bệnh lý & Xuất CSV | `ANALYST`, `ADMIN`, `DOCTOR` |
| **SC-07** | `/admin` | Quản trị Tài khoản, Khoa/Phòng, ICD-10 & Nhật ký Audit Log | `ADMIN` |

### 8.2 Quy ước thiết kế UI/UX

- **Bảng màu y tế:** Xanh ngọc lam (`teal-600`) làm màu chủ đạo kết hợp xanh dương (`sky-600`) và nền trắng/xám sáng (`slate-50`); màu đỏ (`red-600`) dành riêng cho cảnh báo dị ứng, cờ `CRITICAL` và hành động xóa.
- **Bố cục cố định:** Thanh Sidebar bên trái dùng `sticky top-0 h-screen` luôn bám theo màn hình khi cuộn, tự động lọc mục menu theo vai trò người dùng.
- **Phân quyền hiển thị sạch sẽ:** Cột "Lịch sử" ở trang Bệnh nhân tự động ẩn với `ADMIN`; nút Trợ lý AI, thêm/xóa chẩn đoán ICD-10 và kê phác đồ chỉ hiển thị với `DOCTOR`; nút Xuất CSV chỉ hiển thị với `ANALYST`/`ADMIN`.

### 8.3 Đặc tả các màn hình trọng tâm

- **SC-01 (Landing Page `/`):** Trình bày tổng quan đề tài, 4 chỉ số nổi bật (`4 Vai trò`, `13 Bảng`, `100% Ẩn danh PII`, `Chuẩn ICD-10`), 4 phân hệ cốt lõi, luồng xử lý AI 4 bước, 4 vai trò nội bộ và thẻ thông tin 5 thành viên Nhóm 4 (MSSV + email HUST).
- **SC-02 (Đăng nhập `/login`):** Form email/mật khẩu có nút biểu tượng con mắt bật/tắt hiển thị mật khẩu, link quay lại trang giới thiệu và 4 nút đăng nhập nhanh theo từng vai trò.
- **SC-03 (Hồ sơ Bệnh nhân `/patients`):** Thanh bộ lọc đa tiêu chí (từ khóa, giới tính, nhóm máu, 5 nhóm tuổi, trạng thái & tên bệnh nền, trạng thái & tác nhân dị ứng) kèm bộ đếm kết quả và nút đặt lại; ngăn kéo bên phải (Drawer) quản lý dị ứng và dòng thời gian các đợt khám.
- **SC-05 (Chi tiết Đợt khám & Trợ lý AI `/encounters/[id]`):** Chia 2 cột (7/5):
  - *Cột trái:* Banner đỏ cảnh báo dị ứng, thông tin lâm sàng & bệnh nền, thẻ chỉ số sinh tồn (tự tính BMI + cảnh báo màu hồng) + form nhập nhanh, danh sách xét nghiệm + form thêm XN, danh sách chẩn đoán ICD-10 (có nút xóa cho Bác sĩ) + dropdown chọn mã chuẩn, danh sách phác đồ/đơn thuốc + form kê đơn.
  - *Cột phải (Sticky):* Bảng Trợ lý AI gồm nút **Tóm tắt bệnh án (AI)** và **Gợi ý chẩn đoán & phác đồ**, hiển thị nhãn cảnh báo tham khảo (`disclaimer`), gợi ý chẩn đoán có nút **Áp dụng** 1 chạm, cảnh báo dị ứng, nút đánh giá **Hữu ích / Chưa ổn** và thanh chuyển đổi **Lịch sử tương tác AI**.
- **SC-06 (Dashboard Phân tích `/analytics`):** Bộ lọc Khoa + Khoảng thời gian + nút Xuất CSV; 4 thẻ KPI; 4 biểu đồ Recharts (LineChart xu hướng tháng, Horizontal BarChart Top ICD-10, BarChart theo Khoa, BarChart 5 nhóm tuổi).
- **SC-07 (Quản trị `/admin`):** Bố cục 2×2 gồm Tài khoản nội bộ, Audit Log, Khoa/Phòng và ICD-10 — 3 mục danh mục đều có bộ lọc nhỏ gọn, form thêm mới, nút chỉnh sửa inline và nút xóa có hộp thoại xác nhận.

---

## 9. ACTIVITY DIAGRAM

### 9.1 Đăng nhập & Điều hướng theo vai trò

```mermaid
flowchart TD
    Start(["Bắt đầu"]) --> Form["Nhập email & mật khẩu tại /login"]
    Form --> CallAPI["POST /api/v1/auth/login"]
    CallAPI --> Valid{"Email & mật khẩu đúng?"}
    Valid -- "Không" --> Err401["Trả 401 & hiển thị lỗi"]
    Err401 --> Form
    Valid -- "Đúng" --> Active{"is_active == TRUE?"}
    Active -- "Không" --> Err403["Trả 403: Tài khoản đã bị khóa"]
    Err403 --> End1(["Kết thúc"])
    Active -- "Có" --> Token["Sinh JWT + Ghi AuditLog(LOGIN)"]
    Token --> Role{"Kiểm tra vai trò"}
    Role -- "ANALYST" --> GoAna["Chuyển hướng /analytics"]
    Role -- "ADMIN / NURSE / DOCTOR" --> GoEnc["Chuyển hướng /encounters"]
    GoAna --> End2(["Kết thúc"])
    GoEnc --> End2
```

### 9.2 Quy trình khám bệnh & Ghi nhận dữ liệu lâm sàng

```mermaid
flowchart TD
    Start(["Tiếp nhận bệnh nhân"]) --> Exists{"Đã có hồ sơ?"}
    Exists -- "Chưa" --> CreateP["Tạo hồ sơ bệnh nhân, bệnh nền & dị ứng"]
    Exists -- "Rồi" --> OpenEnc["Mở đợt khám mới (Encounter)"]
    CreateP --> OpenEnc
    OpenEnc --> Vitals["Nhập chỉ số sinh tồn"]
    Vitals --> CalcBMI["Backend tự tính BMI & phát cảnh báo vượt ngưỡng"]
    CalcBMI --> Labs["Nhập kết quả xét nghiệm cận lâm sàng"]
    Labs --> DoctorExam["Bác sĩ xem Timeline & cảnh báo dị ứng"]
    DoctorExam --> UseAI{"Dùng Trợ lý AI?"}
    UseAI -- "Có" --> AI["Gọi AI tóm tắt / gợi ý tham khảo"]
    UseAI -- "Không" --> Diag["Chốt mã chẩn đoán ICD-10"]
    AI --> Diag
    Diag --> Plan["Lập phác đồ điều trị & kê đơn thuốc"]
    Plan --> Complete["Hoàn tất đợt khám (COMPLETED / DISCHARGED)"]
    Complete --> Analytics["Dữ liệu tự động cập nhật Dashboard Phân tích"]
    Analytics --> End(["Kết thúc"])
```

### 9.3 Xử lý Trợ lý AI (Ẩn danh PII & Dự phòng lỗi)

```mermaid
flowchart TD
    Start(["Bác sĩ bấm Gợi ý AI"]) --> CheckRole{"Quyền DOCTOR?"}
    CheckRole -- "Không" --> Deny["Trả 403 Forbidden"]
    Deny --> End1(["Kết thúc"])
    CheckRole -- "Có" --> Load["Nạp đợt khám, dị ứng, sinh hiệu, xét nghiệm"]
    Load --> Anon["Chạy PII Anonymizer (loại họ tên, SĐT, CCCD, mã BN)"]
    Anon --> Provider{"AI_PROVIDER?"}
    Provider -- "gemini / openai" --> CallExt["Gọi LLM API (JSON Schema, timeout 15s)"]
    Provider -- "mock" --> CallMock["Chạy bộ sinh gợi ý lâm sàng Mock"]
    CallExt --> Ok{"Thành công?"}
    Ok -- "Lỗi / Timeout" --> Err503["Trả 503 thông báo thân thiện (không gián đoạn khám)"]
    Err503 --> End1
    Ok -- "Có" --> Save["Lưu ai_interactions + audit_logs"]
    CallMock --> Save
    Save --> Show["Hiển thị gợi ý kèm disclaimer + nút Áp dụng & Đánh giá"]
    Show --> End2(["Kết thúc"])
```

---

## 10. SEQUENCE DIAGRAM

### 10.1 Đăng nhập & Xác thực JWT

```mermaid
sequenceDiagram
    actor User as Nhân viên y tế
    participant FE as Next.js Frontend
    participant API as AuthRouter (FastAPI)
    participant SEC as security.py
    participant DB as PostgreSQL / SQLite

    User->>FE: Nhập email, mật khẩu + bấm Đăng nhập
    FE->>API: POST /api/v1/auth/login
    API->>DB: SELECT User JOIN Department WHERE email = ?
    DB-->>API: User record
    API->>SEC: verify_password(plain, password_hash)
    alt Hợp lệ & is_active = True
        SEC-->>API: True
        API->>SEC: create_access_token(user.id, user.role)
        SEC-->>API: JWT Bearer Token
        API->>DB: INSERT audit_logs (action = LOGIN)
        API-->>FE: 200 OK { access_token, user }
        FE-->>User: Lưu token & điều hướng trang theo vai trò
    else Không hợp lệ
        API-->>FE: 401 / 403 Error
        FE-->>User: Hiển thị thông báo lỗi
    end
```

### 10.2 Bác sĩ gọi Trợ lý AI gợi ý lâm sàng & Áp dụng chẩn đoán

```mermaid
sequenceDiagram
    actor Doc as Bác sĩ (DOCTOR)
    participant FE as EncounterDetail UI
    participant AI_R as AIRouter
    participant AI_S as ai_service.py
    participant LLM as Gemini / OpenAI / Mock
    participant DB as PostgreSQL / SQLite

    Doc->>FE: Nhấn "Gợi ý chẩn đoán & phác đồ"
    FE->>AI_R: POST /api/v1/ai/encounters/{id}/suggest (JWT)
    AI_R->>AI_R: require_roles("DOCTOR")
    AI_R->>DB: Nạp Encounter + Patient.allergies + Vitals + Labs
    DB-->>AI_R: Dữ liệu lâm sàng
    AI_R->>AI_S: anonymize_encounter_context(encounter)
    AI_S-->>AI_R: JSON ẩn danh (không chứa PII)
    AI_R->>AI_S: generate_clinical_suggestion(anonymized)
    AI_S->>LLM: Prompt + JSON Schema (timeout 15s)
    alt LLM phản hồi thành công
        LLM-->>AI_S: Structured JSON Output
        AI_S-->>AI_R: (ai_output, model_name, latency_ms)
        AI_R->>DB: INSERT ai_interactions & audit_logs
        AI_R-->>FE: 200 OK (AIInteractionOut)
        FE-->>Doc: Hiển thị gợi ý + cảnh báo dị ứng + disclaimer
        Doc->>FE: Kiểm chứng & bấm "Áp dụng" mã ICD-10
        FE->>DB: POST /api/v1/encounters/{id}/diagnoses
        FE-->>Doc: Lưu chẩn đoán chính thức vào hồ sơ
    else LLM lỗi / Timeout
        LLM-->>AI_S: Exception / Timeout
        AI_R-->>FE: 503 Service Unavailable
        FE-->>Doc: Thông báo AI tạm gián đoạn, tiếp tục khám bình thường
    end
```

### 10.3 Xuất báo cáo phân tích CSV & Ghi Audit Log

```mermaid
sequenceDiagram
    actor Ana as Chuyên viên phân tích
    participant FE as Analytics Dashboard
    participant API as AnalyticsRouter
    participant DB as PostgreSQL / SQLite

    Ana->>FE: Chọn lọc Khoa + 180 ngày & bấm "Xuất CSV"
    FE->>API: GET /api/v1/analytics/export?days=180&department_id=... (JWT)
    API->>API: require_roles("ANALYST", "ADMIN")
    API->>DB: Truy vấn Encounter JOIN Patient, Department, Diagnosis
    DB-->>API: Danh sách đợt khám
    API->>API: Tạo luồng CSV (UTF-8 BOM utf-8-sig)
    API->>DB: INSERT audit_logs (EXPORT_ANALYTICS_CSV)
    API-->>FE: 200 OK (StreamingResponse text/csv)
    FE-->>Ana: Trình duyệt tải xuống cpas_pathology_report.csv
```

---

## 11. THIẾT KẾ BẢO MẬT

### 11.1 Luồng xác thực JWT & Phân quyền RBAC

```mermaid
sequenceDiagram
    participant FE as Next.js Client
    participant DEP as get_current_user & require_roles
    participant DB as Database
    participant EP as Endpoint Handler

    FE->>DEP: Request + Authorization: Bearer <JWT>
    DEP->>DEP: Giải mã JWT (HS256, kiểm tra exp)
    alt Token hợp lệ
        DEP->>DB: Nạp User theo sub (user_id)
        alt User tồn tại & is_active = True
            DEP->>DEP: Kiểm tra user.role ∈ allowed_roles
            alt Đủ quyền
                DEP->>EP: Cho phép thực thi
                EP-->>FE: 200 / 201 / 204
            else Sai vai trò
                DEP-->>FE: 403 Forbidden
            end
        else Tài khoản bị khóa/xóa
            DEP-->>FE: 401 Unauthorized
        end
    else Token thiếu/sai/hết hạn
        DEP-->>FE: 401 Unauthorized (FE tự xóa phiên & chuyển /login)
    end
```

### 11.2 Bảo mật mật khẩu & Phiên JWT
- **Mật khẩu (`security.py`):** Băm bằng `hashlib.pbkdf2_hmac("sha256", password, salt, 120_000)` với `salt = secrets.token_hex(16)`, lưu dưới dạng `pbkdf2_sha256$<salt>$<hash>`. Khi đăng nhập so sánh bằng `hmac.compare_digest` chống tấn công timing attack.
- **JWT:** Dùng `PyJWT`, khóa bí mật `JWT_SECRET` cấu hình qua biến môi trường (`.env`, đã liệt kê trong `.gitignore`), thời hạn 480 phút. Mọi request đều nạp lại trạng thái `User.is_active` từ CSDL nên tài khoản vừa bị Admin khóa sẽ lập tức mất quyền truy cập.

### 11.3 Bảo vệ dữ liệu định danh (PII) khi tích hợp AI
- Toàn bộ yêu cầu gọi LLM đều đi qua bộ lọc `anonymize_patient_context()` và `anonymize_encounter_context()` tại Backend.
- Đã có kiểm thử tự động `test_05_ai_pii_anonymization_and_feedback` trong [backend/tests/test_api.py](../backend/tests/test_api.py) đọc trực tiếp trường `anonymized_input` trong bảng `ai_interactions` để khẳng định không chứa `full_name`, `patient_code` hay `phone`.

### 11.4 Nhật ký truy cập (Audit Log) & CORS
- Mọi thao tác nhạy cảm (`LOGIN`, `VIEW_PATIENT`, `CREATE_PATIENT`, `ADD_ALLERGY`, `CREATE_ENCOUNTER`, `ADD_DIAGNOSIS`, `DELETE_DIAGNOSIS`, `CREATE_TREATMENT_PLAN`, `AI_PATIENT_SUMMARY`, `AI_CLINICAL_SUGGESTION`, `AI_FEEDBACK`, `EXPORT_ANALYTICS_CSV`, và toàn bộ CRUD của `ADMIN`) đều được ghi vào bảng `audit_logs` cùng `user_id`, `action`, `resource_type`, `resource_id`, `details` và `ip_address`.
- **CORS:** Chỉ cho phép các origin liệt kê trong `CORS_ORIGINS` (mặc định `http://localhost:3000`, `http://127.0.0.1:3000`).

---

## 12. KẾT LUẬN

### 12.1 Tóm tắt thiết kế

Tài liệu SDD hoàn chỉnh cho hệ thống **CPAS** đã được đối chiếu đồng bộ với mã nguồn thực tế, bao gồm:
- **4 vai trò nội bộ (`ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`)** và **7 module chức năng** khép kín quy trình quản lý hồ sơ bệnh lý — hỗ trợ AI — phân tích dữ liệu.
- **Kiến trúc 3 tầng tách biệt:** `Next.js 15` + `FastAPI` + `PostgreSQL 16 / SQLite` + `LLM API (Gemini / OpenAI / Mock)` qua tầng lọc ẩn danh PII.
- **13 bảng CSDL chuẩn hóa** (ERD + Index tối ưu), **38+ REST API endpoints** có OpenAPI/Swagger tự động và **7 màn hình giao diện** hoàn chỉnh.
- **Bộ kiểm thử tự động 6 nhóm test tích hợp** (`backend/tests/test_api.py`) và kiểm chứng kiểu tĩnh TypeScript (`tsc --noEmit` / `next build`) đạt 100% PASS.

### 12.2 Đối chiếu với yêu cầu đề tài

| Mục tiêu trong mô tả đề tài | Phần đáp ứng trong thiết kế & mã nguồn |
|---|---|
| Quản lý dữ liệu bệnh lý tại bệnh viện | M3 & M4: 13 bảng chuẩn hóa, mã bệnh ICD-10, sinh hiệu, xét nghiệm, Timeline bệnh lý, bộ lọc đa tiêu chí |
| Phân tích dữ liệu bệnh lý, giảm chi phí & nâng cao chất lượng | M6: KPI chất lượng (ALOS, tái khám 30 ngày, tỷ lệ ca nặng), xu hướng theo tháng, Top ICD-10, xuất CSV |
| Tích hợp AI hỗ trợ quản lý hồ sơ và điều trị tốt nhất | M5: Tóm tắt hồ sơ đa lượt khám, gợi ý chẩn đoán/xét nghiệm/phác đồ, cảnh báo dị ứng, ẩn danh PII & Human-in-the-loop |
| Đảm bảo bảo mật thông tin y tế nội bộ | M1 & M7: JWT, PBKDF2-SHA256, RBAC 4 vai trò 2 tầng và Audit Log |

### 12.3 Hạn chế của phiên bản hiện tại

- Chưa hỗ trợ đính kèm và phân tích trực tiếp tệp hình ảnh y tế (X-quang, CT/MRI chuẩn DICOM).
- Xuất báo cáo thống kê mới hỗ trợ định dạng **CSV** (chưa xuất PDF kèm biểu đồ nhúng).
- Chế độ AI mặc định là `mock` để thuận tiện chạy thử không cần khóa API; cần cấu hình `GEMINI_API_KEY` hoặc `OPENAI_API_KEY` trong `backend/.env` khi vận hành thực tế.
- Chưa áp dụng Alembic migration tự động cho thay đổi schema phức tạp trên môi trường production quy mô lớn.

### 12.4 Hướng phát triển

- Bổ sung **Chatbot Hỏi–Đáp bệnh án (Clinical RAG)** cho phép bác sĩ truy vấn lịch sử điều trị bằng ngôn ngữ tự nhiên.
- Xây dựng module **Phân tích hiệu quả phác đồ điều trị** (so sánh ALOS và tỷ lệ tái nhập viện giữa các nhóm thuốc cho cùng mã ICD-10) và **cảnh báo sớm dịch bệnh bất thường**.
- Tích hợp **kiểm tra tương tác thuốc tự động** ngay khi bác sĩ kê đơn và hỗ trợ in đơn thuốc/xuất báo cáo PDF.
- Thiết lập **GitHub Actions CI/CD** và triển khai bản demo trực tuyến (Vercel + Render + PostgreSQL).

---

**HẾT TÀI LIỆU**
