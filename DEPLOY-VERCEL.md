# Hướng Dẫn Deploy Web Lên Vercel + Chạy Local Agent Trên Máy Người Dùng

Kiến trúc **Vercel Web UI + Local Agent** giúp:
- **0đ phí hosting Vercel:** Toàn bộ giao diện `web/public/` được phát tĩnh trên Vercel CDN, cập nhật cực nhanh.
- **100% tài nguyên chạy trên máy từng người dùng:** CPU, GPU (3D WebGL), Remotion, FFmpeg, Antigravity (`agy`), VieNeu-TTS offline, `yt-dlp`, và toàn bộ file MP4/ảnh đều xử lý & lưu trực tiếp trên máy người dùng — không tốn băng thông server.
- **Bảo mật 2 lớp:** Chỉ chấp nhận kết nối từ tên miền `https://*.vercel.app` (hoặc tên miền riêng bạn thêm vào `studio.config.json`), đồng thời **bắt buộc xác thực Mã ghép nối (`Agent Token`)** cho mọi API và tệp media.

---

## Bước 1: Deploy giao diện lên Vercel (chỉ mất ~30 giây)

### Cách A — Qua GitHub (khuyên dùng)
1. Push repository này lên GitHub (file `.vercelignore` đã tự động loại trừ `output/`, `projects/`, `.cache/`, `.venv/`, `.env`).
2. Vào [vercel.com/new](https://vercel.com/new) → **Import** repository.
3. Vercel tự đọc `vercel.json` (`outputDirectory: "web/public"`) → bấm **Deploy**.

### Cách B — Qua Vercel CLI
```powershell
npx vercel --prod
```

---

## Bước 2: Người dùng cài & bật Local Agent (1 chạm)

Xem hướng dẫn chi tiết gửi cho người mới tại [`HUONG-DAN-NGUOI-DUNG.md`](./HUONG-DAN-NGUOI-DUNG.md).

- **Cài mới 1 dòng lệnh (Windows PowerShell):**
  ```powershell
  irm https://studio.locchomchia.io.vn/install.ps1 | iex
  ```
- **Cài mới 1 dòng lệnh (macOS / Linux):**
  ```bash
  curl -fsSL https://studio.locchomchia.io.vn/install.sh | bash
  ```
- **Những lần sau:** Nhấn đúp biểu tượng **Lộc Chôm Chỉa Studio** ngoài Desktop (hoặc `start-agent.bat` / `start-agent.command`) — Local Agent sẽ tự khởi động và **tự mở trình duyệt ghép nối sẵn 1 chạm** không cần dán Token thủ công.

Cửa sổ dòng lệnh cũng in ra thông tin nếu cần ghép nối thủ công:
```text
Local URL:    http://127.0.0.1:4400
Agent Token:  LCC-XXXX-XXXX-XXXX-XXXX
```

---

## Bước 3: Ghép nối Web trên Vercel với máy của bạn (làm 1 lần duy nhất)

1. Mở link web đã deploy (ví dụ `https://loc-video-studio.vercel.app`) trên Chrome hoặc Edge.
2. Cửa sổ **Kết nối Local Agent** tự hiện ra:
   - **Địa chỉ Local Agent:** giữ mặc định `http://127.0.0.1:4400`
   - **Mã ghép nối (Agent Token):** dán mã `LCC-...` từ cửa sổ Local Agent
3. Bấm **Kiểm tra & Kết nối** — từ các lần sau trình duyệt tự nhớ và kết nối thẳng vào máy bạn!

### Mẹo ghép nối 1 chạm (Magic Link)
- Bạn cũng có thể mở Local Hub (`http://127.0.0.1:4400`) → bấm thanh **`Cục bộ · 127.0.0.1:4400`** ở góc trái dưới → dán link Vercel của bạn → bấm **Copy Link 1-Chạm**.
- Hoặc thêm dòng `WEB_UI_URL=https://ten-app.vercel.app` vào file `.env` để Local Agent tự in sẵn Link 1-Chạm mỗi lần khởi động.

---

## Nếu dùng tên miền riêng (không phải `*.vercel.app`)
Mở `studio.config.json` và thêm tên miền vào `web.allowedOrigins`:
```json
"web": {
  "allowedOrigins": ["https://studio.tenmiencuaban.com"]
}
```
(Hoặc đặt biến môi trường `STUDIO_ALLOWED_ORIGINS=https://studio.tenmiencuaban.com` trong `.env`), sau đó khởi động lại Local Agent.
