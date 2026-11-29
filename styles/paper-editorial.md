---
id: paper-editorial
name: Tạp chí Giấy & Phân tích Chuyên sâu
category: editorial
defaultTheme: paper-editorial
fontPreset: editorial-serif
bgmPreset: editorial
defaultVoice: Ngọc Huyền
aspect: "9:16"
---

## 1. Tinh thần phong cách
Cảm giác như một trang tạp chí kinh tế/tri thức in trên giấy kem mịn (`#FAF3E4`), chữ serif có tương phản nét tinh tế, nhấn mạnh số liệu, trích dẫn và so sánh rành mạch.

## 2. Nội dung phù hợp
- **Hợp:** Tài chính cá nhân, tóm tắt sách, phân tích kinh doanh, lịch sử ý tưởng, bài luận ngắn.
- **Không hợp:** Meme hài hước, game tốc độ cao.

## 3. Theme & Background xoay vòng
- Chủ đạo: `paper-editorial` (`paper-grid`), điểm xuyết `warm-folk` và `lab-blueprint` ở các cảnh biểu đồ/so sánh.
- Cảnh mở đầu dùng `paper-editorial` kèm `stamp` đỏ gạch (`#C84B31`).

## 4. Typography & Chữ Việt
- `fontPreset: "editorial-serif"` (`Playfair Display` cho tiêu đề + `Lora` cho thân bài).
- Số tiền viết dạng `3.000.000đ` hoặc `2,5 tỷ` (không dùng `₫`).

## 5. Vùng an toàn 9:16
- Dùng tối đa 2–3 thẻ `stats` mỗi cảnh để giữ khoảng thở kiểu biên tập.
- Tránh đặt số liệu quan trọng ở sát mép phải.

## 6. Nhịp độ & Âm thanh
- Nhịp điềm tĩnh, 25–45 từ/cảnh.
- `bgm: { preset: "editorial", volume: 0.12 }`, SFX nhẹ (`tick`, `stamp`, `chime`).

## 7. Tự kiểm trước khi render
- [ ] Tiêu đề serif không bị sát dòng làm đè dấu nặng/dấu mũ.
- [ ] Các con số tổng hợp khớp nhau, rõ nguồn/giả định.
