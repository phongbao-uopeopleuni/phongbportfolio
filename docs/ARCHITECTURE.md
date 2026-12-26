# Kiến trúc dự án

Tài liệu này mô tả trạng thái thực tế của mã nguồn tại **26/12/2026**, sau PR #6
và #7. Phần ràng buộc dành cho người và agent sửa code nằm ở
[`AGENTS.md`](../AGENTS.md) ở gốc repo; lịch sử thay đổi nằm ở
[`CHANGELOG.md`](CHANGELOG.md).

---

## 1. Tổng quan

| Hạng mục | Giá trị |
|---|---|
| Khung | React 19, TypeScript, Vite 6 |
| CSS | Tailwind CSS v4 qua `@tailwindcss/vite` (không có `tailwind.config.js`) |
| Định tuyến | `react-router-dom` 7, `BrowserRouter` |
| Deploy | GitHub Pages, GitHub Actions, base `/phongbportfolio/` |
| Ngôn ngữ | Song ngữ Việt – Anh, mặc định tiếng Việt |
| Giao diện | Sáng và tối, lưu lựa chọn vào `localStorage` |

---

## 2. Hệ thiết kế

### Token màu

Khai báo trong `src/index.css`. Tên token giữ nguyên theo Tailwind để các
utility như `bg-panel`, `text-ink`, `border-line` tiếp tục hoạt động.

| Token | Vai trò | Sáng | Tối |
|---|---|---|---|
| `--color-surface` | Nền trang | `#F2F3F5` | `#0E1013` |
| `--color-panel` | Thẻ section | `#FAFAFB` | `#16191D` |
| `--color-raised` | Thẻ bên trong, pill nav đang chọn | `#FFFFFF` | `#1E2227` |
| `--color-line` | Viền | `#E3E5E8` | `#2A2F36` |
| `--color-ink` | Chữ chính | `#111317` | `#F1F3F5` |
| `--color-muted` | Chữ phụ | `#5A6270` | `#A0A8B3` |
| `--color-accent` | Nút chính, trạng thái chọn, vòng focus | `#C2410C` | `#FB923C` |
| `--color-accent-ink` | Chữ trên nền nhấn | `#FFFFFF` | `#111317` |

Độ tương phản đã đo: ink/panel **17.8:1** (sáng) và **15.9:1** (tối);
muted/panel **5.9:1** và **7.3:1**; accent-ink/accent **5.2:1** và **8.2:1**.

### Tông màu của thẻ

Mỗi thẻ mang một class `tone-*`, khai báo trong `src/index.css`:

- `--tone`: màu chữ nhấn (nhãn, số liệu, mũi tên, viền sáng). Có bản sáng và tối.
- `--tone-solid`: màu khung sau ảnh và bóng khi rê chuột. Dùng chung hai theme,
  không bao giờ nằm sau chữ.

| Class | `--tone` sáng | `--tone` tối | `--tone-solid` | Tương phản sáng / tối | Dùng ở |
|---|---|---|---|---|---|
| `tone-orange` | `#C2410C` | `#FB923C` | `#EA580C` | 4.96 / 7.07 | Phổ điểm, Cơ hội công việc |
| `tone-blue` | `#1D4ED8` | `#8AB4FF` | `#2563EB` | 6.42 / 7.65 | Giám sát CMS, lab CPU |
| `tone-teal` | `#0F766E` | `#5CD6C8` | `#0D9488` | 5.25 / 9.07 | Thời khóa biểu, Hợp tác dự án |
| `tone-red` | `#B91C1C` | `#FF9B93` | `#B91C1C` | 6.20 / 7.89 | Gia phả |
| `tone-green` | `#3F6F1F` | `#A3D977` | `#5A8F3C` | 5.74 / 9.71 | EC Phở |
| `tone-amber` | `#8A5A00` | `#F2C14E` | `#C98A1B` | 5.68 / 9.53 | Fairy's House |
| `tone-violet` | `#6D28D9` | `#C4A9FF` | `#7C3AED` | 6.81 / 7.97 | EC Star |
| `tone-rose` | `#BE185D` | `#FF9AC4` | `#DB2777` | 5.79 / 8.13 | Ấn phẩm Canva |

Số tương phản là giá trị thấp hơn khi đo trên `--color-raised` và
`--color-panel`. Màu của bốn website lấy theo màu chính của trang đó.

Tông của thẻ dự án và website đặt ở trường `tone` trong `src/i18n.tsx`; ba số
liệu hero, thẻ Canva và hai thẻ Liên hệ đặt trực tiếp trong `src/App.tsx`.

### Thẻ và hiệu ứng

| Class | Việc |
|---|---|
| `.stage` | Khung màu quanh ảnh; ảnh lùi về góc dưới phải, lộ màu ở cạnh trên và trái |
| `.stage-full` | Ảnh tràn kín khung, dùng cho ảnh bìa đã có nền riêng (thẻ Phổ điểm) |
| `.fx` | Viền sáng chạy theo con trỏ; `trackGlow` trong `App.tsx` ghi `--mx`, `--my` |
| `.lift` | Thẻ bấm được: nhấc 4px, tỏa bóng cùng tông, ảnh phóng 1.04, mũi tên trượt |
| `.go`, `.go-out` | Mũi tên cuối dòng hành động, do `GoLine` tách ra khỏi chuỗi chữ |
| `.reveal` | Hiện dần khi cuộn tới, thuần CSS bằng `animation-timeline: view()` |
| `.result` | Vạch màu bên trái dòng Kết quả |
| `.tint` | Nền ám 8% tông màu, dùng cho hai thẻ Liên hệ |

Trình duyệt chưa có `animation-timeline` thì thẻ hiện sẵn, không mất nội dung.
Dưới `prefers-reduced-motion: reduce`, mọi chuyển động trên đều tắt.

### Bán kính và bóng

`--radius-section: 28px` (20px dưới 768px), `--radius-card: 20px`,
`--radius-media: 14px`, pill `999px`. Bóng `--shadow-card` chỉ dùng ở giao diện
sáng; giao diện tối đặt `none` vì viền đã đủ tách lớp.

### Chữ

Gốc `html { font-size: 100% }`, mọi kích thước tính theo 16px.

| Vai trò | Font | Cỡ | Đậm / giãn |
|---|---|---|---|
| H1 hero | Inter | `clamp(40px, 6vw, 64px)` | 700, −0.02em |
| H2 section | Inter | `clamp(28px, 3.5vw, 40px)` | 700, −0.015em |
| H3 thẻ | Inter | 20px (thẻ Phổ điểm 28px, 24px dưới 1024px) | 600 |
| Số liệu hero | Inter | 34px (24px mobile) | 700, −0.02em |
| Lead | Inter | 20px (18px mobile) | 400 |
| Thân | Inter | 16px, dòng 1.6 | 400 |
| Nhãn / tag | JetBrains Mono | 12px (tag 11px), in hoa | 500, 0.12em |

### Hoa văn nền

Ba lớp `position: fixed`, `z-index: -1`, `pointer-events: none`:

1. `body::before`: lưới chấm 28px (22px trên mobile), nhạt dần xuống dưới bằng mask.
2. `body::after`: hai quầng radial màu nhấn ở góc trên.
3. `Backdrop` (`src/components/Backdrop.tsx`): bảng mạch ở hai lề, chỉ có ở trang
   chủ. Neo vào mép khối nội dung 1120px bằng `calc(50% + 560px)`.

Token riêng theo theme: `--pattern-dot`, `--pattern-glow`, `--pattern-trace`
(đường mạch), `--pattern-code` (dòng mã).

Nội dung của bảng mạch gắn với chủ trang: ô nhị phân là chữ "Phong" theo mã
ASCII; các dòng mã nói về điểm số (`dat(diem)`, `AVG(diem)`) và cách làm việc
(`kien_tri += 1`, `# don gian, # ro rang`). Mỗi dòng tối đa 17 ký tự để không
chạm đường mạch.

| Bề rộng cửa sổ | Hiện gì |
|---|---|
| từ 1536px | Đường mạch, ô nhị phân và các dòng mã |
| 1200 – 1535px | Đường mạch và ô nhị phân (ô hiện đủ từ khoảng 1280px) |
| dưới 1200px | Ẩn bảng mạch hai lề |

Ngoài ra, ở mọi cỡ màn hình:

- `PortraitCircuit`: mạch tỏa ra từ ảnh chân dung tới mép thẻ hero. Từ 768px vẽ
  phía trên, phải, dưới ảnh; dưới 768px vẽ vào khoảng trống bên phải ảnh.
- `.bus::before`: ba chân cắm nối các section, nằm trong khoảng hở giữa hai thẻ.

**Hoa văn chỉ nằm trên nền trang, không bao giờ sau chữ.** Mọi thẻ đều đục màu
`--color-panel` nên các số đo tương phản ở trên không bị ảnh hưởng. Đoạn chữ duy
nhất nằm trực tiếp trên nền có hoa văn là dòng footer, đo được **7.94:1** ở nền
tối và **5.54:1** ở nền sáng.

---

## 3. Bố cục trang chủ

Khung nội dung rộng tối đa 1120px, lề hai bên 16px. Các thẻ section cách nhau
32px (24px trên mobile).

| # | Mục | `id` | Nội dung |
|---|---|---|---|
| — | Hero | `home` | Hai cột 7:5, ảnh chân dung 4:5, ba số liệu. Dưới 768px ảnh thu còn 128px, vuông, đứng trước tên |
| 01 | Dự án | `projects` | Thẻ đầu chiếm cả hàng (ảnh 58%), hai thẻ sau chia đôi hàng |
| 02 | Website & sản phẩm | `works` | Lưới 3 cột (2 cột dưới 1024px, 1 cột dưới 768px), 6 thẻ có ảnh 16:10; thẻ Canva mở lightbox |
| 03 | Kinh nghiệm & học vấn | `timeline` | Dòng thời gian + học vấn + thành tích |
| 04 | Album | `album` | Dải ảnh chạy ngang, dẫn sang `/album` |
| 05 | Liên hệ | `contact` | Hai thẻ chữ + hàng hành động (email, hai số điện thoại, GitHub) |

Thứ tự thẻ theo thứ tự trong `src/i18n.tsx`:

- **01:** Phân tích phổ điểm Khảo thí (mở thẳng báo cáo ở tab mới), Giám sát tiến
  độ CMS, Công cụ làm thời khóa biểu. Mục này chỉ dành cho dự án giáo dục.
- **02:** Gia phả, EC Phở, Fairy's House, EC Star, lab lập lịch CPU, ấn phẩm
  Canva. Hai website có `wip: true` (phòng khám, North Carolina Phở) đang ẩn;
  bỏ cờ này là hiện lại, nhưng cần thêm `image` và `tone`.

**Thêm một website:** thêm một object vào `works` ở **cả** `en` và `vi` với
`name`, `type`, `role`, `stack`, `url` (link ngoài) hoặc `to` (route nội bộ),
`image` (WebP 16:10, khoảng 960×600) và `tone`.

Header là thanh pill dính mép, nền kính mờ 80% kèm `backdrop-filter: blur(12px)`,
có scroll-spy làm sáng mục đang xem. Dưới 768px nav thu thành nút menu mở sheet.

Sheet tự đóng khi cửa sổ nới qua 768px — nếu không, nút đóng bị CSS ẩn và sheet
sẽ kẹt lại không tắt được.

### Chính sách icon

Chỉ hai icon trên trang chủ, header, footer và trang album: nút đổi giao diện
(mặt trời / mặt trăng) và nút menu mobile. Các mũi tên `↗` và `→` là ký tự chữ,
không phải icon. Bên trong khu vực showcase vẫn dùng icon bình thường.

---

## 4. Tách chunk

| Chunk | Khi nào tải |
|---|---|
| `index` | Trang chủ |
| `AlbumPage` | Vào `/album` |
| `ShowcaseRoutes` | Vào `/showcase` |
| `AssessmentIntegrityLab`, `CpuSchedulingLab` | Mở trang chi tiết lab tương ứng |

Người vào trang chủ không tải một dòng code nào của album hay showcase. Vì vậy
`App.tsx` **không được** import `data/registry.ts`; cờ bật/tắt tách riêng ở
`features/showcase/enabled.ts`.

---

## 5. Ảnh

| Loại | Vị trí | Kích thước | Dùng ở đâu |
|---|---|---|---|
| Chân dung hero | `src/assets/hero/profile.webp` | 1000², 80 kB | Hero |
| Ảnh gốc hero | `public/images/hero/abc.png` | 1254², 2,8 MB | Chỉ có trên máy của Phong, không có trong repo |
| Album gốc | `public/images/album/` | ~240 kB/ảnh | Lightbox |
| Album thu nhỏ | `public/images/album/thumbs/` | 321×240, ~16 kB/ảnh | Dải chạy trang chủ |
| Ảnh bìa phổ điểm | `public/images/projects/labs/assessment-score-distribution.webp` | 1280×800, 43 kB | Thẻ đầu mục 01 |
| Ảnh bìa lab CPU | `public/images/projects/labs/cpu-scheduling-visualizer.webp` | 16 kB | Mục 02 |
| Ảnh chụp website | `public/images/projects/works/` | 960×600, 38–106 kB/ảnh | Mục 02 |

Dải chạy dùng 16 ảnh thu nhỏ, tốn khoảng 253 kB thay vì 3,8 MB nếu dùng ảnh gốc.

### Ảnh bìa phổ điểm

Biểu đồ cột 3D vẽ từ bảng tổng hợp "Phân bố điểm môn theo khóa" của báo cáo.
Chiều cao cột là tỷ lệ phần trăm trong từng khóa:

| Khóa | Dưới 5 | 5–6 | 6–7 | 7–8 | 8–9 | 9–10 | Lượt điểm |
|---|---|---|---|---|---|---|---|
| K17 | 103 | 120 | 182 | 284 | 290 | 129 | 1.108 |
| K18 | 443 | 589 | 884 | 1.374 | 1.413 | 583 | 5.286 |
| K19 | 127 | 144 | 303 | 576 | 710 | 293 | 2.153 |
| K20 | 60 | 104 | 278 | 537 | 554 | 181 | 1.714 |

Ảnh là file tĩnh, **không tự cập nhật** khi báo cáo đổi số liệu. Script vẽ chạy
một lần, không nằm trong repo; muốn vẽ lại thì dùng bảng trên với số mới.

### Ảnh chân dung

Đã khử gợn do ảnh cũ bị làm nét quá tay và làm mượt phần nền loang lổ. Nét mặt,
kiểu tóc và kính giữ nguyên. Quầng màu phía sau vẽ bằng CSS (`.portrait::before`),
không nằm trong ảnh.

---

## 6. Font

Tự host trong `src/assets/fonts/`, khai báo ở `src/fonts.css` (sinh bằng
`npm run fonts`). Bốn file, tổng 93,6 kB: Inter và JetBrains Mono, mỗi font hai
subset latin và vietnamese.

Google phục vụ font biến thiên nên một file dùng chung cho cả bốn độ đậm —
script khử trùng lặp theo nội dung, nếu không sẽ ghi 16 bản sao y hệt.

Lý do bỏ Google Fonts: khi trình duyệt không tải được subset tiếng Việt, chữ có
dấu rơi về font hệ thống thiếu glyph dải `U+1EA0–1EF9` và hiện thành `?` cùng
ký tự notdef.

---

## 7. Deploy

GitHub Actions build với `GITHUB_PAGES=true` rồi đẩy `dist/` lên Pages.
`vite.config.ts` có plugin `spa-404-fallback` copy `index.html` thành `404.html`,
vì Pages không có SPA fallback — thiếu nó thì mọi đường dẫn con sẽ 404 khi tải
trực tiếp hoặc bấm F5.

Thẻ `og:image` dùng URL tuyệt đối tới PNG 1200×630 (`npm run og`). Crawler mạng
xã hội không đọc data URI, không đọc SVG và không ghép đường dẫn tương đối.
Nếu đổi sang tên miền riêng thì phải sửa `og:url`, `og:image`, `twitter:image`
trong `index.html` và `base` trong `vite.config.ts`.

---

## 8. Sai khác so với brief thiết kế

`docs/redesign/PROMPT.md` là brief đã duyệt. Bản dựng thực tế lệch các chỗ sau,
đều do người dùng yêu cầu sau khi xem kết quả:

1. **Hoa văn nền.** Brief §1 yêu cầu gỡ lưới nền hero. Thực tế có lưới chấm,
   quầng sáng và bảng mạch ở hai lề, đặt trên nền trang.
2. **Mục Album ở trang chủ.** Brief §2 yêu cầu chuyển marquee album sang
   `/album`. Thực tế trang chủ có thêm mục 04 với dải ảnh chạy; Liên hệ dời
   thành 05.
3. **Chứng chỉ.** Thêm "Tin học văn phòng" vào dòng chứng chỉ.
4. **Màu và chuyển động.** Brief hướng tới giao diện tĩnh, một màu nhấn. Thực tế
   mỗi thẻ có tông riêng, có hiệu ứng khi rê chuột và khi cuộn.
5. **Danh sách dự án.** Bỏ thẻ "Mô phỏng vận hành dữ liệu điểm" khỏi trang chủ,
   thêm thẻ Phân tích phổ điểm, chuyển lab CPU sang mục 02. Lab mô phỏng vẫn mở
   được ở `/showcase/assessment-data-integrity-lab`.
6. **Ảnh website.** Brief để mục 02 chỉ có chữ. Thực tế mỗi thẻ có ảnh.

Ai dùng lại brief đó làm chuẩn nghiệm thu cần biết các điểm này.

---

## 9. Việc còn treo

1. Tương phản giao diện sáng ở trang showcase: 26 phần tử chữ đạt 3.4:1,
   cần 4.5:1. Hướng sửa: chuyển panel kính bị ảnh hưởng sang nền đục.
2. Nghiệm thu mục 10 của brief chưa chạy đủ.
3. Dọn dẹp: gỡ `motion` khỏi `package.json`, vài khoá i18n thừa,
   `src/assets/hero/profile.jpg` cũ.
4. Trên máy của Phong: chuyển `public/images/hero/abc.png` sang `_hero-originals/`.
5. Cập nhật file CV trong `public/` cho khớp mục Liên hệ và Thành tích.

---

## 10. Tài liệu khác

- [`AGENTS.md`](../AGENTS.md) — ràng buộc bắt buộc khi sửa code
- [`CHANGELOG.md`](CHANGELOG.md) — nhật ký thay đổi và lý do
- [`docs/redesign/PROMPT.md`](redesign/PROMPT.md) — brief thiết kế đã duyệt
- [`docs/redesign/reference.html`](redesign/reference.html) — bản mẫu tĩnh
- [`docs/assessment-data-integrity-lab/`](assessment-data-integrity-lab/) —
  tài liệu lab khảo thí
