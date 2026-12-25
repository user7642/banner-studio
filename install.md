# Hướng dẫn cài đặt & triển khai — Banner Studio (`banner-studio`)

## 1. Mô tả ngắn
**Banner Studio** là công cụ web tĩnh tạo ảnh bìa sản phẩm TMĐT `1000 × 1000 px` (Shopee / TikTok Shop / Lazada) chạy trực tiếp trên trình duyệt (Arch Linux `file://` hoặc GitHub Pages), tích hợp Thư viện nền 1 chạm (IndexedDB), 8 mẫu Badge decal, vùng an toàn & lưới tọa độ, kính lúp phóng to và đồng bộ Cloud qua Firebase (tự nhập `API Key` & `Project ID` trong giao diện, không nhúng vào mã nguồn).

---

## 2. Cấu trúc thư mục

```text
banner-studio/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── font-data.js
│   ├── core.js
│   ├── badges.js
│   ├── canvas.js
│   ├── cloud.js
│   ├── bg-lib.js
│   └── ui.js
├── SPEC.md
├── install.md
└── tree.txt
```

---

## 3. Gói phụ thuộc (Arch Linux)
Không cần Node.js hay công cụ build. Chỉ cần trình duyệt web hiện đại (Chromium / Vivaldi / Firefox) và bộ lệnh `git`, `unzip`:

```fish
sudo pacman -S --needed git unzip
```

---

## 4. Vị trí đặt ứng dụng & Lệnh cài đặt

### 4.1. Giải nén tạo thư mục repo cục bộ
```fish
mkdir -p ~/Public/github/banner-studio
unzip -o ~/Downloads/banner-studio-v1.06.zip -d ~/Public/github/banner-studio
```

### 4.2. Khởi tạo Git & đẩy lên GitHub Pages (lần đầu)
1. Tạo repository trống tên **`banner-studio`** trên tài khoản GitHub của bạn (không chọn khởi tạo sẵn README).
2. Chạy trong `fish` (thay `<username>` bằng tên tài khoản GitHub của bạn):

```fish
cd ~/Public/github/banner-studio
git init -b main
git add .
git commit -m "chore: split banner-studio v1.06 into modular repo"
git remote add origin git@github.com:<username>/banner-studio.git
git push -u origin main
```

3. Trên GitHub → vào **Settings → Pages → Build and deployment**: chọn Source **Deploy from a branch**, nhánh **`main`**, thư mục **`/ (root)`** → bấm **Save**.
4. Truy cập công cụ tại: `https://<username>.github.io/banner-studio/`

*(Tùy chọn cập nhật liên kết từ repo cũ `~/Public/github/web-gui`: đổi đường dẫn trong `web-gui/index.html` từ `banner-tool.html` sang `../banner-studio/`.)*

### 4.3. Lệnh cập nhật ở các phiên bản sau
```fish
unzip -o ~/Downloads/banner-studio-v1.07.zip -d ~/Public/github/banner-studio
cd ~/Public/github/banner-studio
git add .
git commit -m "feat: update banner-studio v1.07"
git push
```

---

## 5. Cấu hình hệ thống / WM (niri)
Không cần cấu hình daemon hay `window-rule` riêng. Có thể mở trực tiếp trên trình duyệt hoặc khởi chạy nhanh chế độ app từ terminal / phím tắt `niri`:

```fish
# Mở bản GitHub Pages (khuyên dùng để chung dữ liệu với điện thoại/máy khác)
xdg-open https://<username>.github.io/banner-studio/

# Hoặc mở trực tiếp file cục bộ (offline hoàn toàn)
xdg-open ~/Public/github/banner-studio/index.html
```

---

## 6. Kiểm tra sau cài đặt (Verify)
1. Kiểm tra đủ tệp và phiên bản:
```fish
ls -la ~/Public/github/banner-studio ~/Public/github/banner-studio/css ~/Public/github/banner-studio/js
grep -n "APP_VER" ~/Public/github/banner-studio/js/core.js
```
2. Mở trang trên trình duyệt (nhấn `Ctrl+Shift+R` nếu dùng GitHub Pages) và kiểm tra:
   - Góc dưới phải hiển thị đúng **`v1.06`**.
   - Mở DevTools (`F12` → Console) không có lỗi đỏ.
   - Bấm chèn 1 mẫu Badge decal → chữ hiển thị đúng font đậm `Roboto Condensed` (xác nhận `js/font-data.js` nạp thành công).
   - Bấm **Xuất PNG** xuất ra ảnh `1000 × 1000 px` đúng font.

---

## 7. Vị trí dữ liệu cá nhân & Sao lưu
- **Dữ liệu lưu trên trình duyệt** (theo từng nguồn `https://<username>.github.io` hoặc `file://`):
  - `localStorage` (`bannerStudio.*`): Template, 8 chuẩn Badge, Vùng đặt ảnh Ngang/Dọc, Logo TVD-Store, cấu hình Kính lúp & Hiển thị vùng.
  - `IndexedDB` (`bannerStudioBgDB`): toàn bộ ảnh nền trong 6 nhóm (`BE`, `HT`, `TT`, `KT`, `DC`, `TC`).
- **Sao lưu & khôi phục khi đổi máy / đổi đường dẫn `file://`:**
  - **Cách 1 (Khuyên dùng — Cloud Firebase):** Mở tab **Doc** → nhập `API Key`, `Project ID`, `Email`, `Mật khẩu` để đăng nhập (tự lưu trên trình duyệt) → bấm `↑` để đẩy cài đặt và bấm `↑` ở **Thư viện nền** để đẩy kho nền. Sang máy mới chỉ cần nhập lại thông tin để đăng nhập rồi bấm `↓` ở cả 2 mục.
  - **Cách 2 (Sao lưu tệp cục bộ):** Mở tab **Doc** → bấm **Sao lưu cài đặt** để tải tệp `banner-studio-cai-dat.json` về cất giữ.
- **File cần mang theo khi sao lưu mã nguồn:** toàn bộ thư mục `banner-studio/` (có thể bỏ qua `.git/` và các tệp `*.json` dự án cá nhân).

---

## 8. Gỡ bỏ sạch (Uninstall)
```fish
rm -rf ~/Public/github/banner-studio
```
Nếu muốn xóa luôn dữ liệu lưu trong trình duyệt, mở DevTools (`F12`) → tab **Application / Storage** → xóa `localStorage` (các khóa `bannerStudio.*`) và IndexedDB `bannerStudioBgDB`.
