# Hướng Dẫn Cài Đặt & Sử Dụng Lộc Chôm Chỉa Studio (Cho Người Mới)

Trang web: **https://studio.locchomchia.io.vn**

Toàn bộ giao diện mở trực tiếp trên trình duyệt, còn quá trình tạo Video (Remotion + FFmpeg + 3D), đọc giọng tiếng Việt (VieNeu-TTS), vẽ Poster 2× Retina và xuất Slide chạy **100% bằng tài nguyên máy tính của bạn** (0đ phí server, toàn bộ tệp lưu riêng trên máy bạn).

---

## Cài đặt lần đầu (chỉ mất ~2 phút)

### 1. Chuẩn bị sẵn trên máy
- **Node.js (v20+):** https://nodejs.org/ *(chọn bản LTS)*
- **Git:** https://git-scm.com/downloads
- **Google Chrome** hoặc **Microsoft Edge**
- **Antigravity (`agy`)** đã cài và đăng nhập tài khoản của bạn *(để AI tự viết kịch bản, vẽ SVG 2D, thiết kế Poster & Slide)*

> Trên Windows có `winget`, bộ cài 1 chạm bên dưới sẽ tự gợi ý cài luôn **Git** và **Node.js** nếu máy bạn chưa có.

### 2. Chạy đúng 1 dòng lệnh cài tự động

**Windows (PowerShell):**
1. Nhấn **Win + X** → chọn **Terminal** (hoặc **Windows PowerShell**).
2. Dán lệnh sau rồi nhấn **Enter**:
   ```powershell
   irm https://studio.locchomchia.io.vn/install.ps1 | iex
   ```
3. Bộ cài sẽ tự động:
   - Tải mã nguồn về ổ ngoài ổ `C:` (ưu tiên `D:\LocChomChia-Studio` nếu có, tránh đầy ổ C).
   - Cài đặt thư viện (cache nằm gọn trong thư mục cài).
   - Tạo biểu tượng **Lộc Chôm Chỉa Studio** ngay ngoài Desktop.
   - Bật Local Agent và **tự động mở trình duyệt ghép nối sẵn 1 chạm — không cần copy-paste Token!**

**macOS / Linux (Terminal):**
```bash
curl -fsSL https://studio.locchomchia.io.vn/install.sh | bash
```

> **Không dùng dòng lệnh?** Bạn có thể vào GitHub tải file ZIP về giải nén vào ổ `D:`, rồi nhấn đúp file **`start-agent.bat`** (Windows) hoặc **`start-agent.command`** (Mac) — script sẽ tự chạy `npm install`, bật Local Agent và tự mở web đã ghép nối sẵn.

---

## Những lần sử dụng sau (chỉ 1 cú nhấp đúp)

1. Nhấn đúp biểu tượng **Lộc Chôm Chỉa Studio** ngoài Desktop (hoặc mở `start-agent.bat` / `start-agent.command`).
2. Trình duyệt tự động mở `https://studio.locchomchia.io.vn` và kết nối ngay lập tức.
3. Giữ cửa sổ dòng lệnh Local Agent mở trong suốt lúc tạo Video / Ảnh / Slide; dùng xong thì đóng lại.

---

## Câu hỏi thường gặp

- **Chrome hiện thông báo hỏi quyền truy cập mạng cục bộ (Local Network Access)?**
  → Bấm **Cho phép (Allow)** — đây là bước trình duyệt cho phép trang web HTTPS kết nối tới Local Agent (`127.0.0.1:4400`) trên chính máy bạn.
- **Bị hỏi Mã ghép nối (Agent Token)?**
  → Đóng tab cũ và mở lại bằng `start-agent.bat` để tự ghép nối 1 chạm, hoặc copy dòng `Agent Token: LCC-...` trong cửa sổ dòng lệnh rồi dán vào ô **Mã ghép nối** trên web.
- **Muốn tạo giọng đọc tiếng Việt 100% Offline (không cần mạng)?**
  → Mở Terminal trong thư mục `LocChomChia-Studio` và chạy 1 lần: `npm run tts:setup-offline`.
- **Cập nhật phiên bản mới nhất của Local Agent?**
  → Chạy lại đúng 1 dòng lệnh cài ở trên (script tự `git pull` & cập nhật mà không xóa video/dự án của bạn).
