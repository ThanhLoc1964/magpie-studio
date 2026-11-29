---
id: night-mystery-doc
name: Tài liệu Bí ẩn & Câu chuyện Đêm
category: documentary
defaultTheme: night-mystery
fontPreset: editorial-serif
bgmPreset: mystery
defaultVoice: Quang Sơn
aspect: "9:16"
---

## 1. Tinh thần phong cách
Nền đêm sâu thẳm (`#131733` → `#232A52`) điểm vàng ánh trăng (`#FFD166`), tạo không khí tò mò, lôi cuốn cho các câu chuyện bí ẩn khoa học, lịch sử ít người biết hoặc sự kiện kỳ lạ.

## 2. Nội dung phù hợp
- **Hợp:** Bí ẩn vũ trụ, lịch sử cổ đại, sự thật bất ngờ, vụ án/sự kiện khoa học.
- **Không hợp:** Quảng cáo khuyến mãi vui nhộn.

## 3. Theme & Background xoay vòng
- Chủ đạo `night-mystery` (`night-hill`), chuyển sang `cyber-alert` ở nút thắt kịch tính và `royal-finale` ở phần mở lời bình luận.

## 4. Typography & Chữ Việt
- `fontPreset: "editorial-serif"`, ưu tiên câu mở đầu dạng câu hỏi ngắn đánh thẳng trí tò mò.

## 5. Vùng an toàn 9:16
- Minh họa sử dụng độ sáng vàng/trắng kem trên nền tối để nổi bật ngay cả khi xem ở độ sáng màn hình thấp.

## 6. Nhịp độ & Âm thanh
- Nhịp chậm vừa, có khoảng lặng nhẹ cuối câu hỏi (`paddingSec: 0.5`).
- `bgm: { preset: "mystery", volume: 0.16 }`, cảnh 1 dùng `sfx: "riser"`.

## 7. Tự kiểm trước khi render
- [ ] Cảnh 1 có hình ảnh/câu hỏi gây tò mò ngay khung đầu tiên.
- [ ] Âm lượng chuẩn `−14 LUFS`, nhạc nền không lấn giọng trầm.
