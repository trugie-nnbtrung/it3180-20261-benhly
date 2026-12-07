# Hệ thống quản lý và phân tích dữ liệu bệnh lý tại bệnh viện

> Đây là đồ án học phần đang ở giai đoạn phân tích và đề xuất giải pháp. Công nghệ triển khai, dữ liệu, cách đánh giá mô hình AI và hướng dẫn chạy sẽ được cập nhật khi nhóm chốt thiết kế và hoàn thiện mã nguồn.

## Giới thiệu

Đồ án hướng tới xây dựng một hệ thống hỗ trợ bệnh viện quản lý tập trung hồ sơ và dữ liệu bệnh lý, tra cứu thông tin khám chữa bệnh và theo dõi số liệu tổng hợp trên dashboard. Hệ thống dự kiến tích hợp mô-đun AI để phân tích một số chỉ số lâm sàng và hỗ trợ phân loại nguy cơ bệnh.

Mục tiêu là hỗ trợ nhân viên y tế khai thác dữ liệu thuận tiện hơn, góp phần nâng cao hiệu quả quản lý và hỗ trợ quá trình xem xét chuyên môn. Kết quả AI chỉ có tính tham khảo; bác sĩ chịu trách nhiệm đưa ra quyết định chuyên môn.

## Mục tiêu

- Quản lý tập trung thông tin bệnh nhân và hồ sơ khám chữa bệnh.
- Hỗ trợ nhân viên có quyền tra cứu, cập nhật hồ sơ theo vai trò.
- Tổng hợp và trực quan hóa số liệu phục vụ theo dõi tình hình bệnh lý.
- Thử nghiệm AI để phân loại nguy cơ từ dữ liệu đầu vào phù hợp.
- Bảo vệ dữ liệu bằng cơ chế xác thực, phân quyền và kiểm soát truy cập.

## Phạm vi dự kiến

### Trong phạm vi

- Quản lý hồ sơ bệnh nhân, lịch sử khám, chẩn đoán, kết quả xét nghiệm và đơn thuốc.
- Tìm kiếm hồ sơ theo mã bệnh nhân, họ tên hoặc số điện thoại.
- Dashboard thống kê tình hình bệnh lý theo thời gian, khoa/phòng hoặc nhóm bệnh khi dữ liệu cho phép.
- Quản lý tài khoản nhân viên và quyền truy cập.
- Mô-đun AI hỗ trợ phân loại nguy cơ bệnh từ các chỉ số lâm sàng được xác định trước.

### Ngoài phạm vi hiện tại

- Thay thế bác sĩ trong chẩn đoán hoặc quyết định điều trị.
- Kết nối thời gian thực với HIS, PACS, thiết bị IoT hoặc hệ thống bảo hiểm.
- Xử lý thanh toán bảo hiểm phức tạp.
- Sử dụng dữ liệu bệnh nhân thật khi chưa có phê duyệt và cơ sở pháp lý phù hợp.

## Đối tượng sử dụng

| Đối tượng | Vai trò dự kiến |
| --- | --- |
| Quản trị viên | Quản lý tài khoản, phân quyền và cấu hình hệ thống. |
| Bác sĩ | Tra cứu hồ sơ, xem lịch sử khám và tham khảo kết quả phân tích AI. |
| Nhân viên tiếp nhận | Tạo/cập nhật thông tin hành chính và hỗ trợ quản lý hồ sơ. |
| Ban quản lý bệnh viện | Theo dõi số liệu tổng hợp và dashboard theo quyền được cấp. |

> Bệnh nhân là đối tượng có dữ liệu được quản lý, không mặc định là người dùng đăng nhập trong phạm vi hiện tại. Vai trò và quyền xem dashboard cần được nhóm xác nhận trong quá trình đặc tả.

## Quy trình nghiệp vụ đề xuất

1. Nhân viên tiếp nhận tạo mới hoặc cập nhật thông tin bệnh nhân.
2. Hệ thống lưu hồ sơ, lịch sử khám, chẩn đoán, xét nghiệm và đơn thuốc.
3. Người dùng tra cứu thông tin và xem thống kê theo quyền được cấp.
4. Khi cần, bác sĩ chọn các chỉ số lâm sàng phù hợp để gửi đến mô-đun AI.
5. Hệ thống hiển thị kết quả phân loại và thông tin độ tin cậy nếu mô hình cung cấp; bác sĩ tự đánh giá và quyết định chuyên môn.

## Chức năng chính

- **Quản lý hồ sơ bệnh nhân:** tạo mới, cập nhật, tra cứu và xem thông tin khám chữa bệnh.
- **Dashboard thống kê:** trình bày số liệu và xu hướng bệnh lý để hỗ trợ theo dõi, quản lý.
- **Quản lý tài khoản và phân quyền:** giới hạn chức năng và dữ liệu theo vai trò.
- **AI hỗ trợ phân tích:** nhận dữ liệu đầu vào đã kiểm tra, trả về nhãn phân loại nguy cơ và độ tin cậy nếu có.
- **Xử lý lỗi an toàn:** thông báo khi AI không khả dụng hoặc dữ liệu không hợp lệ; các chức năng quản lý hồ sơ chính vẫn tiếp tục hoạt động.

## Yêu cầu chất lượng dự kiến

- Thời gian phản hồi tra cứu hồ sơ mục tiêu dưới 2 giây.
- Thời gian phản hồi API AI mục tiêu dưới 3 giây.
- Mật khẩu được lưu dưới dạng băm; quyền truy cập dữ liệu được kiểm soát theo vai trò.
- Lỗi của mô-đun AI không làm gián đoạn chức năng quản lý hồ sơ chính.
- Giao diện rõ ràng, thuận tiện cho các thao tác tra cứu và cập nhật.

> Các mốc thời gian trên là mục tiêu ban đầu của đồ án và cần được kiểm chứng trong môi trường triển khai thực tế.

## Phạm vi và an toàn của AI

AI trong đồ án chỉ phục vụ thử nghiệm phân loại nguy cơ bệnh trên một nhóm bệnh và tập biến đầu vào sẽ được nhóm xác định sau. Mô hình không đưa ra chẩn đoán chính thức, kê đơn hay phác đồ điều trị. Điểm tin cậy do mô hình trả về không đồng nghĩa với xác suất chẩn đoán chính xác đã được xác nhận lâm sàng.

Khi chưa được cấp phép sử dụng dữ liệu thực tế, nhóm chỉ sử dụng dữ liệu giả lập hoặc dữ liệu đã ẩn danh. Chỉ gửi các trường dữ liệu cần thiết cho phân tích và giới hạn quyền truy cập phù hợp.

## Kiến trúc khái niệm

```text
Người dùng
    │
    ▼
Giao diện Web ── Backend/API ── Cơ sở dữ liệu
                       │
                       └── REST API ── Dịch vụ AI
```

- **Giao diện Web:** đăng nhập, nhập liệu, tra cứu hồ sơ, xem dashboard và kết quả AI.
- **Backend/API:** xử lý nghiệp vụ, kiểm tra dữ liệu, phân quyền và điều phối kết nối.
- **Cơ sở dữ liệu:** lưu tài khoản, bệnh nhân, lần khám, chẩn đoán, xét nghiệm, đơn thuốc và kết quả AI.
- **Dịch vụ AI:** nhận dữ liệu đã chọn và trả về kết quả phân loại theo mô hình được thử nghiệm.

> Kiến trúc trên là mô hình phân tích ở mức khái niệm; công nghệ cụ thể sẽ được cập nhật sau khi nhóm thống nhất.

## Mô hình dữ liệu dự kiến

- **User:** tài khoản, mật khẩu đã băm, vai trò và trạng thái.
- **Patient:** mã bệnh nhân và thông tin hành chính cần thiết.
- **Visit:** lần khám, bệnh nhân, bác sĩ và ngày khám.
- **Diagnosis:** chẩn đoán gắn với lần khám.
- **LabResult:** kết quả xét nghiệm gắn với lần khám.
- **Prescription:** đơn thuốc gắn với lần khám.
- **AIResult:** kết quả phân loại gắn với lần khám hoặc yêu cầu phân tích.

> Đây là danh sách thực thể sơ bộ. Trường dữ liệu, quan hệ và bội số cần được xác nhận khi thiết kế cơ sở dữ liệu chi tiết.

## Công nghệ

Nhóm chưa chốt công nghệ triển khai. Phần này sẽ được cập nhật khi lựa chọn framework giao diện, backend, cơ sở dữ liệu, môi trường triển khai và thư viện/mô hình AI.

## Cài đặt và chạy dự án

Hướng dẫn cài đặt chưa được bổ sung vì thư mục hiện chưa có mã nguồn và cấu hình chạy. Khi có bản triển khai, phần này cần nêu rõ:

1. Điều kiện môi trường và phiên bản công cụ cần thiết.
2. Cách cấu hình biến môi trường và cơ sở dữ liệu.
3. Cách cài đặt phụ thuộc, khởi tạo dữ liệu mẫu và chạy từng thành phần.
4. Tài khoản demo hoặc dữ liệu thử nghiệm (nếu có).

## Trạng thái đồ án

- [x] Xác định vấn đề, mục tiêu và phạm vi sơ bộ.
- [x] Đề xuất quy trình nghiệp vụ và nhóm chức năng chính.
- [x] Phác thảo kiến trúc và mô hình dữ liệu khái niệm.
- [ ] Chốt nhóm bệnh, biến đầu vào và nguồn dữ liệu cho mô hình AI.
- [ ] Chốt công nghệ và thiết kế cơ sở dữ liệu chi tiết.
- [ ] Xây dựng, tích hợp và đánh giá hệ thống.

## Nhóm thực hiện

Đồ án được thực hiện bởi **Nhóm 4**. Thông tin thành viên và phân công sẽ được bổ sung/cập nhật theo phiên bản công bố của nhóm.

## Giấy phép

Chưa xác định. Nhóm sẽ bổ sung giấy phép sử dụng khi thống nhất quyền phân phối mã nguồn và tài liệu.

