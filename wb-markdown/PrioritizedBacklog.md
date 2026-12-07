# Prioritized Product Backlog

**Dự án:** MedBook
**Chức năng:** Dynamic Appointment Rescheduling & Waiting List Management
**Bước:** Step 6 – Đánh giá mức độ ưu tiên (Prioritization)

## Lưu ý quan trọng

- Đánh giá mức độ ưu tiên toàn bộ **9 User Stories cốt lõi** (`US-01` đến `US-09`) và **9 Story tạm hoãn** (`US-10` đến `US-18`) từ file `UserStories.md` theo phương pháp **MoSCoW** (`Must Have`, `Should Have`, `Could Have`, `Won't Have`).
- Bảng đối chiếu tách bạch giữa **AI đề xuất** và **Human quyết định** kèm lý do điều chỉnh để làm cơ sở chốt phạm vi phiên bản đầu tiên (MVP).

**Nguồn:** [W] Workbook, [R] README của repo, [P] `doc/prod.md`.

---

## Bảng đánh giá mức độ ưu tiên (MoSCoW)

| User Story | Actor | Mô tả ngắn | AI đề xuất | Human quyết định | Lý do |
|---|---|---|---|---|---|
| US-01 | Patient | Đăng ký vào danh sách chờ khám | Must Have | **Must Have** | Dữ liệu đầu vào cốt lõi để hình thành danh sách chờ (Waiting List). |
| US-05 | Medical Staff | Hệ thống tự xác định bệnh nhân phù hợp nhất khi có khung giờ trống | Must Have | **Must Have** | Giải quyết trực tiếp pain point sàng lọc thủ công của nhân viên y tế. |
| US-02 | Patient | Nhận đề xuất khung giờ khám phù hợp | Must Have | **Must Have** | Cầu nối thông tin bắt buộc để bệnh nhân biết khi có lịch trống. |
| US-03 | Patient | Chấp nhận đề xuất khung giờ | Must Have | **Must Have** | Hoàn tất việc lấp đầy slot trống và tự động tạo lịch hẹn mới. |
| US-04 | Patient | Từ chối đề xuất khung giờ | Must Have | **Must Have** | Giải phóng đề xuất ngay lập tức thay vì phải chờ hết thời gian timeout. |
| US-06 | Medical Staff | Tự động chuyển đề xuất sang bệnh nhân tiếp theo khi từ chối/không phản hồi | Must Have | **Must Have** | Đảm bảo tính liên tục của quy trình tự động, tránh bỏ trống slot. |
| US-07 | Medical Staff | Khung giờ đang được đề xuất không bị đặt trùng bởi người khác | Must Have | **Must Have** | Bắt buộc để tuân thủ Rule 3, Rule 7 và ràng buộc DB `one_active_appointment_per_slot` [W]. |
| US-08 | Medical Staff | Nhận cảnh báo khi không có bệnh nhân nào nhận khung giờ | Should Have | **Must Have** | *(Human điều chỉnh tăng)* AI xếp nhóm phụ, nhưng nhóm nhận định nếu thiếu cảnh báo, slot trống sẽ bị bỏ sót mà nhân viên không biết để xử lý thủ công. |
| US-09 | Doctor | Bác sĩ được thông báo khi khung giờ được lấp bằng bệnh nhân mới | Must Have | **Should Have** | *(Human điều chỉnh giảm)* AI chọn Must Have theo Rule 4, nhưng theo Rule 12 bác sĩ không đăng nhập hệ thống [W]. Trong MVP, hiển thị trên màn hình `staff` là đủ. |
| US-10 | Patient | *(Tạm hoãn)* Xem trạng thái chờ của mình | Should Have | **Should Have** | Tăng trải nghiệm minh bạch cho bệnh nhân, bổ sung ngay sau khi luồng chính ổn định. |
| US-11 | Patient | *(Tạm hoãn)* Rút khỏi danh sách chờ | Should Have | **Should Have** | Giữ dữ liệu danh sách chờ sạch, tránh gửi đề xuất cho người hết nhu cầu. |
| US-12 | Medical Staff | *(Tạm hoãn)* Xem danh sách chờ theo bác sĩ hoặc chuyên khoa | Should Have | **Should Have** | Hỗ trợ nhân viên theo dõi và giám sát hoạt động của thuật toán tự động. |
| US-13 | Medical Staff | *(Tạm hoãn)* Thêm bệnh nhân vào danh sách chờ | Could Have | **Should Have** | *(Human điều chỉnh tăng)* Cần thiết cho bệnh nhân lớn tuổi gọi điện hoặc nhờ lễ tân đăng ký hộ. |
| US-14 | Medical Staff | *(Tạm hoãn)* Xem trạng thái từng đề xuất | Could Have | **Could Have** | Phục vụ tra cứu lịch sử điều phối khi cần đối soát. |
| US-15 | Medical Staff | *(Tạm hoãn)* Can thiệp thủ công (bỏ qua, gán slot, dừng quy trình) | Could Have | **Could Have** | Dành cho các tình huống ngoại lệ phức tạp ngoài quy tắc tự động. |
| US-16 | Medical Staff | *(Tạm hoãn)* Đưa slot trống do bác sĩ đổi lịch/bệnh viện điều chỉnh vào quy trình | Could Have | **Won't Have** | Phạm vi MVP chỉ kích hoạt khi bệnh nhân hủy lịch (A6); mở rộng nguồn kích hoạt để ở bản sau. |
| US-17 | System Admin | *(Tạm hoãn)* Xem lý do hệ thống chọn bệnh nhân | Won't Have | **Won't Have** | Hệ thống hiện chưa có vai trò Admin (Rule 12) [W], chưa cần thiết cho bản MVP. |
| US-18 | System Admin | *(Tạm hoãn)* Điều chỉnh thời gian chờ phản hồi | Could Have | **Won't Have** | Trong MVP có thể cấu hình cố định qua biến môi trường (`.env`), chưa cần giao diện Admin. |

---

## Ghi chú cho nhóm

### Phạm vi chốt cho phiên bản MVP (Release 1)
- **Must Have (8 stories):** `US-01`, `US-02`, `US-03`, `US-04`, `US-05`, `US-06`, `US-07`, `US-08`.
- **Should Have (5 stories):** `US-09`, `US-10`, `US-11`, `US-12`, `US-13`.
- **Could Have (2 stories):** `US-14`, `US-15`.
- **Won't Have (3 stories):** `US-16`, `US-17`, `US-18`.

### Câu hỏi thảo luận (chuẩn bị cho Slide)
- **Sự khác biệt giữa AI và Human:** AI ưu tiên cứng nhắc theo câu chữ của Business Rules (`US-09` theo Rule 4), trong khi Human cân nhắc giới hạn kỹ thuật thực tế (`Rule 12` bác sĩ không có tài khoản) và tính an toàn vận hành (đẩy `US-08` lên Must Have để tránh lọt khe slot trống).
- **Quyết định thuộc về Human:** Cắt giảm phạm vi (`Scope`) cho kịp tiến độ MVP và cân bằng giữa tự động hóa với khả năng kiểm soát của nhân viên y tế.

---

## Human checkpoint (nhóm tự kiểm tra)

- [ ] Toàn bộ User Stories đã được phân loại theo MoSCoW
- [ ] Có giải thích rõ lý do cho các quyết định Human điều chỉnh khác với AI
- [ ] Danh sách Must Have đảm bảo tạo thành một luồng MVP hoàn chỉnh và khả thi về mặt kỹ thuật
- [ ] Phê duyệt Prioritized Backlog để kết thúc Activity 1
