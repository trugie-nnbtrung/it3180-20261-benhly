# Acceptance Criteria

**Dự án:** MedBook
**Chức năng:** Dynamic Appointment Rescheduling & Waiting List Management
**Bước:** Step 4 – Xây dựng Acceptance Criteria

## Lưu ý quan trọng

- Toàn bộ các câu hỏi trong `RequirementClarificationLog.md` đang ở trạng thái **Open**. Do đó, các tiêu chí chấp nhận phụ thuộc vào tham số chưa chốt được đánh dấu rõ ở cột **Assumption / Open Question**.
- Tài liệu tập trung vào **03 User Stories cốt lõi nhất** (`US-05`, `US-03`, `US-06`) theo gợi ý ở Step 3, bao phủ đầy đủ các luồng: Happy Path, Alternative, Conflict, Timeout và Exception.
- Không tự ý đặt thêm Business Rule mới ngoài 12 quy tắc hiện có của hệ thống.
- Cấu trúc: **Given** [điều kiện ban đầu] **When** [hành động/sự kiện] **Then** [kết quả hệ thống mong đợi].

**Nguồn:** [W] Workbook, [R] README của repo, [P] `doc/prod.md`.

---

## US-05: Tự động xác định bệnh nhân phù hợp nhất

**User Story:** **Là** nhân viên y tế, **Tôi muốn** hệ thống tự xác định bệnh nhân phù hợp nhất khi có khung giờ trống, **Để** không phải rà soát danh sách và so sánh từng bệnh nhân.

| AC ID | Loại tình huống | Given | When | Then | Assumption / Open Question |
|---|---|---|---|---|---|
| AC-05.1 | Happy Path | Có một slot chuyển sang trạng thái `available` do bệnh nhân hủy lịch và có nhiều bệnh nhân trong danh sách chờ khớp bác sĩ/chuyên khoa. | Hệ thống kích hoạt tiến trình tìm kiếm bệnh nhân phù hợp. | Hệ thống lọc bỏ các bệnh nhân bị trùng giờ khám (Rule 2), sắp xếp theo thứ tự ưu tiên và chọn ra 01 bệnh nhân đứng đầu để chuẩn bị gửi đề xuất. | A1, A4, A6. Q7, Q8, Q9, Q10 |
| AC-05.2 | Alternative | Có nhiều bệnh nhân trong danh sách chờ cùng đáp ứng điều kiện và có mức ưu tiên ngang nhau. | Hệ thống thực hiện sắp xếp thứ tự ưu tiên. | Hệ thống áp dụng tiêu chí phụ (tie-breaker) để chọn duy nhất 01 bệnh nhân nhận đề xuất trước. | A4. Q10 |
| AC-05.3 | Alternative | Có slot trống mới xuất hiện nhưng không có bệnh nhân nào trong danh sách chờ phù hợp với bác sĩ/chuyên khoa hoặc khung giờ đó. | Hệ thống hoàn tất quét danh sách chờ. | Hệ thống không gửi đề xuất cho ai, giữ nguyên slot ở trạng thái `available` và kích hoạt luồng cảnh báo cho nhân viên y tế (US-08). | Q17 |
| AC-05.4 | Conflict | Bệnh nhân đứng đầu danh sách chờ đã có một lịch hẹn khác (`booked` hoặc `confirmed`) trùng khung giờ với slot trống. | Hệ thống kiểm tra xung đột lịch (Rule 2) [W]. | Hệ thống tự động loại bệnh nhân này khỏi danh sách ứng viên cho slot hiện tại và xét đến bệnh nhân phù hợp tiếp theo. | Q24 |
| AC-05.5 | Exception | Dữ liệu hồ sơ chờ của một bệnh nhân bị thiếu thông tin chuyên khoa/bác sĩ hoặc tham chiếu đến slot không hợp lệ. | Hệ thống chạy thuật toán đối sánh. | Hệ thống bỏ qua bản ghi lỗi, ghi nhận log hệ thống và tiếp tục xử lý các bệnh nhân hợp lệ khác mà không làm gián đoạn tiến trình. | Q29 |

---

## US-03: Bệnh nhân chấp nhận đề xuất khung giờ

**User Story:** **Là** bệnh nhân, **Tôi muốn** chấp nhận đề xuất khung giờ, **Để** có lịch khám sớm hơn mà không cần nhân viên xử lý.

| AC ID | Loại tình huống | Given | When | Then | Assumption / Open Question |
|---|---|---|---|---|---|
| AC-03.1 | Happy Path | Bệnh nhân nhận được đề xuất slot S còn hiệu lực (trong thời hạn X phút) và slot S vẫn đang khả dụng. | Bệnh nhân chọn "Chấp nhận" đề xuất. | Hệ thống tạo lịch hẹn mới (`booked` hoặc `confirmed`), chuyển slot S sang trạng thái `booked` (Rule 8) [W], cập nhật trạng thái bệnh nhân rời danh sách chờ và kích hoạt thông báo cho bác sĩ (Rule 4) [W]. | A2. Q12, Q16, Q22 |
| AC-03.2 | Alternative | Bệnh nhân đang có sẵn một lịch khám cũ vào ngày khác và đã đăng ký chờ khám sớm hơn. | Bệnh nhân chọn "Chấp nhận" đề xuất slot S mới. | Hệ thống đặt thành công slot S mới và tự động hủy lịch khám cũ của bệnh nhân (giải phóng slot cũ về `available` theo Rule 8) [W]. | Q2, Q23 |
| AC-03.3 | Conflict | Bệnh nhân nhận được đề xuất slot S nhưng trước khi bấm xác nhận, slot S đã bị người khác đặt mất (`status = booked`). | Bệnh nhân chọn "Chấp nhận" đề xuất. | Hệ thống từ chối đặt lịch (lỗi 409 theo Rule 7) [W], thông báo slot không còn khả dụng và giữ nguyên vị trí ưu tiên của bệnh nhân trong danh sách chờ. | Q14 |
| AC-03.4 | Timeout | Hệ thống đã gửi đề xuất slot S cho bệnh nhân với thời hạn phản hồi là X phút. | Bệnh nhân bấm "Chấp nhận" sau khi thời hạn X phút đã trôi qua. | Hệ thống từ chối xác nhận do đề xuất đã hết hạn (`expired`) và thông báo khung giờ đã được chuyển cho người khác. | A2. Q12 |
| AC-03.5 | Exception | Bệnh nhân gửi yêu cầu chấp nhận với mã đề xuất không tồn tại hoặc không thuộc tài khoản của mình. | Hệ thống tiếp nhận yêu cầu. | Hệ thống từ chối thao tác và trả về thông báo lỗi phân quyền/dữ liệu không hợp lệ. | Q19 |

---

## US-06: Tự động chuyển đề xuất khi từ chối hoặc hết hạn

**User Story:** **Là** nhân viên y tế, **Tôi muốn** hệ thống tự chuyển đề xuất sang bệnh nhân tiếp theo khi bệnh nhân từ chối hoặc không phản hồi, **Để** khung giờ không bị bỏ trống.

| AC ID | Loại tình huống | Given | When | Then | Assumption / Open Question |
|---|---|---|---|---|---|
| AC-06.1 | Happy Path | Bệnh nhân A đang giữ đề xuất cho slot S; trong danh sách chờ vẫn còn bệnh nhân B phù hợp tiếp theo. | Bệnh nhân A chọn "Từ chối" đề xuất (US-04). | Hệ thống cập nhật trạng thái đề xuất của A thành `declined`, xử lý vị trí của A trong danh sách chờ và ngay lập tức gửi đề xuất slot S cho bệnh nhân B. | A3. Q13, Q15 |
| AC-06.2 | Timeout | Bệnh nhân A nhận đề xuất slot S với thời hạn X phút; bệnh nhân B đang chờ kế tiếp. | Hết X phút mà hệ thống không ghi nhận phản hồi nào từ bệnh nhân A. | Hệ thống tự động đánh dấu đề xuất của A là `expired` và chuyển đề xuất slot S sang cho bệnh nhân B. | A2, A3. Q12, Q13 |
| AC-06.3 | Alternative | Bệnh nhân A là người phù hợp cuối cùng trong danh sách chờ cho slot S. | Bệnh nhân A từ chối hoặc không phản hồi sau X phút. | Đề xuất của A kết thúc; hệ thống xác định không còn ứng viên nào khác, giữ slot S ở trạng thái `available` và gửi cảnh báo cho nhân viên y tế (US-08). | A2, A3. Q17 |
| AC-06.4 | Conflict | Bệnh nhân A từ chối đề xuất slot S, nhưng ngay lúc đó nhân viên y tế đánh dấu slot S là bận/khóa. | Hệ thống chuẩn bị chuyển đề xuất cho bệnh nhân B. | Hệ thống kiểm tra lại trạng thái slot S trước khi gửi; phát hiện slot không còn khả dụng nên dừng luồng chuyển tiếp và không gửi đề xuất cho B. | Q14 |
| AC-06.5 | Exception | Dịch vụ gửi thông báo cho bệnh nhân B gặp lỗi kỹ thuật tại thời điểm chuyển tiếp. | Hệ thống thực hiện gửi đề xuất cho bệnh nhân B. | Hệ thống ghi log lỗi, thực hiện thử gửi lại hoặc báo cảnh báo cho nhân viên y tế để tránh làm treo slot S. | Q25 |

---

## Human checkpoint (nhóm tự kiểm tra)

- [ ] Mỗi Acceptance Criteria đều có thể kiểm thử và quan sát được kết quả
- [ ] Đã bao phủ đủ Happy Path, Alternative, Conflict, Timeout và Exception
- [ ] Không chứa Business Rule chưa được xác nhận
- [ ] Các phụ thuộc vào Open Question đã được đánh dấu đầy đủ
- [ ] Phê duyệt Acceptance Criteria trước khi chuyển sang Architecture Design
