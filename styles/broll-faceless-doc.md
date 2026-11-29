---
id: broll-faceless-doc
name: Ghép Clip B-Roll & Screen Recording
category: documentary
videoMode: broll-footage
defaultTheme: night-mystery
fontPreset: modern-clean
bgmPreset: editorial
defaultVoice: Quang Sơn
aspect: "9:16"
---

## 1. Tinh thần phong cách
Phong cách Faceless YouTube / TikTok / Review phần mềm ghép video nền thực tế (Stock B-Roll từ Pexels/Pixabay hoặc clip/screen recording người dùng tải lên) kết hợp tiêu đề sắc nét, thẻ thông số (`stats`), nhãn nổi (`stamp`) và phụ đề tiếng Việt.

## 2. Cấu trúc cảnh chuẩn (`type: "media-story"`)
- Đặt `videoMode: "broll-footage"` ở cấp storyboard.
- Với cảnh dùng **Stock B-Roll tự tìm**:
  ```json
  "media": {
    "kind": "video",
    "stockQuery": "coffee pouring slow motion cafe",
    "layout": "fullscreen",
    "overlay": "vignette",
    "dim": 0.36,
    "muted": true,
    "loop": true
  }
  ```
- Với cảnh dùng **clip người dùng tải lên hoặc quay màn hình**:
  - Gán `media.src` tới đúng đường dẫn tương đối (`"media/<ten-file>.mp4"`).
  - Dùng `layout: "phone-frame"` cho video quay màn hình điện thoại, `layout: "browser-frame"` cho video quay màn hình máy tính/web, hoặc `layout: "fullscreen"` cho B-Roll điện ảnh.
- Có thể đặt `startFromSec` để cắt đúng đoạn hay nhất trên clip dài.
