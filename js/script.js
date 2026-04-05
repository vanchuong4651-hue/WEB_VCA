document.addEventListener("DOMContentLoaded", function() {
    
    const phoneRegex = /^(0[35789])[0-9]{8}$/;

    function showError(errorElement, message) {
        errorElement.textContent = message;
        errorElement.style.display = "block";
    }

    function hideErrors(...errorElements) {
        for (const errorElement of errorElements) {
            if (errorElement) {
                errorElement.style.display = "none";
            }
        }
    }

    // ==========================================
    // 0. QUẢN LÝ TRẠNG THÁI & GIAO DIỆN NGƯỜI DÙNG
    // ==========================================
    function updateUserUI() {
        const loggedInUserPhone = sessionStorage.getItem('loggedInUserPhone');
        const guestNav = document.getElementById('guest-nav');
        const userNav = document.getElementById('user-nav');
        
        const protectedPages = ['profile.html', 'checkout.html'];
        const currentPage = window.location.pathname.split('/').pop();

        if (loggedInUserPhone) {
            const userAccount = JSON.parse(localStorage.getItem(loggedInUserPhone));

            if (!userAccount) {
                console.error("Lỗi dữ liệu: Phiên đăng nhập tồn tại nhưng không tìm thấy thông tin người dùng. Tự động đăng xuất.");
                logout();
                return;
            }

            if (guestNav) guestNav.style.display = 'none';
            if (userNav) {
                userNav.style.display = 'flex';
                const navUsername = document.getElementById('nav-username');
                if (navUsername) navUsername.textContent = userAccount.fullname;
            }

            if (currentPage === 'profile.html') {
                const displayName = document.getElementById('displayName');
                if (displayName) displayName.textContent = userAccount.fullname;

                const fullnameInput = document.getElementById('profile-fullname-input');
                if (fullnameInput) fullnameInput.value = userAccount.fullname;

                const phoneInput = document.getElementById('profile-phone-input');
                if (phoneInput) phoneInput.value = loggedInUserPhone;
                
                const emailInput = document.getElementById('profile-email-input');
                if (emailInput) emailInput.value = userAccount.email || '';
                
                const cityInput = document.getElementById('profile-city-select');
                if (cityInput) cityInput.value = userAccount.city || '';
                
                if (userAccount.city) {
                    populateDistricts(userAccount.city);
                    setTimeout(() => {
                        const districtInput = document.getElementById('profile-district-select');
                        if (districtInput) districtInput.value = userAccount.district || '';
                        if (userAccount.district) {
                            populateWards(userAccount.district);
                            setTimeout(() => {
                                const wardInput = document.getElementById('profile-ward-select');
                                if (wardInput) wardInput.value = userAccount.ward || '';
                            }, 50);
                        }
                    }, 50);
                }
                
                const addressInput = document.getElementById('profile-address-input');
                if (addressInput) addressInput.value = userAccount.address || '';
                
                const avatar = document.getElementById('profile-avatar');
                if (avatar) {
                    avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userAccount.fullname)}&background=ffc107&color=fff&size=150`;
                }

                const saveProfileBtn = document.getElementById('save-profile-btn');
                if (saveProfileBtn) {
                    saveProfileBtn.onclick = saveProfileChanges;
                }
            }

            if (currentPage === 'checkout.html') {
                loadCheckoutInfo(userAccount, loggedInUserPhone);
            }

        } else {
            if (guestNav) guestNav.style.display = 'flex';
            if (userNav) userNav.style.display = 'none';

            if (protectedPages.includes(currentPage)) {
                alert('Vui lòng đăng nhập để truy cập trang này.');
                sessionStorage.setItem('redirectUrl', currentPage);
                window.location.href = 'login.html';
            }
        }
    }

    function logout() {
        sessionStorage.removeItem('loggedInUserPhone');
        alert('Đã đăng xuất thành công!');
        window.location.href = 'index.html';
    }

    document.getElementById('nav-logout-btn')?.addEventListener('click', (e) => { e.preventDefault(); logout(); });
    document.getElementById('profile-logout-btn')?.addEventListener('click', (e) => { e.preventDefault(); logout(); });


    // ==========================================
    // 1. XỬ LÝ FORM ĐĂNG KÝ
    // ==========================================

    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.target);
            const icon = btn.querySelector('i');
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });

    // Password strength checker
    const regPasswordInput = document.getElementById('regPassword');
    if (regPasswordInput) {
        regPasswordInput.addEventListener('input', () => {
            const val = regPasswordInput.value;
            const bar = document.getElementById('strengthBar');
            const text = document.getElementById('strengthText');
            if (!bar || !text) return;

            let score = 0;
            if (val.length >= 6) score++;
            if (val.length >= 10) score++;
            if (/[A-Z]/.test(val)) score++;
            if (/[0-9]/.test(val)) score++;
            if (/[^A-Za-z0-9]/.test(val)) score++;

            const levels = [
                { width: '0%', color: '#e8e8e8', label: '' },
                { width: '20%', color: '#dc3545', label: 'Rất yếu' },
                { width: '40%', color: '#fd7e14', label: 'Yếu' },
                { width: '60%', color: '#ffc107', label: 'Trung bình' },
                { width: '80%', color: '#28a745', label: 'Mạnh' },
                { width: '100%', color: '#20c997', label: 'Rất mạnh' }
            ];

            const level = levels[score];
            bar.style.width = level.width;
            bar.style.background = level.color;
            text.textContent = level.label;
            text.style.color = level.color;
        });
    }

    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const fullname = document.getElementById("fullname").value.trim();
            const regPhone = document.getElementById("regPhone").value.trim();
            const regPassword = document.getElementById("regPassword").value.trim();
            const confirmPassword = document.getElementById("confirmPassword").value.trim();

            const nameError = document.getElementById("nameError");
            const regPhoneError = document.getElementById("regPhoneError");
            const regPasswordError = document.getElementById("regPasswordError");
            const confirmError = document.getElementById("confirmError");

            let isValid = true;
            hideErrors(nameError, regPhoneError, regPasswordError, confirmError);

            if (fullname === "") { showError(nameError, "Họ tên không được để trống!"); isValid = false; }
            if (regPhone === "") { showError(regPhoneError, "Không được để trống!"); isValid = false; }
            else if (!phoneRegex.test(regPhone)) { showError(regPhoneError, "Số điện thoại không hợp lệ!"); isValid = false; }
            
            if (regPassword === "") { showError(regPasswordError, "Không được để trống!"); isValid = false; }
            else if (regPassword.length < 6) { showError(regPasswordError, "Mật khẩu từ 6 ký tự!"); isValid = false; }
            
            if (confirmPassword === "") { showError(confirmError, "Vui lòng xác nhận!"); isValid = false; }
            else if (confirmPassword !== regPassword) { showError(confirmError, "Mật khẩu không khớp!"); isValid = false; }

            if (isValid) {
                if(localStorage.getItem(regPhone)) {
                    showError(regPhoneError, "Số điện thoại này đã được đăng ký!");
                } else {
                    const userAccount = { fullname: fullname, password: regPassword };
                    localStorage.setItem(regPhone, JSON.stringify(userAccount));
                    
                    const pendingCartAction = sessionStorage.getItem('pendingCartAction');
                    if (pendingCartAction === 'checkout') {
                        sessionStorage.setItem('loggedInUserPhone', regPhone);
                        sessionStorage.removeItem('pendingCartAction');
                        alert("Đăng ký thành công! Đang chuyển đến trang thanh toán.");
                        window.location.href = "checkout.html";
                    } else {
                        alert("Đăng ký thành công! Hãy đăng nhập nhé.");
                        window.location.href = "login.html";
                    }
                }
            }
        });
    }

    // ==========================================
    // 2. XỬ LÝ FORM ĐĂNG NHẬP
    // ==========================================
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function(event) {
            event.preventDefault();
            
            const phone = document.getElementById("phone").value.trim();
            const password = document.getElementById("password").value.trim();
            const phoneError = document.getElementById("phoneError");
            const passwordError = document.getElementById("passwordError");
            
            let isValid = true;
            hideErrors(phoneError, passwordError);

            if (phone === "") { showError(phoneError, "Không được để trống!"); isValid = false; }
            else if (!phoneRegex.test(phone)) { showError(phoneError, "Số điện thoại không hợp lệ!"); isValid = false; }

            if (password === "") { showError(passwordError, "Không được để trống!"); isValid = false; }
            else if (password.length < 6) { showError(passwordError, "Mật khẩu quá ngắn!"); isValid = false; }

            if (isValid) {
                const savedUser = localStorage.getItem(phone);
                
                if (!savedUser) {
                    showError(phoneError, "Tài khoản không tồn tại! Vui lòng đăng ký.");
                } else {
                    const parsedUser = JSON.parse(savedUser);
                    if (parsedUser.password !== password) {
                        showError(passwordError, "Sai mật khẩu!");
                    } else {
                        alert("Đăng nhập thành công! Chào mừng " + parsedUser.fullname);
                        sessionStorage.setItem('loggedInUserPhone', phone);
                        
                        const pendingCartAction = sessionStorage.getItem('pendingCartAction');
                        if (pendingCartAction === 'checkout') {
                            sessionStorage.removeItem('pendingCartAction');
                            window.location.href = "checkout.html";
                        } else {
                            const redirectUrl = sessionStorage.getItem('redirectUrl');
                            if (redirectUrl) {
                                sessionStorage.removeItem('redirectUrl');
                                window.location.href = redirectUrl;
                            } else {
                                window.location.href = "index.html";
                            }
                        }
                    }
                }
            }
        });
    }

    // ==========================================
    // 3a. DANH SACH TINH THANH + QUAN HUYEN + PHUONG XA
    // ==========================================
    const vietnamProvinces = [
        "Hà Nội","TP. Hồ Chí Minh","Đà Nẵng","Hải Phòng","Cần Thơ",
        "An Giang","Bà Rịa - Vũng Tàu","Bắc Giang","Bắc Kạn","Bạc Liêu",
        "Bắc Ninh","Bến Tre","Bình Định","Bình Dương","Bình Phước",
        "Bình Thuận","Cà Mau","Cao Bằng","Đắk Lắk","Đắk Nông",
        "Điện Biên","Đồng Nai","Đồng Tháp","Gia Lai","Hà Giang",
        "Hà Nam","Hà Tĩnh","Hải Dương","Hậu Giang","Hòa Bình",
        "Hưng Yên","Khánh Hòa","Kiên Giang","Kon Tum","Lai Châu",
        "Lâm Đồng","Lạng Sơn","Lào Cai","Long An","Nam Định",
        "Nghệ An","Ninh Bình","Ninh Thuận","Phú Thọ","Phú Yên",
        "Quảng Bình","Quảng Nam","Quảng Ngãi","Quảng Ninh","Quảng Trị",
        "Sóc Trăng","Sơn La","Tây Ninh","Thái Bình","Thái Nguyên",
        "Thanh Hóa","Thừa Thiên Huế","Tiền Giang","Trà Vinh","Tuyên Quang",
        "Vĩnh Long","Vĩnh Phúc","Yên Bái"
    ];

    const districtsByProvince = {
        "TP. Hồ Chí Minh": ["Quận 1","Quận 3","Quận 4","Quận 5","Quận 6","Quận 7","Quận 8","Quận 9","Quận 10","Quận 11","Quận 12","Quận Bình Thạnh","Quận Gò Vấp","Quận Phú Nhuận","Quận Tân Bình","Quận Tân Phú","Quận Thủ Đức","Huyện Bình Chánh","Huyện Củ Chi","Huyện Hóc Môn","Huyện Nhà Bè","TP. Thủ Đức"],
        "Hà Nội": ["Quận Ba Đình","Quận Hoàn Kiếm","Quận Hai Bà Trưng","Quận Đống Đa","Quận Cầu Giấy","Quận Thanh Xuân","Quận Hoàng Mai","Quận Long Biên","Quận Nam Từ Liêm","Quận Bắc Từ Liêm","Huyện Đông Anh","Huyện Gia Lâm","Huyện Sóc Sơn","Huyện Thanh Trì","Huyện Mê Linh"],
        "Đà Nẵng": ["Quận Hải Châu","Quận Thanh Khê","Quận Sơn Trà","Quận Ngũ Hành Sơn","Quận Liên Chiểu","Quận Cẩm Lệ","Huyện Hòa Vang","Huyện Hoàng Sa"],
        "Hải Phòng": ["Quận Hồng Bàng","Quận Ngô Quyền","Quận Lê Chân","Quận Hải An","Quận Kiến An","Quận Đồ Sơn","Huyện An Dương","Huyện An Lão","Huyện Thủy Nguyên"],
        "Cần Thơ": ["Quận Ninh Kiều","Quận Bình Thủy","Quận Cái Răng","Quận Ô Môn","Quận Thốt Nốt","Huyện Vĩnh Thạnh","Huyện Cờ Đỏ","Huyện Phong Điền"],
    };

    const wardsByDistrict = {
        "Quận 1": ["Phường Bến Nghé","Phường Bến Thành","Phường Cầu Kho","Phường Cầu Ông Lãnh","Phường Cô Giang","Phường Đa Kao","Phường Nguyễn Cư Trinh","Phường Nguyễn Thái Bình","Phường Phạm Ngũ Lão","Phường Tân Định"],
        "Quận 3": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 5","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14"],
        "Quận Bình Thạnh": ["Phường 1","Phường 2","Phường 3","Phường 5","Phường 6","Phường 7","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15","Phường 17","Phường 19","Phường 21","Phường 22","Phường 24","Phường 25","Phường 26","Phường 27","Phường 28"],
        "Quận Gò Vấp": ["Phường 1","Phường 3","Phường 4","Phường 5","Phường 6","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15","Phường 16","Phường 17"],
        "Quận 7": ["Phường Tân Thuận Đông","Phường Tân Thuận Tây","Phường Tân Kiểng","Phường Tân Hưng","Phường Bình Thuận","Phường Tân Quy","Phường Phú Thuận","Phường Tân Phú","Phường Tân Phong","Phường Phú Mỹ"],
        "Quận 12": ["Phường An Phú Đông","Phường Đông Hưng Thuận","Phường Hiệp Thành","Phường Tân Chánh Hiệp","Phường Tân Hưng Thuận","Phường Tân Thới Hiệp","Phường Tân Thới Nhất","Phường Thạnh Lộc","Phường Thạnh Xuân","Phường Thới An","Phường Trung Mỹ Tây"],
        "TP. Thủ Đức": ["Phường Linh Xuân","Phường Bình Chiểu","Phường Linh Trung","Phường Tam Bình","Phường Tam Phú","Phường Hiệp Bình Phước","Phường Hiệp Bình Chánh","Phường Linh Chiểu","Phường Linh Tây","Phường Linh Đông","Phường Bình Thọ","Phường Trường Thọ","Phường Long Bình","Phường Long Thạnh Mỹ","Phường Long Phước","Phường Long Trường","Phường Tăng Nhơn Phú A","Phường Tăng Nhơn Phú B","Phường Phước Long B","Phường Phước Long A","Phường Trường Thạnh","Phường Phước Bình","Phường Phú Hữu"],
        "Quận Ba Đình": ["Phường Phúc Xá","Phường Trúc Bạch","Phường Vĩnh Phúc","Phường Cống Vị","Phường Liễu Giai","Phường Nguyễn Trung Trực","Phường Quán Thánh","Phường Ngọc Hà","Phường Điện Biên","Phường Đội Cấn","Phường Ngọc Khánh","Phường Kim Mã","Phường Giảng Võ","Phường Thành Công"],
        "Quận Hoàn Kiếm": ["Phường Phúc Tân","Phường Đồng Xuân","Phường Hàng Mã","Phường Hàng Buồm","Phường Hàng Đào","Phường Hàng Bồ","Phường Cửa Đông","Phường Lý Thái Tổ","Phường Hàng Bạc","Phường Hàng Gai","Phường Chương Dương","Phường Hàng Trống","Phường Cửa Nam","Phường Hàng Bông","Phường Tràng Tiền","Phường Trần Hưng Đạo","Phường Phan Chu Trinh","Phường Hàng Bài"],
    };

    function populateCitySelect() {
        const citySelect = document.getElementById('profile-city-select');
        if (!citySelect) return;
        citySelect.innerHTML = '<option value="">-- Chọn tỉnh / thành phố --</option>';
        vietnamProvinces.forEach(city => {
            const opt = document.createElement('option');
            opt.value = city;
            opt.textContent = city;
            citySelect.appendChild(opt);
        });
    }

    function populateDistricts(province) {
        const districtSelect = document.getElementById('profile-district-select');
        const wardSelect = document.getElementById('profile-ward-select');
        if (!districtSelect) return;
        districtSelect.innerHTML = '<option value="">-- Chọn quận / huyện --</option>';
        if (wardSelect) wardSelect.innerHTML = '<option value="">-- Chọn phường / xã --</option>';

        const districts = districtsByProvince[province] || ["Quận/Huyện 1","Quận/Huyện 2","Quận/Huyện 3"];
        districts.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d;
            opt.textContent = d;
            districtSelect.appendChild(opt);
        });
    }

    function populateWards(district) {
        const wardSelect = document.getElementById('profile-ward-select');
        if (!wardSelect) return;
        wardSelect.innerHTML = '<option value="">-- Chọn phường / xã --</option>';

        const wards = wardsByDistrict[district] || ["Phường/Xã 1","Phường/Xã 2","Phường/Xã 3"];
        wards.forEach(w => {
            const opt = document.createElement('option');
            opt.value = w;
            opt.textContent = w;
            wardSelect.appendChild(opt);
        });
    }

    document.getElementById('profile-city-select')?.addEventListener('change', function() {
        populateDistricts(this.value);
    });

    document.getElementById('profile-district-select')?.addEventListener('change', function() {
        populateWards(this.value);
    });

    // ==========================================
    // 3. XỬ LÝ CẬP NHẬT PROFILE
    // ==========================================
    function saveProfileChanges() {
        const loggedInUserPhone = sessionStorage.getItem('loggedInUserPhone');
        if (!loggedInUserPhone) return;

        const newFullname = document.getElementById('profile-fullname-input').value.trim();
        const emailInput = document.getElementById('profile-email-input');
        const cityInput = document.getElementById('profile-city-select');
        const districtInput = document.getElementById('profile-district-select');
        const wardInput = document.getElementById('profile-ward-select');
        const addressInput = document.getElementById('profile-address-input');

        let valid = true;

        document.getElementById('profileNameError').style.display = 'none';
        document.getElementById('profileEmailError').style.display = 'none';
        document.getElementById('profileCityError').style.display = 'none';
        document.getElementById('profileDistrictError').style.display = 'none';
        document.getElementById('profileWardError').style.display = 'none';
        document.getElementById('profileAddressError').style.display = 'none';

        if (!newFullname) {
            document.getElementById('profileNameError').textContent = 'Họ tên không được để trống!';
            document.getElementById('profileNameError').style.display = 'block';
            valid = false;
        }

        if (emailInput && emailInput.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
            document.getElementById('profileEmailError').textContent = 'Email không hợp lệ!';
            document.getElementById('profileEmailError').style.display = 'block';
            valid = false;
        }

        if (!cityInput || !cityInput.value) {
            document.getElementById('profileCityError').textContent = 'Vui lòng chọn tỉnh/thành phố!';
            document.getElementById('profileCityError').style.display = 'block';
            valid = false;
        }

        if (!districtInput || !districtInput.value) {
            document.getElementById('profileDistrictError').textContent = 'Vui lòng chọn quận/huyện!';
            document.getElementById('profileDistrictError').style.display = 'block';
            valid = false;
        }

        if (!wardInput || !wardInput.value) {
            document.getElementById('profileWardError').textContent = 'Vui lòng chọn phường/xã!';
            document.getElementById('profileWardError').style.display = 'block';
            valid = false;
        }

        if (!addressInput || !addressInput.value.trim()) {
            document.getElementById('profileAddressError').textContent = 'Bắt buộc nhập địa chỉ nhận xe!';
            document.getElementById('profileAddressError').style.display = 'block';
            valid = false;
        }

        if (!valid) return;

        const userAccount = JSON.parse(localStorage.getItem(loggedInUserPhone));
        userAccount.fullname = newFullname;
        if (emailInput) userAccount.email = emailInput.value.trim();
        if (cityInput) userAccount.city = cityInput.value;
        if (districtInput) userAccount.district = districtInput.value;
        if (wardInput) userAccount.ward = wardInput.value;
        if (addressInput) userAccount.address = addressInput.value.trim();
        localStorage.setItem(loggedInUserPhone, JSON.stringify(userAccount));

        alert('Cập nhật thông tin thành công!');
        updateUserUI();
    }

    document.getElementById('profileForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        saveProfileChanges();
    });

    // ==========================================
    // 3b. DATABASE XE & LỌC SẢN PHẨM
    // ==========================================
    const carsDatabase = [
        {
            id: "suzuki-wagon",
            name: "Suzuki Wagon",
            brand: "Suzuki",
            carClass: "A",
            price: 420000000,
            desc: "Xe đô thị nhỏ gọn, tiết kiệm nhiên liệu, giá rẻ.",
            img: "images/Suzuki-wagon.jpg",
            specs: { engine: "1.0L, 67 HP", transmission: "Số tự động", fuel: "5.2L/100km", seats: "4 chỗ", color: "Trắng, Đen", warranty: "3 năm / 100.000km", origin: "Nhật Bản" }
        },
        {
            id: "kia-morning",
            name: "Kia Morning",
            brand: "Kia",
            carClass: "A",
            price: 399000000,
            desc: "Hatchback hạng A phổ biến, dễ lái, chi phí thấp.",
            img: "images/kia-morning.jpg",
            specs: { engine: "1.0L, 67 HP", transmission: "Số tự động 4 cấp", fuel: "5.5L/100km", seats: "5 chỗ", color: "Trắng, Đỏ, Xám", warranty: "5 năm / 150.000km", origin: "Hàn Quốc" }
        },
        {
            id: "toyota-wigo",
            name: "Toyota Wigo",
            brand: "Toyota",
            carClass: "A",
            price: 358000000,
            desc: "Xe giá rẻ bền bỉ, phù hợp gia đình nhỏ.",
            img: "images/toyota-wigo.jpg",
            specs: { engine: "1.2L, 87 HP", transmission: "Số tự động 4 cấp", fuel: "5.3L/100km", seats: "5 chỗ", color: "Trắng, Xám, Đỏ", warranty: "3 năm / 100.000km", origin: "Indonesia" }
        },
        {
            id: "vinfast-fadil",
            name: "VinFast Fadil",
            brand: "VinFast",
            carClass: "A",
            price: 410000000,
            desc: "Thiết kế trẻ trung, vận hành linh hoạt trong phố.",
            img: "images/vinfast-fadil.jpg",
            specs: { engine: "1.4L, 98 HP", transmission: "Số tự động CVT", fuel: "6.2L/100km", seats: "5 chỗ", color: "Xanh, Trắng, Đỏ", warranty: "3 năm / 100.000km", origin: "Việt Nam" }
        },
        {
            id: "toyota-vios",
            name: "Toyota Vios",
            brand: "Toyota",
            carClass: "B",
            price: 560000000,
            desc: "Sedan hạng B bán chạy nhất, bền bỉ, tiết kiệm.",
            img: "images/toyota-vios.jpg",
            specs: { engine: "1.5L, 107 HP", transmission: "Số tự động CVT", fuel: "5.6L/100km", seats: "5 chỗ", color: "Trắng, Bạc, Đen", warranty: "3 năm / 100.000km", origin: "Việt Nam" }
        },
        {
            id: "honda-city",
            name: "Honda City",
            brand: "Honda",
            carClass: "B",
            price: 559000000,
            desc: "Sedan đô thị hiện đại, động cơ mạnh mẽ.",
            img: "images/honda-city.jpg",
            specs: { engine: "1.5L VTEC, 121 HP", transmission: "Số tự động CVT", fuel: "5.8L/100km", seats: "5 chỗ", color: "Trắng, Đỏ, Xám", warranty: "3 năm / 100.000km", origin: "Thái Lan" }
        },
        {
            id: "hyundai-accent",
            name: "Hyundai Accent",
            brand: "Hyundai",
            carClass: "B",
            price: 515000000,
            desc: "Thiết kế thể thao, trang bị phong phú, giá tốt.",
            img: "images/hyundai-accent.jpg",
            specs: { engine: "1.4L, 100 HP", transmission: "Số tự động 6 cấp", fuel: "6.0L/100km", seats: "5 chỗ", color: "Trắng, Xanh, Đen", warranty: "3 năm / 100.000km", origin: "Hàn Quốc" }
        },
        {
            id: "kia-rio",
            name: "Kia Rio",
            brand: "Kia",
            carClass: "B",
            price: 490000000,
            desc: "Nhỏ nhắn, dễ lái, phù hợp di chuyển hàng ngày.",
            img: "images/kia-rio.jpg",
            specs: { engine: "1.4L, 95 HP", transmission: "Số tự động 4 cấp", fuel: "5.7L/100km", seats: "5 chỗ", color: "Trắng, Bạc, Đỏ", warranty: "5 năm / 150.000km", origin: "Hàn Quốc" }
        },
        {
            id: "mazda-2",
            name: "Mazda 2",
            brand: "Mazda",
            carClass: "B",
            price: 519000000,
            desc: "Thiết kế Kodo đẹp mắt, vận hành êm ái.",
            img: "images/mazda-2.jpg",
            specs: { engine: "1.5L Skyactiv, 110 HP", transmission: "Số tự động 6 cấp", fuel: "5.4L/100km", seats: "5 chỗ", color: "Đỏ, Trắng, Xám", warranty: "3 năm / 100.000km", origin: "Thái Lan" }
        },
        {
            id: "honda-civic",
            name: "Honda Civic",
            brand: "Honda",
            carClass: "C",
            price: 890000000,
            desc: "Sedan thể thao, động cơ turbo mạnh mẽ.",
            img: "images/honda-civic.jpg",
            specs: { engine: "1.5L Turbo, 180 HP", transmission: "Số tự động CVT", fuel: "6.8L/100km", seats: "5 chỗ", color: "Xám, Trắng, Đen", warranty: "3 năm / 100.000km", origin: "Thái Lan" }
        },
        {
            id: "mazda-3",
            name: "Mazda 3",
            brand: "Mazda",
            carClass: "C",
            price: 799000000,
            desc: "Thiết kế sang trọng, nội thất cao cấp.",
            img: "images/mazda-3.jpg",
            specs: { engine: "1.5L Skyactiv, 120 HP", transmission: "Số tự động 6 cấp", fuel: "6.3L/100km", seats: "5 chỗ", color: "Đỏ, Xám, Trắng", warranty: "3 năm / 100.000km", origin: "Thái Lan" }
        },
        {
            id: "hyundai-elantra",
            name: "Hyundai Elantra",
            brand: "Hyundai",
            carClass: "C",
            price: 639000000,
            desc: "Thiết kế đột phá, công nghệ hiện đại.",
            img: "images/hyundai-elantra.jpg",
            specs: { engine: "1.6L, 123 HP", transmission: "Số tự động CVT", fuel: "6.5L/100km", seats: "5 chỗ", color: "Trắng, Đen, Xám", warranty: "3 năm / 100.000km", origin: "Hàn Quốc" }
        },
        {
            id: "kia-cerato",
            name: "Kia Cerato",
            brand: "Kia",
            carClass: "C",
            price: 629000000,
            desc: "Sedan hạng C giá tốt, trang bị đầy đủ.",
            img: "images/kia-cerato.jpg",
            specs: { engine: "1.6L, 126 HP", transmission: "Số tự động 6 cấp", fuel: "6.7L/100km", seats: "5 chỗ", color: "Trắng, Đỏ, Xám", warranty: "5 năm / 150.000km", origin: "Hàn Quốc" }
        },
        {
            id: "mercedes-c-class",
            name: "Mercedes-Benz C-Class",
            brand: "Mercedes",
            carClass: "C",
            price: 1500000000,
            desc: "Sang trọng, đẳng cấp, tiết kiệm nhiên liệu.",
            img: "images/mercedes-c-class.jpg",
            specs: { engine: "2.0L Turbo, 204 HP", transmission: "Tự động 9G-TRONIC", fuel: "7.2L/100km", seats: "5 chỗ", color: "Đen, Trắng, Xám", warranty: "3 năm không giới hạn km", origin: "Đức" }
        },
        {
            id: "bmw-3-series",
            name: "BMW 3 Series",
            brand: "BMW",
            carClass: "C",
            price: 1890000000,
            desc: "Thể thao, mạnh mẽ, trải nghiệm lái đỉnh cao.",
            img: "images/bmw-3-series.jpg",
            specs: { engine: "2.0L Turbo, 258 HP", transmission: "Tự động 8 cấp Steptronic", fuel: "7.5L/100km", seats: "5 chỗ", color: "Đen, Trắng, Xanh", warranty: "3 năm không giới hạn km", origin: "Đức" }
        },
        {
            id: "audi-a4",
            name: "Audi A4",
            brand: "Audi",
            carClass: "C",
            price: 1750000000,
            desc: "Công nghệ tiên tiến, thiết kế thời thượng.",
            img: "images/audi-a4.jpg",
            specs: { engine: "2.0L TFSI, 204 HP", transmission: "Tự động 7 cấp S tronic", fuel: "7.0L/100km", seats: "5 chỗ", color: "Đen, Xám, Trắng", warranty: "3 năm / 100.000km", origin: "Đức" }
        },
        {
            id: "mercedes-e-class",
            name: "Mercedes-Benz E-Class",
            brand: "Mercedes",
            carClass: "C",
            price: 2400000000,
            desc: "Đẳng cấp thương gia, công nghệ tự lái.",
            img: "images/mercedes-e-class.jpg",
            specs: { engine: "2.0L Turbo, 258 HP", transmission: "Tự động 9G-TRONIC", fuel: "7.8L/100km", seats: "5 chỗ", color: "Đen, Xám, Trắng", warranty: "3 năm không giới hạn km", origin: "Đức" }
        },
        {
            id: "bmw-5-series",
            name: "BMW 5 Series",
            brand: "BMW",
            carClass: "C",
            price: 2650000000,
            desc: "Sedan hạng sang, vận hành xuất sắc.",
            img: "images/bmw-5-series.jpg",
            specs: { engine: "2.0L Turbo, 252 HP", transmission: "Tự động 8 cấp Steptronic", fuel: "8.0L/100km", seats: "5 chỗ", color: "Đen, Xám, Trắng", warranty: "3 năm không giới hạn km", origin: "Đức" }
        },
        {
            id: "audi-a6",
            name: "Audi A6",
            brand: "Audi",
            carClass: "C",
            price: 2500000000,
            desc: "Thanh lịch, thông minh, hiệu suất cao.",
            img: "images/audi-a6.jpg",
            specs: { engine: "2.0L TFSI, 245 HP", transmission: "Tự động 7 cấp S tronic", fuel: "7.6L/100km", seats: "5 chỗ", color: "Đen, Xám, Bạc", warranty: "3 năm / 100.000km", origin: "Đức" }
        },
        {
            id: "ford-ranger",
            name: "Ford Ranger",
            brand: "Ford",
            carClass: "SUV",
            price: 680000000,
            desc: "Bán tải mạnh mẽ, đa dụng, bền bỉ.",
            img: "images/ford-ranger.jpg",
            specs: { engine: "2.0L Bi-Turbo, 213 HP", transmission: "Tự động 10 cấp", fuel: "8.5L/100km", seats: "5 chỗ", color: "Trắng, Đen, Xám", warranty: "3 năm / 100.000km", origin: "Thái Lan" }
        },
        {
            id: "toyota-fortuner",
            name: "Toyota Fortuner",
            brand: "Toyota",
            carClass: "SUV",
            price: 1100000000,
            desc: "SUV 7 chỗ bền bỉ, địa hình tốt.",
            img: "images/toyota-fortuner.jpg",
            specs: { engine: "2.4L Diesel, 150 HP", transmission: "Tự động 6 cấp", fuel: "9.2L/100km", seats: "7 chỗ", color: "Trắng, Đen, Bạc", warranty: "3 năm / 100.000km", origin: "Indonesia" }
        },
        {
            id: "ford-everest",
            name: "Ford Everest",
            brand: "Ford",
            carClass: "SUV",
            price: 1150000000,
            desc: "SUV cao cấp, động cơ diesel mạnh mẽ.",
            img: "images/ford-everest.jpg",
            specs: { engine: "2.0L Bi-Turbo, 200 HP", transmission: "Tự động 10 cấp", fuel: "8.8L/100km", seats: "7 chỗ", color: "Trắng, Đen, Xám", warranty: "3 năm / 100.000km", origin: "Thái Lan" }
        },
        {
            id: "hyundai-tucson",
            name: "Hyundai Tucson",
            brand: "Hyundai",
            carClass: "SUV",
            price: 899000000,
            desc: "SUV đô thị hiện đại, thiết kế parametric.",
            img: "images/hyundai-tucson.jpg",
            specs: { engine: "1.6L Turbo, 180 HP", transmission: "Tự động 7 cấp DCT", fuel: "7.8L/100km", seats: "5 chỗ", color: "Xanh, Xám, Trắng", warranty: "3 năm / 100.000km", origin: "Hàn Quốc" }
        },
        {
            id: "mazda-cx5",
            name: "Mazda CX-5",
            brand: "Mazda",
            carClass: "SUV",
            price: 849000000,
            desc: "Crossover sang trọng, vận hành mượt mà.",
            img: "images/mazda-cx5.jpg",
            specs: { engine: "2.0L Skyactiv, 156 HP", transmission: "Tự động 6 cấp", fuel: "7.2L/100km", seats: "5 chỗ", color: "Đỏ, Xám, Trắng", warranty: "3 năm / 100.000km", origin: "Nhật Bản" }
        },
        {
            id: "kia-seltos",
            name: "Kia Seltos",
            brand: "Kia",
            carClass: "SUV",
            price: 639000000,
            desc: "Crossover trẻ trung, công nghệ tiên tiến.",
            img: "images/kia-seltos.jpg",
            specs: { engine: "1.6L, 123 HP", transmission: "Tự động IVT", fuel: "7.0L/100km", seats: "5 chỗ", color: "Cam, Xám, Trắng", warranty: "5 năm / 150.000km", origin: "Hàn Quốc" }
        },
        {
            id: "vinfast-lux-a2",
            name: "VinFast Lux A2.0",
            brand: "VinFast",
            carClass: "C",
            price: 1100000000,
            desc: "Sedan hạng C thiết kế Ý, động cơ BMW.",
            img: "images/vinfast-lux-a2.jpg",
            specs: { engine: "2.0L Turbo BMW, 231 HP", transmission: "Tự động 8 cấp ZF", fuel: "7.5L/100km", seats: "5 chỗ", color: "Đen, Trắng, Vàng Gold", warranty: "3 năm / 100.000km", origin: "Việt Nam" }
        },
        {
            id: "vinfast-lux-sa",
            name: "VinFast Lux SA2.0",
            brand: "VinFast",
            carClass: "SUV",
            price: 1200000000,
            desc: "SUV hạng sang, nền tảng BMW X5.",
            img: "images/vinfast-lux-sa.jpg",
            specs: { engine: "2.0L Turbo BMW, 231 HP", transmission: "Tự động 8 cấp ZF", fuel: "9.0L/100km", seats: "5 chỗ", color: "Đen, Trắng, Nâu", warranty: "3 năm / 100.000km", origin: "Việt Nam" }
        }
    ];

    function getBadgeClass(carClass) {
        switch(carClass) {
            case 'A': return 'badge-hang-a';
            case 'B': return 'badge-hang-b';
            case 'C': return 'badge-hang-c';
            case 'SUV': return 'badge-hang-suv';
            default: return '';
        }
    }

    function getClassLabel(carClass) {
        switch(carClass) {
            case 'A': return 'Hạng A';
            case 'B': return 'Hạng B';
            case 'C': return 'Hạng C';
            case 'SUV': return 'SUV';
            default: return carClass;
        }
    }

    function formatCurrency(number) {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number);
    }

    function renderCars(cars) {
        const container = document.getElementById('cars-container');
        const noCarsMsg = document.getElementById('no-cars-msg');
        const carCount = document.getElementById('car-count');
        if (!container) return;

        container.innerHTML = '';

        if (cars.length === 0) {
            if (noCarsMsg) noCarsMsg.style.display = 'block';
            if (carCount) carCount.innerHTML = '';
            return;
        }

        if (noCarsMsg) noCarsMsg.style.display = 'none';
        if (carCount) carCount.innerHTML = `<span>${cars.length}</span> xe`;

        cars.forEach((car, index) => {
            const badgeClass = getBadgeClass(car.carClass);
            const cardHtml = `
                <div class="col-12 col-md-6 col-lg-4 col-xl-3">
                    <div class="car-card">
                        <div class="card-img-wrapper">
                            <img src="${car.img}" alt="${car.name}" loading="lazy" onerror="this.style.display='none'">
                            <div class="card-badges">
                                <span class="filter-badge ${badgeClass}">${getClassLabel(car.carClass)}</span>
                            </div>
                            <span class="card-brand">${car.brand}</span>
                        </div>
                        <div class="card-body">
                            <h5 class="card-name">${car.name}</h5>
                            <p class="card-desc">${car.desc}</p>
                            <div class="card-price">${formatCurrency(car.price)}</div>
                            <div class="card-actions">
                                <button class="btn-detail view-detail-btn" data-id="${car.id}">
                                    <i class="fa-solid fa-eye me-1"></i>Chi tiết
                                </button>
                                <button class="btn-cart add-to-cart-btn" 
                                    data-id="${car.id}" 
                                    data-name="${car.name}" 
                                    data-price="${car.price}" 
                                    data-img="${car.img}"
                                    title="Thêm vào giỏ hàng">
                                    <i class="fa-solid fa-cart-plus"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>`;
            container.innerHTML += cardHtml;
        });
    }

    function filterCars() {
        const classFilter = document.getElementById('filter-class')?.value || 'all';
        const brandFilter = document.getElementById('filter-brand')?.value || 'all';
        const priceFilter = document.getElementById('filter-price')?.value || 'all';

        let filtered = [...carsDatabase];

        if (classFilter !== 'all') {
            filtered = filtered.filter(car => car.carClass === classFilter);
        }

        if (brandFilter !== 'all') {
            filtered = filtered.filter(car => car.brand === brandFilter);
        }

        if (priceFilter !== 'all') {
            const [min, max] = priceFilter.split('-').map(Number);
            filtered = filtered.filter(car => car.price >= min * 1000000 && car.price <= max * 1000000);
        }

        renderCars(filtered);
    }

    document.getElementById('filter-class')?.addEventListener('change', filterCars);
    document.getElementById('filter-brand')?.addEventListener('change', filterCars);
    document.getElementById('filter-price')?.addEventListener('change', filterCars);

    document.getElementById('reset-filters')?.addEventListener('click', () => {
        document.getElementById('filter-class').value = 'all';
        document.getElementById('filter-brand').value = 'all';
        document.getElementById('filter-price').value = 'all';
        renderCars(carsDatabase);
    });

    document.getElementById('cars-container')?.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-to-cart-btn');
        if (addBtn) {
            addToCart({
                id: addBtn.dataset.id,
                name: addBtn.dataset.name,
                price: parseFloat(addBtn.dataset.price),
                img: addBtn.dataset.img
            });
        }

        const detailBtn = e.target.closest('.view-detail-btn');
        if (detailBtn) {
            showCarDetail(detailBtn.dataset.id);
        }
    });

    function showCarDetail(carId) {
        const car = carsDatabase.find(c => c.id === carId);
        if (!car) return;

        const modalBody = document.getElementById('car-detail-body');
        if (!modalBody) return;

        modalBody.innerHTML = `
            <div class="detail-img-section">
                <img src="${car.img}" alt="${car.name}" onerror="this.style.display='none'">
            </div>
            <div class="detail-info">
                <div class="detail-badges">
                    <span class="filter-badge ${getBadgeClass(car.carClass)}">${getClassLabel(car.carClass)}</span>
                </div>
                <h2 class="detail-name">${car.name}</h2>
                <div class="detail-brand">${car.brand}</div>
                <p class="detail-desc">${car.desc}</p>
                <div class="detail-price">${formatCurrency(car.price)}</div>
                
                <div class="detail-specs">
                    <div class="spec-row">
                        <div class="spec-icon"><i class="fa-solid fa-gear"></i></div>
                        <span class="spec-label">Động cơ</span>
                        <span class="spec-value">${car.specs.engine}</span>
                    </div>
                    <div class="spec-row">
                        <div class="spec-icon"><i class="fa-solid fa-arrows-left-right"></i></div>
                        <span class="spec-label">Hộp số</span>
                        <span class="spec-value">${car.specs.transmission}</span>
                    </div>
                    <div class="spec-row">
                        <div class="spec-icon"><i class="fa-solid fa-gas-pump"></i></div>
                        <span class="spec-label">Tiêu hao</span>
                        <span class="spec-value">${car.specs.fuel}</span>
                    </div>
                    <div class="spec-row">
                        <div class="spec-icon"><i class="fa-solid fa-users"></i></div>
                        <span class="spec-label">Chỗ ngồi</span>
                        <span class="spec-value">${car.specs.seats}</span>
                    </div>
                    <div class="spec-row">
                        <div class="spec-icon"><i class="fa-solid fa-palette"></i></div>
                        <span class="spec-label">Màu sắc</span>
                        <span class="spec-value">${car.specs.color}</span>
                    </div>
                    <div class="spec-row">
                        <div class="spec-icon"><i class="fa-solid fa-shield-halved"></i></div>
                        <span class="spec-label">Bảo hành</span>
                        <span class="spec-value">${car.specs.warranty}</span>
                    </div>
                    <div class="spec-row">
                        <div class="spec-icon"><i class="fa-solid fa-globe"></i></div>
                        <span class="spec-label">Xuất xứ</span>
                        <span class="spec-value">${car.specs.origin}</span>
                    </div>
                </div>
                
                <button class="btn-add-cart-detail add-to-cart-btn" 
                    data-id="${car.id}" 
                    data-name="${car.name}" 
                    data-price="${car.price}" 
                    data-img="${car.img}">
                    <i class="fa-solid fa-cart-plus me-2"></i>Thêm vào giỏ hàng
                </button>
            </div>`;

        const modal = new bootstrap.Modal(document.getElementById('carDetailModal'));
        modal.show();
    }

    // ==========================================
    // 4. XỬ LÝ GIỎ HÀNG (CART)
    // ==========================================

    function getCart() {
        return JSON.parse(localStorage.getItem('cart')) || [];
    }

    function saveCart(cart) {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        renderCartSidebar();
    }

    function updateCartCount() {
        const cart = getCart();
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(el => {
            if (el) el.textContent = totalItems;
        });
    }

    function addToCart(product) {
        const cart = getCart();
        const existingProduct = cart.find(item => item.id === product.id);
        if (existingProduct) {
            alert('Sản phẩm này đã có trong giỏ hàng của bạn.');
        } else {
            product.quantity = 1;
            cart.push(product);
            saveCart(cart);
            openCartSidebar();
        }
    }

    function removeFromCart(productId) {
        let cart = getCart();
        cart = cart.filter(item => item.id !== productId);
        saveCart(cart);
        renderCartPage();
    }

    function updateQuantity(productId, quantity) {
        let cart = getCart();
        const product = cart.find(item => item.id === productId);
        if (product) {
            product.quantity = parseInt(quantity, 10);
            if (product.quantity < 1) {
                removeFromCart(productId);
            } else {
                saveCart(cart);
                renderCartPage();
            }
        }
    }

    function updateCartSummary() {
        const cart = getCart();
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.10;
        const total = subtotal + tax;

        const subtotalEl = document.getElementById('cart-subtotal');
        const taxEl = document.getElementById('cart-tax');
        const totalEl = document.getElementById('cart-total');
        if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
        if (taxEl) taxEl.textContent = formatCurrency(tax);
        if (totalEl) totalEl.textContent = formatCurrency(total);
    }

    function renderCartPage() {
        if (window.location.pathname.split('/').pop() !== 'cart.html') return;

        const cart = getCart();
        const container = document.getElementById('cart-items-container');
        const emptyMsg = document.getElementById('cart-empty-message');
        const cartSummary = document.getElementById('cart-summary-column');
        const itemCount = document.getElementById('cart-item-count');

        if (!container) return;
        container.innerHTML = '';

        if (cart.length === 0) {
            if (emptyMsg) emptyMsg.style.display = 'block';
            if (cartSummary) cartSummary.style.display = 'none';
            if (itemCount) itemCount.textContent = '0';
        } else {
            if (emptyMsg) emptyMsg.style.display = 'none';
            if (cartSummary) cartSummary.style.display = 'block';
            if (itemCount) itemCount.textContent = cart.length;

            cart.forEach(item => {
                const itemHtml = `
                    <div class="cart-item-row">
                        <img src="${item.img}" class="item-img" alt="${item.name}">
                        <div class="item-info">
                            <h6>${item.name}</h6>
                            <span class="item-price-unit">${formatCurrency(item.price)}</span>
                        </div>
                        <div class="item-qty-section">
                            <button class="qty-btn quantity-change" data-id="${item.id}" data-change="-1">−</button>
                            <span class="qty-display">${item.quantity}</span>
                            <button class="qty-btn quantity-change" data-id="${item.id}" data-change="1">+</button>
                        </div>
                        <span class="item-subtotal">${formatCurrency(item.price * item.quantity)}</span>
                        <button class="item-remove remove-from-cart-btn" data-id="${item.id}" title="Xóa">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>`;
                container.innerHTML += itemHtml;
            });
            updateCartSummary();
        }
    }

    // ==========================================
    // 4b. CART SIDEBAR (Floating)
    // ==========================================
    function openCartSidebar() {
        const sidebar = document.getElementById('cart-sidebar');
        const overlay = document.getElementById('cart-sidebar-overlay');
        if (sidebar) sidebar.classList.add('active');
        if (overlay) overlay.classList.add('active');
        renderCartSidebar();
    }

    function closeCartSidebar() {
        const sidebar = document.getElementById('cart-sidebar');
        const overlay = document.getElementById('cart-sidebar-overlay');
        if (sidebar) sidebar.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
    }

    function renderCartSidebar() {
        const sidebarItems = document.getElementById('cart-sidebar-items');
        const sidebarEmpty = document.getElementById('cart-sidebar-empty');
        const sidebarFooter = document.getElementById('cart-sidebar-footer');
        const sidebarSubtotal = document.getElementById('cart-sidebar-subtotal');
        const sidebarTotal = document.getElementById('cart-sidebar-total');

        if (!sidebarItems) return;

        const cart = getCart();
        sidebarItems.innerHTML = '';

        if (cart.length === 0) {
            sidebarItems.innerHTML = `
                <div class="text-center p-4 text-muted" id="cart-sidebar-empty">
                    <i class="fa-solid fa-cart-shopping fa-3x mb-3"></i>
                    <p>Giỏ hàng trống</p>
                </div>`;
            if (sidebarFooter) sidebarFooter.style.display = 'none';
        } else {
            if (sidebarFooter) sidebarFooter.style.display = 'block';
            let subtotal = 0;

            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                subtotal += itemTotal;
                sidebarItems.innerHTML += `
                    <div class="cart-sidebar-item">
                        <img src="${item.img}" alt="${item.name}">
                        <div class="cart-sidebar-item-info">
                            <h6>${item.name}</h6>
                            <span class="item-price">${formatCurrency(item.price)}</span>
                            <div class="item-qty">SL: ${item.quantity} — Thành tiền: ${formatCurrency(itemTotal)}</div>
                        </div>
                        <button class="remove-sidebar-item" data-id="${item.id}" title="Xóa">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>`;
            });

            const total = subtotal + subtotal * 0.10;
            if (sidebarSubtotal) sidebarSubtotal.textContent = formatCurrency(subtotal);
            if (sidebarTotal) sidebarTotal.textContent = formatCurrency(total);
        }
    }

    function handleCheckoutFromSidebar() {
        closeCartSidebar();
        const loggedInUserPhone = sessionStorage.getItem('loggedInUserPhone');
        const cart = getCart();

        if (cart.length === 0) {
            alert('Giỏ hàng của bạn đang trống!');
            return;
        }

        if (!loggedInUserPhone) {
            sessionStorage.setItem('pendingCartAction', 'checkout');
            alert('Vui lòng đăng nhập hoặc đăng ký để tiến hành thanh toán.');
            window.location.href = 'login.html';
        } else {
            window.location.href = 'checkout.html';
        }
    }

    // ==========================================
    // 5. XỬ LÝ FORM LIÊN HỆ (CONTACT)
    // ==========================================
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const name = document.getElementById("contactName").value.trim();
            const phone = document.getElementById("contactPhone").value.trim();
            const subject = document.getElementById("contactSubject").value;
            const message = document.getElementById("contactMessage").value.trim();

            const nameError = document.getElementById("contactNameError");
            const phoneError = document.getElementById("contactPhoneError");
            const subjectError = document.getElementById("contactSubjectError");
            const messageError = document.getElementById("contactMessageError");

            let isValid = true;
            hideErrors(nameError, phoneError, subjectError, messageError);

            if (name === "") { showError(nameError, "Họ tên không được để trống!"); isValid = false; }
            if (phone === "") { showError(phoneError, "Số điện thoại không được để trống!"); isValid = false; }
            else if (!phoneRegex.test(phone)) { showError(phoneError, "Số điện thoại không hợp lệ!"); isValid = false; }
            if (subject === "") { showError(subjectError, "Vui lòng chọn chủ đề!"); isValid = false; }
            if (message === "") { showError(messageError, "Nội dung không được để trống!"); isValid = false; }
            else if (message.length < 10) { showError(messageError, "Nội dung phải có ít nhất 10 ký tự!"); isValid = false; }

            if (isValid) {
                const contactData = { name, phone, subject, message, date: new Date().toLocaleString('vi-VN') };
                let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
                contacts.push(contactData);
                localStorage.setItem('contacts', JSON.stringify(contacts));

                alert('Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm nhất.');
                contactForm.reset();
            }
        });
    }

    // ==========================================
    // 6. XỬ LÝ TRANG THANH TOÁN (CHECKOUT)
    // ==========================================
    function loadCheckoutInfo(userAccount, phone) {
        const nameEl = document.getElementById('checkoutName');
        const phoneEl = document.getElementById('checkoutPhone');
        const emailEl = document.getElementById('checkoutEmail');
        const addressEl = document.getElementById('checkoutAddress');

        if (nameEl) nameEl.textContent = userAccount.fullname || '—';
        if (phoneEl) phoneEl.textContent = phone || '—';
        if (emailEl) emailEl.textContent = userAccount.email || '—';
        if (addressEl) addressEl.textContent = userAccount.address || '—';

        renderCheckoutItems();
    }

    function renderCheckoutItems() {
        const container = document.getElementById('checkout-items-container');
        if (!container) return;

        const cart = getCart();
        container.innerHTML = '';

        if (cart.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">Không có sản phẩm nào.</p>';
            return;
        }

        cart.forEach(item => {
            container.innerHTML += `
                <div class="d-flex align-items-center mb-3 pb-2 border-bottom">
                    <img src="${item.img}" class="img-fluid rounded me-3" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover;">
                    <div class="flex-grow-1">
                        <h6 class="fw-bold mb-0">${item.name}</h6>
                        <small class="text-muted">SL: ${item.quantity}</small>
                    </div>
                    <span class="fw-bold text-danger">${formatCurrency(item.price * item.quantity)}</span>
                </div>`;
        });

        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.10;
        const total = subtotal + tax;

        const subtotalEl = document.getElementById('checkout-subtotal');
        const taxEl = document.getElementById('checkout-tax');
        const totalEl = document.getElementById('checkout-total');
        if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
        if (taxEl) taxEl.textContent = formatCurrency(tax);
        if (totalEl) totalEl.textContent = formatCurrency(total);
    }

    const checkoutForm = document.getElementById("checkoutForm");
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const agreeTerms = document.getElementById('agreeTerms');
            if (!agreeTerms.checked) {
                alert('Vui lòng đồng ý với điều khoản dịch vụ để tiếp tục.');
                return;
            }

            const cart = getCart();
            if (cart.length === 0) {
                alert('Giỏ hàng của bạn đang trống!');
                return;
            }

            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const total = subtotal + subtotal * 0.10;
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

            const order = {
                items: cart,
                subtotal: subtotal,
                tax: subtotal * 0.10,
                total: total,
                paymentMethod: paymentMethod,
                date: new Date().toLocaleString('vi-VN'),
                status: 'Đã đặt hàng'
            };

            const loggedInUserPhone = sessionStorage.getItem('loggedInUserPhone');
            let orders = JSON.parse(localStorage.getItem('orders_' + loggedInUserPhone)) || [];
            orders.push(order);
            localStorage.setItem('orders_' + loggedInUserPhone, JSON.stringify(orders));

            localStorage.removeItem('cart');
            updateCartCount();
            renderCartSidebar();

            alert(`Đặt hàng thành công!\n\nTổng thanh toán: ${formatCurrency(total)}\nPhương thức: ${paymentMethod === 'cash' ? 'Thanh toán khi nhận xe' : 'Chuyển khoản ngân hàng'}\n\nChúng tôi sẽ liên hệ xác nhận đơn hàng sớm nhất!`);
            window.location.href = 'index.html';
        });
    }

    // ==========================================
    // 7. REDIRECT LOGGED-IN USERS FROM LOGIN/REGISTER
    // ==========================================
    function redirectIfLoggedIn() {
        const currentPage = window.location.pathname.split('/').pop();
        const loggedInUserPhone = sessionStorage.getItem('loggedInUserPhone');
        if (loggedInUserPhone && (currentPage === 'login.html' || currentPage === 'register.html')) {
            const pendingCartAction = sessionStorage.getItem('pendingCartAction');
            if (pendingCartAction === 'checkout') {
                sessionStorage.removeItem('pendingCartAction');
                window.location.href = 'checkout.html';
            } else {
                window.location.href = 'index.html';
            }
        }
    }

    // ==========================================
    // KHỞI TẠO CÁC SỰ KIỆN
    // ==========================================

    // Cart sidebar open/close
    document.getElementById('open-cart-sidebar-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        openCartSidebar();
    });

    document.getElementById('close-cart-sidebar')?.addEventListener('click', () => {
        closeCartSidebar();
    });

    document.getElementById('cart-sidebar-overlay')?.addEventListener('click', () => {
        closeCartSidebar();
    });

    document.getElementById('cart-sidebar-checkout-btn')?.addEventListener('click', () => {
        handleCheckoutFromSidebar();
    });

    // Remove from sidebar
    document.getElementById('cart-sidebar-items')?.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.remove-sidebar-item');
        if (removeBtn) {
            removeFromCart(removeBtn.dataset.id);
        }
    });

    // Add to cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const btn = e.currentTarget;
            addToCart({
                id: btn.dataset.id,
                name: btn.dataset.name,
                price: parseFloat(btn.dataset.price),
                img: btn.dataset.img
            });
        });
    });

    // Cart page listeners
    const cartContainer = document.getElementById('cart-items-container');
    if (cartContainer) {
        cartContainer.addEventListener('click', (e) => {
            const removeBtn = e.target.closest('.remove-from-cart-btn');
            if (removeBtn) {
                if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) removeFromCart(removeBtn.dataset.id);
            }

            const quantityBtn = e.target.closest('.quantity-change');
            if (quantityBtn) {
                const change = parseInt(quantityBtn.dataset.change, 10);
                const input = quantityBtn.parentElement.querySelector('input');
                updateQuantity(quantityBtn.dataset.id, parseInt(input.value) + change);
            }
        });
    }

    // Cart page checkout button
    const cartCheckoutBtn = document.getElementById('cart-checkout-btn');
    if (cartCheckoutBtn) {
        cartCheckoutBtn.addEventListener('click', () => {
            const loggedInUserPhone = sessionStorage.getItem('loggedInUserPhone');
            const cart = getCart();
            if (cart.length === 0) {
                alert('Giỏ hàng của bạn đang trống!');
                return;
            }
            if (!loggedInUserPhone) {
                sessionStorage.setItem('pendingCartAction', 'checkout');
                alert('Vui lòng đăng nhập để tiến hành thanh toán.');
                window.location.href = 'login.html';
            } else {
                window.location.href = 'checkout.html';
            }
        });
    }

    // Chạy khi load trang
    populateCitySelect();
    updateUserUI();
    redirectIfLoggedIn();
    updateCartCount();
    renderCartSidebar();
    renderCartPage();
    renderCars(carsDatabase);
});
