# Khuôn Viết Style Guide (`styles/<slug>.md`)

Mỗi phong cách video trong **Viet 2D Video Studio** được mô tả bằng một file Markdown ngắn gọn, đo được bằng số cụ thể để AI (và người dựng) áp dụng nhất quán cho mọi dự án mới trên Remotion.

## Cấu trúc chuẩn 8 mục

1. **Frontmatter YAML**: `id`, `name`, `category` (`explainer | editorial | tech | documentary | ads`), `defaultTheme`, `fontPreset`, `bgmPreset`, `defaultVoice`, `aspect`.
2. **Tinh thần phong cách (1–2 câu)**: Video tạo cảm giác gì, hợp kênh nào, yếu tố nào giữ người xem lại trong 2 giây đầu.
3. **Nội dung phù hợp / không phù hợp**: Gợi ý chủ đề hợp nhất và chủ đề nên tránh.
4. **Bảng màu & Theme Remotion**: Liệt kê các `theme` và `background` nên xoay vòng giữa các cảnh để giữ nhịp thị giác.
5. **Typography & Luật tiếng Việt**:
   - Chỉ dùng `fontPreset` đã xác minh đủ dấu tiếng Việt (`folk-rounded`, `editorial-serif`, `tech-mono`, `bold-poster`, `modern-clean`).
   - Tránh `₫` (viết `đ` hoặc `VNĐ`), tránh ký hiệu Unicode dễ rớt font (`▲★✓→`), dùng `CartoonIcons` SVG.
   - Giữ `heading` ≤ 55 ký tự (9:16), mỗi đoạn `subtitle` ≤ 85 ký tự.
6. **Vùng an toàn 9:16 (TikTok / Reels / Shorts)**:
   - Top `0%–8%` (0–150px): né thanh tìm kiếm/tab ứng dụng.
   - Bottom `82%–100%` (từ ~1580px): né tên kênh & mô tả video.
   - Cột phải `85%–100%` ở nửa dưới: né cột nút Like/Comment/Share.
7. **Nhịp độ, Chuyển cảnh & Âm thanh**: Độ dài mỗi cảnh (từ/cảnh), `bgm.preset`, `sfx` từng loại cảnh, chuẩn đầu ra `−14 LUFS`.
8. **Checklist tự kiểm trước khi render**: Các câu hỏi Có/Không kiểm trên `preview-sheet.jpg` và output của `npm run video:check`.
