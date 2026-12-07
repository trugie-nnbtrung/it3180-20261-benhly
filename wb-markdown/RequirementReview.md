# Requirement Review & Gap Analysis

**Dự án:** MedBook
**Chức năng:** Dynamic Appointment Rescheduling & Waiting List Management
**Bước:** Step 5 – Requirement Review và Gap Analysis

## Lưu ý quan trọng

- Tài liệu này rà soát chéo toàn bộ Requirement Package (`BusinessProblem.md`, `BusinessRules.md`, `UserStories.md`, `AcceptanceCriteria.md`) đối chiếu với codebase MedBook hiện tại (6 bảng PostgreSQL, các API REST và 12 Business Rules) [W].
- Không tự ý sửa đổi Business Rules; chỉ chỉ ra lỗ hổng, phân tích tác động và đánh dấu các điểm cần Human quyết định trước khi bước vào pha thiết kế kiến trúc.

**Nguồn:** [W] Workbook, [R] README của repo, [P] `doc/prod.md`.

---

## Bảng phân tích các vấn đề (Requirement Gaps)

| ID | Loại vấn đề | Mô tả | Mức độ ảnh hưởng | Đề xuất xử lý | Human cần quyết định |
|---|---|---|---|---|---|
| R-01 | Missing | Database MedBook hiện chỉ có 6 bảng (`patients`, `users`, `specializations`, `doctors`, `slots`, `appointments`), chưa có bảng lưu trữ danh sách chờ (`waiting_list`) và lịch sử đề xuất (`reschedule_offers`) [W, R]. | High | Bổ sung thiết kế 2 bảng mới ở pha Architecture Design, liên kết khóa ngoại với `patients`, `doctors`, `specializations` và `slots`. | [x] |
| R-02 | Conflict | **US-09** viết *"Là bác sĩ, tôi muốn được thông báo..."*, nhưng **Rule 12** quy định hệ thống chỉ có 2 role đăng nhập (`patient`, `staff`), bác sĩ chỉ là dữ liệu và không đăng nhập [W]. | High | Chốt câu hỏi Q20: Hiển thị thông báo của bác sĩ trên dashboard của `staff` quản lý, hoặc bổ sung trường email/sđt vào bảng `doctors`. | [x] |
| R-03 | Conflict | **Rule 10** quy định *"Chỉ nhân viên mới xác nhận lịch (booked → confirmed)"* [W]. Khi bệnh nhân bấm chấp nhận đề xuất (**US-03**), chưa rõ hệ thống tạo lịch ở trạng thái `booked` hay chuyển thẳng sang `confirmed`. | High | Chốt câu hỏi Q22: Giữ nguyên Rule 10 (tạo ở trạng thái `booked` chờ nhân viên duyệt) hoặc cập nhật ngoại lệ vào `BusinessRules.md`. | [x] |
| R-04 | Ambiguous | Trong khoảng thời gian X phút chờ bệnh nhân phản hồi đề xuất, slot vẫn ở trạng thái `available` hay có trạng thái tạm khóa? Nếu giữ `available`, người khác có thể đặt mất qua API `POST /appointments` hiện có (xung đột **US-07**) [W]. | High | Chốt câu hỏi Q14: Bổ sung cơ chế khóa tạm thời hoặc kiểm tra đề xuất đang active trong API `POST /appointments` để trả về lỗi 409. | [x] |
| R-05 | Ambiguous | Toàn bộ các câu hỏi trong `RequirementClarificationLog.md` đang ở trạng thái **Open**, đặc biệt là giá trị X phút (Q12) và công thức chấm điểm ưu tiên (Q7 – Q10). | High | Nhóm BA tổ chức rà soát và chốt câu trả lời cho các câu hỏi trọng yếu (Q2, Q7, Q10, Q12, Q14) trước khi thiết kế DB/API. | [x] |
| R-06 | Edge Case | Database có ràng buộc partial unique index `one_active_appointment_per_slot` [W]. Nếu đề xuất vừa hết hạn (timeout) và chuyển sang người B đúng lúc người A bấm chấp nhận, dễ xảy ra race condition. | Medium | Sử dụng Database Transaction + khóa bản ghi (`SELECT FOR UPDATE`) ở Backend; trả về lỗi 409 (Rule 7) cho thao tác đến sau. | [ ] |
| R-07 | Missing | Các API hiện tại của MedBook đều là REST đồng bộ [W]. Hệ thống chưa có cơ chế chạy ngầm (Background Job/Scheduler) để tự động đếm ngược X phút (**US-06**) và cảnh báo hết danh sách chờ (**US-08**). | Medium | Bổ sung Cron job / Worker kiểm tra các đề xuất quá hạn định kỳ trong thiết kế kiến trúc hệ thống. | [ ] |
| R-08 | Assumption | Tiêu chí "mức độ ưu tiên y tế" (A4) nếu để tự do nhập liệu dễ gây thiếu minh bạch (Fairness) và lộ thông tin bệnh án nhạy cảm (Privacy). | Medium | Chuẩn hóa mức ưu tiên thành các bậc cố định (ví dụ: Thường / Ưu tiên / Khẩn cấp) do `staff` gán, không lưu chi tiết bệnh lý trong bảng chờ. | [x] |

---

## Ghi chú cho nhóm

### Điều kiện tiên quyết trước khi sang Architecture Design
- Cần chốt xong các vấn đề đánh dấu `[x]` ở bảng trên, đặc biệt là **R-02** (vai trò bác sĩ), **R-03** (trạng thái lịch sau khi chấp nhận) và **R-04** (khóa slot tạm thời).

---

## Human checkpoint (nhóm tự kiểm tra)

- [ ] Không còn yêu cầu mơ hồ hoặc mâu thuẫn
- [ ] Các Assumptions và Open Questions đã được xử lý hoặc ghi nhận rõ ràng
- [ ] User Stories và Acceptance Criteria nhất quán
- [ ] Các yêu cầu phi chức năng quan trọng (Performance, Privacy, Fairness) đã được xem xét
- [ ] Requirement phù hợp với hệ thống và API/Service hiện có
- [ ] Requirement Package sẵn sàng cho bước thiết kế kiến trúc
