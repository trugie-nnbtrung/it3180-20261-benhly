<div align="center">

### ĐẠI HỌC BÁCH KHOA HÀ NỘI
#### TRƯỜNG CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG

---

# BÁO CÁO TỔNG KẾT ĐỒ ÁN HỌC PHẦN

## NHẬP MÔN CÔNG NGHỆ PHẦN MỀM (IT3180)

### ĐỀ TÀI:
# XÂY DỰNG HỆ THỐNG QUẢN LÝ VÀ PHÂN TÍCH DỮ LIỆU BỆNH LÝ TẠI BỆNH VIỆN TÍCH HỢP TRỢ LÝ AI LÂM SÀNG (CPAS)

*(Clinical Pathology & Analytics System)*

---

| Thông tin đồ án | Chi tiết |
| :--- | :--- |
| **Học phần** | Nhập môn Công nghệ phần mềm (`IT3180`) |
| **Học kỳ** | `2026.1` |
| **Mã lớp** | `172879` |
| **Giảng viên hướng dẫn (GVHD)** | **Nguyễn Nhất Hải** |
| **Nhóm thực hiện** | **Nhóm 4** (5 thành viên) |
| **Kho mã nguồn (GitHub)** | `https://github.com/trugie-nnbtrung/it3180-20261-benhly` |
| **Phiên bản sản phẩm** | `v1.0.0` (tài liệu tổng kết đồng bộ 100% với mã nguồn) |

---

### DANH SÁCH THÀNH VIÊN NHÓM 4

| STT | MSSV | Họ và tên | Email sinh viên |
| :---: | :---: | :--- | :--- |
| 1 | `202416528` | Trần Long Khánh | `Khanh.TL2416528@sis.hust.edu.vn` |
| 2 | `202416381` | Dương Phương Tú | `Tu.DP2416381@sis.hust.edu.vn` |
| 3 | `202416374` | Nguyễn Ngọc Bảo Trung | `Trung.NNB2416374@sis.hust.edu.vn` |
| 4 | `202416572` | Đặng Xuân Nam | `Nam.dx2416572@sis.hust.edu.vn` |
| 5 | `202416164` | Lê Minh Đức | `Duc.LM2416164@sis.hust.edu.vn` |

*Hà Nội, Học kỳ 2026.1*

</div>

---

## MỤC LỤC

- [Tóm tắt điều hành (Executive Summary)](#tóm-tắt-điều-hành-executive-summary)
- [Chương 1. Tổng quan đề tài và Phân tích yêu cầu](#chương-1-tổng-quan-đề-tài-và-phân-tích-yêu-cầu)
  - [1.1. Đặt vấn đề và mục tiêu đồ án](#11-đặt-vấn-đề-và-mục-tiêu-đồ-án)
  - [1.2. Phạm vi hệ thống](#12-phạm-vi-hệ-thống)
  - [1.3. Quy trình nghiệp vụ cốt lõi](#13-quy-trình-nghiệp-vụ-cốt-lõi)
  - [1.4. Các tác nhân và Ma trận phân quyền RBAC](#14-các-tác-nhân-và-ma-trận-phân-quyền-rbac)
  - [1.5. Sơ đồ Use Case tổng quan](#15-sơ-đồ-use-case-tổng-quan)
  - [1.6. Tổng hợp Yêu cầu Chức năng và Phi chức năng](#16-tổng-hợp-yêu-cầu-chức-năng-và-phi-chức-năng)
  - [1.7. Nguyên tắc y đức và dữ liệu phát triển](#17-nguyên-tắc-y-đức-và-dữ-liệu-phát-triển)
- [Chương 2. Thiết kế Kiến trúc và Hệ thống](#chương-2-thiết-kế-kiến-trúc-và-hệ-thống)
  - [2.1. Kiến trúc tổng thể 3 tầng](#21-kiến-trúc-tổng-thể-3-tầng)
  - [2.2. Công nghệ sử dụng](#22-công-nghệ-sử-dụng)
  - [2.3. Thiết kế Cơ sở dữ liệu (13 bảng chuẩn hóa)](#23-thiết-kế-cơ-sở-dữ-liệu-13-bảng-chuẩn-hóa)
  - [2.4. Thiết kế giao diện lập trình REST API](#24-thiết-kế-giao-diện-lập-trình-rest-api)
  - [2.5. Thiết kế giao diện người dùng (UI/UX)](#25-thiết-kế-giao-diện-người-dùng-uiux)
- [Chương 3. Thiết kế chuyên sâu: Trợ lý AI Lâm sàng và Bảo mật](#chương-3-thiết-kế-chuyên-sâu-trợ-lý-ai-lâm-sàng-và-bảo-mật)
  - [3.1. Kiến trúc Trợ lý AI hỗ trợ quyết định lâm sàng (CDS)](#31-kiến-trúc-trợ-lý-ai-hỗ-trợ-quyết-định-lâm-sàng-cds)
  - [3.2. Cơ chế ẩn danh PII tự động và Nguyên tắc Human-in-the-loop](#32-cơ-chế-ẩn-danh-pii-tự-động-và-nguyên-tắc-human-in-the-loop)
  - [3.3. Thiết kế bảo mật đa lớp (Authentication, RBAC, Audit Log, CORS)](#33-thiết-kế-bảo-mật-đa-lớp-authentication-rbac-audit-log-cors)
- [Chương 4. Kết quả Hiện thực Hệ thống](#chương-4-kết-quả-hiện-thực-hệ-thống)
  - [4.1. Quy mô mã nguồn và Cấu trúc dự án](#41-quy-mô-mã-nguồn-và-cấu-trúc-dự-án)
  - [4.2. Chi tiết 7 phân hệ chức năng đã hoàn thiện](#42-chi-tiết-7-phân-hệ-chức-năng-đã-hoàn-thiện)
  - [4.3. Đối chiếu mức độ hoàn thành so với đặc tả yêu cầu](#43-đối-chiếu-mức-độ-hoàn-thành-so-với-đặc-tả-yêu-cầu)
- [Chương 5. Kiểm thử và Đánh giá Chất lượng](#chương-5-kiểm-thử-và-đánh-giá-chất-lượng)
  - [5.1. Chiến lược kiểm thử](#51-chiến-lược-kiểm-thử)
  - [5.2. Kết quả kiểm thử tự động và kiểm tra kiểu tĩnh](#52-kết-quả-kiểm-thử-tự-động-và-kiểm-tra-kiểu-tĩnh)
  - [5.3. Tổng hợp 11 Ca kiểm thử hệ thống (Test Cases)](#53-tổng-hợp-11-ca-kiểm-thử-hệ-thống-test-cases)
  - [5.4. Đánh giá đáp ứng Yêu cầu Phi chức năng](#54-đánh-giá-đáp-ứng-yêu-cầu-phi-chức-năng)
- [Chương 6. Hướng dẫn Cài đặt, Triển khai và Vận hành](#chương-6-hướng-dẫn-cài-đặt-triển-khai-và-vận-hành)
  - [6.1. Yêu cầu môi trường](#61-yêu-cầu-môi-trường)
  - [6.2. Cài đặt và khởi chạy cục bộ](#62-cài-đặt-và-khởi-chạy-cục-bộ)
  - [6.3. Cấu hình PostgreSQL 16 và LLM API thực tế](#63-cấu-hình-postgresql-16-và-llm-api-thực-tế)
  - [6.4. Tài khoản mẫu cho 4 vai trò](#64-tài-khoản-mẫu-cho-4-vai-trò)
- [Chương 7. Tổ chức Nhóm, Phân công và Quy trình Phát triển](#chương-7-tổ-chức-nhóm-phân-công-và-quy-trình-phát-triển)
  - [7.1. Phân công công việc cho 5 thành viên](#71-phân-công-công-việc-cho-5-thành-viên)
  - [7.2. Quy trình kỹ thuật phần mềm đã áp dụng](#72-quy-trình-kỹ-thuật-phần-mềm-đã-áp-dụng)
- [Chương 8. Kết luận, Hạn chế và Hướng phát triển](#chương-8-kết-luận-hạn-chế-và-hướng-phát-triển)
  - [8.1. Kết luận chung](#81-kết-luận-chung)
  - [8.2. Bài học kinh nghiệm](#82-bài-học-kinh-nghiệm)
  - [8.3. Hạn chế của phiên bản hiện tại](#83-hạn-chế-của-phiên-bản-hiện-tại)
  - [8.4. Hướng phát triển trong tương lai](#84-hướng-phát-triển-trong-tương-lai)
- [Phụ lục và Tài liệu tham khảo](#phụ-lục-và-tài-liệu-tham-khảo)

---

## TÓM TẮT ĐIỀU HÀNH (EXECUTIVE SUMMARY)

Trong hoạt động khám chữa bệnh tại các bệnh viện hiện nay, dữ liệu bệnh lý của bệnh nhân (tiền sử bệnh nền, dị ứng thuốc, chỉ số sinh tồn, kết quả cận lâm sàng, chẩn đoán và phác đồ điều trị) thường bị phân tán qua nhiều lượt khám hoặc lưu trữ thiếu chuẩn hóa. Điều này làm tăng thời gian tra cứu hồ sơ của bác sĩ, tiềm ẩn rủi ro bỏ sót dị ứng/tương tác thuốc và khiến ban lãnh đạo gặp khó khăn khi phân tích xu hướng bệnh lý để nâng cao chất lượng điều trị.

Trong khuôn khổ học phần **Nhập môn Công nghệ phần mềm (IT3180 — Mã lớp `172879` — Học kỳ `2026.1`)** dưới sự hướng dẫn của **GVHD Nguyễn Nhất Hải**, **Nhóm 4** đã thực hiện trọn vẹn quy trình phát triển phần mềm từ đặc tả yêu cầu (`SRS`), thiết kế kiến trúc & hệ thống (`SDD`), hiện thực mã nguồn đến kiểm thử (`Test Plan`) để xây dựng hoàn chỉnh **Hệ thống Quản lý và Phân tích Dữ liệu Bệnh lý tại Bệnh viện (CPAS — Clinical Pathology & Analytics System)**.

### Các chỉ số hoàn thiện thực tế của sản phẩm

| Hạng mục | Kết quả đạt được (đã kiểm chứng trên mã nguồn) |
| :--- | :--- |
| **Phạm vi nghiệp vụ** | **7 phân hệ chức năng (M1–M7)** khép kín quy trình: Tiếp đón → Khám lâm sàng & Trợ lý AI → Phân tích Dashboard & Quản trị |
| **Phân quyền nội bộ** | **4 vai trò RBAC** (`ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`), bảo vệ **2 tầng** (Backend `require_roles` + Frontend `AppShell` Route Guard 403) |
| **Cơ sở dữ liệu** | **13 bảng quan hệ chuẩn hóa** (`SQLAlchemy 2.0`), hỗ trợ chạy song song **PostgreSQL 16** (Docker) và **SQLite** (Dev) kèm **dữ liệu tự seed** |
| **Giao diện lập trình** | **41 REST API endpoints** (40 endpoints `/api/v1` thuộc 6 router + 1 endpoint `/health`), tài liệu OpenAPI/Swagger tự động tại `/docs` |
| **Giao diện người dùng** | **7 màn hình (`SC-01` → `SC-07`)** xây dựng bằng Next.js 15, React 19, TypeScript 5, Tailwind CSS 3, Recharts 2 |
| **Tích hợp AI an toàn** | **100% ẩn danh PII** tại Backend trước khi gọi LLM (`Gemini` / `OpenAI` / `Mock` dự phòng), tuân thủ tuyệt đối **Human-in-the-loop** |
| **Quy mô mã nguồn** | **6.427 dòng mã nguồn** sạch (Backend: 19 tệp Python / 2.763 dòng; Frontend: 11 tệp TS/TSX/CSS / 3.664 dòng) |
| **Kiểm thử & Chất lượng** | **6/6 nhóm kiểm thử tích hợp Backend PASS** (`3.014s`, bao gồm kiểm chứng tự động ẩn danh PII), **11/11 ca kiểm thử PASS**, **0 lỗi TypeScript** (`tsc --noEmit`) |

---

## CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI VÀ PHÂN TÍCH YÊU CẦU

### 1.1. Đặt vấn đề và mục tiêu đồ án

Hồ sơ bệnh lý là nguồn dữ liệu trọng yếu quyết định trực tiếp đến độ chính xác của chẩn đoán, an toàn dùng thuốc và hiệu quả vận hành của bệnh viện. Tuy nhiên, quy trình quản lý truyền thống đối mặt với bốn thách thức lớn:

1. **Hồ sơ thiếu tập trung và khó tổng hợp:** Bác sĩ phải đọc thủ công nhiều phiếu khám, kết quả xét nghiệm và đơn thuốc rải rác của bệnh nhân mãn tính, gây tốn thời gian trong ca trực áp lực cao.
2. **Nguy cơ sai sót an toàn lâm sàng:** Tiền sử dị ứng thuốc (ví dụ Penicillin, Amoxicillin, NSAIDs) hoặc dấu hiệu sinh tồn nguy kịch dễ bị bỏ sót nếu thiếu cơ chế cảnh báo trực quan ngay tại màn hình khám.
3. **Thiếu chuẩn hóa dữ liệu bệnh lý:** Chẩn đoán ghi bằng văn bản tự do không theo chuẩn quốc tế **ICD-10** khiến việc thống kê cơ cấu bệnh tật và so sánh hiệu quả điều trị theo khoa gặp nhiều trở ngại.
4. **Hạn chế trong khai thác dữ liệu và bảo mật y tế:** Ban lãnh đạo thiếu chỉ số định lượng kịp thời (thời gian nằm viện trung bình ALOS, tỷ lệ ca nặng, tỷ lệ tái khám 30 ngày); đồng thời việc ứng dụng AI phải giải quyết bài toán bảo vệ thông tin định danh cá nhân (PII) và lưu vết truy cập hồ sơ bệnh án.

Từ thực tiễn trên, đồ án đặt ra **4 mục tiêu cốt lõi**:

* **Chuẩn hóa quản lý hồ sơ bệnh lý (EMR):** Số hóa trọn vẹn hồ sơ hành chính, bệnh nền mãn tính, cảnh báo dị ứng, vòng đời đợt khám ngoại trú/nội trú, chỉ số sinh tồn, kết quả cận lâm sàng, chẩn đoán **ICD-10**, phác đồ điều trị và dòng thời gian bệnh lý (*Medical Timeline*).
* **Tích hợp Trợ lý AI hỗ trợ quyết định lâm sàng (CDS):** Ứng dụng mô hình ngôn ngữ lớn (LLM) để tóm tắt hồ sơ đa lượt khám và gợi ý chẩn đoán phân biệt ICD-10, xét nghiệm bổ sung, hướng phác đồ cùng cảnh báo an toàn — có **ẩn danh PII tự động** và tuân thủ **Human-in-the-loop**.
* **Phân tích dữ liệu bệnh lý phục vụ ra quyết định:** Cung cấp Dashboard trực quan hóa KPI chất lượng điều trị, cơ cấu Top 10 mã bệnh ICD-10, xu hướng ca bệnh theo tháng, phân bố theo khoa/nhóm tuổi và xuất báo cáo **CSV**.
* **Đảm bảo an toàn thông tin y tế nội bộ:** Triển khai xác thực JWT, băm mật khẩu an toàn, phân quyền chặt chẽ theo 4 vai trò nội bộ (RBAC 2 tầng) và tự động ghi nhật ký truy cập (**Audit Log**).

### 1.2. Phạm vi hệ thống

Hệ thống **CPAS** được định vị là **ứng dụng web nội bộ bệnh viện (Hospital Internal System)** với ranh giới phạm vi rõ ràng (tham chiếu [`docs/01-SRS.md`](./01-SRS.md)):

* **Trong phạm vi (In-scope):**
  * Trang giới thiệu tổng quan sản phẩm/đội ngũ (`Landing Page`) và đăng nhập phân quyền 4 vai trò nội bộ (`ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`).
  * Quản lý hồ sơ hành chính bệnh nhân, bệnh nền mãn tính, cảnh báo dị ứng thuốc/thực phẩm, lọc đa tiêu chí và xem dòng thời gian bệnh lý (*Medical Timeline*).
  * Quản lý toàn bộ vòng đời đợt khám/điều trị: mở đợt khám, ghi chỉ số sinh tồn (tự tính BMI và cảnh báo vượt ngưỡng), nhập kết quả cận lâm sàng (cờ `NORMAL`/`LOW`/`HIGH`/`CRITICAL`), thêm/xóa chẩn đoán ICD-10, kê phác đồ/đơn thuốc và hoàn tất/xuất viện.
  * Trợ lý AI lâm sàng qua tầng trung gian Backend (ẩn danh PII, hỗ trợ Gemini/OpenAI/Mock), áp dụng nhanh mã ICD-10 sau khi bác sĩ kiểm chứng, lưu lịch sử tương tác và đánh giá phản hồi.
  * Dashboard phân tích dữ liệu bệnh lý đa chiều (lọc theo Khoa & Khoảng thời gian) và xuất tệp **CSV** chuẩn UTF-8 BOM.
  * Quản trị tài khoản nhân viên, danh mục Khoa/Phòng, danh mục mã bệnh ICD-10 (CRUD có bảo vệ toàn vẹn tham chiếu) và giám sát **Audit Log**.
* **Ngoài phạm vi (Out-of-scope):**
  * Cổng thông tin cho bệnh nhân tự đăng nhập, đặt lịch khám trực tuyến hoặc tra cứu bệnh án từ xa.
  * Nghiệp vụ thanh toán viện phí, bảo hiểm y tế (BHYT) và quản lý kho dược phẩm.
  * Tích hợp trực tiếp máy xét nghiệm/chẩn đoán hình ảnh chuẩn DICOM/HL7 thực tế (dữ liệu cận lâm sàng được nhập dưới dạng chỉ số có cấu trúc).
  * AI **không** tự động chốt chẩn đoán hay kê đơn thay bác sĩ.

### 1.3. Quy trình nghiệp vụ cốt lõi

Quy trình vận hành khép kín của CPAS liên kết 3 nhóm nghiệp vụ chính trong bệnh viện: **Tiếp nhận & Cận lâm sàng → Khám lâm sàng & Hỗ trợ AI → Tổng hợp & Phân tích dữ liệu**.

```mermaid
flowchart TD
    A["1. Điều dưỡng tiếp nhận bệnh nhân"] --> B{"Đã có hồ sơ EMR?"}
    B -- "Chưa" --> C["Tạo hồ sơ hành chính, bệnh nền & dị ứng"]
    B -- "Rồi" --> D["Mở đợt khám mới (Encounter)"]
    C --> D
    D --> E["Ghi nhận sinh hiệu (tự tính BMI & cảnh báo) + Kết quả xét nghiệm"]
    E --> F["2. Bác sĩ xem Medical Timeline & banner cảnh báo dị ứng"]
    F --> G["Gọi Trợ lý AI tóm tắt bệnh án đa lượt khám (ẩn danh PII)"]
    G --> H["Khám lâm sàng & gọi AI gợi ý chẩn đoán ICD-10, xét nghiệm, phác đồ"]
    H --> I["Bác sĩ kiểm chứng (Human-in-the-loop), chốt mã ICD-10 & kê đơn thuốc"]
    I --> J["Hoàn tất đợt khám / Xuất viện (COMPLETED / DISCHARGED)"]
    J --> K["3. Dữ liệu tự động tổng hợp lên Dashboard Phân tích & Xuất báo cáo CSV"]
```

### 1.4. Các tác nhân và Ma trận phân quyền RBAC

Hệ thống tổ chức kiểm soát truy cập theo mô hình **RBAC (Role-Based Access Control)** với **4 vai trò nội bộ**:

1. **Quản trị viên (`ADMIN`):** Quản lý tài khoản nhân viên (tạo, sửa, khóa/mở khóa, xóa an toàn), danh mục Khoa/Phòng, danh mục mã bệnh chuẩn ICD-10; theo dõi danh sách bệnh nhân/đợt khám, Dashboard phân tích và là vai trò duy nhất được tra cứu nhật ký bảo mật (**Audit Log**).
2. **Điều dưỡng / Tiếp đón (`NURSE`):** Tạo và cập nhật hồ sơ hành chính bệnh nhân, tiền sử bệnh nền, cảnh báo dị ứng; xem dòng thời gian bệnh lý; mở đợt khám; nhập chỉ số sinh tồn và kết quả xét nghiệm cận lâm sàng.
3. **Bác sĩ (`DOCTOR`):** Thực hiện trọn vẹn quy trình khám chữa bệnh: tra cứu hồ sơ & Timeline, ghi sinh hiệu/xét nghiệm, sử dụng **Trợ lý AI** (tóm tắt bệnh án & gợi ý lâm sàng), thêm/xóa chẩn đoán chuẩn ICD-10, lập phác đồ/đơn thuốc, hoàn tất đợt khám và xem Dashboard phân tích.
4. **Chuyên viên phân tích / Lãnh đạo (`ANALYST`):** Khai thác Dashboard thống kê xu hướng bệnh lý toàn viện theo bộ lọc đa chiều và xuất báo cáo CSV. *Để bảo vệ quyền riêng tư bệnh nhân, vai trò này bị chặn hoàn toàn quyền truy cập danh sách PII bệnh nhân và chi tiết đợt khám.*

| Chức năng / Nhóm nghiệp vụ | `ADMIN` | `NURSE` | `DOCTOR` | `ANALYST` |
| :--- | :---: | :---: | :---: | :---: |
| Đăng nhập & xem thông tin cá nhân (`/auth/me`) | ✔ | ✔ | ✔ | ✔ |
| Quản lý Tài khoản, Khoa/Phòng, mã ICD-10 (CRUD) | ✔ | Đọc danh mục | Đọc danh mục | Đọc danh mục |
| Tra cứu nhật ký truy cập hệ thống (**Audit Log**) | ✔ | — | — | — |
| Xem & lọc danh sách bệnh nhân đa tiêu chí | ✔ | ✔ | ✔ | — |
| Tạo/sửa hồ sơ bệnh nhân, quản lý dị ứng & xem Timeline | — | ✔ | ✔ | — |
| Mở đợt khám, nhập chỉ số sinh tồn & kết quả xét nghiệm | — | ✔ | ✔ | — |
| Thêm/xóa chẩn đoán ICD-10, kê phác đồ & hoàn tất khám | — | — | ✔ | — |
| Sử dụng Trợ lý AI (Tóm tắt, Gợi ý & Đánh giá phản hồi) | — | — | ✔ | — |
| Xem lịch sử tương tác AI của đợt khám | ✔ | — | ✔ | — |
| Xem Dashboard phân tích dữ liệu bệnh lý | ✔ | — | ✔ | ✔ |
| Xuất báo cáo thống kê định dạng **CSV** | ✔ | — | — | ✔ |

### 1.5. Sơ đồ Use Case tổng quan

Sơ đồ dưới đây mô tả trực quan các nhóm ca sử dụng (`UC01`–`UC11`) và mối quan hệ với 4 tác nhân nội bộ trong hệ thống CPAS:

![Biểu đồ Use Case tổng quan hệ thống CPAS](./Biểu%20đồ%20Use%20Case%20tổng%20quan.png)

*Hình 1.1: Biểu đồ Use Case tổng quan hệ thống CPAS với 4 vai trò nội bộ.*

Trong tài liệu thiết kế chi tiết ([`docs/02-System-Design.md`](./02-System-Design.md)), các ca sử dụng được phân rã đầy đủ thành **11 Use Case trọng tâm**:
* `UC01`: Đăng nhập & Quản lý phiên JWT.
* `UC02` – `UC03`: Quản trị Tài khoản, Khoa/Phòng, ICD-10 và giám sát Audit Log.
* `UC04` – `UC05`: Quản lý hồ sơ bệnh nhân, dị ứng, lọc đa tiêu chí và xem Medical Timeline.
* `UC06` – `UC07`: Mở đợt khám, ghi sinh hiệu/xét nghiệm, chẩn đoán ICD-10, kê phác đồ & hoàn tất khám.
* `UC08` – `UC09`: Trợ lý AI tóm tắt bệnh án đa lượt khám và gợi ý chẩn đoán/xét nghiệm/phác đồ kèm cảnh báo an toàn.
* `UC10` – `UC11`: Xem Dashboard phân tích bệnh lý và xuất báo cáo CSV.

### 1.6. Tổng hợp Yêu cầu Chức năng và Phi chức năng

#### A. Yêu cầu chức năng (19 yêu cầu thuộc 7 phân hệ)

| Nhóm SRS | Mã chi tiết | Tóm tắt yêu cầu chức năng | Module |
| :--- | :--- | :--- | :---: |
| `FR-AUTH` | `FR-01` – `FR-02` | Đăng nhập bằng email/mật khẩu (PBKDF2-SHA256 + JWT); kiểm soát phân quyền RBAC 2 tầng cho 4 vai trò | M1 |
| `FR-ADM` | `FR-03` – `FR-04` | Admin thực hiện CRUD + lọc inline cho Tài khoản nhân viên (kèm khóa/mở khóa), Khoa/Phòng và danh mục ICD-10 | M2 |
| `FR-PAT` | `FR-05` – `FR-08` | Tạo/cập nhật hồ sơ bệnh nhân & bệnh nền; quản lý dị ứng (thêm/xóa, phân mức); lọc đa tiêu chí; xem Medical Timeline | M3 |
| `FR-ENC` | `FR-09` – `FR-13` | Mở đợt khám & cập nhật trạng thái; ghi sinh hiệu (tự tính BMI & phát cảnh báo); nhập kết quả xét nghiệm; thêm/xóa chẩn đoán ICD-10; lập phác đồ/đơn thuốc | M4 |
| `FR-AI` | `FR-14` – `FR-16` | AI tóm tắt tối đa 6 đợt khám gần nhất; AI gợi ý Top 3 chẩn đoán ICD-10, xét nghiệm, phác đồ & cảnh báo dị ứng; áp dụng nhanh 1 chạm & đánh giá phản hồi | M5 |
| `FR-ANA` | `FR-17` – `FR-18` | Dashboard 4 thẻ KPI & 4 biểu đồ bệnh lý; lọc đa chiều theo Khoa & khoảng thời gian; xuất báo cáo CSV UTF-8 BOM | M6 |
| `FR-AUTH-03` | `FR-19` | Tự động ghi nhận Audit Log cho các thao tác nhạy cảm và cho phép Admin tra cứu lịch sử thao tác | M7 |

#### B. Yêu cầu phi chức năng (9 yêu cầu chất lượng)

| Mã | Nhóm | Yêu cầu kỹ thuật cụ thể |
| :--- | :--- | :--- |
| **NFR-01** | Hiệu năng | API CRUD phản hồi `< 500ms`; truy vấn Dashboard `< 2s`; tác vụ gọi LLM đặt giới hạn timeout `15s` kèm trạng thái tải rõ ràng |
| **NFR-02** | Bảo mật mật khẩu | Mật khẩu băm bằng `PBKDF2-SHA256` (salt ngẫu nhiên 16 byte, `120.000` vòng lặp), so sánh bằng `hmac.compare_digest` |
| **NFR-03** | Bảo mật phiên | JWT ký `HS256` thời hạn 480 phút (8 giờ — tương ứng 1 ca trực), xác minh lại trạng thái `is_active` trực tiếp từ CSDL |
| **NFR-04** | Ẩn danh PII | Dữ liệu gửi sang LLM API (`anonymized_input`) tuyệt đối không chứa họ tên, mã bệnh nhân, SĐT, CCCD, địa chỉ |
| **NFR-05** | Human-in-the-loop | Mọi phản hồi AI kèm nhãn cảnh báo `disclaimer`; AI không tự ghi chẩn đoán hay đơn thuốc vào CSDL |
| **NFR-06** | Độ tin cậy (Fallback) | Khi LLM lỗi mạng/timeout trả HTTP `503` thân thiện, không gián đoạn khám bệnh; hỗ trợ `AI_PROVIDER=mock` vận hành độc lập |
| **NFR-07** | Toàn vẹn dữ liệu | Chặn xóa Khoa còn nhân viên/đợt khám, mã ICD-10 đã dùng trong chẩn đoán hoặc tài khoản đã gắn dữ liệu khám/AI |
| **NFR-08** | Khả dụng (UX) | Giao diện tiếng Việt chuẩn UTF-8, Sidebar cố định khi cuộn, phân màu cảnh báo trực quan cho dị ứng và sinh hiệu nguy kịch |
| **NFR-09** | Bảo trì & triển khai | Kiến trúc phân lớp rõ ràng (Router → Service → ORM), OpenAPI/Swagger tự động, chạy mượt trên cả SQLite và PostgreSQL 16 |

### 1.7. Nguyên tắc y đức và dữ liệu phát triển

* **Nguyên tắc Human-in-the-loop:** Toàn bộ đầu ra của Trợ lý AI bắt buộc đi kèm tuyên bố miễn trừ trách nhiệm (*"Thông tin chỉ mang tính chất tham khảo hỗ trợ quyết định lâm sàng. Bác sĩ là người trực tiếp kiểm chứng và chịu trách nhiệm cuối cùng"*). Hệ thống yêu cầu hành động xác nhận tường minh của bác sĩ trước khi lưu bất kỳ mã ICD-10 hoặc đơn thuốc nào vào hồ sơ.
* **Dữ liệu giả lập (Synthetic Data):** Toàn bộ 15 hồ sơ bệnh nhân và 42 đợt khám trong hệ thống được sinh tự động bằng mã giả lập (`backend/app/seed.py`), không sử dụng dữ liệu định danh thực tế của bệnh nhân ngoài đời thực.

---

## CHƯƠNG 2. THIẾT KẾ KIẾN TRÚC VÀ HỆ THỐNG

### 2.1. Kiến trúc tổng thể 3 tầng

CPAS áp dụng **kiến trúc 3 tầng tách biệt (Decoupled 3-Tier Architecture)** kết hợp **tầng điều phối AI & lọc ẩn danh PII (AI Orchestration & PII Filter Layer)** đặt hoàn toàn tại phía Backend:

![Kiến trúc tổng thể hệ thống CPAS](./Kiến%20trúc%20tổng%20thể%20hệ%20thống.png)

*Hình 2.1: Sơ đồ kiến trúc tổng thể 3 tầng của hệ thống CPAS.*

Luồng tương tác giữa các thành phần kỹ thuật trong mã nguồn hiện thực:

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

**Lợi ích của kiến trúc này:**
* **Tách biệt trách nhiệm:** Frontend chỉ đảm nhận hiển thị và tương tác; mọi quy tắc nghiệp vụ, xác thực, phân quyền, ẩn danh dữ liệu và bảo vệ khóa API đều tập trung ở Backend.
* **Khả năng mở rộng và bảo trì:** Các router tách riêng theo miền nghiệp vụ (`auth`, `admin`, `patients`, `encounters`, `ai`, `analytics`); dịch vụ LLM dễ dàng chuyển đổi giữa `mock`, `gemini` và `openai` thông qua biến môi trường `AI_PROVIDER` mà không cần sửa mã Frontend.

### 2.2. Công nghệ sử dụng

| Tầng | Công nghệ & Thư viện | Phiên bản | Vai trò chính |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js (App Router) + React + TypeScript | `15.1` / `19.0` / `5.7` | Xây dựng SPA/SSR hiện đại, kiểm tra kiểu tĩnh nghiêm ngặt |
| **UI & Charts** | Tailwind CSS + Recharts + Lucide React | `3.4` / `2.15` / `0.468` | Thiết kế giao diện y tế tối ưu, vẽ 4 loại biểu đồ phân tích |
| **Backend** | Python + FastAPI + Uvicorn | `3.11+` / `0.115+` / `0.32+` | RESTful API hiệu năng cao, hỗ trợ async, tự sinh OpenAPI/Swagger |
| **ORM & Validation** | SQLAlchemy + Pydantic v2 + pydantic-settings | `2.0.36+` / `2.10+` / `2.6+` | Ánh xạ 13 thực thể CSDL, validate DTO và cấu hình `.env` |
| **Bảo mật** | PyJWT + `hashlib.pbkdf2_hmac` | `2.10+` (stdlib) | Xác thực JWT `HS256` và băm mật khẩu `PBKDF2-SHA256` |
| **Tích hợp AI** | HTTPX Async Client + Gemini / OpenAI / Mock | `0.28+` | Gọi bất đồng bộ LLM API với JSON Structured Output & timeout 15s |
| **Cơ sở dữ liệu** | PostgreSQL 16 (Docker) / SQLite | `16-alpine` / tích hợp | Lưu trữ quan hệ + trường JSON linh hoạt cho bệnh nền/AI/Audit |
| **Kiểm thử** | `unittest` + `FastAPI TestClient` + `tsc` | Python stdlib / TS 5.7 | Kiểm thử tích hợp tự động 6 nhóm kịch bản & kiểm tra kiểu tĩnh |

### 2.3. Thiết kế Cơ sở dữ liệu (13 bảng chuẩn hóa)

Hệ thống thiết kế **13 bảng quan hệ chuẩn hóa** (`backend/app/models.py`), chia thành 5 cụm thực thể rõ ràng nhằm phục vụ đồng thời nghiệp vụ giao dịch hồ sơ (OLTP) và truy vấn thống kê Dashboard (OLAP nhẹ):

![Sơ đồ thực thể liên kết (ERD) 13 bảng CSDL CPAS](./Sơ%20đồ%20thực%20thể%20liên%20kết.png)

*Hình 2.2: Sơ đồ thực thể liên kết (ERD) gồm 13 bảng của hệ thống CPAS.*

#### Danh mục 13 bảng CSDL và chức năng

| STT | Nhóm thực thể | Tên bảng | Khóa chính | Mô tả chức năng |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Tổ chức & Tài khoản | `departments` | UUID (`String(36)`) | Danh mục khoa/phòng chuyên môn (`code` duy nhất, `name`, `is_active`) |
| 2 | Tổ chức & Tài khoản | `users` | UUID (`String(36)`) | Nhân viên y tế nội bộ (`email` duy nhất, `password_hash`, `role`, `department_id`) |
| 3 | Danh mục & Bệnh nhân | `icd10_codes` | `code` (`String(16)`) | Bảng phân loại bệnh quốc tế ICD-10 (`name_vi`, `name_en`, `category`) |
| 4 | Danh mục & Bệnh nhân | `patients` | UUID (`String(36)`) | Hồ sơ hành chính (`patient_code`, họ tên, ngày sinh, nhóm máu, `chronic_conditions` JSON) |
| 5 | Danh mục & Bệnh nhân | `patient_allergies` | UUID (`String(36)`) | Danh sách dị ứng thuốc/thực phẩm (`allergen_type`, `severity`, `reaction`) |
| 6 | Đợt khám & Cận lâm sàng | `encounters` | UUID (`String(36)`) | Đợt khám ngoại trú/nội trú (`encounter_code`, trạng thái, mức độ, triệu chứng, mốc vào/ra) |
| 7 | Đợt khám & Cận lâm sàng | `vital_signs` | UUID (`String(36)`) | Chỉ số sinh tồn theo từng lần đo (mạch, nhiệt độ, huyết áp, nhịp thở, SpO2, chiều cao, cân nặng) |
| 8 | Đợt khám & Cận lâm sàng | `lab_results` | UUID (`String(36)`) | Kết quả xét nghiệm kèm khoảng tham chiếu và cờ bất thường (`NORMAL`/`LOW`/`HIGH`/`CRITICAL`) |
| 9 | Chẩn đoán & Điều trị | `diagnoses` | UUID (`String(36)`) | Chẩn đoán chính/phụ liên kết chuẩn khóa ngoại tới `icd10_codes.code` |
| 10 | Chẩn đoán & Điều trị | `treatment_plans` | UUID (`String(36)`) | Phác đồ điều trị, hướng dẫn không dùng thuốc và ngày hẹn tái khám |
| 11 | Chẩn đoán & Điều trị | `prescription_items` | UUID (`String(36)`) | Chi tiết từng thuốc trong phác đồ (tên thuốc, liều dùng, tần suất, số ngày dùng) |
| 12 | AI & Bảo mật | `ai_interactions` | UUID (`String(36)`) | Lưu vết `anonymized_input`, `ai_output`, `model_name`, `latency_ms`, `feedback_rating` |
| 13 | AI & Bảo mật | `audit_logs` | UUID (`String(36)`) | Nhật ký kiểm toán truy cập (`user_id`, `action`, `resource_type`, `resource_id`, `details`, `ip_address`) |

#### Tối ưu chỉ mục (Indexes) và Toàn vẹn tham chiếu

* **Chỉ mục tối ưu truy vấn (`NFR-01`):**
  * `idx_encounters_analytics (department_id, admitted_at, status, severity)` tăng tốc 4 truy vấn tổng hợp Dashboard.
  * `idx_diagnoses_icd10 (icd10_code, encounter_id)` tăng tốc thống kê Top 10 mã bệnh.
  * `idx_audit_logs_created (created_at, user_id)` tăng tốc tra cứu nhật ký mới nhất.
  * Chỉ mục đơn trên `patients(patient_code, full_name, phone)`, `users(email, role)`, `icd10_codes(category)`.
* **Toàn vẹn dữ liệu (`NFR-07`):**
  * Áp dụng `cascade="all, delete-orphan"` có kiểm soát cho quan hệ cha–con (`Patient` → `PatientAllergy`/`Encounter`, `TreatmentPlan` → `PrescriptionItem`).
  * Kiểm tra ràng buộc nghiệp vụ trước khi xóa ở tầng Quản trị: chặn xóa `Department` còn nhân viên/đợt khám, chặn xóa `ICD10Code` đã gắn chẩn đoán, chặn tự xóa chính mình hoặc xóa `User` đã đứng tên bác sĩ khám/tạo tương tác AI (khuyến nghị dùng chức năng **Khóa tài khoản**).

### 2.4. Thiết kế giao diện lập trình REST API

Backend cung cấp tổng cộng **41 REST API endpoints** (gồm **40 endpoints** dưới tiền tố `/api/v1` thuộc 6 module router và **1 endpoint** kiểm tra trạng thái `GET /health`), tự động sinh tài liệu tương tác Swagger UI tại `http://127.0.0.1:8000/docs`.

| Nhóm Router | Số lượng | Các endpoints chính | Quyền truy cập |
| :--- | :---: | :--- | :--- |
| **System Health** (`main.py`) | 1 | `GET /health` | Công khai |
| **Auth** (`auth.py`) | 2 | `POST /auth/login`, `GET /auth/me` | Công khai / Đã đăng nhập |
| **Admin & Master Data** (`admin.py`) | 13 | CRUD `/departments` (4), CRUD `/icd10` (4), CRUD `/admin/users` (4), `GET /admin/audit-logs` (1) | `ADMIN` (riêng `GET` khoa & ICD-10 cho mọi nhân viên đã đăng nhập) |
| **Patients** (`patients.py`) | 7 | `GET`/`POST /patients`, `GET`/`PATCH /patients/{id}`, `POST`/`DELETE /patients/{id}/allergies`, `GET /patients/{id}/timeline` | `NURSE`, `DOCTOR` (`ADMIN` chỉ xem & lọc) |
| **Encounters** (`encounters.py`) | 9 | `GET`/`POST /encounters`, `GET`/`PATCH /encounters/{id}`, `POST /vitals`, `POST /labs`, `POST`/`DELETE /diagnoses`, `POST /treatment-plan` | `NURSE`, `DOCTOR` (chẩn đoán & phác đồ chỉ dành cho `DOCTOR`; `ADMIN` chỉ xem) |
| **AI Assistant** (`ai.py`) | 4 | `POST /ai/patients/{id}/summary`, `POST /ai/encounters/{id}/suggest`, `GET /ai/encounters/{id}/history`, `PATCH /ai/interactions/{id}/feedback` | `DOCTOR` (`ADMIN` được xem lịch sử AI) |
| **Analytics** (`analytics.py`) | 5 | `GET /analytics/overview`, `/top-diseases`, `/trends`, `/demographics`, `GET /analytics/export` (CSV) | `ANALYST`, `ADMIN`, `DOCTOR` (xuất CSV chỉ cho `ANALYST`, `ADMIN`) |

Mọi phản hồi lỗi đều chuẩn hóa theo mã HTTP (`400`, `401`, `403`, `404`, `422`, `503`) và ẩn hoàn toàn thông tin nhạy cảm (`password_hash`) qua Pydantic v2 response schema.

### 2.5. Thiết kế giao diện người dùng (UI/UX)

Frontend được xây dựng với **7 màn hình chuẩn (`SC-01` → `SC-07`)**, thiết kế theo ngôn ngữ y tế hiện đại (tông chủ đạo `teal-600` kết hợp `sky-600`, nền sáng `slate-50`, cảnh báo dị ứng/nguy kịch màu `red-600`):

| Mã | Đường dẫn | Tên màn hình | Đối tượng sử dụng | Điểm nhấn thiết kế UX |
| :---: | :--- | :--- | :--- | :--- |
| **SC-01** | `/` | Landing Page giới thiệu sản phẩm | Công khai | 4 chỉ số nổi bật, 4 phân hệ, sơ đồ luồng AI 4 bước, 4 vai trò & thẻ 5 thành viên Nhóm 4 |
| **SC-02** | `/login` | Đăng nhập nội bộ | Công khai | Ẩn/hiện mật khẩu, 4 nút đăng nhập nhanh theo vai trò demo, tự điều hướng theo role |
| **SC-03** | `/patients` | Quản lý Hồ sơ Bệnh nhân | `ADMIN`, `NURSE`, `DOCTOR` | Thanh lọc đa tiêu chí (9 tham số), bộ đếm kết quả, Drawer trượt xem Timeline & quản lý dị ứng |
| **SC-04** | `/encounters` | Danh sách Đợt khám | `ADMIN`, `NURSE`, `DOCTOR` | Lọc theo trạng thái (`WAITING`/`IN_PROGRESS`/`COMPLETED`/`DISCHARGED`), modal mở đợt khám mới |
| **SC-05** | `/encounters/[id]` | Chi tiết Đợt khám & Trợ lý AI | `ADMIN`, `NURSE`, `DOCTOR` | Bố cục 2 cột (7/5): Cột trái hồ sơ lâm sàng + banner dị ứng đỏ; Cột phải **Sticky AI Assistant Panel** |
| **SC-06** | `/analytics` | Dashboard Phân tích Bệnh lý | `ANALYST`, `ADMIN`, `DOCTOR` | Bộ lọc Khoa + số ngày (`30`/`90`/`180`/`365`), 4 thẻ KPI, 4 biểu đồ Recharts & nút Xuất CSV |
| **SC-07** | `/admin` | Quản trị Hệ thống & Audit Log | `ADMIN` | Lưới 2×2 (Users, Audit Log, Khoa/Phòng, ICD-10) với bộ lọc gọn, chỉnh sửa trực tiếp (inline) & xác nhận xóa |

---

## CHƯƠNG 3. THIẾT KẾ CHUYÊN SÂU: TRỢ LÝ AI LÂM SÀNG VÀ BẢO MẬT

### 3.1. Kiến trúc Trợ lý AI hỗ trợ quyết định lâm sàng (CDS)

Phân hệ Trợ lý AI là điểm nhấn kỹ thuật của đồ án, được triển khai tại `backend/app/routers/ai.py` và `backend/app/services/ai_service.py` với hai năng lực cốt lõi:

1. **Tóm tắt hồ sơ bệnh án đa lượt khám (`POST /api/v1/ai/patients/{id}/summary`):** Tổng hợp tối đa **6 đợt khám gần nhất** cùng bệnh nền, dị ứng, xét nghiệm bất thường và đơn thuốc thành báo cáo có cấu trúc JSON (`patient_overview`, `key_problems`, `notable_lab_trends`, `active_medications`, `safety_alerts`).
2. **Gợi ý chẩn đoán, xét nghiệm & phác đồ (`POST /api/v1/ai/encounters/{id}/suggest`):** Phân tích lý do khám, triệu chứng, ghi chú lâm sàng, chỉ số sinh tồn mới nhất, kết quả cận lâm sàng và danh sách dị ứng để trả về cấu trúc JSON gồm:
   * `differential_diagnoses`: Tối đa 3 chẩn đoán phân biệt kèm mã **ICD-10**, mức độ tin cậy (`HIGH`/`MEDIUM`/`LOW`) và lập luận y khoa ngắn gọn.
   * `recommended_labs`: Danh sách xét nghiệm cận lâm sàng nên chỉ định thêm kèm lý do.
   * `treatment_suggestions`: Định hướng phác đồ điều trị tham khảo.
   * `safety_alerts`: Cảnh báo dị ứng thuốc theo mức độ và cảnh báo sinh hiệu nguy hiểm (sốt ≥ 39°C, SpO2 < 94%).

![Luồng xử lý Trợ lý AI hỗ trợ lâm sàng CPAS](./Luồng%20trợ%20lý%20AI%20hỗ%20trợ%20lâm%20sàng.png)

*Hình 3.1: Biểu đồ tuần tự (Sequence Diagram) luồng xử lý Trợ lý AI ẩn danh PII và cơ chế dự phòng lỗi.*

**Kiến trúc đa nhà cung cấp & Dự phòng (Multi-provider & Graceful Degradation):**
* Cấu hình linh hoạt qua biến `AI_PROVIDER`:
  * `gemini`: Gọi Google Gemini API (`gemini-2.0-flash`, `responseMimeType: "application/json"`, `temperature: 0.2`).
  * `openai`: Gọi OpenAI Chat Completions API (`gpt-4o-mini`, `response_format: {type: "json_object"}`, `temperature: 0.2`).
  * `mock` (mặc định): Động cơ sinh gợi ý lâm sàng theo luật (`cpas-clinical-mock-v1`) phân tích triệu chứng hô hấp, tim mạch, tiêu hóa, chuyển hóa, dị ứng và sinh hiệu — giúp chạy demo và kiểm thử tự động 100% ổn định mà không phụ thuộc khóa API bên ngoài.
* Mọi lệnh gọi LLM đều đặt giới hạn `ai_timeout_seconds = 15`. Nếu API ngoài gặp lỗi mạng hoặc hết hạn mức, Backend trả mã `503 Service Unavailable` kèm thông báo thân thiện để bác sĩ tiếp tục quy trình khám bình thường mà không bị gián đoạn.

### 3.2. Cơ chế ẩn danh PII tự động và Nguyên tắc Human-in-the-loop

Để tuân thủ yêu cầu bảo vệ dữ liệu y tế nhạy cảm (`NFR-04`), toàn bộ dữ liệu trước khi đưa vào prompt LLM đều bắt buộc đi qua hai hàm lọc tại Backend: `anonymize_patient_context()` và `anonymize_encounter_context()`.

| Nhóm dữ liệu | Các trường **BỊ LOẠI BỎ HOÀN TOÀN** (PII) | Các trường **ĐƯỢC GIỮ LẠI** (Ngữ cảnh lâm sàng ẩn danh) |
| :--- | :--- | :--- |
| **Định danh cá nhân** | `full_name` (họ tên), `patient_code` (mã BN), `phone` (SĐT), `national_id` (CCCD), `address` (địa chỉ), `date_of_birth` (ngày sinh gốc) | `age` (tuổi nguyên tính tự động từ ngày sinh), `gender` (giới tính), `blood_type` (nhóm máu) |
| **Lâm sàng & Tiền sử** | Không lưu tên bác sĩ, không gửi mã nội bộ đợt khám | `chronic_conditions`, `allergies` (tác nhân, mức độ, phản ứng), `chief_complaint`, `symptoms`, `clinical_notes`, `latest_vitals`, `lab_results`, lịch sử tối đa 6 đợt khám gần nhất |

**Tuân thủ Human-in-the-loop:**
* Trường `disclaimer` được đảm bảo chèn bắt buộc vào mọi kết quả AI.
* Trên màn hình `/encounters/[id]`, bác sĩ xem kết quả gợi ý ở cột phải, tự kiểm chứng và bấm nút **Áp dụng** (1 chạm) để lưu mã ICD-10 vào hồ sơ chính thức.
* Mỗi lần gọi AI được lưu vĩnh viễn vào bảng `ai_interactions` (kèm `anonymized_input`, `model_name`, `latency_ms`) và bác sĩ có thể đánh giá **Hữu ích (`HELPFUL`) / Chưa ổn (`NOT_HELPFUL`)** để đo lường chất lượng hỗ trợ.

### 3.3. Thiết kế bảo mật đa lớp (Authentication, RBAC, Audit Log, CORS)

1. **Bảo mật mật khẩu (`backend/app/security.py`):** Sử dụng `hashlib.pbkdf2_hmac("sha256", password, salt, 120_000)` với `salt` ngẫu nhiên 16 byte (`secrets.token_hex(16)`), lưu theo định dạng `pbkdf2_sha256$<salt>$<hash>` và đối chiếu bằng `hmac.compare_digest` nhằm chống tấn công đo thời gian (*timing attack*).
2. **Xác thực phiên JWT (`HS256`):** Token chứa `sub` (user ID), `role`, `iat`, `exp` (mặc định 480 phút = 8 giờ). Trên mỗi request, dependency `get_current_user` truy vấn kiểm tra lại trạng thái `user.is_active` trong CSDL, đảm bảo tài khoản bị Admin khóa sẽ lập tức mất hiệu lực ngay cả khi token chưa hết hạn.
3. **Phân quyền RBAC 2 tầng:**
   * *Tầng Backend:* Mọi endpoint bảo vệ đều khai báo tường minh `Depends(require_roles(...))`, trả `401 Unauthorized` khi thiếu/hết hạn token và `403 Forbidden` khi sai vai trò.
   * *Tầng Frontend:* `AppShell.tsx` vừa lọc menu Sidebar theo vai trò, vừa tích hợp **Route Guard** kiểm tra trực tiếp đường dẫn hiện tại — nếu người dùng gõ trực tiếp URL vượt quyền (ví dụ `ANALYST` truy cập `/patients` hoặc `DOCTOR` truy cập `/admin`), giao diện chặn hiển thị và trả màn hình `403 · Không có quyền truy cập`.
4. **Nhật ký kiểm toán (Audit Log):** Module `backend/app/services/audit.py` ghi vết đồng nhất các hành động nhạy cảm: `LOGIN`, `CREATE_PATIENT`, `VIEW_PATIENT`, `UPDATE_PATIENT`, `ADD_ALLERGY`, `DELETE_ALLERGY`, `CREATE_ENCOUNTER`, `UPDATE_ENCOUNTER`, `ADD_VITAL_SIGN`, `ADD_LAB_RESULT`, `ADD_DIAGNOSIS`, `DELETE_DIAGNOSIS`, `CREATE_TREATMENT_PLAN`, `AI_PATIENT_SUMMARY`, `AI_CLINICAL_SUGGESTION`, `AI_FEEDBACK`, `EXPORT_ANALYTICS_CSV`, và toàn bộ thao tác `CREATE/UPDATE/DELETE` cho `USER`, `DEPARTMENT`, `ICD10`.
5. **Chính sách CORS:** Chỉ cho phép các origin khai báo trong `CORS_ORIGINS` (mặc định `http://localhost:3000` và `http://127.0.0.1:3000`).

---

## CHƯƠNG 4. KẾT QUẢ HIỆN THỰC HỆ THỐNG

### 4.1. Quy mô mã nguồn và Cấu trúc dự án

Toàn bộ sản phẩm đã được hiện thực đầy đủ, tổ chức khoa học và đồng bộ giữa mã nguồn với tài liệu thiết kế:

| Thành phần | Thư mục chính | Số tệp mã nguồn | Tổng số dòng mã (LOC) | Ghi chú |
| :--- | :--- | :---: | :---: | :--- |
| **Backend (FastAPI)** | `backend/app/`, `backend/tests/` | `19` tệp `.py` | `2.763` dòng | 6 router, 2 service, 13 ORM models, seed & 6 nhóm test |
| **Frontend (Next.js)** | `frontend/src/` | `11` tệp `.ts/.tsx/.css` | `3.664` dòng | 7 màn hình App Router, `AppShell` Route Guard, `apiFetch` |
| **Tài liệu & Hạ tầng** | `docs/`, `README.md`, `docker-compose.yml` | `4` tài liệu MD + `4` biểu đồ PNG | — | SRS, SDD, Test Plan, Final Report, Docker PostgreSQL 16 |
| **Tổng cộng mã nguồn** | — | **`30` tệp** | **`6.427` dòng** | Không tính thư viện bên ngoài (`node_modules`, `.venv`) |

**Bộ dữ liệu mẫu khởi tạo tự động (`backend/app/seed.py`):** Khi khởi động lần đầu với CSDL trống, vòng đời `lifespan` của FastAPI tự động tạo 13 bảng và sinh bộ dữ liệu giả lập phong phú gồm: **5 khoa/phòng** (`NOI`, `TIM`, `HOHAP`, `TIEUHOA`, `NOITIET`), **12 mã ICD-10 chuẩn**, **5 tài khoản nhân viên** (đủ 4 vai trò), **15 bệnh nhân** (`BN-100001` → `BN-100015`) kèm bệnh nền/dị ứng thực tế và **42 đợt khám** (`ENC-202601` → `ENC-202642`) phân bố trong ~160 ngày gần nhất theo 8 kịch bản lâm sàng (viêm phổi nặng, viêm phế quản, tăng huyết áp, suy tim nguy kịch, viêm dạ dày HP+, đái tháo đường týp 2, rối loạn lipid máu, nhiễm khuẩn tiết niệu).

### 4.2. Chi tiết 7 phân hệ chức năng đã hoàn thiện

* **M1 — Trang giới thiệu & Xác thực (`/`, `/login`):**
  * Landing Page chuyên nghiệp giới thiệu tổng quan bài toán, 4 phân hệ cốt lõi, luồng AI 4 bước, 4 vai trò nội bộ và danh sách 5 thành viên Nhóm 4.
  * Trang đăng nhập hỗ trợ ẩn/hiện mật khẩu, 4 nút đăng nhập nhanh demo cho từng vai trò và tự động điều hướng (`ANALYST` → `/analytics`, các vai trò khác → `/encounters`).
* **M2 — Quản trị Hệ thống & Danh mục chuẩn (`/admin`):**
  * Giao diện lưới 2×2 trực quan cho phép `ADMIN` thêm mới, tìm kiếm/lọc nhanh inline, chỉnh sửa trực tiếp trên dòng (inline editing), khóa/mở khóa tài khoản và xóa an toàn (kèm kiểm tra ràng buộc khóa ngoại phía Backend) đối với **Tài khoản nhân viên**, **Khoa/Phòng** và **Danh mục ICD-10**.
* **M3 — Hồ sơ Bệnh nhân & Dòng thời gian bệnh lý (`/patients`):**
  * Cung cấp bộ lọc đa tiêu chí kết hợp **9 tham số** (`q`, `gender`, `blood_type`, `min_age`, `max_age`, `has_chronic`, `chronic`, `has_allergy`, `allergen`) với 5 nhóm tuổi cài sẵn (`0-17`, `18-35`, `36-55`, `56-70`, `71+`), hiển thị bộ đếm kết quả và nút đặt lại nhanh.
  * Ngăn kéo trượt bên phải (*Drawer*) hiển thị toàn bộ danh sách dị ứng (cho phép thêm/xóa với `NURSE`/`DOCTOR`) và **Medical Timeline** liệt kê mọi đợt khám kèm chẩn đoán ICD-10, số xét nghiệm bất thường và số thuốc đã kê.
* **M4 — Quản lý Đợt khám & Điều trị Lâm sàng (`/encounters`, `/encounters/[id]`):**
  * Cho phép mở đợt khám ngoại trú/nội trú, lọc theo trạng thái và cập nhật trạng thái hoàn tất/xuất viện (tự ghi nhận `discharged_at`).
  * Module **Chỉ số sinh tồn** tại Backend tự động tính toán **BMI** và phát sinh cảnh báo lâm sàng theo 4 ngưỡng: sốt cao (≥ 38.5°C), SpO2 thấp (< 95%), huyết áp tâm thu cao (≥ 140 mmHg) và nhịp tim bất thường (< 55 hoặc > 100 bpm).
  * Hỗ trợ nhập kết quả xét nghiệm kèm cờ bất thường, thêm và **xóa chẩn đoán ICD-10** (dành riêng cho `DOCTOR`), kê phác đồ điều trị/đơn thuốc chi tiết và hiển thị banner đỏ cảnh báo dị ứng ở đầu hồ sơ.
* **M5 — Trợ lý AI Lâm sàng (`/encounters/[id]`):**
  * Cột phải bám cố định (*Sticky Panel*) với 2 nút chức năng chính (**Tóm tắt bệnh án** và **Gợi ý chẩn đoán & phác đồ**), hiển thị độ trễ thực thi (`latency_ms`), tên mô hình (`model_name`), nhãn tham khảo `disclaimer`, nút **Áp dụng** mã ICD-10 1 chạm, nút đánh giá **Hữu ích / Chưa ổn** và tab tra cứu **Lịch sử tương tác AI**.
* **M6 — Phân tích Dữ liệu Bệnh lý & Báo cáo (`/analytics`):**
  * Gọi song song 4 API thống kê để dựng **4 thẻ KPI** (Tổng lượt khám & bệnh nhân, Tỷ lệ ca nặng/nguy kịch `%`, Thời gian nằm viện trung bình **ALOS** theo ngày, Tỷ lệ tái khám trong 30 ngày `%`) và **4 biểu đồ Recharts** (Biểu đồ đường xu hướng ca bệnh & ca nặng theo tháng, Biểu đồ cột ngang Top 10 mã bệnh ICD-10, Biểu đồ cột phân bố theo Khoa, Biểu đồ cột phân bố 5 nhóm tuổi).
  * Hỗ trợ lọc đa chiều theo Khoa và khoảng thời gian (`30`/`90`/`180`/`365` ngày) cùng nút **Xuất báo cáo CSV** mã hóa `utf-8-sig` (UTF-8 BOM) mở trực tiếp bằng Microsoft Excel không lỗi font tiếng Việt.
* **M7 — Giám sát Nhật ký Truy cập (`/admin`):**
  * Tự động ghi lại đầy đủ hành động, người thực hiện, loại tài nguyên, mã tài nguyên, chi tiết JSON, địa chỉ IP và dấu thời gian; hiển thị danh sách sự kiện mới nhất cho Quản trị viên giám sát.

### 4.3. Đối chiếu mức độ hoàn thành so với đặc tả yêu cầu

| Hạng mục theo SRS (`01-SRS.md`) | Trạng thái | Ghi chú đối chiếu thực tế trên mã nguồn |
| :--- | :---: | :--- |
| `FR-AUTH-01..03` (Xác thực, RBAC, Audit Log) | **Hoàn thành** | Dùng JWT Access Token (hạn 8h, kiểm tra trực tiếp `is_active` từ DB), RBAC 2 tầng & Audit Log đầy đủ *(Refresh Token để ở hướng mở rộng)* |
| `FR-ADM-01..03` (Quản trị Users, Khoa, ICD-10) | **Hoàn thành vượt mức** | Đầy đủ CRUD + chỉnh sửa inline + bộ lọc gọn + bảo vệ ràng buộc khóa ngoại |
| `FR-PAT-01..03` (Hồ sơ BN, Dị ứng, Tìm kiếm) | **Hoàn thành vượt mức** | Hỗ trợ tìm kiếm & lọc đa tiêu chí 9 tham số + Drawer Timeline & Dị ứng |
| `FR-ENC-01..06` (Đợt khám, Sinh hiệu, XN, ICD-10, Phác đồ, Timeline) | **Hoàn thành** | Tự tính BMI + 4 ngưỡng cảnh báo sinh hiệu; bổ sung tính năng xóa chẩn đoán ICD-10 cho Bác sĩ |
| `FR-AI-01..04` (Tóm tắt, Gợi ý, Cảnh báo, Đánh giá) | **Hoàn thành** | Ẩn danh PII 100%, hỗ trợ `mock`/`gemini`/`openai`, nút áp dụng mã 1 chạm, lịch sử & feedback |
| `FR-ANA-01..04` (KPI, Cơ cấu, Xu hướng, Lọc & Xuất) | **Hoàn thành (CSV)** | Đầy đủ KPI + 4 biểu đồ Recharts + lọc đa chiều + xuất **CSV** UTF-8 BOM *(xuất PDF biểu đồ đưa vào hướng phát triển)* |
| `NFR-01..05` (Hiệu năng, Bảo mật, Tin cậy, UX, Bảo trì) | **Hoàn thành** | Mật khẩu dùng `PBKDF2-SHA256` 120.000 vòng (thay thế tương đương `bcrypt` thuộc chuẩn Python stdlib, không cần biên dịch C), hỗ trợ dual SQLite/PostgreSQL |

---

## CHƯƠNG 5. KIỂM THỬ VÀ ĐÁNH GIÁ CHẤT LƯỢNG

### 5.1. Chiến lược kiểm thử

Nhóm triển khai kiểm thử chất lượng phần mềm theo **3 tầng độc lập** (tham chiếu [`docs/03-Test-Plan.md`](./03-Test-Plan.md)):

1. **Kiểm thử tích hợp tự động Backend (`unittest` + `FastAPI TestClient`):** Chạy trực tiếp trên toàn bộ ứng dụng FastAPI tại [`backend/tests/test_api.py`](../backend/tests/test_api.py), kiểm tra xuyên suốt từ tầng HTTP/JWT/RBAC đến ORM CSDL và dịch vụ AI.
2. **Kiểm thử kiểm tra kiểu tĩnh Frontend (`TypeScript Static Type Check`):** Chạy `tsc --noEmit` để xác minh 0 lỗi kiểu dữ liệu, không sai lệch contract giữa DTO Backend và giao diện Frontend.
3. **Kiểm thử đầu-cuối giao diện (End-to-End UI Testing):** Kiểm chứng thực tế tất cả 7 màn hình trên trình duyệt lần lượt với 4 tài khoản đại diện cho `DOCTOR`, `NURSE`, `ANALYST`, `ADMIN`.

### 5.2. Kết quả kiểm thử tự động và kiểm tra kiểu tĩnh

**1. Kết quả chạy bộ kiểm thử tích hợp Backend** (`backend\.venv\Scripts\python.exe backend\tests\test_api.py`):

```text
test_01_auth_and_unauthenticated_access (CPASIntegrationTest) ... ok
test_02_rbac_matrix (CPASIntegrationTest) ... ok
test_03_patient_allergy_and_timeline (CPASIntegrationTest) ... ok
test_04_encounter_clinical_workflow_and_vital_alerts (CPASIntegrationTest) ... ok
test_05_ai_pii_anonymization_and_feedback (CPASIntegrationTest) ... ok
test_06_analytics_and_csv_export (CPASIntegrationTest) ... ok
----------------------------------------------------------------------
Ran 6 tests in 3.014s — OK (100% PASS)
```

Đặc biệt, kịch bản `test_05_ai_pii_anonymization_and_feedback` đọc trực tiếp bản ghi `AIInteraction.anonymized_input` vừa được lưu trong CSDL sau khi gọi AI để khẳng định bằng assertion tự động rằng **họ tên (`full_name`), mã bệnh nhân (`patient_code`) và số điện thoại (`phone`) hoàn toàn không tồn tại** trong dữ liệu gửi đi.

**2. Kết quả kiểm tra kiểu tĩnh TypeScript Frontend** (`tsc --noEmit -p frontend/tsconfig.json`):
* Thoát với mã trạng thái **`0` (0 lỗi biên dịch TypeScript)** trên toàn bộ 11 tệp mã nguồn Frontend.

### 5.3. Tổng hợp 11 Ca kiểm thử hệ thống (Test Cases)

| Mã TC | Yêu cầu liên quan | Kịch bản kiểm thử | Kết quả đạt được | Hình thức | Trạng thái |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **TC-01** | `FR-AUTH-01` | Đăng nhập sai mật khẩu hoặc gọi API không đính JWT | Hệ thống từ chối và trả HTTP `401 Unauthorized` | Auto | **PASS** |
| **TC-02** | `FR-AUTH-02` | `NURSE` gọi AI hoặc kê chẩn đoán; `ANALYST` đọc bệnh nhân/đợt khám; `DOCTOR` xem Users/Audit Log/xuất CSV | Hệ thống chặn truy cập và trả HTTP `403 Forbidden` cho tất cả trường hợp | Auto + UI | **PASS** |
| **TC-03** | `FR-AUTH-03` | `ADMIN` tra cứu Audit Log sau chuỗi thao tác đăng nhập, xem hồ sơ, gọi AI | Ghi nhận đầy đủ người dùng, hành động, đối tượng và thời gian | Auto + UI | **PASS** |
| **TC-04** | `FR-PAT-01`, `02` | Tạo bệnh nhân mới, thêm dị ứng thuốc mức `SEVERE`, xem Timeline và xóa dị ứng | Tạo/xóa chính xác; banner cảnh báo đỏ hiển thị nổi bật | Auto + UI | **PASS** |
| **TC-05** | `FR-ENC-01`, `02` | Tạo đợt khám nội trú, nhập sinh hiệu bất thường (39.4°C, SpO2 91%, HA 145/90, 170cm/68kg) | Backend tự tính BMI = `23.5` và phát sinh ≥ 3 cảnh báo sinh hiệu | Auto + UI | **PASS** |
| **TC-06** | `FR-ENC-03..05` | Nhập XN (`CRP = 48.2 HIGH`), chẩn đoán ICD-10 `J18.9`, kê phác đồ và hoàn tất đợt khám | Lưu đúng quan hệ CSDL, trạng thái chuyển `COMPLETED` kèm `discharged_at` | Auto + UI | **PASS** |
| **TC-07** | `FR-AI-01..03` | Bác sĩ gọi Tóm tắt bệnh án & Gợi ý lâm sàng trên ca bệnh có dị ứng | Trả JSON đúng cấu trúc gồm `disclaimer`, `differential_diagnoses`, `recommended_labs`, `treatment_suggestions`, `safety_alerts` | Auto + UI | **PASS** |
| **TC-08** | `NFR-04` (PII) | Đối chiếu `anonymized_input` trong bảng `ai_interactions` | Không chứa họ tên, mã bệnh nhân, SĐT, CCCD của bệnh nhân | Auto | **PASS** |
| **TC-09** | `FR-AI-04` | Bác sĩ gửi phản hồi đánh giá (`HELPFUL`) kèm ghi chú cho gợi ý AI | Lưu đúng `feedback_rating` và `feedback_note` vào CSDL + ghi Audit Log | Auto + UI | **PASS** |
| **TC-10** | `FR-ANA-01..04` | `ANALYST` lọc Dashboard theo Khoa/180 ngày và bấm Xuất CSV | Hiển thị đúng KPI, Top ICD-10, xu hướng tháng, 5 nhóm tuổi; tải tệp CSV có UTF-8 BOM | Auto + UI | **PASS** |
| **TC-11** | `FR-ADM-01..03` | `ADMIN` thêm/sửa/khóa tài khoản, quản trị Khoa & mã ICD-10, kiểm tra chặn xóa dữ liệu đang dùng | Cập nhật giao diện tức thì, chặn xóa an toàn (HTTP `400`) và ghi nhận Audit Log | UI | **PASS** |

### 5.4. Đánh giá đáp ứng Yêu cầu Phi chức năng

* **Hiệu năng (`NFR-01`):** Toàn bộ 6 nhóm kiểm thử tích hợp (gồm hàng chục lệnh gọi Auth, EMR, AI Mock và 5 API Analytics/Export) hoàn tất trong **3,014 giây**; các endpoint CRUD phản hồi mức chục mili-giây nhờ bộ chỉ mục tối ưu.
* **Bảo mật & Ẩn danh (`NFR-02` – `NFR-04`):** Kiểm chứng thành công cơ chế băm `PBKDF2-SHA256`, kiểm soát RBAC 2 tầng (Backend + Frontend Route Guard) và chứng minh bằng test tự động không lọt PII ra ngoài tầng AI.
* **Độ tin cậy & Khả dụng (`NFR-05` – `NFR-09`):** Hệ thống khởi chạy 1 lệnh với SQLite tự seed dữ liệu, chuyển đổi sang PostgreSQL 16 và Gemini/OpenAI chỉ bằng file `.env`, có cơ chế fallback `503` an toàn không làm gián đoạn luồng khám bệnh.

---

## CHƯƠNG 6. HƯỚNG DẪN CÀI ĐẶT, TRIỂN KHAI VÀ VẬN HÀNH

### 6.1. Yêu cầu môi trường

| Thành phần | Phiên bản tối thiểu | Ghi chú |
| :--- | :--- | :--- |
| **Python** | `≥ 3.11` | Chạy Backend FastAPI & bộ kiểm thử tích hợp |
| **Node.js & npm** | `≥ 20` | Chạy Frontend Next.js 15 |
| **Docker / PostgreSQL** | `PostgreSQL 16` | *Tùy chọn* — mặc định chạy ngay bằng SQLite cục bộ (`cpas_dev.db`) |

### 6.2. Cài đặt và khởi chạy cục bộ

**Bước 1 — Khởi chạy Backend (FastAPI — Cổng `8000`):**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

* API sẵn sàng tại `http://127.0.0.1:8000/api/v1` — Tài liệu Swagger UI tại `http://127.0.0.1:8000/docs`.
* Hệ thống tự động tạo 13 bảng và sinh dữ liệu mẫu ở lần chạy đầu tiên.

**Bước 2 — Khởi chạy Frontend (Next.js — Cổng `3000`):**

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

* Truy cập trình duyệt tại `http://localhost:3000`.

**Bước 3 — Chạy lại bộ kiểm thử tự động:**

```powershell
# Kiểm thử tích hợp Backend (6 nhóm kịch bản)
backend\.venv\Scripts\python.exe backend\tests\test_api.py

# Kiểm tra kiểu tĩnh TypeScript Frontend
.\frontend\node_modules\.bin\tsc.cmd --noEmit -p .\frontend\tsconfig.json
```

### 6.3. Cấu hình PostgreSQL 16 và LLM API thực tế

1. Khởi chạy PostgreSQL 16 bằng Docker Compose:
   ```powershell
   docker compose up -d db
   ```
2. Sao chép tệp mẫu [`backend/.env.example`](../backend/.env.example) thành `backend/.env` và cập nhật:
   ```env
   DATABASE_URL=postgresql+psycopg://cpas:cpas_password@localhost:5432/cpas_db
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_gemini_api_key
   ```
3. Cài driver PostgreSQL (`.\.venv\Scripts\python.exe -m pip install "psycopg[binary]"`) rồi khởi động lại Backend.

### 6.4. Tài khoản mẫu cho 4 vai trò

Hệ thống cung cấp sẵn 4 nút **Đăng nhập nhanh** tại `/login`:

| Vai trò | Email | Mật khẩu | Phạm vi trải nghiệm chính |
| :--- | :--- | :--- | :--- |
| **Bác sĩ (`DOCTOR`)** | `doctor@hospital.vn` | `doctor123` | Khám bệnh, xem Timeline, gọi Trợ lý AI, thêm/xóa chẩn đoán ICD-10, kê phác đồ & xem Dashboard |
| **Điều dưỡng (`NURSE`)** | `nurse@hospital.vn` | `nurse123` | Tiếp đón bệnh nhân, lọc đa tiêu chí, quản lý dị ứng, mở đợt khám, nhập sinh hiệu & xét nghiệm |
| **Phân tích (`ANALYST`)** | `analyst@hospital.vn` | `analyst123` | Khai thác Dashboard phân tích bệnh lý toàn viện & xuất báo cáo CSV |
| **Quản trị (`ADMIN`)** | `admin@hospital.vn` | `admin123` | Quản lý Users, Khoa/Phòng, ICD-10 (CRUD + lọc inline) & giám sát Audit Log |

---

## CHƯƠNG 7. TỔ CHỨC NHÓM, PHÂN CÔNG VÀ QUY TRÌNH PHÁT TRIỂN

### 7.1. Phân công công việc cho 5 thành viên

Nhóm 4 (5 thành viên — Lớp `172879` — GVHD **Nguyễn Nhất Hải**) phân chia công việc rõ ràng theo chuyên môn song song giữa tài liệu CNPM, Backend, AI/Analytics, Frontend và Kiểm thử:

| STT | Thành viên (MSSV) | Vai trò chính | Nhiệm vụ & Phân hệ phụ trách |
| :---: | :--- | :--- | :--- |
| 1 | **Trần Long Khánh** (`202416528`) | Team Lead & Kiến trúc hệ thống | Thiết kế kiến trúc 3 tầng, thiết kế 13 bảng CSDL, phân hệ Auth/JWT/RBAC 2 tầng, Quản trị CRUD & Audit Log, tích hợp chung, hoàn thiện Landing Page & đồng bộ tài liệu SDD/README |
| 2 | **Nguyễn Ngọc Bảo Trung** (`202416374`) | Phân tích nghiệp vụ & Backend EMR | Khởi tạo kho lưu trữ, phân tích bài toán nghiệp vụ, đặc tả User Stories & SRS (`01-SRS.md`), xây dựng nghiệp vụ hồ sơ bệnh nhân, dị ứng, đợt khám, sinh hiệu, xét nghiệm, chẩn đoán ICD-10 & phác đồ |
| 3 | **Đặng Xuân Nam** (`202416572`) | Backend AI, Analytics & Backlog | Xây dựng Product Backlog, Acceptance Criteria, phân tích khoảng trống yêu cầu; phát triển tầng Trợ lý AI (PII Anonymizer, Prompt Engineering, Structured Output, fallback Mock) và API phân tích Dashboard/CSV |
| 4 | **Dương Phương Tú** (`202416381`) | Frontend EMR & Giao diện AI | Xây dựng giao diện Quản lý bệnh nhân (lọc đa tiêu chí, Drawer Timeline & Dị ứng), danh sách đợt khám, chi tiết khám lâm sàng, cảnh báo dị ứng/sinh hiệu và bảng Trợ lý AI tương tác cho bác sĩ |
| 5 | **Lê Minh Đức** (`202416164`) | Frontend Analytics, Admin & QA | Xây dựng Dashboard biểu đồ Recharts & xuất CSV, giao diện Quản trị CRUD/Audit Log, thiết kế bộ ca kiểm thử (`03-Test-Plan.md`), chạy kiểm thử tích hợp/E2E và tổng hợp báo cáo |

### 7.2. Quy trình kỹ thuật phần mềm đã áp dụng

Trong suốt học kỳ `2026.1`, nhóm thực hiện bám sát quy trình Công nghệ phần mềm lặp tăng trưởng gồm 4 pha:

1. **Pha 1 — Khởi tạo & Phân tích yêu cầu:** Xác định bài toán nghiệp vụ, tập quy tắc nghiệp vụ (*Business Rules*), User Stories, tiêu chí nghiệm thu (*Acceptance Criteria*) và chốt tài liệu đặc tả [`docs/01-SRS.md`](./01-SRS.md).
2. **Pha 2 — Thiết kế hệ thống:** Hoàn thiện bộ biểu đồ Use Case, Kiến trúc 3 tầng, ERD 13 bảng, Sequence Diagram luồng AI và đặc tả chi tiết REST API trong [`docs/02-System-Design.md`](./02-System-Design.md).
3. **Pha 3 — Hiện thực hóa & Nâng cấp lặp:** Xây dựng bản MVP chạy trọn vẹn đầu-cuối, sau đó tiến hành chu kỳ rà soát bổ sung các tính năng nâng cao: Landing Page giới thiệu sản phẩm, bộ lọc bệnh nhân đa tiêu chí 9 tham số, CRUD + lọc inline cho trang Quản trị, xóa chẩn đoán ICD-10 cho Bác sĩ và siết chặt RBAC/Route Guard phía Frontend.
4. **Pha 4 — Kiểm thử & Đồng bộ tài liệu:** Chạy bộ kiểm thử tự động Backend (`test_api.py`), kiểm tra kiểu tĩnh TypeScript (`tsc --noEmit`), nghiệm thu giao diện 4 vai trò theo [`docs/03-Test-Plan.md`](./03-Test-Plan.md) và rà soát đồng bộ toàn bộ tài liệu tổng kết.

---

## CHƯƠNG 8. KẾT LUẬN, HẠN CHẾ VÀ HƯỚNG PHÁT TRIỂN

### 8.1. Kết luận chung

Đồ án **Hệ thống Quản lý và Phân tích Dữ liệu Bệnh lý tại Bệnh viện (CPAS)** của **Nhóm 4 (Lớp `172879` — IT3180 — GVHD Nguyễn Nhất Hải)** đã hoàn thành trọn vẹn toàn bộ các mục tiêu đề ra cả về mặt học thuật (tài liệu phân tích, thiết kế, kiểm thử chuẩn mực) lẫn sản phẩm thực thi:

* Xây dựng thành công ứng dụng web full-stack tách biệt 3 tầng (`Next.js 15` + `FastAPI` + `PostgreSQL 16 / SQLite`) với **6.427 dòng mã nguồn**, **13 bảng CSDL chuẩn hóa**, **41 REST API endpoints** và **7 màn hình trực quan**.
* Chứng minh tính khả thi và an toàn khi ứng dụng **Trợ lý AI lâm sàng (CDS)** trong môi trường bệnh viện thông qua cơ chế **ẩn danh PII bắt buộc tại Backend**, đầu ra JSON có cấu trúc, nguyên tắc **Human-in-the-loop** và khả năng chịu lỗi *Graceful Degradation*.
* Kết nối liền mạch dữ liệu khám chữa bệnh chuẩn **ICD-10** với **Dashboard phân tích dữ liệu bệnh lý** (ALOS, tái khám 30 ngày, tỷ lệ ca nặng, xu hướng theo tháng, Top 10 mã bệnh, xuất CSV).
* Đảm bảo chất lượng phần mềm thông qua kiểm thử tích hợp tự động **6/6 nhóm PASS (11/11 Test Cases PASS)** và kiểm tra kiểu tĩnh TypeScript **0 lỗi**.

### 8.2. Bài học kinh nghiệm

* **Tư duy "Thiết kế trước — Lập trình sau":** Việc thống nhất sớm lược đồ 13 bảng, chuẩn mã ICD-10 và ma trận phân quyền RBAC giúp 5 thành viên phát triển song song Backend và Frontend mà hạn chế tối đa xung đột giao diện API.
* **An toàn dữ liệu y tế phải được thiết kế ngay từ lõi (Privacy by Design):** Thay vì cố gắng lọc PII ở phía Client hay phụ thuộc vào lời nhắc prompt, việc tách hẳn hàm `anonymize_*_context()` ở Backend kết hợp test tự động xác minh trên DB giúp đảm bảo tính chắc chắn cao.
* **Trải nghiệm demo và khả năng tái lập:** Cơ chế tự động tạo bảng + tự seed dữ liệu giả lập cùng chế độ `AI_PROVIDER=mock` giúp giảng viên và hội đồng chấm có thể chạy thử ngay toàn bộ tính năng mà không gặp rào cản cấu hình hạ tầng phức tạp.

### 8.3. Hạn chế của phiên bản hiện tại

Bên cạnh các kết quả đạt được, nhóm nhìn nhận thẳng thắn 4 hạn chế của phiên bản `v1.0.0`:

1. **Chưa hỗ trợ dữ liệu hình ảnh y khoa:** Chưa tích hợp lưu trữ và phân tích tệp ảnh chụp X-quang, CT/MRI chuẩn DICOM; kết quả cận lâm sàng hiện lưu ở dạng văn bản và chỉ số có cấu trúc.
2. **Định dạng xuất báo cáo:** Chức năng xuất dữ liệu phân tích hiện hỗ trợ định dạng **CSV** (UTF-8 BOM), chưa hỗ trợ xuất tệp **PDF** nhúng sẵn biểu đồ trực quan hoặc mẫu in đơn thuốc chuẩn.
3. **Quản lý phiên & Migration CSDL ở quy mô sản xuất:** Xác thực hiện dùng Access Token 8 giờ (chưa triển khai cơ chế xoay vòng Refresh Token/thu hồi token phân tán bằng Redis) và chưa áp dụng Alembic migration tự động cho các thay đổi lược đồ phức tạp trên môi trường production lớn.
4. **Cấu hình LLM mặc định:** Chế độ mặc định là `AI_PROVIDER=mock` để chạy ổn định không cần API key; khi triển khai thực tế tại cơ sở y tế cần cấu hình `GEMINI_API_KEY` hoặc `OPENAI_API_KEY` (hoặc triển khai LLM nội bộ on-premise để tối ưu bảo mật).

### 8.4. Hướng phát triển trong tương lai

* **Trợ lý hỏi–đáp bệnh án chuyên sâu (Clinical RAG Chatbot):** Kết hợp cơ sở dữ liệu vector (`pgvector`) cho phép bác sĩ đặt câu hỏi bằng ngôn ngữ tự nhiên trên toàn bộ lịch sử bệnh án và phác đồ chuẩn của Bộ Y tế.
* **Phân tích hiệu quả phác đồ điều trị & Cảnh báo sớm dịch bệnh:** So sánh chỉ số ALOS và tỷ lệ tái nhập viện giữa các nhóm thuốc cho cùng một mã ICD-10; tự động cảnh báo khi số ca bệnh hô hấp/truyền nhiễm theo tuần vượt ngưỡng bất thường.
* **Kiểm tra tương tác thuốc tự động & In ấn y tế:** Tích hợp cơ sở dữ liệu tương tác thuốc–thuốc và thuốc–bệnh nền ngay tại biểu mẫu kê đơn; bổ sung xuất báo cáo **PDF** kèm biểu đồ và in đơn thuốc điện tử.
* **Vận hành sản xuất (DevOps & Security):** Bổ sung Alembic migration, Refresh Token, đường ống CI/CD bằng GitHub Actions (tự động chạy `test_api.py` và `next build` trên mỗi Pull Request) và triển khai môi trường demo trực tuyến.

---

## PHỤ LỤC VÀ TÀI LIỆU THAM KHẢO

### A. Danh mục tài liệu dự án trong kho lưu trữ

1. [`README.md`](../README.md) — Tổng quan dự án, cấu trúc thư mục và hướng dẫn cài đặt nhanh.
2. [`docs/01-SRS.md`](./01-SRS.md) — Tài liệu Đặc tả Yêu cầu Phần mềm (SRS).
3. [`docs/02-System-Design.md`](./02-System-Design.md) — Tài liệu Mô tả Thiết kế Phần mềm (SDD v1.2).
4. [`docs/03-Test-Plan.md`](./03-Test-Plan.md) — Kế hoạch và Kết quả Kiểm thử Hệ thống (Test Plan).
5. [`backend/tests/test_api.py`](../backend/tests/test_api.py) — Bộ mã nguồn kiểm thử tích hợp tự động Backend.

### B. Tài liệu tham khảo kỹ thuật & chuyên môn

1. World Health Organization (WHO), *International Statistical Classification of Diseases and Related Health Problems, 10th Revision (ICD-10)*.
2. FastAPI Documentation — *RESTful API, Dependency Injection & OpenAPI*, `https://fastapi.tiangolo.com`.
3. SQLAlchemy 2.0 Documentation — *Declarative ORM & Relationship Patterns*, `https://docs.sqlalchemy.org`.
4. Next.js 15 & React 19 Documentation — *App Router & TypeScript Integration*, `https://nextjs.org/docs`.
5. Recharts Documentation — *Composable Charting Library for React*, `https://recharts.org`.
6. OWASP Cheat Sheet Series — *Password Storage (PBKDF2-SHA256) & JSON Web Token Security*.
7. Google AI for Developers — *Gemini API Structured Output (`responseMimeType: application/json`)*.

---

<p align="center">
  <i>Báo cáo tổng kết Đồ án môn Nhập môn Công nghệ phần mềm (IT3180) · Mã lớp 172879 · Học kỳ 2026.1 · GVHD: Nguyễn Nhất Hải · Nhóm 4 — Đại học Bách khoa Hà Nội</i>
</p>
