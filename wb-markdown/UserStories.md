# User Story Backlog

**Dự án:** MedBook
**Chức năng:** Dynamic Appointment Rescheduling & Waiting List Management
**Bước:** Step 3 – Xây dựng User Stories

## Lưu ý quan trọng

- Tất cả câu hỏi trong `RequirementClarificationLog.md` hiện đang ở trạng thái **Open**. Vì vậy **mọi User Story đều phụ thuộc vào Assumption hoặc Open Question**. Cột cuối của bảng chỉ rõ câu hỏi nào.
- Các story **không** tự đặt Business Rule mới. Chi tiết chưa rõ (giá trị X phút, thứ tự tiêu chí, số đề xuất cùng lúc) được để ở Open Question.
- Backlog này chỉ giữ **luồng cốt lõi** (9 story). Các story còn lại nằm trong mục "Story tạm hoãn".
- Mức ưu tiên (MoSCoW) được quyết định ở Step 6, không phải ở đây.
- Cấu trúc: **Là** [actor] **Tôi muốn** [hành động] **Để** [giá trị].

**Nguồn:** [W] Workbook, [R] README của repo, [P] `doc/prod.md`.

---

## Assumptions chưa xác nhận

| ID | Assumption | Liên quan |
|---|---|---|
| A1 | Danh sách chờ là một chức năng mới. Hệ thống hiện chưa có bảng lưu danh sách chờ [R]. | Q1 |
| A2 | Hệ thống gửi đề xuất cho bệnh nhân và bệnh nhân phản hồi trong "X phút" [R]. Giá trị X chưa biết. | Q12 |
| A3 | Khi bệnh nhân từ chối hoặc không phản hồi, hệ thống chuyển sang bệnh nhân tiếp theo [R]. | Q13, Q15 |
| A4 | Tiêu chí chọn gồm: mức ưu tiên y tế, thời gian chờ, độ phù hợp bác sĩ hoặc chuyên khoa [R]. Thứ tự và định nghĩa chưa biết. | Q7 – Q10 |
| A5 | Chỉ có 2 vai trò đăng nhập: patient và staff. Bác sĩ không đăng nhập (Rule 12) [W]. | Q20, Q21 |
| A6 | Phạm vi kích hoạt của phiên bản này là slot trống do bệnh nhân hủy lịch. Nguyên nhân khác (bác sĩ đổi lịch, bệnh viện điều chỉnh) chưa xác nhận. | Q4, Q5 |

---

## Bệnh nhân (Patient)

| ID | Actor | User Story | Business Value | Assumption / Open Question |
|---|---|---|---|---|
| US-01 | Patient | **Là** bệnh nhân, **Tôi muốn** đăng ký vào danh sách chờ khám, **Để** được xét khi có khung giờ trống mà không phải gọi điện cho bệnh viện. | Bệnh nhân bớt phải chờ và liên hệ thủ công. | A1. Q1, Q2, Q3, Q8, Q11 |
| US-02 | Patient | **Là** bệnh nhân, **Tôi muốn** nhận đề xuất khung giờ khám phù hợp, **Để** biết ngay khi có lịch trống. | Rút ngắn thời gian chờ của bệnh nhân. | A2. Q11, Q12, Q25 |
| US-03 | Patient | **Là** bệnh nhân, **Tôi muốn** chấp nhận đề xuất khung giờ, **Để** có lịch khám sớm hơn mà không cần nhân viên xử lý. | Tăng tỷ lệ lấp đầy slot. Giảm công việc của nhân viên. | Q16, Q19, Q22, Q23 |
| US-04 | Patient | **Là** bệnh nhân, **Tôi muốn** từ chối đề xuất khung giờ, **Để** khung giờ đó được chuyển cho người khác khi tôi không dùng được. | Slot không bị giữ vô ích. | A3. Q15 |

## Nhân viên y tế (Medical Staff)

| ID | Actor | User Story | Business Value | Assumption / Open Question |
|---|---|---|---|---|
| US-05 | Medical Staff | **Là** nhân viên y tế, **Tôi muốn** hệ thống tự xác định bệnh nhân phù hợp nhất khi có khung giờ trống, **Để** không phải rà soát danh sách và so sánh từng bệnh nhân. | Giảm thời gian điều phối. Giảm sai sót. | A4, A6. Q4, Q6, Q7, Q8, Q9, Q10, Q29 |
| US-06 | Medical Staff | **Là** nhân viên y tế, **Tôi muốn** hệ thống tự chuyển đề xuất sang bệnh nhân tiếp theo khi bệnh nhân từ chối hoặc không phản hồi, **Để** khung giờ không bị bỏ trống. | Tăng tỷ lệ sử dụng lịch khám. | A2, A3. Q12, Q13, Q15 |
| US-07 | Medical Staff | **Là** nhân viên y tế, **Tôi muốn** khung giờ đang được đề xuất không bị đặt trùng bởi người khác, **Để** tránh xung đột lịch. | Giữ đúng Rule 3 (một slot tối đa một bệnh nhân) và Rule 7 [W]. | Q14, Q24 |
| US-08 | Medical Staff | **Là** nhân viên y tế, **Tôi muốn** nhận cảnh báo khi không có bệnh nhân nào nhận khung giờ, **Để** xử lý tiếp theo cách của tôi. | Slot không bị bỏ trống mà không ai biết. | Q17 |

## Bác sĩ (Doctor)

| ID | Actor | User Story | Business Value | Assumption / Open Question |
|---|---|---|---|---|
| US-09 | Doctor | **Là** bác sĩ, **Tôi muốn** được thông báo khi khung giờ của tôi được lấp bằng một bệnh nhân mới, **Để** chuẩn bị cho lịch khám. | Phù hợp Rule 4 (lịch đã xác nhận phải thông báo cho bác sĩ) [W]. | A5. Q16, Q20, Q25 |

## Quản trị hệ thống (System Administrator)

Chưa có story trong phiên bản này. Rule 12 nói chỉ có 2 vai trò [W], còn workbook liệt kê Admin. Cần trả lời **Q21** trước khi thêm story cho actor này.

---

## Story tạm hoãn (chưa xóa)

Các story này không thuộc luồng cốt lõi. Ở Step 6, nhóm có thể đưa chúng lại vào backlog với mức Should Have hoặc Could Have.

| Tiêu đề | Actor | Câu hỏi liên quan |
|---|---|---|
| Xem trạng thái chờ của mình | Patient | Q3, Q26 |
| Rút khỏi danh sách chờ | Patient | Q3 |
| Xem danh sách chờ theo bác sĩ hoặc chuyên khoa | Medical Staff | Q1, Q26 |
| Thêm bệnh nhân vào danh sách chờ | Medical Staff | Q1 |
| Can thiệp thủ công (bỏ qua, gán slot, dừng quy trình) | Medical Staff | Q6, Q18 |
| Xem trạng thái từng đề xuất | Medical Staff | Q13, Q15, Q26 |
| Đưa slot trống do bác sĩ đổi lịch hoặc bệnh viện điều chỉnh vào quy trình | Medical Staff | Q4, Q5 |
| Xem lý do hệ thống chọn bệnh nhân | System Administrator | Q21, Q26 |
| Điều chỉnh thời gian chờ phản hồi | System Administrator | Q12, Q21 |

---

## Ghi chú cho nhóm

### Luồng cốt lõi
**US-01 → US-05 → US-02 → US-03 / US-04 → US-06 → US-07 → US-08**, và **US-09** cho bác sĩ.

### Story gợi ý cho Step 4 (Acceptance Criteria)
Ba story này bao phủ các tình huống workbook yêu cầu:
- **US-05:** chọn bệnh nhân phù hợp (happy path, dữ liệu không hợp lệ)
- **US-06:** từ chối và không phản hồi
- **US-03:** chấp nhận, xung đột, slot không còn khả dụng

Nhóm quyết định lựa chọn cuối cùng.

### Có thể gộp
US-03 và US-04 có thể gộp thành một story "Bệnh nhân phản hồi đề xuất" nếu nhóm thấy đó là một mục tiêu. Khi đó chấp nhận và từ chối trở thành hai Acceptance Criteria.

### Câu hỏi nên trả lời trước
Các câu hỏi này ảnh hưởng đến nhiều story nhất: **Q2** (rescheduling là gì), **Q7 và Q10** (tiêu chí chọn), **Q12** (giá trị X), **Q14** (trạng thái slot khi đề xuất).

---

## Human checkpoint (nhóm tự kiểm tra)

- [ ] Actor đã rõ ràng
- [ ] Nhu cầu không bị trộn với giải pháp kỹ thuật
- [ ] Giá trị nghiệp vụ đã được thể hiện
- [ ] Không chứa Business Rule chưa được xác nhận
- [ ] Mỗi story có thể phát triển và kiểm thử độc lập
- [ ] Không trùng lặp với story khác
- [ ] Phù hợp với phạm vi của phiên bản hiện tại
- [ ] Phê duyệt User Story Backlog trước khi xây dựng Acceptance Criteria
