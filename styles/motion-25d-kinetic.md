---
id: motion-25d-kinetic
name: 2.5D CSS 3D, Thẻ Lật & Lottie
category: ads
videoMode: 25d-lottie
defaultTheme: royal-finale
fontPreset: bold-poster
bgmPreset: upbeat
defaultVoice: Trúc Ly
aspect: "9:16"
---

## 1. Tinh thần phong cách
Video đồ họa 2.5D không gian sâu bằng CSS 3D (`perspective`, `preserve-3d`) kết hợp hoạt ảnh vector **Lottie** mượt mà — render nhanh gấp nhiều lần 3D thuần nhưng vẫn nổi bật nhờ thẻ lật 3D, xếp lớp chiều sâu và lưới phối cảnh chuyển động.

## 2. Cấu trúc cảnh chuẩn (`type: "parallax-25d"`)
- Đặt `videoMode: "25d-lottie"` ở cấp storyboard.
- Luân phiên 4 biến thể `motion25d.variant`:
  - `"kinetic-3d"`: Chữ lớn phối cảnh 3D + sàn lưới chạy động (cực hợp cảnh hook mở đầu).
  - `"flip-cards"`: 2–3 thẻ 3D tự động lật 180° giữa cảnh (`title`/`subtitle` mặt trước → `backTitle`/`backText` mặt sau, cực hợp Lầm tưởng vs Sự thật / Trước vs Sau).
  - `"tilt-deck"`: Bộ thẻ nghiêng isometric lơ lửng theo trục Z (`cards: [{ badge, title, subtitle, color }]`).
  - `"parallax-layers"`: Sân khấu nhiều lớp chiều sâu có hình minh họa/ảnh trung tâm + thẻ nổi 2 bên.
- Gắn hoạt ảnh Lottie dựng sẵn qua `motion25d.lottie`: `"sparkles"`, `"pulse-rings"`, `"orbit-dots"`, `"check-burst"`, hoặc `"wave-bars"` (hoặc file `.json` custom trong `public/lottie/`).
