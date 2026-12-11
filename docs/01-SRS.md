# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)

**Tên đề tài:** Xây dựng hệ thống quản lý và phân tích dữ liệu bệnh lý tại một bệnh viện  
**Học phần:** Công nghệ phần mềm (IT3180)  
**Phiên bản:** 1.0  
**Quy mô nhóm:** 5 thành viên  
**Phạm vi sử dụng:** Hệ thống nội bộ bệnh viện (Hospital Internal System)

---

## 1. Giới thiệu (Introduction)

### 1.1. Mục đích
Tài liệu này đặc tả chi tiết các yêu cầu chức năng và phi chức năng cho **Hệ thống Quản lý và Phân tích Dữ liệu Bệnh lý (Clinical Pathology & Analytics System — CPAS)**. Tài liệu là cơ sở thống nhất giữa 5 thành viên trong nhóm cho các giai đoạn thiết kế, lập trình, kiểm thử và nghiệm thu đồ án.

### 1.2. Phạm vi hệ thống
Hệ thống phục vụ **nội bộ bệnh viện** nhằm số hóa, chuẩn hóa quy trình quản lý hồ sơ bệnh lý của bệnh nhân, hỗ trợ bác sĩ ra quyết định lâm sàng bằng trí tuệ nhân tạo (AI) và cung cấp công cụ phân tích dữ liệu bệnh lý cho ban lãnh đạo.

* **Trong phạm vi (In-scope):**
  * Quản lý hồ sơ hành chính, tiền sử bệnh, dị ứng của bệnh nhân.
  * Quản lý toàn bộ vòng đời đợt khám/điều trị (sinh hiệu, triệu chứng, kết quả xét nghiệm, chẩn đoán theo mã ICD-10, phác đồ/đơn thuốc, diễn tiến điều trị).
  * Tích hợp mô hình ngôn ngữ lớn (LLM) để tóm tắt bệnh án đa lượt khám và gợi ý chẩn đoán phân biệt, xét nghiệm bổ sung, phác đồ điều trị tham khảo, cảnh báo dị ứng/tương tác cơ bản.
  * Dashboard phân tích dữ liệu bệnh lý theo khoa, mã bệnh ICD-10, nhóm tuổi, thời gian và hiệu quả điều trị; hỗ trợ xuất báo cáo.
  * Quản trị người dùng, phân quyền theo vai trò (RBAC) và ghi nhật ký truy cập hồ sơ (Audit Log).
* **Ngoài phạm vi (Out-of-scope):**
  * Cổng thông tin cho bệnh nhân tự đăng nhập / đặt lịch khám trực tuyến.
  * Thanh toán viện phí, bảo hiểm y tế (BHYT) và quản lý kho dược phẩm.
  * Tích hợp trực tiếp máy xét nghiệm/chẩn đoán hình ảnh chuẩn DICOM/HL7 thực tế (dữ liệu cận lâm sàng được nhập dưới dạng bảng/văn bản có cấu trúc hoặc tệp đính kèm).

### 1.3. Thuật ngữ và từ viết tắt
| Thuật ngữ | Giải thích |
| :--- | :--- |
| **EMR** | Electronic Medical Record — Hồ sơ bệnh án điện tử. |
| **ICD-10** | International Classification of Diseases, 10th Revision — Bảng phân loại bệnh quốc tế lần thứ 10. |
| **Encounter** | Một đợt khám ngoại trú hoặc đợt điều trị nội trú của bệnh nhân. |
| **CDS** | Clinical Decision Support — Hệ thống hỗ trợ ra quyết định lâm sàng. |
| **LLM** | Large Language Model — Mô hình ngôn ngữ lớn (Gemini API / OpenAI API). |
| **RBAC** | Role-Based Access Control — Kiểm soát truy cập dựa trên vai trò. |
| **Audit Log** | Nhật ký hệ thống ghi lại ai đã xem/thêm/sửa/xóa hồ sơ bệnh án nào vào thời điểm nào. |

---

## 2. Mô tả tổng quan (Overall Description)

### 2.1. Vai trò người dùng (Actors)
Hệ thống có 4 vai trò nội bộ:

1. **Quản trị viên (`ADMIN`):** Quản lý tài khoản nhân viên y tế, phân quyền, quản lý danh mục khoa/phòng, danh mục mã bệnh ICD-10 và theo dõi nhật ký hệ thống (Audit Log).
2. **Điều dưỡng / Nhân viên tiếp đón (`NURSE`):** Tiếp nhận bệnh nhân, tạo/cập nhật hồ sơ hành chính, mở đợt khám, ghi nhận chỉ số sinh tồn (mạch, nhiệt độ, huyết áp, nhịp thở, SpO2, chiều cao, cân nặng) và nhập kết quả xét nghiệm cận lâm sàng.
3. **Bác sĩ (`DOCTOR`):** Tra cứu toàn bộ lịch sử bệnh lý, khám lâm sàng, lập chẩn đoán (ICD-10), xây dựng phác đồ điều trị/đơn thuốc, cập nhật kết quả điều trị và sử dụng **Trợ lý AI** để tóm tắt bệnh án cũng như tham khảo gợi ý lâm sàng.
4. **Lãnh đạo / Chuyên viên phân tích (`ANALYST`):** Xem Dashboard thống kê, phân tích xu hướng bệnh lý, đánh giá hiệu quả điều trị theo khoa/phác đồ và xuất báo cáo tổng hợp.

### 2.2. Ma trận phân quyền tổng quan (RBAC Matrix)
| Chức năng | ADMIN | NURSE | DOCTOR | ANALYST |
| :--- | :---: | :---: | :---: | :---: |
| Quản lý tài khoản, khoa/phòng, ICD-10 | CRUD | Read | Read | Read |
| Xem nhật ký truy cập (Audit Log) | Read | - | - | - |
| Quản lý hồ sơ hành chính bệnh nhân | Read | CRUD | Read/Update | - |
| Ghi nhận sinh hiệu & kết quả xét nghiệm | - | CRUD | CRUD | - |
| Chẩn đoán, kê phác đồ/đơn thuốc | - | Read | CRUD | - |
| Sử dụng Trợ lý AI (Tóm tắt & Gợi ý) | - | - | Use | - |
| Dashboard phân tích & Xuất báo cáo | Read | - | Read (Khoa mình) | Read & Export (Toàn viện) |

### 2.3. Ràng buộc công nghệ & Thiết kế
* **Frontend:** Next.js (React, TypeScript), giao diện trực quan, hỗ trợ biểu đồ phân tích.
* **Backend:** FastAPI (Python 3.11+), kiến trúc RESTful API, xác thực JWT.
* **Cơ sở dữ liệu:** PostgreSQL (hỗ trợ tốt dữ liệu quan hệ + JSONB cho kết quả xét nghiệm linh hoạt và lưu vết phản hồi AI).
* **Tích hợp AI:** Gọi LLM API (Gemini API hoặc OpenAI API) thông qua tầng dịch vụ phía Backend (không gọi trực tiếp từ Frontend để bảo mật API Key và kiểm soát prompt/dữ liệu).

### 2.4. Giả định và nguyên tắc pháp lý / y đức
* **Nguyên tắc Human-in-the-loop:** Mọi kết quả từ AI (tóm tắt, gợi ý chẩn đoán, xét nghiệm, phác đồ) đều có nhãn *"Thông tin tham khảo từ AI — Cần bác sĩ kiểm chứng"*. AI **không** tự động lưu chẩn đoán hay kê đơn nếu chưa có xác nhận của bác sĩ.
* **Dữ liệu phát triển:** Toàn bộ dữ liệu bệnh nhân sử dụng trong đồ án là **dữ liệu giả lập (synthetic data)**, không sử dụng thông tin định danh cá nhân (PII) thật của bệnh nhân ngoài đời thực.

---

## 3. Yêu cầu chức năng (Functional Requirements)

### 3.1. Phân hệ Xác thực & Bảo mật (`FR-AUTH`)
* **FR-AUTH-01 (Đăng nhập / Đăng xuất):** Người dùng đăng nhập bằng email/tên đăng nhập và mật khẩu; hệ thống cấp Access Token & Refresh Token (JWT).
* **FR-AUTH-02 (Phân quyền RBAC):** Mọi API và trang giao diện đều kiểm tra quyền theo vai trò (`ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`).
* **FR-AUTH-03 (Ghi nhật ký truy cập — Audit Log):** Hệ thống tự động ghi lại các thao tác nhạy cảm (xem chi tiết bệnh án, tạo/sửa chẩn đoán, kê đơn, gọi AI, xuất báo cáo) gồm: người thực hiện, hành động, đối tượng, thời gian.

### 3.2. Phân hệ Quản trị hệ thống (`FR-ADM`)
* **FR-ADM-01 (Quản lý người dùng):** Admin tạo, chỉnh sửa, khóa/mở khóa tài khoản nhân viên, gán vai trò và khoa công tác.
* **FR-ADM-02 (Quản lý danh mục Khoa/Phòng):** Thêm, sửa, vô hiệu hóa các khoa (Nội tổng hợp, Tim mạch, Hô hấp, Tiêu hóa, Nhi...).
* **FR-ADM-03 (Quản lý danh mục ICD-10):** Quản lý, tìm kiếm nhanh mã bệnh chuẩn ICD-10 (mã bệnh, tên tiếng Việt/Anh, nhóm bệnh) để chuẩn hóa dữ liệu phục vụ phân tích.

### 3.3. Phân hệ Quản lý Bệnh nhân (`FR-PAT`)
* **FR-PAT-01 (Tạo & cập nhật hồ sơ bệnh nhân):** Lưu thông tin hành chính (Mã bệnh nhân tự sinh, họ tên, ngày sinh, giới tính, SĐT, địa chỉ, nhóm máu).
* **FR-PAT-02 (Quản lý tiền sử & dị ứng):** Lưu danh sách bệnh nền mãn tính (tiểu đường, tăng huyết áp...), tiền sử phẫu thuật và danh sách dị ứng thuốc/thực phẩm (mức độ nhẹ/nặng).
* **FR-PAT-03 (Tìm kiếm & tra cứu nhanh):** Tìm bệnh nhân theo mã bệnh nhân, họ tên, số điện thoại hoặc số CCCD.

### 3.4. Phân hệ Quản lý Đợt khám & Bệnh lý (`FR-ENC`)
* **FR-ENC-01 (Tạo đợt khám / nhập viện):** Điều dưỡng hoặc bác sĩ tạo đợt khám mới (loại: Ngoại trú / Nội trú), gán khoa khám và bác sĩ phụ trách, trạng thái (`WAITING`, `IN_PROGRESS`, `COMPLETED`, `DISCHARGED`).
* **FR-ENC-02 (Ghi nhận chỉ số sinh tồn — Vital Signs):** Nhập mạch, nhiệt độ, huyết áp tâm thu/tâm trương, nhịp thở, SpO2, chiều cao, cân nặng (tự động tính BMI) và cảnh báo trực quan nếu chỉ số vượt ngưỡng bình thường.
* **FR-ENC-03 (Ghi nhận kết quả cận lâm sàng / xét nghiệm):** Nhập các chỉ số xét nghiệm (công thức máu, sinh hóa, nước tiểu, mô tả chẩn đoán hình ảnh) kèm khoảng tham chiếu và cờ bất thường (`NORMAL`, `HIGH`, `LOW`, `CRITICAL`).
* **FR-ENC-04 (Khám lâm sàng & Chẩn đoán):** Bác sĩ ghi nhận lý do khám, triệu chứng lâm sàng, chọn chẩn đoán chính và chẩn đoán phụ theo mã **ICD-10**, mức độ nghiêm trọng (`MILD`, `MODERATE`, `SEVERE`, `CRITICAL`).
* **FR-ENC-05 (Lập phác đồ điều trị & Đơn thuốc):** Bác sĩ kê danh sách thuốc (tên thuốc, liều dùng, tần suất, thời gian dùng), hướng dẫn điều trị không dùng thuốc, lịch hẹn tái khám và ghi chú diễn tiến.
* **FR-ENC-06 (Dòng thời gian bệnh lý — Medical Timeline):** Hiển thị lịch sử tất cả các đợt khám, xét nghiệm và đơn thuốc của bệnh nhân theo trục thời gian để bác sĩ nắm bắt nhanh.

### 3.5. Phân hệ Trợ lý AI hỗ trợ lâm sàng (`FR-AI`)
* **FR-AI-01 (Tóm tắt hồ sơ bệnh án — Patient Summary):** Khi bác sĩ nhấn "Tóm tắt bằng AI", hệ thống tổng hợp tiền sử, dị ứng và các đợt khám/xét nghiệm gần nhất thành bản tóm tắt có cấu trúc: *Bối cảnh bệnh nhân, Vấn đề bệnh lý chính, Diễn biến xét nghiệm đáng chú ý, Thuốc đang sử dụng*.
* **FR-AI-02 (Gợi ý chẩn đoán & Xét nghiệm tham khảo):** Dựa trên triệu chứng hiện tại, sinh hiệu, kết quả xét nghiệm và tiền sử của đợt khám, AI trả về kết quả có cấu trúc (JSON) gồm:
  * Top 3 chẩn đoán phân biệt kèm mã ICD-10 gợi ý và lập luận ngắn gọn.
  * Danh sách xét nghiệm cận lâm sàng nên chỉ định thêm để khẳng định chẩn đoán.
* **FR-AI-03 (Gợi ý phác đồ & Cảnh báo an toàn):** Dựa trên chẩn đoán và danh sách dị ứng/bệnh nền của bệnh nhân, AI gợi ý hướng phác đồ điều trị tham khảo và **cảnh báo nổi bật** nếu có nguy cơ dị ứng thuốc hoặc chống chỉ định với bệnh nền.
* **FR-AI-04 (Lưu vết & Đánh giá gợi ý AI):** Hệ thống lưu lại lịch sử các lần gọi AI gắn với đợt khám và cho phép bác sĩ đánh dấu mức độ hữu ích (`Hữu ích` / `Không phù hợp` kèm ghi chú) để theo dõi chất lượng hỗ trợ AI.

### 3.6. Phân hệ Phân tích Dữ liệu Bệnh lý & Báo cáo (`FR-ANA`)
* **FR-ANA-01 (Tổng quan chỉ số bệnh viện — KPI Cards):** Hiển thị tổng số bệnh nhân, số đợt khám trong kỳ, tỷ lệ ca nặng/nguy kịch, thời gian điều trị trung bình (ALOS) và tỷ lệ tái nhập viện trong 30 ngày.
* **FR-ANA-02 (Phân tích cơ cấu bệnh lý):** Biểu đồ Top 10 mã bệnh ICD-10 phổ biến nhất; phân bố bệnh lý theo khoa, theo nhóm tuổi và giới tính.
* **FR-ANA-03 (Phân tích xu hướng theo thời gian):** Biểu đồ đường (Line Chart) thể hiện số ca mắc của từng nhóm bệnh theo tuần/tháng để phát hiện sớm xu hướng gia tăng bất thường (ví dụ bệnh hô hấp theo mùa).
* **FR-ANA-04 (Bộ lọc đa chiều & Xuất báo cáo):** Cho phép lọc Dashboard theo khoảng thời gian, khoa, nhóm bệnh ICD-10; hỗ trợ xuất dữ liệu thống kê ra tệp **CSV** hoặc in báo cáo **PDF**.

---

## 4. Quy trình nghiệp vụ cốt lõi (Core Workflow)

```mermaid
flowchart TD
    A["1. Điều dưỡng tiếp nhận bệnh nhân"] --> B{"Đã có hồ sơ?"}
    B -- "Chưa" --> C["Tạo hồ sơ hành chính, tiền sử & dị ứng"]
    B -- "Rồi" --> D["Mở đợt khám mới (Encounter)"]
    C --> D
    D --> E["Ghi nhận chỉ số sinh tồn & kết quả xét nghiệm"]
    E --> F["2. Bác sĩ xem dòng thời gian bệnh lý"]
    F --> G["Gọi Trợ lý AI tóm tắt bệnh án cũ"]
    G --> H["Khám lâm sàng & nhập triệu chứng"]
    H --> I["Gọi Trợ lý AI gợi ý chẩn đoán, xét nghiệm & phác đồ"]
    I --> J["Bác sĩ kiểm chứng, chốt mã ICD-10 & kê phác đồ"]
    J --> K["Hoàn tất đợt khám / Xuất viện"]
    K --> L["3. Dữ liệu tự động tổng hợp lên Dashboard Phân tích"]
```

---

## 5. Yêu cầu phi chức năng (Non-Functional Requirements)

| Mã | Nhóm | Yêu cầu chi tiết |
| :--- | :--- | :--- |
| **NFR-01** | **Hiệu năng** | Các API CRUD thông thường phản hồi `< 500ms`; truy vấn Dashboard phân tích `< 2s` với tập dữ liệu ~10.000 đợt khám; tác vụ gọi AI phản hồi `< 10s` (có trạng thái loading rõ ràng). |
| **NFR-02** | **Bảo mật** | Mật khẩu băm bằng `bcrypt`/`argon2`; xác thực bằng JWT có thời hạn; kiểm soát RBAC ở mọi endpoint; không gửi thông tin định danh trực tiếp (họ tên, SĐT, CCCD) sang LLM API bên ngoài (ẩn danh hóa trước khi gửi prompt). |
| **NFR-03** | **Độ tin cậy** | Khi LLM API gặp lỗi mạng hoặc hết hạn mức, hệ thống thông báo thân thiện (graceful degradation), **không** làm gián đoạn quy trình khám chữa bệnh và nhập hồ sơ cốt lõi. |
| **NFR-04** | **Khả dụng (UX)** | Giao diện rõ ràng, ít thao tác thừa cho bác sĩ; hiển thị cảnh báo màu sắc cho chỉ số sinh tồn/xét nghiệm bất thường và dị ứng thuốc. |
| **NFR-05** | **Khả năng bảo trì** | Mã nguồn chia lớp rõ ràng (Router → Service → Repository/ORM), có tài liệu API tự động (Swagger/OpenAPI của FastAPI) và chạy dễ dàng qua Docker Compose. |

---

## 6. Gợi ý phân công công việc cho nhóm 5 thành viên

| Thành viên | Vai trò chính | Phụ trách các module |
| :--- | :--- | :--- |
| **TV 1 (Team Lead / Backend)** | Kiến trúc hệ thống & Core API | Thiết kế DB, Auth/RBAC, Audit Log, quản trị Khoa/ICD-10, tích hợp chung. |
| **TV 2 (Backend — EMR)** | Nghiệp vụ hồ sơ bệnh lý | API Bệnh nhân, Đợt khám, Sinh hiệu, Xét nghiệm, Chẩn đoán, Phác đồ & Seed dữ liệu mẫu. |
| **TV 3 (Backend — AI & Analytics)** | AI Engineer & Data Analytics | Dịch vụ LLM (ẩn danh dữ liệu, Prompt Engineering, Structured Output), API thống kê Dashboard & xuất CSV. |
| **TV 4 (Frontend — EMR & AI)** | Giao diện khám chữa bệnh | UI Quản lý bệnh nhân, Timeline bệnh án, Form khám/kê đơn, giao diện Trợ lý AI cho bác sĩ. |
| **TV 5 (Frontend — Analytics & QA)** | Giao diện phân tích, Admin & Kiểm thử | UI Dashboard biểu đồ (Recharts/Chart.js), UI Admin/Audit Log, viết Test Case & tổng hợp báo cáo. |
