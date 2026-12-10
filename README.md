# Nhà Phố Xanh 2 Tầng + 1 Tum 4,5 × 16 m — Phủ Lý (V2-B · 2D & 3D Tương Tác)

Ứng dụng web tương tác **2D CAD & 3D WebGL** trực quan hóa phương án thiết kế ý tưởng kiến trúc **V2-B** (*Concept Design*) cho lô đất nhà phố **4,5 × 16,0 m (72 m²)**, mặt tiền **hướng Nam tại Phủ Lý**.

- **Trang xem trực tuyến (GitHub Pages):** <https://vitbupdk.github.io/mau-nha-2-tang-4-5x16m/>
- **Kho lưu trữ GitHub:** <https://github.com/Vitbupdk/mau-nha-2-tang-4-5x16m>
- **Hồ sơ PDF gốc tham chiếu:** `Hồ sơ dự án nhà 2 tầng 4,5x16m.pdf` (được giữ nguyên trạng trong kho lưu trữ).

---

## 1. Thông số kiến trúc chuẩn hóa V2-B (Single Source of Truth)

| Hạng mục | Thông số chốt (V2-B) |
| --- | --- |
| **Lô đất & Xây dựng** | `4,50 × 16,00 m = 72,0 m²` (xây dựng chính `4,50 × 14,50 m = 65,25 m²`, lùi vườn sau & giếng thoáng `1,50 m`) |
| **Trục 5 khoang (Nam → Bắc)** | `5,00 + 3,80 + 2,80 + 2,90 + 1,50 = 16,00 m` |
| **Chiều rộng thông thủy** | `4,10 m` (tường biên Tây/Đông `0,20 m`, vách ngăn `0,11 m`) |
| **Cao độ tầng** | Vỉa hè `-0,20 m` · Tầng 1 `±0,00 m` (`3,50 m`) · Tầng 2 `+3,50 m` (`3,30 m`) · Tầng Tum `+6,80 m` (`3,00 m`) · Mái Tum & sàn bồn nước `+9,80 m` · Đỉnh giếng trời `+10,15 m` |
| **Cầu thang xương thép hở cổ** | Khoang 2 (`Z = 5,00..8,80 m`): T1→T2 `19 bậc` (`h = 0,1842 m`, `b = 0,25 m`, Blondel `618 mm`); T2→Tum `19 bậc` (`h = 0,1737 m`, `b = 0,25 m`, Blondel `597 mm`); **vế 1 Tây lên Nam (`7,90→5,90 m`), chiếu nghỉ lệch 1 bậc thẳng (`Z = 5,00..5,90 m`), vế 2 Đông lên Bắc (`5,90→7,90 m`) bước thẳng ra bản chiếu tới BTCT thực `0,90 m` (`Z = 7,90..8,80 m`)**, **0 bậc chéo**, lan can kính `10 mm` |
| **Giếng trời thông tầng** | `2,20 × 2,20 m = 4,84 m²` tại lõi Khoang 2 (`X = 0,45..2,65 m, Z = 5,40..7,60 m, +10,15 m`), gờ mái nâng `+0,35 m` kèm **lam chắn bão & van cách nhiệt đóng kín mùa đông** |
| **Công năng chính** | **T1:** Hiên đậu 2 xe máy (`1,50 m`), Phòng khách độc lập (`3,50 m`), Lõi thang hở cổ 19 bậc + Vườn xanh giếng trời & lối đi Đông (`1,65 m`), Đại sảnh **Ăn – Bếp mở liên hoàn `5,70 m`** (Khoang 3 + Khoang 4), Vườn sau thông trời thực (`3,25 m²`) + lam chắn bão tường hậu (`Y > 2,20 m`) & WC trệt mở Tây ra vườn sau · **T2:** Ban công vòm + lam nắng Tây–Nam, Ngủ chính (giường `2,00 × 1,80 m`, WC riêng `2,28 m²` cửa đặt phía sảnh thay đồ đấu lưng trục nước `Z = 5,00 m`), **Chiếu tới BTCT thực `0,90 m`** + Sảnh giữa + WC chung (`2,07 m²`) + Lavabo khô (`0,85 m²`), Ngủ 2 (`8,04 m²`, bàn học sáng trái `1,15 × 0,60 m` + hành lang Đông `1,00 m` vách bông gió), Ngủ 3 (`11,44 m²`, bàn đôi sáng trái `1,90 × 0,60 m`, cửa lùa `2,20 m`) + Lô gia Bắc & ô thông trời (`X = 0,20..2,30 m`) xuống vườn T1 · **Tum:** Sân thượng xanh BBQ ~`20,1 m²` + pergola, Phòng thờ (`8,04 m²` tựa tường Bắc, giàn Pin NLMT `12°` hướng Nam trên mái), Hành lang Đông `1,00 m`, Sân giặt phơi + **bồn nước `1.000 L` nâng trên mái kỹ thuật `Y = +9,80 m` (cột áp `4,20 m`)** & giếng thoáng đứng sau |
| **Dự phòng kết cấu** | Dự phòng tải trọng móng, cột, dầm cho quy mô tối đa **3 tầng đủ + 1 tum** |

---

## 2. Tính năng nổi bật

- **Mô hình 3D tương tác (Three.js + WebGL Clipping, đồng bộ SSOT 2D↔3D):**
  - 8 góc nhìn & mặt cắt tức thì: *Ngoại thất 3/4, Mặt trước (Nam), Mặt sau (Bắc), Mặt sàn Tầng 1, Mặt sàn Tầng 2, Mặt sàn Tầng 3 (Tum), Mặt cắt dọc A–A′ (nhìn từ Tây, `X ≥ 0,25 m` đồng bộ 100% hướng trái→phải với KT-04), Mặt cắt ngang B–B′ (`Z = 6,92 m`)*.
  - Bật/tắt lớp kiến trúc: *Mái & Pin NLMT*, *2 Nhà kề*, *Luồng gió tự nhiên* (đối lưu ống khói qua giếng trời Khoang 2 & giếng thoáng Khoang 5).
  - Thanh trượt **Góc nắng Phủ Lý (`6h – 18h`, vĩ độ `20,5°N`)** với mốc nhanh `08:00 Sáng`, `12:00 Trưa`, `16:00 Chiều` kiểm chứng khả năng cắt nắng Tây–Nam của hệ lam ban công T2 và xuyên sáng qua thang hở cổ.
- **Bản vẽ 2D CAD (Vector SVG) & In PDF A3:**
  - 7 bản vẽ kỹ thuật đồng bộ tọa độ với 3D: *Mặt bằng T1, T2, T3/Tum*, *Mặt cắt dọc A–A′*, *Mặt cắt ngang B–B′*, *Mặt đứng Nam*, *Mặt đứng Bắc*.
  - Hỗ trợ Zoom/Pan, bật/tắt nội thất & luồng gió nắng, và nút **In / Xuất PDF A3** (`print.css` chuẩn khổ A3 ngang kèm khung tên).
- **Thông số & Diện tích:**
  - Bảng diện tích theo tầng, bảng cao độ/cầu thang/giếng trời, nhật ký **8 điểm giải quyết xung đột (`CR-01`–`CR-08`)** từ hồ sơ PDF gốc và bảng vật liệu tham khảo.
- **Công khai 100%:** Không yêu cầu đăng nhập, không chứa khóa bí mật, đồng bộ toggle **Nội thất: Có / Chưa bố trí** và **Giao diện: Sáng / Tối**.

---

## 3. Lệnh phát triển & kiểm thử

```bash
npm install
npm test
npm run dev
npm run build
```

---

> **Lưu ý pháp lý:** Bản vẽ & mô hình 3D ý tưởng kiến trúc (*Concept Design*), chưa thay thế hồ sơ xin phép xây dựng, bản vẽ kết cấu/M&E hoặc hồ sơ thi công có dấu của kiến trúc sư / kỹ sư hành nghề.
