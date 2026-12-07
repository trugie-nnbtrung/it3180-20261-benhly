1. Business Problem:
- Khi một bệnh nhân hủy lịch hoặc bác sĩ thay đổi lịch, khung giờ đó bị bỏ trống khi còn nhiều bệnh nhân khác chờ được thăm khám.
- Nhân viên phải thực hiện các thao tác thủ công để xếp bù khung giờ: kiểm tra danh sách chờ, sàng lọc bệnh nhân, gọi điện cho từng người và cập nhật lại lịch hẹn.
=> Chậm và dễ sai sót, tăng chi phí và thời gian của cả bệnh nhân và bác sĩ.
2. Pain Points:
- Bệnh nhân: Phải chờ kể cả khi có lịch trống.
- Nhân viên: Phải thủ công duyệt và cập nhật danh sách, liên hệ bệnh nhân.
- Bệnh viện: Chất lượng dịch vụ kém.
3. Business Goal: Tự động tìm kiếm bệnh nhân và đề xuất khung giờ thích hợp để giảm thời gian và tăng trải nghiệm bệnh nhân.
4. Stakeholders: Bệnh nhân, Nhân viên y tế, Bác sĩ, Quản lý bệnh viện (Cần xác nhận). Quản trị viên (Cần xác định).
5. Expected Value: Tăng hiệu quả sắp xếp khung giờ; giảm thời gian, công sức cho bệnh nhân, nhân viên và bác sĩ. Giảm thiểu sai sót trong khâu phối hợp.
6. In Scope:
- Hệ thống tìm kiếm bệnh nhân trong danh sách chờ khi có suất trống. Việc lựa chọn dựa trên các tiêu chí: mức độ ưu tiên về y tế, thời gian chờ đợi, và sự phù hợp với bác sĩ hoặc chuyên khoa.
- Hệ thống gửi lời mời đến bệnh nhân. Bệnh nhân cần phản hồi trong thời gian nhất định. Nếu bệnh nhân từ chối hoặc không phản hồi, hệ thống sẽ chuyển sang bệnh nhân tiếp theo.
- Hệ thống xử lý các xung đột về lịch trình và thông báo cho tất cả các bên liên quan. [R]
- Những tình huống kích hoạt nào nằm trong phạm vi xử lý (ví dụ: bệnh nhân hủy lịch, bác sĩ thay đổi lịch trình, bệnh viện thay đổi kế hoạch)? Cần xác nhận.
7. Out of Scope: Các hệ thống đăng kí/đăng nhập, thanh toán, bảo hiểm, đồng bộ lịch hoặc SMS/email thực.
8. Constraints:
- Phải thực thi theo 12 business rules.
- 1 khung giờ chỉ có 1 bệnh nhân.
- Hiện tại hệ thống chỉ có 2 role là bệnh nhân và nhân viên, không có vai trò của bác sĩ.
9. Success Criteria:
- Tỷ lệ sử dụng khung giờ khám: Cần xác nhận
- Thời gian từ lúc khung giờ trống đến lúc được lấp đầy: Cần xác nhận
- Số lần nhân viên phải liên hệ thủ công: Cần xác nhận
- Thời gian chờ khám của bệnh nhân: Cần xác nhận
