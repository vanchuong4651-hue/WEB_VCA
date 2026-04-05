# Hệ thống Quản lý Bán xe - VCA VanChuongAuto

Đây là một dự án website thương mại điện tử cho một showroom ô tô giả tưởng có tên **VCA - VanChuongAuto**. Website được xây dựng hoàn toàn bằng công nghệ front-end (HTML, CSS, JavaScript) và không sử dụng backend. Toàn bộ dữ liệu người dùng, giỏ hàng và đơn hàng được lưu trữ trên trình duyệt của người dùng thông qua `localStorage` và `sessionStorage`.

Dự án này được thực hiện trong khuôn khổ môn học Thiết kế & Phát triển Website, thể hiện khả năng xây dựng một trang web đa trang, có thương hiệu, đáp ứng và đầy đủ chức năng.

## 🖼️ Hình ảnh Demo

*(Bạn nên thay thế các liên kết bên dưới bằng ảnh chụp màn hình thực tế của dự án)*

| Trang chủ | Trang Đăng nhập | Trang Hồ sơ |
| :---: | :---: | :---: |
| !Trang chủ | !Trang Đăng nhập | !Trang Hồ sơ |
| **Trang Giỏ hàng** | **Chi tiết Sản phẩm (Modal)** | **Thiết kế Responsive (Mobile)** |
| !Trang Giỏ hàng | !Chi tiết Sản phẩm | !Mobile View |

## ✨ Tính năng chính

Dự án bao gồm các chức năng cốt lõi của một trang web thương mại điện tử:

### 👤 Quản lý Người dùng
- **Đăng ký:** Người dùng có thể tạo tài khoản mới với họ tên, số điện thoại (định dạng Việt Nam) và mật khẩu. Hệ thống kiểm tra trùng lặp số điện thoại và độ mạnh mật khẩu.
- **Đăng nhập:** Người dùng đã đăng ký có thể đăng nhập bằng số điện thoại và mật khẩu.
- **Quản lý Hồ sơ:** Sau khi đăng nhập, người dùng có thể xem và cập nhật thông tin cá nhân (họ tên, email, địa chỉ giao hàng với các lựa chọn Tỉnh/Thành, Quận/Huyện, Phường/Xã).
- **Lịch sử Đơn hàng:** Xem lại các đơn hàng đã đặt.
- **Thay đổi Mật khẩu:** Chức năng thay đổi mật khẩu tài khoản.
- **Đăng xuất:** Xóa phiên đăng nhập.

### 🚗 Duyệt sản phẩm & Lọc
- **Danh mục Sản phẩm:** Hiển thị danh mục 27 mẫu xe một cách linh động từ `carsDatabase` trong JavaScript.
- **Bộ lọc đa dạng:** Lọc xe theo **Hạng xe** (A, B, C, SUV), **Hãng xe** và **Khoảng giá**.
- **Xem chi tiết:** Nhấp vào nút "Chi tiết" để xem thông số kỹ thuật đầy đủ của xe trong một cửa sổ modal mà không cần tải lại trang.

### 🛒 Giỏ hàng & Thanh toán
- **Thêm vào giỏ:** Thêm sản phẩm vào giỏ hàng, với cảnh báo nếu sản phẩm đã tồn tại.
- **Giỏ hàng Sidebar:** Một giỏ hàng nổi có thể truy cập từ bất kỳ trang nào, giúp xem nhanh các sản phẩm đã thêm.
- **Trang Giỏ hàng:** Trang quản lý giỏ hàng chi tiết, cho phép cập nhật số lượng, xóa sản phẩm.
- **Tóm tắt Đơn hàng:** Tự động tính toán tổng phụ, 10% VAT và tổng cuối cùng.
- **Thanh toán:** Quy trình thanh toán được bảo vệ, yêu cầu người dùng phải đăng nhập để tiếp tục.

### 📞 Liên hệ
- **Form Liên hệ:** Khách truy cập có thể gửi yêu cầu thông qua form liên hệ với đầy đủ xác thực dữ liệu.
- **Thông tin & Bản đồ:** Hiển thị thông tin showroom, hotline, và bản đồ Google Maps nhúng.

## 🚀 Công nghệ sử dụng

- **HTML5:** Cho cấu trúc và ngữ nghĩa của trang.
- **CSS3:** Cho việc tạo kiểu, hiệu ứng chuyển động, và thiết kế responsive.
- **JavaScript (ES6):** Xử lý toàn bộ logic của ứng dụng, từ xác thực form, quản lý giỏ hàng, đến việc hiển thị sản phẩm động.
- **Bootstrap 5.3:** Sử dụng hệ thống lưới (grid system) và các thành phần UI để xây dựng giao diện responsive một cách nhanh chóng.
- **Font Awesome 6.4:** Thư viện icon.
- **Web Storage API:**
  - `localStorage`: Lưu trữ dữ liệu tài khoản người dùng, giỏ hàng, và các đơn hàng để chúng không bị mất khi đóng trình duyệt.
  - `sessionStorage`: Quản lý trạng thái đăng nhập của người dùng trong một phiên làm việc (mất khi đóng tab).

## 📂 Cấu trúc thư mục

