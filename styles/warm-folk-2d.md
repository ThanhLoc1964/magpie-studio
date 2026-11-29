---
id: warm-folk-2d
name: Kể chuyện 2D Ấm áp (Flat-Vector)
category: explainer
defaultTheme: warm-folk
fontPreset: folk-rounded
bgmPreset: lofi-warm
defaultVoice: Hải Đăng
aspect: "9:16"
---

## 1. Tinh thần phong cách
Phong cách hoạt hình 2D phẳng ấm áp, gần gũi với đường viền nâu đậm (`#2C1E14`, `strokeWidth: 6–7` trên khung SVG `420x420`), màu kem/vàng nắng thân thiện, cực hợp kể chuyện văn hoá, ẩm thực, lịch sử và kiến thức đời sống.

## 2. Nội dung phù hợp
- **Hợp:** Lịch sử món ăn, địa danh Việt Nam, tâm lý học đời thường, giải thích khái niệm dễ hiểu.
- **Không hợp:** Tin tức khẩn cấp, cảnh báo an ninh mạng căng thẳng.

## 3. Theme & Background xoay vòng
- Cảnh 1 (`intro-hook`): `night-mystery` hoặc `heat-coral` tạo tương phản mở đầu.
- Cảnh 2 (`title-hero`): `sunburst-amber` + `sunburst`.
- Cảnh giữa: luân phiên `warm-folk` (`terraced-hills`), `forest-highland` (`forest`), `paper-editorial` (`paper-grid`), `ocean-breeze`.
- Cảnh cuối (`outro-poll`): `royal-finale` (`sunburst`) kích thích bình luận.

## 4. Typography & Chữ Việt
- `fontPreset: "folk-rounded"` (`Nunito` cho tiêu đề + `Be Vietnam Pro` cho phụ đề).
- Tiêu đề ≤ 48 ký tự, phụ đề tách mảng câu ngắn 12–18 từ.

## 5. Vùng an toàn 9:16
- Minh họa SVG đặt gọn ở trung tâm (vùng `22%–62%` chiều cao).
- Phụ đề nằm gọn trong vùng `66%–80%`, tuyệt đối không dồn quá 3 thẻ `stats`.

## 6. Nhịp độ & Âm thanh
- 6–8 cảnh, mỗi cảnh 20–42 từ lời đọc (~6–10 giây).
- `bgm: { preset: "lofi-warm", volume: 0.14 }`, bật `sfx: true` và `normalizeLoudness: true`.

## 7. Tự kiểm trước khi render
- [ ] `npm run video:check -- <slug>` đạt 0 errors.
- [ ] Trên `preview-sheet.jpg`, mọi cảnh đều có hình minh họa riêng rõ nét, không cắt dấu tiếng Việt.
- [ ] Cảnh đầu có hook rõ ngay ở khung đầu tiên.
