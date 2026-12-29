# Lò Xoay Rubik 3D — Game Tương Tác TikTok LIVE

Công cụ **Lò Xoay Rubik 3D** hoàn toàn **miễn phí 100%, không gắn key, không giới hạn giờ LIVE**, được chia sẻ bởi cộng đồng **Voz Wiki**. Người xem tặng quà trên TikTok LIVE sẽ lập tức đưa ảnh đại diện và tên của mình lên khối Rubik 3D (`3×3` đến `9×9`), đôi tay 3D tự động nhấc khối, xoay giải trực tiếp kèm đồng hồ bấm giờ và MC bình luận sôi động.

---

## Cộng đồng & Nguồn chính thức

- **Website:** https://www.vozwiki.com
  Kho chia sẻ miễn phí game tương tác TikTok LIVE, mã nguồn mở, công cụ MMO, giao diện và thủ thuật công nghệ.
- **Group Facebook:** https://www.facebook.com/groups/autolivetiktok
  Cộng đồng chia sẻ source game LIVE TikTok, hướng dẫn setup OBS / TikTok LIVE Studio, cập nhật bản mới và hỗ trợ kỹ thuật trực tiếp.

---

## Tính năng nổi bật

- **Khởi chạy 1-click:** Gộp toàn bộ cài đặt, chạy thử và chạy LIVE vào duy nhất **1 file `CHAY-LO-RUBIK.bat`**; tự động tạo thêm file **`Lo-Xoay-Rubik-3D.exe`** ngay lần chạy đầu tiên để mở nhanh về sau.
- **Sân khấu 3D Speedcubing 9:16:** Bảng đồng hồ LED 7 đoạn cỡ lớn, thẻ tên người chơi kèm avatar, đồng hồ Stackmat trên thảm, 4 bục trưng bày (`6×6`, `7×7`, `9×9`, `MỚI NHẤT`) và tháp Rubik kỷ niệm.
- **Đôi tay 3D bọc da liền khối:** Chuyển động khớp tay mượt mà, có bộ chống xuyên vật thể (không xuyên khối Rubik, thảm hay đồng hồ).
- **Bảng Điều Khiển 2 bên chuyên nghiệp:**
  - **Màn điều khiển + View:** `http://lvh.me:3000` (kết nối/ngắt TikTok trực tiếp, giả lập quà bằng icon TikTok thật, chỉnh tốc độ xoay, ẩn/hiện bảng quà, bỏ qua lượt, xóa hàng chờ, dọn bục, reset kỷ lục).
  - **Link nhúng OBS / TikTok LIVE Studio (chỉ màn View 9:16):** `http://lvh.me:3000/?mode=stage` (khuyến nghị khung `1080×1920`).
- **MC Bình luận tự động (TTS):** Hỗ trợ **VieNeu TTS** cục bộ (`http://127.0.0.1:8000/v1/audio/speech` với các giọng Hải Đăng, Ngọc Huyền, HoaiMy, NamMinh) và tự động chuyển sang giọng tiếng Việt của trình duyệt nếu chưa bật VieNeu.

---

## Hướng dẫn cài đặt & sử dụng nhanh

1. Đảm bảo máy tính Windows đã cài **Node.js (bản LTS)** tại https://nodejs.org.
2. Giải nén thư mục `rubik-live`.
3. Nháy đúp vào **`CHAY-LO-RUBIK.bat`**:
   - Lần chạy đầu tiên sẽ tự động cài thư viện (`npm install`) và tạo sẵn file **`Lo-Xoay-Rubik-3D.exe`**.
   - Trình duyệt tự động mở địa chỉ **`http://lvh.me:3000`**.
4. Từ các lần sau, bạn có thể nháy đúp thẳng **`Lo-Xoay-Rubik-3D.exe`** hoặc **`CHAY-LO-RUBIK.bat`** để chạy ngay.
5. Trên **Bảng Điều Khiển** bên phải:
   - Muốn chạy thử: bấm trực tiếp các nút quà tặng (`3×3` đến `9×9`) trong mục **Giả lập Quà tặng**.
   - Muốn lên LIVE thật: nhập **Username TikTok** (không cần `@`) rồi bấm **Kết nối**.
   - Đưa lên OBS / TikTok LIVE Studio: bấm **Copy OBS** để lấy link `http://lvh.me:3000/?mode=stage` và thêm vào **Browser Source** (`1080×1920`).

---

## Tùy chỉnh cấu hình (`config.json`)

Bạn có thể mở `config.json` bằng Notepad để chỉnh:
- `port`: cổng chạy máy chủ (mặc định `3000`).
- `username`: username TikTok tự động kết nối sẵn khi mở.
- `toiDaMoiLanTang`: giới hạn số lượt tối đa mỗi combo quà.
- `ttsUrl` / `ttsVoice`: địa chỉ và giọng đọc của VieNeu TTS cục bộ.
- `qua` và `iconQua`: gán tên quà tặng TikTok tương ứng với kích thước khối Rubik và file icon `.webp` trong thư mục `public/icons/tiktok/`.

---

Cảm ơn bạn đã sử dụng sản phẩm từ **Voz Wiki**! Ghé thăm https://www.vozwiki.com và tham gia nhóm https://www.facebook.com/groups/autolivetiktok để cập nhật thêm nhiều game TikTok LIVE mới nhé.
