# KẾ HOẠCH VÀ KẾT QUẢ KIỂM THỬ HỆ THỐNG (TEST PLAN)

**Tên đề tài:** Xây dựng hệ thống quản lý và phân tích dữ liệu bệnh lý tại một bệnh viện (CPAS)  
**Học phần:** Công nghệ phần mềm (IT3180)  
**Tham chiếu:** [01-SRS.md](./01-SRS.md), [02-System-Design.md](./02-System-Design.md)

---

## 1. Chiến lược kiểm thử
Hệ thống được kiểm thử theo 3 mức độ:
1. **Kiểm thử tích hợp API & Nghiệp vụ tự động (Backend Integration Tests):** Chạy bằng `unittest` + `FastAPI TestClient` tại [backend/tests/test_api.py](../backend/tests/test_api.py), bao phủ Auth, RBAC, EMR, cảnh báo sinh hiệu, ẩn danh PII trước khi gọi LLM, Analytics và xuất CSV.
2. **Kiểm thử biên dịch & kiểm tra kiểu tĩnh Frontend (Static Type & Build Check):** Chạy `next build` để xác minh 0 lỗi TypeScript và 0 lỗi đóng gói giao diện.
3. **Kiểm thử chức năng đầu-cuối (Manual End-to-End UI Testing):** Kiểm chứng các luồng nghiệp vụ chính trên trình duyệt theo 4 vai trò (`ADMIN`, `NURSE`, `DOCTOR`, `ANALYST`).

---

## 2. Danh sách Ca kiểm thử (Test Cases)

| Mã TC | Yêu cầu liên quan | Kịch bản kiểm thử | Kết quả mong đợi | Loại | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-01** | `FR-AUTH-01` | Đăng nhập sai mật khẩu hoặc gọi API không có JWT | Hệ thống trả HTTP `401 Unauthorized` | Auto | PASS |
| **TC-02** | `FR-AUTH-02` | Điều dưỡng (`NURSE`) gọi API Trợ lý AI; Chuyên viên phân tích (`ANALYST`) gọi API danh sách bệnh nhân; Bác sĩ (`DOCTOR`) xem Audit Log | Hệ thống chặn truy cập và trả HTTP `403 Forbidden` cho cả 3 trường hợp | Auto | PASS |
| **TC-03** | `FR-AUTH-03` | Quản trị viên (`ADMIN`) mở danh sách Audit Log sau các thao tác đăng nhập, xem bệnh án, gọi AI | Ghi nhận đầy đủ người thực hiện, hành động, đối tượng và thời gian | Auto | PASS |
| **TC-04** | `FR-PAT-01`, `02` | Tạo hồ sơ bệnh nhân mới, thêm thông tin dị ứng thuốc (mức `SEVERE`), xem Timeline và xóa dị ứng | Tạo/xóa thành công; banner cảnh báo dị ứng hiển thị nổi bật | Auto + UI | PASS |
| **TC-05** | `FR-ENC-01`, `02` | Tạo đợt khám nội trú, nhập sinh hiệu bất thường (39.4°C, SpO2 91%, HA 145/90, 170cm/68kg) | Tự động tính BMI = `23.5` và phát sinh ≥ 3 cảnh báo sinh hiệu bất thường | Auto + UI | PASS |
| **TC-06** | `FR-ENC-03`, `04`, `05` | Nhập kết quả xét nghiệm (cờ `HIGH`), chẩn đoán mã ICD-10 `J18.9`, kê phác đồ/đơn thuốc và hoàn tất đợt khám | Lưu đúng quan hệ CSDL, trạng thái chuyển `COMPLETED` kèm `discharged_at` | Auto + UI | PASS |
| **TC-07** | `FR-AI-01`, `02`, `03` | Bác sĩ gọi Tóm tắt bệnh án & Gợi ý chẩn đoán/phác đồ AI trên đợt khám có bệnh nhân dị ứng thuốc | Trả về JSON đúng cấu trúc gồm `disclaimer`, `differential_diagnoses`, `recommended_labs`, `treatment_suggestions`, `safety_alerts` | Auto + UI | PASS |
| **TC-08** | `NFR-02` (PII) | Kiểm tra trường `anonymized_input` lưu trong bảng `ai_interactions` trước khi gửi LLM | **Không chứa** họ tên, mã bệnh nhân, số điện thoại, CCCD của bệnh nhân | Auto | PASS |
| **TC-09** | `FR-AI-04` | Bác sĩ gửi đánh giá (`HELPFUL`) cho gợi ý AI | Lưu vết `feedback_rating` và `feedback_note` vào `ai_interactions` | Auto + UI | PASS |
| **TC-10** | `FR-ANA-01..04` | Chuyên viên phân tích lọc Dashboard theo khoa/thời gian và bấm Xuất CSV | Hiển thị đúng KPI, biểu đồ Top ICD-10, xu hướng tháng, nhóm tuổi; file CSV tải về có UTF-8 BOM | Auto + UI | PASS |
| **TC-11** | `FR-ADM-01..03` | Admin tạo tài khoản nhân viên mới, khóa/mở khóa tài khoản, thêm Khoa và thêm mã ICD-10 | Cập nhật ngay trên giao diện và ghi nhận vào Audit Log | UI | PASS |

---

## 3. Hướng dẫn chạy lại bộ kiểm thử tự động
```powershell
# Kiểm thử toàn bộ Backend (6 nhóm test case)
backend\.venv\Scripts\python.exe backend\tests\test_api.py

# Kiểm chứng build & TypeScript Frontend
npm.cmd --prefix frontend run build
```
