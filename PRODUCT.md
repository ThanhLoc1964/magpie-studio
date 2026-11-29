# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Cá nhân và nhóm nhỏ sáng tạo nội dung số, video kiến thức và bài giảng tiếng Việt.
- Làm việc nhiều giờ liên tục trên máy tính (desktop là ngữ cảnh chính, thỉnh thoảng kiểm tra nhanh trên màn hình nhỏ hơn).
- Cần một không gian làm việc tập trung, ít mỏi mắt, thao tác nhanh giữa lên ý tưởng, xem trước trực quan, tinh chỉnh thông số và quản lý thành phẩm.

## Product Purpose

**Lộc Chôm Chỉa Studio** là xưởng sáng tạo đa phương tiện chạy cục bộ trên máy người dùng (kết nối Local Agent `127.0.0.1:4400`, có thể dùng qua giao diện tĩnh trên Vercel). Xưởng cho phép người dùng từ một nơi duy nhất:

1. **Xưởng Video:** Dựng video hoàn chỉnh với 5 chế độ (Hoạt hình 2D SVG, Tranh AI kể chuyện, Đồ họa 3D Three.js, Ghép Clip B-Roll / Quay màn hình, CSS 2.5D & Lottie), giọng đọc tiếng Việt VieNeu-TTS (online + offline ONNX), nhạc nền DSP, QA tự động, xuất ảnh lưới kiểm thử và render MP4 chuẩn −14 LUFS.
2. **Xưởng Ảnh (Image Studio):** Sinh ảnh AI trực tiếp từ các nguồn miễn phí 0đ có sẵn (HF Space FLUX.1-schnell / Z-Image-Turbo / SD3.5, Pollinations, ComfyUI cục bộ, hoặc API key tùy chọn), chọn tỷ lệ khung hình, phong cách mỹ thuật, lưu thẳng vào thư viện ảnh trên ổ D để tải về hoặc đưa vào video/slide.
3. **Xưởng Slide (Presentation Studio):** Tạo bộ slide thuyết trình tiếng Việt (HTML/CSS deck đẹp, hỗ trợ trình chiếu toàn màn hình, điều hướng phím mũi tên, xem lưới tất cả slide và xuất/in PDF) nhờ Antigravity biên soạn nội dung và bố cục, áp dụng trực tiếp bảng màu & phong cách của xưởng.
4. **Thư viện, Mẫu Phong Cách & Mẫu Kịch Bản:** Quản lý toàn bộ video, ảnh, bộ slide đã tạo; học mẫu phong cách (`styles/*.md`) từ prompt chữ, link TikTok/YouTube/Facebook hoặc file video mẫu; tái sử dụng khuôn kịch bản (`content-templates/*.json`) và theo dõi tiến trình chạy trực tiếp theo từng bước.

Thành công của sản phẩm là khi mở web lên, người dùng cảm thấy đang bước vào **một xưởng sáng tạo thực thụ** (Sân khấu/Canvas ở trung tâm, thanh lệnh ở dưới, bảng thuộc tính gọn bên phải) thay vì một trang form cấu hình phức tạp hay giao diện AI đại trà.

## Positioning

Khác với các công cụ SaaS đám mây tốn phí theo credit và khóa trong từng công cụ rời rạc, Lộc Chôm Chỉa Studio kết hợp **Antigravity + Remotion + VieNeu-TTS + nguồn AI Image/Stock 0đ** chạy thẳng bằng tài nguyên máy người dùng, lưu toàn bộ tài sản trên ổ D (không làm đầy ổ C), và quy tụ Video, Ảnh, Slide cùng hệ thống Style Guide dùng chung vào một bàn làm việc duy nhất.

## Operating Context

- Giao diện web tĩnh (`web/public/index.html`, `styles.css`, `app.js`) không cần bước build phức tạp, chạy qua Local Agent Node/TypeScript (`web/server.ts`) hoặc deploy tĩnh lên Vercel rồi ghép nối với Local Agent bằng Agent Token.
- Người dùng mở web là vào thẳng **Sân khấu Sáng tạo (Workbench)** để chọn loại tác phẩm (Video / Ảnh / Slide), nhập ý tưởng, xem trước trực tiếp ngay giữa màn hình và bấm tạo; các khu vực Thư viện, Mẫu Phong Cách, Mẫu Kịch Bản và Tiến trình nằm gọn trong thanh điều hướng xưởng.
- Tác vụ dựng video/slide/học phong cách có thể chạy vài chục giây đến vài phút theo hàng đợi SSE thời gian thực; sinh ảnh chạy trực tiếp trả ảnh về sân khấu và thư viện.

## Capabilities and Constraints

- Giữ nguyên 100% tính năng Video hiện có (5 chế độ dựng, chọn/tạo/học mẫu phong cách, chọn mẫu kịch bản, chọn & nghe thử giọng VieNeu-TTS, nghe thử nhạc nền DSP, cài đặt hiển thị & nâng cao, biên soạn/sao chép prompt, Thư viện Video + Inspector phát MP4 / ảnh lưới QA / Media từng cảnh / Storyboard / Sửa bằng Antigravity / Remix âm thanh / Thao tác cục bộ, Local Agent Bridge, Cài đặt Media & API, Tiến trình thực thi thời gian thực).
- Mở rộng đầy đủ 2 xưởng mới chạy thật:
  - **Xưởng Ảnh:** gọi trực tiếp `generateAiImage` hiện có qua API Local Agent, lưu ảnh + metadata trên ổ D (`output/images/`), xem trực tiếp trên sân khấu, duyệt thư viện ảnh và tải về.
  - **Xưởng Slide:** gọi Antigravity (hoặc sinh deck HTML tương tác chuẩn) lưu trên ổ D (`output/slides/`), xem từng slide trực tiếp trên sân khấu bằng iframe/trình chiếu thật, duyệt toàn bộ slide, mở toàn màn hình để thuyết trình hoặc in PDF.
- **Zero-C-Drive-Bloat:** Mọi file sinh ra (video, ảnh, slide, audio, cache, temp) bắt buộc lưu vào các thư mục cấu hình trong `studio.config.json` (ổ D).
- Giữ ngôn ngữ giao diện hoàn toàn bằng tiếng Việt tự nhiên, súc tích, đúng thuật ngữ nghề sáng tạo.
- Giữ stack vanilla HTML/CSS/JS cho `web/public/` và TypeScript cho `web/server.ts` / `web/lib/`.

## Brand Commitments

- Tên thương hiệu: **Lộc Chôm Chỉa** (dùng logo sẵn có tại `web/public/logo.svg`).
- Hỗ trợ chuyển đổi chế độ **Tối / Sáng** (mặc định tối ưu cho làm việc dài giờ không chói mắt và không dùng tông navy/slate AI slop).

## Evidence on Hand

- Logo thương hiệu: `web/public/logo.svg`.
- 10+ mẫu phong cách thực tế trong `styles/*.md` (gồm cả mẫu học từ video thật như `lo-dien-agent-reach-ai-code-than-toc.md`).
- 4 mẫu kịch bản thực tế trong `content-templates/*.json`.
- Các video dự án đã dựng thật trong `projects/` và `output/` (có `preview-sheet.jpg` và `.mp4`).
- Nhật ký tiến trình thực thi thật trong `.cache/web-jobs/`.
- Hệ thống sinh ảnh AI 0đ sẵn có trong `scripts/lib/media-gen.ts`.

## Product Principles

1. **Sân khấu là nhân vật chính:** Tác phẩm (khung hình video, ảnh đang tạo, trang slide thuyết trình) luôn chiếm vị trí trung tâm, thoáng và rõ ràng nhất; công cụ và thông số lùi gọn sang hai bên.
2. **Một xưởng, nhiều phương tiện:** Video, Ảnh và Slide dùng chung một ngôn ngữ thao tác (chọn xưởng → chọn phong cách → nhập lệnh ở thanh lệnh đáy sân khấu → chỉnh chi tiết ở bảng thuộc tính phải → xem và quản lý trong Thư viện).
3. **Im lặng có chủ đích, màu sắc thuộc về tác phẩm:** Khung công cụ trung tính, phẳng, rạch ròi bằng đường nét 1px và sắc độ; màu sắc nổi bật dành cho chính tác phẩm và trạng thái thực thi quan trọng, tuyệt đối không trang trí kiểu AI slop.
4. **Dày đặc vừa đủ cho nghề sáng tạo, không lộ sự rối rắm:** Mọi tính năng sâu (Nâng cao, Prompt thô, Cài đặt API, Media từng cảnh) đều sẵn sàng khi cần nhưng được cất gọn theo ngữ cảnh, không bày tràn ra màn hình chính.
