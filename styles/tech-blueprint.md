---
id: tech-blueprint
name: Bản vẽ Kỹ thuật & An ninh / AI
category: tech
defaultTheme: cyber-navy
fontPreset: tech-mono
bgmPreset: mystery
defaultVoice: Thiện Minh
aspect: "9:16"
---

## 1. Tinh thần phong cách
Giao diện kỹ thuật sắc nét trên nền lưới blueprint / cyber-grid (`#0B132B` hoặc `#F8FAFC`), nhấn bằng xanh cyan (`#22D3EE`) hoặc đỏ cảnh báo (`#FB7185`), phù hợp giải thích kiến trúc hệ thống, AI, lập trình và bảo mật.

## 2. Nội dung phù hợp
- **Hợp:** Giải thích paper AI/ML, giao thức mạng, an ninh mạng, sơ đồ luồng dữ liệu, review công nghệ.
- **Không hợp:** Truyện cổ tích, nội dung ẩm thực dân gian.

## 3. Theme & Background xoay vòng
- Luân phiên `cyber-navy`, `lab-blueprint`, `tech-mint` và `cyber-alert` (dùng cho cảnh lỗ hổng/cảnh báo).
- Tận dụng `timeline-flow` cho pipeline và `split-compare` cho so sánh kiến trúc cũ vs mới.

## 4. Typography & Chữ Việt
- `fontPreset: "tech-mono"` (`Montserrat` cho tiêu đề + `Be Vietnam Pro` cho phụ đề + `JetBrains Mono` cho số liệu/mã).
- Thuật ngữ tiếng Anh giữ đúng nguyên bản ở `subtitle`, phiên âm dễ đọc trong `narration` nếu cần cho VieNeu-TTS.

## 5. Vùng an toàn 9:16
- Sơ đồ SVG nhiều khối nên giữ đường nối dày (`strokeWidth: 4–6`), nhãn chữ ngắn gọn (1–3 từ/khối).

## 6. Nhịp độ & Âm thanh
- Nhịp gọn, dứt khoát 20–40 từ/cảnh.
- `bgm: { preset: "mystery", volume: 0.13 }` hoặc `"chill"`, SFX `tick` / `whoosh` / `stamp`.

## 7. Tự kiểm trước khi render
- [ ] Độ tương phản chữ sáng trên nền tối rõ ràng trên màn hình điện thoại nhỏ.
- [ ] Không có biểu tượng Unicode rớt font trong nhãn sơ đồ.
