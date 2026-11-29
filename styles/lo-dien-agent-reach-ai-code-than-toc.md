---
id: lo-dien-agent-reach-ai-code-than-toc
name: Đồ họa Công nghệ Dark Glass & Neon HUD
category: tech
defaultTheme: cyber-navy
fontPreset: modern-clean
bgmPreset: mystery
defaultVoice: Hải Đăng
aspect: "9:16"
---

## 1. Tinh thần phong cách
Phong cách motion-graphic công nghệ nền tối cao cấp theo ngôn ngữ **Dark Glass UI & Neon HUD**: nền xanh đen sâu điểm hạt sáng trôi nhẹ (bokeh/starfield), kết hợp các thẻ kính mờ viền mỏng phát sáng, cửa sổ dòng lệnh, sơ đồ luồng kiến trúc và biểu đồ dữ liệu mã hóa theo màu sắc từng chương. Trong 2 giây đầu, video giữ chân người xem bằng một biểu tượng trung tâm phát sáng xuyên tia (radial glow reveal) bung mở giữa không gian tối, kéo theo tiêu đề lớn chuyển sắc và các thẻ thông số nổi bật.

## 2. Nội dung phù hợp
- **Hợp:** Giải thích công nghệ, kiến trúc phần mềm, công cụ lập trình, phân tích hệ thống AI, so sánh hiệu năng/chi phí, bóc tách cơ chế hoạt động, báo cáo số liệu tăng trưởng và cảnh báo kỹ thuật.
- **Không hợp:** Chuyện cổ tích, văn hóa dân gian, ẩm thực truyền thống, vlog đời sống ấm áp hoặc nội dung cần nét vẽ tay mộc mạc.

## 3. Bảng màu & Minh họa (Theme Remotion & DNA Tùy chỉnh)

### Xoay vòng Theme Remotion giữa các cảnh
- **Cảnh mở đầu (`intro-hook` / `title-hero`):** `cyber-navy` (nền tối sâu kết hợp luồng sáng xanh cyan trung tâm).
- **Cảnh nêu vấn đề / lỗi / rào cản:** `cyber-alert` (nhấn đỏ san hô cảnh báo, dải băng chéo và con số lỗi phát sáng).
- **Cảnh giải pháp / lệnh thực thi / hệ sinh thái:** `cyber-navy` hoặc `tech-mint` (nhấn xanh cyan và xanh ngọc bích).
- **Cảnh giải thích cơ chế / kiến trúc:** `night-mystery` hoặc `lab-blueprint` (nhấn tím oải hương cho khối trung tâm và đường nối nét đứt).
- **Cảnh tăng trưởng / kết quả / tổng kết (`outro-poll`):** `cyber-navy` pha điểm nhấn ánh vàng kim nổi bật cho biểu đồ và số liệu chốt.

### Bảng mã màu Hex tùy chỉnh (Dark Glass HUD)
| Vai trò | Mã Hex / Giá trị | Ứng dụng cụ thể |
|---|---|---|
| Nền chính (Canvas) | `#080C12` → `#0D1520` | Nền tối sâu toàn khung, tránh đen tuyệt đối `#000000` |
| Quầng sáng nền (Ambient Glow) | `rgba(34, 211, 238, 0.14)` / màu chương | Quầng radial lớn ở phần trên (0%–45%) + quầng ấm nhẹ `rgba(217, 155, 38, 0.08)` ở góc phải dưới |
| Mặt thẻ kính (Glass Card) | `#121926` (`opacity: 0.82`) | Hộp dòng lệnh, thẻ so sánh, cột trạng thái, khung biểu đồ |
| Viền thẻ (Glass Border) | `rgba(148, 163, 184, 0.24)` | Viền mảnh `1px–1.5px` (hoặc nét đứt `strokeDasharray: "6 5"` cho khối hệ thống) |
| Chữ chính (Primary) | `#F8FAFC` / `#FFFFFF` | Tiêu đề, nhãn chính, phụ đề thường |
| Chữ phụ (Muted) | `#94A3B8` | Nhãn trục biểu đồ, ngày tháng, chú thích phụ |
| Nhấn Công nghệ / Giải pháp | `#22D3EE` (Cyan) | Từ khóa giải pháp, con trỏ dòng lệnh, đường truyền dữ liệu |
| Nhấn Cảnh báo / Lỗi | `#F43F5E` (Crimson Red) | Biểu tượng lỗi, mã trạng thái, dải ruy-băng cảnh báo |
| Nhấn Thành công / Hoạt động | `#34D399` (Emerald) | Dấu tích trạng thái, nút hành động, nút vệ tinh hoạt động |
| Nhấn Kiến trúc / Bí mật | `#A78BFA` (Soft Violet) | Sơ đồ cấu trúc, thẻ nhãn phụ nền `#2E2A5E` |
| Nhấn Số liệu & Phụ đề nổi | `#FACC15` (Warm Gold) | Con số lớn, đường biểu đồ tăng trưởng, **từ đang đọc trên phụ đề** |

### Chỉ dẫn SVG & CSS Minh họa
- **Không dùng nét vẽ hoạt hình dày màu nâu:** Thay bằng đồ họa vector phẳng tinh gọn kết hợp chất liệu kính tối (`backdrop-filter` / nền bán trong suốt) và viền mảnh `1.5px–2px` trên khung `viewBox` chuẩn xác, tạo chiều sâu bằng lớp phát sáng ngoài (`drop-shadow(0 0 14px rgba(accent, 0.35))`).
- **Hạt sáng không gian (Ambient Particles):** Rải 18–30 chấm tròn nhỏ (`2px–7px`) độ mờ `0.15–0.5` trôi chậm dọc khung hình, tạo cảm giác không gian công nghệ sống động.
- **Khối đầu mục thống nhất mọi chương:** Gồm 1 ô vuông bo góc (`border-radius: 16px`, viền sáng mảnh theo màu chương, chứa icon SVG đơn sắc) đặt bên trái tiêu đề, kèm **thanh gạch chân mảnh chuyển sắc (`4px` cao, rộng `120–150px`, gradient từ `#22D3EE` → `#FACC15` → trong suốt)** ngay dưới tiêu đề.
- **6 mẫu bố cục đồ họa đặc trưng nên xoay vòng:**
  1. **Màn hình mở khóa trung tâm:** Biểu tượng ánh sáng phát tia tỏa tròn kèm các nút vệ tinh và 3 thẻ viên thuốc (pill badge) bên dưới.
  2. **Thẻ lỗi & So sánh 2 cột:** Hộp mô phỏng trình phát/tín hiệu gắn dải băng chéo góc phải màu đỏ, phía dưới chia 2 thẻ kính so sánh trực diện (chi phí vàng kim vs mã lỗi đỏ).
  3. **Cửa sổ dòng lệnh (Terminal Card):** Khung tối bo góc có 3 chấm trạng thái đỏ–vàng–xanh góc trái trên, dòng lệnh màu sáng, thanh tiến trình xanh ngọc, con trỏ khối nhấp nháy và hàng nút gạt/nhãn bên dưới.
  4. **Sơ đồ quỹ đạo vệ tinh (Hub & Spoke):** Biểu tượng lõi phát sáng ở tâm bao quanh bởi 2 vòng tròn mảnh đồng tâm gắn các nút tròn phát sáng kèm chấm trạng thái.
  5. **Sơ đồ luồng kết nối (Flow Diagram):** Nút nguồn tròn viền sáng cyan → cung nét đứt chuyển động có nhãn viên thuốc nổi phía trên → hộp trung tâm viền nét đứt chứa các thẻ bước → nút đích tròn viền vàng; bên dưới có thể mở rộng danh sách luồng chính/luồng dự phòng.
  6. **Cột trạng thái vòm & Biểu đồ phát sáng:** Dãy 3 thẻ vòm xếp ngang (hiển thị hạng mục hỏng + mốc thời gian + nút giải pháp thay thế màu xanh ngọc bên dưới), hoặc biểu đồ đường ánh vàng có vùng tô chuyển sắc, thẻ nổi bật mức tăng và thẻ số liệu chốt lớn.

## 4. Typography & Luật tiếng Việt
- **Font preset:** `fontPreset: "modern-clean"` (sans-serif hình học hiện đại, sắc nét, hiển thị hoàn hảo mọi dấu tiếng Việt ở độ đậm lớn).
- **Phân cấp kiểu chữ:**
  - **Tiêu đề chương:** Đậm `700–800`, 1–2 dòng, ≤ 42 ký tự (tối đa 55 ký tự ở 9:16), tách rõ vế trắng `#FFFFFF` và vế từ khóa mang màu nhấn của chương.
  - **Nội dung kỹ thuật bên trong thẻ (dòng lệnh, mốc ngày, mã lỗi):** Dùng kiểu chữ đơn cách (`monospace`, gợi ý phong cách `tech-mono`) để tăng độ chân thực kỹ thuật.
  - **Phụ đề nổi (Floating Karaoke Subtitle):** Chữ trắng `#FFFFFF` đậm vừa (`700`), không bọc khung nền đặc nặng nề; chỉ dùng bóng đổ mềm (`0 2px 10px rgba(0,0,0,0.85)`) và **tô màu vàng kim `#FACC15` cho đúng từ hoặc cụm từ đang được nhấn giọng**.
- **Luật tiếng Việt bắt buộc:**
  - Luôn viết `đ` hoặc `VNĐ` thay cho ký hiệu `₫`.
  - Tuyệt đối không dùng ký tự Unicode dễ rớt font (`▲★✓→✗`) trong nhãn hay dòng lệnh; thay toàn bộ bằng icon SVG sắc nét.
  - Mỗi lượt hiển thị phụ đề giữ cực ngắn gọn (**3–6 từ**, tối đa ≤ 45 ký tự/lượt; tổng câu trong trường `subtitle` ≤ 85 ký tự) để khớp nhịp đọc nhanh mà không che đồ họa.

## 5. Vùng an toàn & Bố cục 9:16
- **Vùng an toàn trên (`0%–12%`):** Giữ trống phần chữ/thẻ, chỉ hiển thị nền tối, quầng sáng và hạt bokeh (né hoàn toàn thanh tìm kiếm/tab của Shorts, Reels, TikTok ở vùng `0%–8%`).
- **Vùng tiêu đề chương (`13%–24%`):** Căn trái gọn trong chiều ngang `8%–90%`, gồm ô icon bo góc bên trái + tiêu đề 1–2 dòng + thanh gạch chân chuyển sắc bên dưới.
- **Sân khấu đồ họa chính (`26%–72%`):** Chiếm chiều ngang `6%–92%` (chừa lề phải an toàn từ `86%–100%` ở nửa dưới cho các thành phần dễ bị nút tương tác che khuất). Giữ tối đa 3 cột thẻ song song để chữ trên màn hình điện thoại vẫn đọc rõ.
- **Vùng phụ đề karaoke (`75%–81%`):** Đặt căn giữa trên khoảng tối thoáng ngay dưới sân khấu đồ họa để luôn nằm trên vùng mô tả/tên kênh (`82%–100%`) của các nền tảng video dọc. *(Bản tham chiếu đặt sát `83%–85%`, khi dựng thực tế ưu tiên nâng lên `75%–81%` để đảm bảo an toàn tuyệt đối trên mọi ứng dụng.)*

## 6. Nhịp độ, Chuyển cảnh & Âm thanh
- **Cấu trúc & nhịp dựng theo kiểu "Lộ diện cộng dồn" (Progressive Additive Reveal):**
  - Toàn video chia 6–10 chương rõ ràng (mỗi chương ~12–22 giây, 35–65 từ lời đọc, hoặc chia thành các cảnh nhỏ 20–38 từ nếu cần đồng bộ sát khung hình).
  - Trong cùng một chương, **giữ nguyên khung tiêu đề phía trên và lần lượt cho từng lớp đồ họa xuất hiện theo đúng nhịp giọng đọc** (ví dụ: hiện tiêu đề → hiện sơ đồ lõi → hiện thẻ chi phí/kết quả; hoặc hiện lần lượt từng thẻ trong bộ 3 cột từ trái sang phải).
- **Chuyển cảnh:** Dùng hiệu ứng **làm mờ chiều sâu kết hợp phóng nhẹ (blur-fade + subtle scale)** giữa các chương trên cùng nền không gian tối có hạt sáng, tạo cảm giác liền mạch như đang điều hướng một giao diện tương lai thay vì cắt cứng đột ngột.
- **Âm thanh & Giọng đọc:**
  - `bgm: { preset: "mystery", volume: 0.11 }` (nhạc nền điện tử/tối giản trầm ấm, giữ âm lượng nhỏ để giọng đọc và tiếng động UI nổi bật; có thể đổi sang `upbeat` nếu video mang tính giới thiệu sản phẩm tốc độ cao).
  - Bật `sfx: true` với bộ âm thanh giao diện tinh tế: tiếng *whoosh* trầm khi chuyển chương, tiếng *pop/click* nhẹ khi hiện thẻ kính, tiếng gõ phím tinh gọn khi chạy dòng lệnh và tiếng *chime* sáng khi chốt số liệu tăng trưởng.
  - Giọng đọc khuyên dùng: **`Hải Đăng`** (rõ ràng, dứt khoát, hiện đại; có thể thay bằng `Quang Sơn` cho tông phân tích sâu hoặc `Ngọc Huyền` cho tông tinh gọn sắc sảo), tốc độ vừa phải hơi nhanh, nhấn rõ từ khóa quan trọng.
  - Chuẩn âm lượng đầu ra: bật `normalizeLoudness: true`, đạt **`-14 LUFS`**.

## 7. Checklist tự kiểm trước khi render
- [ ] `npm run video:check -- <slug>` đạt 0 errors, không có ký tự `₫` hay Unicode rớt font (`▲★✓→`).
- [ ] Trên `preview-sheet.jpg`, nền tối có độ sâu (gradient + hạt sáng nhẹ), không bị đen bệt phẳng lì và không dùng viền hoạt hình dày sai phong cách.
- [ ] Mỗi chương đổi màu nhấn rõ ràng đồng bộ giữa ô icon đầu mục, từ khóa tiêu đề và điểm sáng trên đồ họa bên dưới.
- [ ] Các thẻ kính, chữ monospace trong dòng lệnh và số liệu lớn có độ tương phản cao, đọc rõ ở kích thước màn hình điện thoại.
- [ ] Phụ đề nằm gọn trong vùng an toàn `75%–81%`, không đè lên đồ họa phía trên và không tụt xuống vùng UI `82%–100%`; không cắt dấu tiếng Việt.
- [ ] Cột phải phía dưới (`85%–100%`) không đặt thông số hay nhãn quan trọng bị che bởi nút Like/Comment/Share.
- [ ] Cảnh mở đầu (`0–2s`) có hiệu ứng phát sáng trung tâm và hình ảnh chủ đạo xuất hiện ngay, tạo hook thị giác tức thì.
