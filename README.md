# Magpie Studio (Lộc Chôm Chỉa Studio) — Local AI Video, Poster & Slide Studio

Xưởng sáng tạo đa phương tiện chạy cục bộ trên máy tính cá nhân (**Remotion + VieNeu-TTS-v3-Turbo + AI Image/Poster + Slide Deck + Antigravity**), kết nối trực tiếp với giao diện Web tĩnh tại **[https://studio.locchomchia.io.vn](https://studio.locchomchia.io.vn)**.

- **Xưởng Video (5 chế độ):** Hoạt hình 2D flat-vector SVG, Tranh AI kể chuyện, Đồ họa 3D Three.js, Ghép Clip B-Roll, và CSS 2.5D + Lottie bằng [Remotion](https://www.remotion.dev/).
- **Giọng đọc tiếng Việt tự nhiên:** Tích hợp [**`nam194/VieNeu-TTS-v3-Turbo`**](https://huggingface.co/spaces/nam194/VieNeu-TTS-v3-Turbo) (10 giọng đọc + nhân bản giọng `refAudioPath`), tự động dự phòng chạy **100% Offline ONNX** khi mất mạng và đồng bộ chính xác âm thanh – phụ đề – chuyển cảnh.
- **Xưởng Ảnh / Poster & Xưởng Slide:** Thiết kế Poster độ nét cao 2× Retina, sinh ảnh AI 0đ (Hugging Face Space / Pollinations / ComfyUI) và tạo bộ Slide thuyết trình HTML xuất PDF.
- **Bảo vệ ổ C (Zero C-Drive Bloat):** Toàn bộ video, ảnh, dự án, bộ đệm TTS, file tạm (`TEMP`/`TMP`) và cache npm đều được lưu gọn trong thư mục cài đặt (ưu tiên ổ `D:`/`E:`).
- **Tích hợp sẵn Antigravity (`agy`):** Gồm Workspace Rule (`GEMINI.md`) và Skill (`.agents/skills/doc-to-video/SKILL.md`) để biến tài liệu (PDF, Markdown, URL, ghi chú) thành video `.mp4` hoàn chỉnh.

---

## Cài đặt nhanh (1 dòng lệnh)

Xem hướng dẫn chi tiết cho người mới tại [`HUONG-DAN-NGUOI-DUNG.md`](./HUONG-DAN-NGUOI-DUNG.md) và hướng dẫn tự deploy Vercel tại [`DEPLOY-VERCEL.md`](./DEPLOY-VERCEL.md).

**Windows (PowerShell):**
```powershell
irm https://studio.locchomchia.io.vn/install.ps1 | iex
```

**macOS / Linux (Terminal):**
```bash
curl -fsSL https://studio.locchomchia.io.vn/install.sh | bash
```

> Cài xong, từ những lần sau chỉ cần nhấn đúp biểu tượng **Lộc Chôm Chỉa Studio** ngoài Desktop (hoặc `start-agent.bat` / `start-agent.command`) để tự bật Local Agent và mở web ghép nối sẵn 1 chạm.

---

## 1. Cấu hình nơi lưu trữ (tránh đầy ổ C)

Mở file [`studio.config.json`](./studio.config.json) để đổi đường dẫn lưu bất cứ lúc nào (có thể dùng đường dẫn tương đối hoặc tuyệt đối sang ổ `D:`, `E:`...):

```json
{
  "paths": {
    "outputDir": "./output",
    "projectsDir": "./projects",
    "cacheDir": "./.cache",
    "tempDir": "./.tmp",
    "assetsDir": "./assets",
    "npmCacheDir": "./.cache/npm",
    "browserCacheDir": "./.cache/browser"
  }
}
```

Hoặc ghi đè nhanh qua file `.env` (copy từ `.env.example`):

```env
VIDEO_OUTPUT_DIR=D:\LocChomChia-Studio\output
VIDEO_PROJECTS_DIR=D:\LocChomChia-Studio\projects
VIDEO_CACHE_DIR=D:\LocChomChia-Studio\.cache
VIDEO_TEMP_DIR=D:\LocChomChia-Studio\.tmp
```

> Mọi lệnh CLI trong thư viện đều tự động chuyển hướng `TEMP`, `TMP`, `TMPDIR`, `HF_HOME`, `GRADIO_TEMP_DIR`, `PUPPETEER_CACHE_DIR` sang thư mục bạn cấu hình — và mặc định tự động dọn sạch `.tmp` sau mỗi lần render xong.

---

## 2. Cấu hình giọng đọc VieNeu-TTS-v3-Turbo (Online + Offline dự phòng)

Thư viện hỗ trợ **3 chế độ tạo giọng đọc** (chỉnh tại `"tts.provider"` trong `studio.config.json` hoặc truyền cờ CLI):

| Chế độ | Mô tả |
|---|---|
| `"auto"` *(mặc định)* | Gọi Hugging Face Space trước; nếu Hugging Face lỗi / chậm / mất mạng thì **tự động chuyển sang chạy Offline ONNX trên máy**. |
| `"vieneu-local"` | **100% Offline** trên CPU bằng ONNX Runtime (không cần mạng, không giới hạn lượt gọi, không cần PyTorch nặng). |
| `"vieneu-hf-space"` | Chỉ gọi trực tuyến Hugging Face Space (`nam194/VieNeu-TTS-v3-Turbo`). |

- **Cài / tải lại bộ offline:** `npm run tts:setup-offline` (toàn bộ `.venv` và model nằm gọn trong `.venv` & `.cache/huggingface`, không chạm ổ C).
- **Ép chạy offline 100% cho 1 lần chạy:** `npm run video:tts -- <slug> --offline` hoặc `npm run video:build -- <slug> --offline`.
- **Xem danh sách giọng (cả Online & Offline):** `npm run tts:voices`.
- **Đổi giọng mặc định:** Sửa `"defaultVoice"` trong `studio.config.json`, hoặc đặt `"voice"` riêng cho từng video / từng cảnh trong `storyboard.json`.
- **Nhân bản giọng nói (Voice Cloning):** Đặt `"refAudioPath": "./assets/my-voice-5s.wav"` trong `studio.config.json` hoặc `storyboard.json` (chạy được ở cả chế độ Online và Offline).
- **Tùy chỉnh độ nét / tốc độ Offline:** Trong `studio.config.json` → `tts.local.precision`: `"int8"` (nhanh hơn ~1.6×, model gọn ~4×) hoặc `"fp32"` (chất lượng tối đa).

---

## 3. Các lệnh CLI chính

| Lệnh | Công dụng |
|---|---|
| `npm run web` | Mở giao diện Web quản lý kết nối trực tiếp Antigravity (`http://127.0.0.1:4400`) |
| `npm run doctor` | Kiểm tra cấu hình thư mục, dung lượng, trình duyệt, Space online và bộ TTS offline |
| `npm run tts:setup-offline` | Cài/tải model VieNeu-TTS-v3-Turbo ONNX chạy offline 100% |
| `npm run tts:voices` | Liệt kê danh sách giọng đọc (cả Online Space lẫn Offline local) |
| `npm run video:new -- <slug>` | Tạo khung dự án video mới (`storyboard.json` + `illustrations.tsx`) |
| `npm run video:check -- <slug>` | Tự động kiểm tra chữ tiếng Việt, ký hiệu lỗi font, illustration và vùng an toàn 9:16 |
| `npm run video:tts -- <slug>` | Tạo giọng đọc WAV từng cảnh + `timeline.json` (hỗ trợ `--offline`, `--online`, `--force`, `--voice=...`) |
| `npm run video:stills -- <slug>` | Xuất ảnh PNG từng cảnh + ảnh lưới tổng quan `preview-sheet.jpg` vào `projects/<slug>/previews/` |
| `npm run video:render -- <slug>` | Render video `.mp4` hoàn chỉnh (chuẩn hoá `−14 LUFS` & lưu silent master) vào `outputDir/<slug>.mp4` |
| `npm run video:audio -- <slug>` | Đổi nhạc nền (`--bgm=chill\|lofi-warm\|upbeat\|editorial\|mystery\|epic\|none`), SFX, chuẩn hoá `−14 LUFS` trong ~2s mà **không cần render lại hình** |
| `npm run video:build -- <slug>` | Chạy trọn gói: `tts` → `stills` → `render` (hỗ trợ `--offline`) |
| `npm run studio -- <slug>` | Mở giao diện Remotion Studio trên trình duyệt để xem/chỉnh trực quan |
| `npm run mcp` | Khởi chạy MCP server (stdio JSON-RPC) cho AI agent ngoài (Claude Desktop, Cursor, Codex...) |
| `npm run clean` | Dọn sạch `.tmp` (thêm `-- --cache` để xóa thêm cache TTS) |

---

## 4. Cách dùng với Antigravity (Gửi tài liệu → Tự ra Video)

Khi mở thư mục dự án trong Antigravity, bạn chỉ cần nhắn tự nhiên, ví dụ:

- *"Từ file PDF này (`D:\docs\lich-su-tra.pdf`), hãy tạo cho tôi 1 video dọc TikTok khoảng 60 giây, giọng Ngọc Huyền."*
- *"Đọc bài viết này và làm video ngang 16:9 giải thích dễ hiểu bằng phong cách 2D."*
- *"Đổi giọng video `demo-ca-phe-sua-da` sang Quang Sơn và sửa cảnh 3 nhấn mạnh số liệu xuất khẩu rồi render lại."*

Antigravity sẽ tự động kích hoạt skill `doc-to-video` và chạy trọn gói 6 bước: phân tích tài liệu → viết kịch bản → vẽ minh họa SVG 2D riêng theo chủ đề → tạo giọng đọc VieNeu-TTS → kiểm tra ảnh keyframe → xuất file `.mp4` ngay trong thư mục `output/`.

---

## Giấy phép

Phát hành theo giấy phép [MIT License](./LICENSE).
