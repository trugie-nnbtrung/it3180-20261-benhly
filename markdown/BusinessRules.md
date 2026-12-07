1. Một lịch khám chỉ thuộc 1 bác sĩ
2. Một bệnh nhân không được đặt hai lịch trùng giờ
3. Một slot tối đa một bệnh nhân
4. Lịch đã xác nhận phải thông báo cho bác sĩ
5. Nhân viên có thể đổi lịch
6. Bệnh nhân chỉ có thể huỷ lịch
7. Chỉ đặt được slot đang ở trạng thái "available"; slot đã đặt sẽ bị từ chối (lỗi 409)
8. Đặt lịch thành công: appointment = "booked", slot chuyển sang "booked". Huỷ lịch: appointment =
"cancelled", slot trở lại "available"
9. Bệnh nhân chỉ được huỷ lịch của chính mình; nhân viên được huỷ lịch của bất kỳ bệnh nhân nào
10. Chỉ nhân viên mới xác nhận lịch (booked → confirmed); không thao tác trên lịch đã "cancelled"
(trạng thái cuối)
11. Không mở lại (available) slot đang còn lịch hẹn hoạt động; muốn giải phóng slot phải huỷ lịch
12. Hệ thống chỉ có 2 vai trò: bệnh nhân (patient) và nhân viên (staff); bác sĩ là dữ liệu, không đăng
nhập