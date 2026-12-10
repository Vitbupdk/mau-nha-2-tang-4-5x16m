# Nhà Phố Xanh 2 Tầng + 1 Tum 4,5 × 16 m — Phủ Lý (2D & 3D Tương Tác)

Ứng dụng web tương tác **2D CAD & 3D WebGL** trực quan hóa phương án thiết kế ý tưởng kiến trúc (Concept Design) cho lô đất nhà phố **4,5 × 16,0 m (72 m²)**, mặt tiền **hướng Nam tại Phủ Lý**.

- **Trang xem trực tuyến (GitHub Pages):** <https://vitbupdk.github.io/mau-nha-2-tang-4-5x16m/>
- **Kho lưu trữ GitHub:** <https://github.com/vitbupdk/mau-nha-2-tang-4-5x16m>
- **Hồ sơ PDF gốc tham chiếu:** `Hồ sơ dự án nhà 2 tầng 4,5x16m.pdf` (được giữ nguyên trạng trong kho lưu trữ).

---

## 1. Thông số kiến trúc đã chuẩn hóa (Single Source of Truth)

| Hạng mục | Thông số chốt |
| --- | --- |
| **Lô đất & Xây dựng** | `4,50 × 16,00 m = 72,0 m²` (xây dựng chính `4,50 × 14,50 m = 65,25 m²`, lùi sân sau & lô gia `1,50 m`) |
| **Trục 5 khoang (Nam → Bắc)** | `5,10 + 3,00 + 3,40 + 3,00 + 1,50 = 16,00 m` |
| **Chiều rộng thông thủy** | `4,10 m` (tường biên Tây/Đông `0,20 m`, vách ngăn `0,11 m`) |
| **Cao độ tầng** | Vỉa hè `-0,20 m` · Tầng 1 `±0,00 m` (`3,60 m`) · Tầng 2 `+3,60 m` (`3,40 m`) · Tầng Tum `+7,00 m` (`3,00 m`) · Mái Tum `+10,00 m` · Đỉnh giếng trời `+10,35 m` |
| **Cầu thang 2 vế thẳng** | T1→T2: `21 bậc` (`h = 0,1714 m`, `b = 0,25 m`, Blondel `593 mm`); T2→Tum: `19 bậc` (`h = 0,1789 m`, `b = 0,25 m`, Blondel `608 mm`); **0 bậc chéo**, lan can kính `10 mm` |
| **Giếng trời thông tầng** | `1,40 × 2,00 m = 2,80 m²` tại lõi khoang 3, gờ mái nâng `+0,35 m` kèm lam thoát khí nóng |
| **Công năng chính** | **T1:** Hiên đậu 2–3 xe máy, Khách–Ăn mở `6,60 m`, Bếp L + đảo bếp, Sân sau & WC trệt (cửa mở hướng Tây ra sân sau) · **T2:** Ngủ chính (WC riêng ~3,37 m²), Ngủ 2, Hành lang riêng Đông `1,00 m`, Lavabo khô + WC chung tách rời, Ngủ 3 + Lô gia Bắc · **Tum:** Sân thượng xanh BBQ ~20,5 m², Phòng thờ, Giặt phơi & bồn nước `1.000 L`, giàn PV `12°` hướng Nam |
| **Dự phòng kết cấu** | Dự phòng tải trọng móng, cột, dầm cho quy mô tối đa **3 tầng đủ + 1 tum** |

---

## 2. Tính năng nổi bật

- **Mô hình 3D tương tác (Three.js + WebGL Clipping):**
  - 8 góc nhìn & mặt cắt tức thì: *Ngoại thất 3/4, Mặt trước (Nam), Mặt sau (Bắc), Mặt sàn Tầng 1, Mặt sàn Tầng 2, Mặt sàn Tầng 3 (Tum), Mặt cắt dọc A–A′, Mặt cắt ngang B–B′*.
  - Bật/tắt lớp kiến trúc: *Mái & Pin NLMT*, *2 Nhà kề*, *Luồng gió tự nhiên* (hiệu ứng đối lưu ống khói qua giếng trời).
  - Thanh trượt **Góc nắng Phủ Lý (`6h – 18h`, vĩ độ `20,5°N`)** với mốc nhanh `08:00 Sáng`, `12:00 Trưa`, `16:00 Chiều` kiểm chứng khả năng cắt nắng Tây–Nam của hệ lam ban công T2.
- **Bản vẽ 2D CAD (Vector SVG) & In PDF A3:**
  - 7 bản vẽ kỹ thuật đồng bộ tọa độ với 3D: *Mặt bằng T1, T2, T3/Tum*, *Mặt cắt dọc A–A′*, *Mặt cắt ngang B–B′*, *Mặt đứng Nam*, *Mặt đứng Bắc*.
  - Hỗ trợ Zoom/Pan, bật/tắt nội thất & luồng gió nắng, và nút **In / Xuất PDF A3** (`print.css` chuẩn khổ A3 ngang kèm khung tên).
- **Thông số & Diện tích:**
  - Bảng diện tích theo tầng, bảng cao độ/cầu thang/giếng trời, nhật ký 6 điểm giải quyết xung đột từ hồ sơ PDF gốc và bảng vật liệu tham khảo.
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
