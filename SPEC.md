# SPEC.md — Banner Studio (`banner-studio`)

> **AI Maintenance Protocol:** Người dùng không rành code và chỉ gửi SPEC.md + tree.txt kèm ý tưởng mới. Nếu chưa có tệp mã nguồn đính kèm, KHÔNG viết code hoặc đoán nội dung tệp. Hãy đối chiếu bảng Module Map và tree.txt để chỉ liệt kê chính xác đường dẫn từng tệp mã nguồn cần tải lên (ưu tiên tối giản, bỏ qua hoàn toàn mọi mục trong Ignored Paths). Chỉ viết code sau khi người dùng đã tải lên đúng các tệp được chỉ định.

---

## 1. Tổng quan & Môi trường chạy

- **Tên dự án:** Banner Studio (`banner-studio`)
- **Phiên bản hiện tại:** `v1.09` (đồng bộ giữa `APP_VER` trong `js/core.js` và chuỗi `?v=1.09` trong `index.html`)
- **Mục đích:** Công cụ web tạo ảnh bìa sản phẩm TMĐT khung `1000 × 1000 px` (Shopee / TikTok Shop / Lazada) cho decal PVC dán tường (`DECAL DÁN TƯỜNG · CÓ KEO SẴN`), hỗ trợ thư viện nền 1 chạm (IndexedDB), 8 mẫu Badge độc lập, vùng an toàn & lưới tọa độ, kính lúp phóng to, xem thử 340px và đồng bộ Cloud thủ công qua Firebase REST (người dùng tự nhập API Key & Project ID, lưu cục bộ trong `localStorage`).
- **Môi trường vận hành:** Web tĩnh thuần HTML/CSS/JS (không Node.js, không bundler, không `type="module"`), chạy trực tiếp cả qua `file://` trên Arch Linux lẫn GitHub Pages (`~/Public/github/banner-studio`).
- **Thứ tự nạp script (bắt buộc giữ nguyên trong `index.html`):**
  1. `js/font-data.js`
  2. `js/core.js`
  3. `js/badges.js`
  4. `js/canvas.js`
  5. `js/cloud.js`
  6. `js/bg-lib.js`
  7. `js/ui.js`
- **Quy tắc tăng phiên bản (bắt buộc):** Mỗi lần sửa mã nguồn, tăng `APP_VER` trong `js/core.js` thêm `+0.01` dạng thập phân 2 chữ số (`v1.04` → `v1.05` → ... → `v1.10`) và cập nhật khớp tham số `?v=...` cho `css/style.css` cùng các thẻ `<script>` trong `index.html`.

---

## 2. Module Map

| File | Key Symbols | Responsibility |
|---|---|---|
| `index.html` | `#app`, `#top`, `#docname`, `#bResetName`, `#doc`, `#safe`, `#guides`, `#selbox`, `#modal`, `#cmodal`, `#toast`, `#appVer`, SVG `<symbol id="i-*">` | Khung DOM 3 cột cố định, kho 37 biểu tượng SVG, canvas `1000×1000`, các modal/toast, input file ẩn và nạp CSS/JS theo đúng thứ tự với `?v=1.09`. |
| `css/style.css` | `:root`, `.tiles.cols3`, `.bgl-hd`, `.bgbar`, `.bgitem.on`, `.bgchk`, `.bgmeta`, `.btiles`, `.tpllist`, `.cdot`, `.cloudbg`, `.cloudacc`, `.cloudacc-tg`, `#stage`, `#selbox`, `#toast`, `#cmodal` | Toàn bộ giao diện, bảng biến màu, lưới 3 cột, kiểu nút khóa/mở khóa thư viện nền, dấu tick nền đang chọn, chấm trạng thái Cloud và modal xác nhận. |
| `js/font-data.js` | `FONT_B64`, `FONT_RANGE` | Dữ liệu font `Roboto Condensed ExtraBold` (WOFF base64 chia 3 dải `latin`, `viet`, `ext`, ~50 KB) phục vụ nhúng thẳng vào SVG để xuất PNG không lỗi font. |
| `js/core.js` | `APP_VER`, `$`, `$$`, `h`, `ico`, `ibtn`, `FONT_CSS`, `STORE`, `FONTS`, `defaultSafeCfg`, `newState`, `S`, `sel`, `commit`, `undo`, `redo`, `persist`, `loadPrefs`, `getPhotoZones`, `savePhotoZoneFromImg`, `resetPhotoZone`, `activeZoneBox`, `fitItem`, `fitCanvas`, `prepareImageFile`, `addImageFiles`, `replaceImageFile`, `resetCanvas`, `dupSel`, `delSel`, `moveZ`, `toast`, `numF`, `txtF`, `rangeF`, `switchF`, `colorF`, `segF`, `selF`, `sec` | Hằng phiên bản, tiện ích DOM/SVG, nạp `@font-face` từ `FONT_B64`, trạng thái chính `S`, lịch sử Undo/Redo 60 bước, lưu/nạp `localStorage`, vùng đặt ảnh thủ công (Ngang/Dọc), tối ưu ảnh `2200px`, thao tác đối tượng chung và bộ dựng ô nhập cho cột phải. |
| `js/badges.js` | `BADGE_PALETTES`, `BADGE_STYLES`, `badgeMeta`, `splitVertLines`, `twBadge`, `badgeMetrics`, `badgeBox`, `badgePosPreset`, `applyBadgePalette`, `renderBadges`, `BADGE_DEF_KEY`, `getBadgeDefs`, `getBadgeDef`, `saveBadgeDef`, `resetBadgeDef`, `switchBadgeStyle`, `insertBadge` | Quản lý 8 mẫu Badge decal độc lập (4 ngang: `split1`, `slim2`, `pill1`, `card2` · 4 đứng: `vert1`, `vert2`, `pillar`, `seal`, giữ fallback đọc dự án cũ cho `stack1`/`frame1`/`ribbon`), 6 phối màu nhanh, đo kích thước chữ, vẽ SVG + đổ bóng và lưu/đặt lại chuẩn riêng từng mẫu. |
| `js/canvas.js` | `renderImages`, `applyImg`, `renderTexts`, `txBox`, `rulerSvg`, `photoGuideBox`, `safeMarkup`, `renderSafe`, `toggleSafe`, `safeFloorHit`, `renderCanvas`, `selItem`, `selBox`, `updateSel`, `docPt`, `hitTest`, `select`, `calcSnap`, `onMove`, `onUp`, `lensLayout`, `lensHit`, `handleSeg`, `renderLoupe`, `setLoupeOn`, `toggleLoupe`, `loupeKeys`, `inspLens`, `inspSafe` | Vẽ ảnh/chữ lên `<svg id="doc">`, lớp phủ Hiển thị vùng (Shopee/TikTok che, vùng an toàn, vùng đặt ảnh Ngang/Dọc, vùng có thể bị che, Lưới tọa độ), kéo thả/đổi cỡ/bắt dính nam châm, phím tắt di chuyển và toàn bộ Kính lúp phóng to (`K`) cùng bảng chỉnh `inspLens`/`inspSafe`. |
| `js/cloud.js` | `TPLS_KEY`, `TPL_AUTO_KEY`, `getTplStore`, `saveTplStore`, `addTemplate`, `applyTemplateData`, `activateTemplate`, `overwriteTemplate`, `deleteTemplate`, `buildSettingsData`, `applySettingsData`, `exportSettings`, `importSettings`, `CLOUD_APP`, `CLOUD_CFG_KEY`, `getCloudCfg`, `saveCloudCfg`, `hasCloudCfg`, `requireCloudCfg`, `saveCloudCfgOnly`, `getCloudAuth`, `normalizeSettings`, `settingsSig`, `diffDirection`, `mergeSettingsData`, `analyzeCloudState`, `updateCloudDots`, `markLocalSettingsChanged`, `openConfirmModal`, `cloudLogin`, `cloudLogout`, `ensureCloudToken`, `fetchCloudRemote`, `pushCloudData`, `cloudCheck`, `cloudUploadPrompt`, `cloudDownloadPrompt`, `cloudMergePrompt`, `jumpToCloud` | Quản lý đa Template, sao lưu/nạp cài đặt `.json`, hộp thoại xác nhận diff (`#cmodal`), lưu cấu hình Firebase cục bộ (`API Key`, `Project ID`), xác thực Firebase REST và đồng bộ thủ công 2 chiều (Kiểm tra / Tải lên / Tải xuống / Hợp nhất) với Firestore. |
| `js/bg-lib.js` | `BG_CATS`, `BG_DB_NAME`, `BG_BASE_KEY`, `BG_DOC_WARN_BYTES`, `bgLib`, `bgCat`, `bgBusy`, `bgLocked`, `bgRemoteCache`, `bgSync`, `bgStats`, `fmtBytes`, `recomputeBgSync`, `toggleBgLock`, `nextBgLibItem`, `openBgDB`, `loadBgLib`, `compressBgFile`, `addBgLibFiles`, `removeBgLibItem`, `clearBgCatGroup`, `applyBgLibItem`, `clearCanvasBg`, `fetchRemoteBgDocs`, `bgLibCheck`, `bgLibUploadCloud`, `bgLibDownloadCloud` | Thư viện nền 1 chạm lưu IndexedDB (6 nhóm `be`/`ht`/`tt`/`kt`/`dc`/`tc`), chế độ Khóa mặc định trong RAM (`bgLocked=true`, luôn khóa lại sau F5), xoay vòng ảnh kế tiếp, hoàn tác 5 giây khi xóa ảnh/nhóm, đối chiếu đồng bộ chấm cam + viền nút `↑`/`↓` và ước lượng dung lượng kho nền Cloud. |
| `js/ui.js` | `rtab`, `renderRight`, `selHeader`, `inspSel`, `inspDoc`, `ltab`, `renderLeft`, `tile`, `badgeTile`, `logoTile`, `bgLibSection`, `leftBlocks`, `PRESETS`, `insertBlock`, `LOGO_KEY`, `getLogo`, `pickLogo`, `addLogo`, `leftLayers`, `renderLayers`, `saveProject`, `svgString`, `raster`, `copyPng`, `NAME_DEF`, `resetDocName`, `autoName`, `layoutStage`, `renderAll`, `window.__bs` | Dựng giao diện cột trái (tab `Khối` & `Lớp`) và cột phải (tab `Mục chọn` & `Doc`), lưu/chèn Logo TVD-Store, lưu/mở dự án `.json`, xuất PNG / chép Clipboard (tự động kèm đúng lớp vùng + lưới tọa độ khi nút `Hiển thị vùng` đang bật; xem thử 340px luôn xuất sạch), kéo thả/dán ảnh (kèm chặn thả nhầm vào cột trái khi đang khóa nền), zoom và khởi động ứng dụng. |

---

## 3. Ignored Paths (Cấm yêu cầu tải lên khi bảo trì AI)

- `js/font-data.js` *(chỉ chứa chuỗi base64 font tĩnh ~50,6 KB — không bao giờ cần đọc lại khi sửa tính năng)*
- `.git/`
- `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/`, `.venv/`
- `icons/`, `imgs/`, `images/`, `assets/`, `vendor/`
- `*.json` *(tệp dự án hoặc sao lưu cài đặt cá nhân như `banner-studio-cai-dat.json`, `ab-*.json`)*
- `*.png`, `*.jpg`, `*.webp` *(ảnh sản phẩm / ảnh nền xuất thử)*

---

## 4. Luồng dữ liệu, Schema lưu trữ & Settings

### 4.1. State trong phiên (`S` & `STORE`)
- `S`: `{ bg, images[], badges[], texts[], tplZone, safe, safeCfg, loupe }`
  - `safeCfg`: `{ floor, safe, photo, orient: 'land'|'port', maybe, ruler }` (khi `S.safe === true`, xuất/chép PNG tự kèm đúng các lớp vùng & lưới đang bật; khi `S.safe === false`, xuất ảnh bìa sạch 100%).
  - `images[]`: `{ id, name, x, y, w, h, lock, sh:{on,blur,off,op}, over, hide, logo?, isBg?, bgLibId?, shAuto? }`
  - `badges[]`: `{ id, style, x, y, t1, t2, font, bold, s1, s2, gap, ls1, ls2, rx, bg1, bg2, c1, c2, bd, shadow, hide }`
  - `texts[]`: `{ id, text, x, y, size, color, font, bold, align, lh, bg?, rx?, bd?, bw?, hide, preset }`
  - `loupe`: `{ on, placed, cx, cy, r, k, off, shape, bw, col, shadow, handle, link, safe }`
- `STORE`: `Map<id, { src, nw, nh, name }>` lưu dữ liệu ảnh dataURL trong RAM (được dọn tự động bởi `pruneStore()`).

### 4.2. Khóa `localStorage`
- `bannerStudio.loupe2`: thông số Kính lúp mặc định.
- `bannerStudio.safeCfg1`: các công tắc vùng hiển thị (`floor`, `safe`, `photo`, `orient`, `maybe`, `ruler`).
- `bannerStudio.safeOn1`: trạng thái bật/tắt chung của lớp `Hiển thị vùng` (`'1'`/`'0'`).
- `bannerStudio.photoZones1`: `{ land?: {x,y,w,h,updatedAt}, port?: {x,y,w,h,updatedAt} }`.
- `bannerStudio.badgeDefs1`: `{ [styleKey]: { x,y,t1,t2,font,bold,s1,s2,gap,ls1,ls2,rx,bg1,bg2,c1,c2,bd,shadow,updatedAt } }`.
- `bannerStudio.tpls1`: `{ activeId, list[] }` & `bannerStudio.tplAuto`: `'1'`/`'0'`.
- `bannerStudio.logo`: `{ src, nw, nh, name, updatedAt }`.
- `bannerStudio.cloudCfg1`: `{ apiKey, projectId }` cấu hình kết nối Firebase do người dùng nhập (lưu cục bộ, không nhúng vào mã nguồn và không đẩy lên Cloud).
- `bannerStudio.cloudAuth1`, `bannerStudio.cloudMail1`, `bannerStudio.settingsMod1`, `bannerStudio.cloudBase1`: phiên đăng nhập và mốc đối chiếu đồng bộ cài đặt.
- `bannerStudio.bgBase1`: `{ [bgId]: updatedAt }` mốc đối chiếu đồng bộ kho nền giữa máy và Firestore.
- **Lưu ý:** Trạng thái `bgLocked` cố tình **KHÔNG** lưu vào `localStorage` để mỗi lần mở trang / `F5` luôn khóa bảo vệ thư viện nền.

### 4.3. IndexedDB & Firestore
- **IndexedDB:** DB `bannerStudioBgDB` (v1), objectStore `bgs` (`keyPath: 'id'`), bản ghi `{ id, cat, name, src, nw, nh, updatedAt }` (ảnh nền tự nén WebP/JPEG tối đa `1000 px`).
- **Firestore (REST API):**
  - Cài đặt: `users/{uid}/apps/banner-studio` (`fields: { payload, updatedAt, app }`).
  - Thư viện nền: subcollection `users/{uid}/apps/banner-studio/bgLib/{bgId}` (`fields: { cat, name, src, nw, nh, updatedAt }`).

---

## 5. Bố cục UI & Phím tắt

### 5.1. Bố cục 3 cột
- **Thanh trên (`#top`):** Hoàn tác/Làm lại, Lưu/Mở/Tạo mới `.json`, ô tên file (`#docname` mặc định `banner-cover`, tự gắn tiền tố `ab-` theo ảnh sản phẩm) kèm nút khôi phục tên mặc định (`#bResetName`) + chỉ báo tỉ lệ ảnh, nút Cloud (`#bCloud` + chấm trạng thái), Hiển thị vùng (`#bSafe`), Xem thử 340px (`#bThumb`), Kính lúp (`#bLoupe`), Chép PNG (`#bCopyImg`), Xuất PNG (`#bPng`).
- **Cột trái (`#left`):**
  - Tab `Khối`:
    - `CHÈN` (lưới 3 cột): *Ảnh sản phẩm*, *Chữ*, *Logo TVD-Store* (kèm nút bút sửa logo).
    - `THƯ VIỆN NỀN (N)` + chấm cam `●` đồng bộ + cụm nút `[Khóa] · [×] · [↑] · [↓]`, 6 tab nhóm (`BE`, `HT`, `TT`, `KT`, `DC`, `TC`, không in số đếm trên nhãn tab), thanh xoay vòng `Đổi nền kế tiếp` + `Bỏ nền`, lưới ảnh (ảnh đang dùng có viền xanh + dấu tick góc trên trái), dòng ước lượng số ảnh & dung lượng kho nền.
    - `BADGE DECAL (4 NGANG · 4 ĐỨNG)`: *Thanh đôi #1*, *Thanh mảnh #2*, *Viên thuốc #1*, *Góc thẻ kép #2*, *Thẻ đứng #1*, *Thẻ đứng #2*, *Cột đứng mảnh*, *Tem tròn #1*.
  - Tab `Lớp`: Lớp phụ trợ (Hiển thị vùng, Kính lúp), Chữ, Badge decal, Ảnh (có nút Ẩn/Hiện, Lên/Xuống).
- **Cột phải (`#right`):**
  - Tab `Mục chọn`: Thuộc tính đối tượng đang chọn hoặc bảng `HIỂN THỊ VÙNG` (gồm 5 công tắc: Sàn che, Vùng an toàn, Vùng đặt ảnh, Vùng có thể bị che, **Lưới tọa độ**; cứ bật Hiển thị vùng là Chép/Xuất PNG tự kèm theo các lớp đang bật) hoặc bảng chỉnh `KÍNH LÚP`.
  - Tab `Doc` (+ chấm trạng thái): Màu nền doc, quản lý `Template`, Dự án & Sao lưu `.json`, `Đồng bộ Cloud (Firebase / <Project ID>)` (kèm khối `▾ Tài khoản` thu gọn để nhập/sửa `API Key`, `Project ID`, `Email`, `Mật khẩu`) (kèm thanh hiển thị số ảnh & dung lượng kho nền Cloud).
  - Chân cột phải (`#rfoot`): Nhãn phiên bản `#appVer`.

### 5.2. Phím tắt

| Phím tắt | Chức năng |
|---|---|
| `Ctrl+Z` / `Ctrl+Y` (hoặc `Ctrl+Shift+Z`) | Hoàn tác / Làm lại |
| `Ctrl+D` | Nhân đôi đối tượng đang chọn |
| `Ctrl+V` | Dán ảnh trực tiếp từ Clipboard: khi đang chọn **bất kỳ lớp ảnh nào** (Ảnh sản phẩm / Ảnh nền / Logo) sẽ thay trực tiếp ảnh đó giữ nguyên khung/vai trò; khi không chọn ảnh (đang chọn Badge, Chữ hoặc nhấn `Esc` bỏ chọn) sẽ dán thêm ảnh mới ở tầng ảnh cao nhất |
| `Delete` / `Backspace` | Xóa đối tượng đang chọn (hoặc tắt Kính lúp) |
| `Mũi tên` / `Shift + Mũi tên` | Dịch chuyển đối tượng `1 px` / `10 px` |
| `Alt + Kéo` | Tạm tắt bắt dính đường gióng nam châm |
| `Shift + Kéo góc ảnh` | Tạm đảo trạng thái Khóa tỉ lệ khi đổi cỡ ảnh |
| `K` | Bật / tắt Kính lúp phóng to |
| `[` / `]` hoặc `Shift + Lăn chuột` | Thu nhỏ / phóng to bán kính Kính lúp |
| `-` / `=` hoặc `Lăn chuột trên kính` | Giảm / tăng độ phóng đại Kính lúp |
| `Esc` | Đóng modal đang mở hoặc bỏ chọn đối tượng |

---

## 6. Changelog rút gọn

- **`v1.09`:** Mở rộng `Ctrl+V` cho toàn bộ lớp ảnh đang chọn: khi đang chọn ảnh sản phẩm (hoặc logo/ảnh nền), nhấn `Ctrl+V` sẽ thay trực tiếp ảnh đó tương đương nút *Thay ảnh mới (giữ khung)*; khi chọn đối tượng không phải ảnh (Badge, Chữ...) hoặc nhấn `Esc` bỏ chọn, `Ctrl+V` vẫn dán thêm ảnh mới lên tầng ảnh cao nhất.
- **`v1.08`:** Hỗ trợ nhấn `Ctrl+V` thay trực tiếp ảnh nền mới khi đang chọn đối tượng là Ảnh nền (`isBg === true`), tự gỡ `bgLibId` cũ và giữ nguyên khung `1000×1000`; đổi tên tập tin mặc định sang tiếng Anh `banner-cover` và bổ sung nút khôi phục tên mặc định (`#bResetName`) ngay cạnh ô nhập tên.
- **`v1.07`:** Sửa lỗi tràn ngang cột phải ở lưới `BADGE DECAL (4 NGANG · 4 ĐỨNG)` bằng `minmax(0,1fr)` + `min-width:0` cho toàn bộ lưới hai bên, cân đều lề trái/phải `.pbody`, tinh gọn kích thước thẻ Badge và tô nhấn nhẹ nhãn `Đứng` (`.btag.v`).
- **`v1.06`:** Tối ưu bộ Badge decal thành đúng 8 mẫu (4 ngang: *Thanh đôi #1*, *Thanh mảnh #2*, *Viên thuốc #1*, *Góc thẻ kép #2* + 4 đứng: *Thẻ đứng #1*, *Thẻ đứng #2*, *Cột đứng mảnh*, *Tem tròn #1*; gỡ *Ruy-băng góc*, *Viền đôi #1*, *Góc 2 tầng #1* khỏi lưới chọn nhưng giữ tương thích ngược `.json` cũ). Chuyển `Hiển thị vùng` sang cơ chế "thấy gì xuất nấy" (bỏ công tắc phụ `exp`; khi bật Hiển thị vùng, Chép/Xuất PNG tự vẽ kèm đúng các lớp vùng & lưới đang bật).
- **`v1.05`:** Gỡ hoàn toàn `API Key` và `Project ID` nhúng cứng khỏi mã nguồn để sạch cảnh báo GitHub Secret Scanning; chuyển sang 4 ô nhập `API Key`, `Project ID`, `Email`, `Mật khẩu` (lưu cục bộ `localStorage` tại `bannerStudio.cloudCfg1`) với ngăn `▾ Tài khoản` thu gọn khi đã đăng nhập.
- **`v1.04`:** Tách kiến trúc từ đơn tệp `banner-tool.html` sang repo độc lập `banner-studio` (`index.html`, `css/style.css`, 7 module JS trong `js/`), tách riêng hoàn toàn chuỗi font base64 `js/font-data.js` (~50,6 KB) vào `Ignored Paths`, đồng bộ cache-bust `?v=1.04` và bổ sung đủ hồ sơ dự án (`SPEC.md`, `install.md`, `tree.txt`).
- **`v1.03`:** Gộp `Logo TVD-Store` lên `CHÈN`, xóa `MẪU SẴN KHÁC` (`Nhãn khổ`) và `CÔNG CỤ HỖ TRỢ AI` (`Vùng đánh dấu`), chuyển `Lưới tọa độ` vào bảng `HIỂN THỊ VÙNG` và lưu đồng bộ trạng thái; nâng cấp `THƯ VIỆN NỀN` với chấm cam đồng bộ Cloud, Lock Mode mặc định mỗi lần F5, viền + tick nền đang dùng, nút `Đổi nền kế tiếp`, hoàn tác 5 giây khi xóa và chỉ báo dung lượng kho nền Cloud.
- **`v1.02`:** Hoàn thiện Thư viện nền 1 chạm (IndexedDB + đồng bộ Firestore), 8 mẫu Badge độc lập, lưu vùng đặt ảnh thủ công Ngang/Dọc và đồng bộ Cloud Firebase.
