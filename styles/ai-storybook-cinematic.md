---
id: ai-storybook-cinematic
name: Tranh Kể Chuyện AI & Điện Ảnh
category: storybook
videoMode: ai-storybook
defaultTheme: night-mystery
fontPreset: editorial-serif
bgmPreset: epic
defaultVoice: Ngọc Huyền
aspect: "9:16"
---

## 1. Tinh thần phong cách
Video kể chuyện bằng tranh minh họa AI độ phân giải cao (Cinematic / Anime / Pixar 3D / Màu nước), kết hợp chuyển động máy quay Ken Burns (`zoom-in`, `pan-right`, `drift`) và hiệu ứng khí quyển (`warm-dust`, `light-leak`, `vignette`) để tạo cảm giác điện ảnh cuốn hút.

## 2. Cấu trúc cảnh chuẩn (`type: "media-story"`)
- Dùng `videoMode: "ai-storybook"` và `artStyle` (`"cinematic"`, `"anime"`, `"pixar-3d"`, `"watercolor"`, `"noir"`, `"oil-painting"`).
- Mỗi cảnh sử dụng `type: "media-story"` với block `media`:
  ```json
  "media": {
    "kind": "image",
    "prompt": "English descriptive visual prompt for AI art generation (subject, lighting, atmosphere, camera framing, NO text)",
    "artStyle": "cinematic",
    "motion": "zoom-in",
    "overlay": "warm-dust",
    "layout": "fullscreen",
    "dim": 0.34
  }
  ```
- Luân phiên `motion`: `"zoom-in"` → `"pan-right"` → `"zoom-out"` → `"drift"` → `"pan-up"` để khung hình luôn sống động.
- Có thể xen kẽ 1–2 cảnh `layout: "framed"` hoặc `parallax-25d` cho điểm nhấn.

## 3. Typography & Chữ Việt
- `fontPreset: "editorial-serif"` hoặc `"folk-rounded"`.
- Giữ `heading` ngắn (≤ 44 ký tự) để không che điểm nhấn của bức tranh.
- Phụ đề chia câu ngắn (≤ 80 ký tự mỗi đoạn), đặt gọn vùng an toàn dưới.
