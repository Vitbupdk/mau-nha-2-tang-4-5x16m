# Nhà Phố Xanh Tối Giản 2 Tầng + Tum 4,5 × 16 m — V3.1 (< 1 Tỷ, Phủ Lý)

Ứng dụng web tương tác **2D CAD & 3D WebGL** trực quan hóa phương án **V3.1 (chốt 100% đồng thuận kiểm toán 2D/3D/MEP)** cho lô đất nhà phố **4,5 × 16,0 m (72 m²)**, mặt tiền **hướng Nam tại Phủ Lý**, tối ưu ngân sách **dưới 1 tỷ VNĐ** cho gia đình **5 người** (2 vợ chồng + 3 con 16, 11, 4 tuổi).

- **Trang xem trực tuyến (GitHub Pages):** <https://vitbupdk.github.io/mau-nha-2-tang-4-5x16m/>
- **Kho lưu trữ GitHub:** <https://github.com/Vitbupdk/mau-nha-2-tang-4-5x16m>
- **Hồ sơ PDF gốc tham chiếu:** `Hồ sơ dự án nhà 2 tầng 4,5x16m.pdf` (giữ nguyên trạng trong kho lưu trữ).

---

## 1. Thông số kiến trúc V3.1 (Single Source of Truth — Đồng bộ 100% 2D ↔ 3D)

| Hạng mục | Thông số V3.1 chốt |
| --- | --- |
| **Lô đất & Quy đổi** | `4,50 × 16,00 m = 72,0 m²` · Tổng sàn quy đổi **~163,6 m²** (tính minh bạch gồm hệ số sân/mái 30–35%; giữ tầm **~950–995 tr** nhờ thang BTCT + cắt lùi Tum + thu cửa T1; cần khảo sát địa chất Phủ Lý) |
| **Trục 5 khoang (Nam → Bắc)** | `5,00 + 3,80 + 3,10 + 2,90 + 1,20 = 16,00 m` |
| **Chiều rộng thông thủy** | `4,10 m` (tường biên Tây/Đông `0,20 m`, vách ngăn `0,11 m`) |
| **Cao độ tầng** | Vỉa hè `-0,20 m` · Tầng 1 `±0,00 m` (`3,40 m`) · Tầng 2 `+3,40 m` (`3,20 m`) · Tum `+6,60 m` (`2,90 m`) · Mái Tum `+9,50 m` · Đỉnh mái kính `+9,85 m` |
| **Mặt tiền tối giản** | Hình khối vuông vức, `7` lam thép hộp chắn nắng Tây–Nam, cửa kính T1 tối ưu (2 cánh lùa + 2 vách cố định) |
| **Cầu thang U BTCT kín cổ** | T1→T2 & T2→Tum xếp chồng: `19 bậc`, `0,80 + 0,25 khe sáng + 0,80 = 1,85 m`, ốp SPC (an toàn bé 4t, **0 bậc chéo**, có `rail-t3-stair-south` `1,05 m`) |
| **Trục WC 2 sen xếp chồng** | WC trệt đủ sen dự phòng (`2,81 m²`) nằm thẳng dưới WC chung T2 tách **Khô (Lavabo `0,99 m²`) – Ướt (Cầu + Sen `1,04 m` = `1,97 m²`)**, cửa lùa/xếp 1 cánh, chung hộp gen `0,22×0,35 m` với Bếp (`Z=8,80`) |
| **Công năng 5 người** | **T1 (mở):** Sân trước `2,00 m`, Khách mở, Lối đi Đông `0,90 m` thẳng ra Bếp chữ L Nam–Tây & Bàn ăn, Vườn sau cây ưa bóng `8,20 m²` · **T2 (3 PN + Lô gia tách biệt):** PN1 (`15,95 m²` + giường nhỏ bé 4t), PN2 (`9,24 m²` kính mờ ra Hành lang mái poly dốc 5%), PN3 (`8,62 m²` yên tĩnh anh 16t), Hành lang Đông xuyên Khoang 4 ra thẳng Lô gia (`khe thoáng 0,45 m`, đặt máy giặt mở Đông + ống đứng `Ø60`) · **Tum cắt lùi `X=3,40`:** Sân thượng rau, Phòng thờ `6,97 m²`, Bồn đứng `1.000 L Ø0,96 m` đối xứng `7 cm` trên lõi WC `+9,50 m` |
| **Đồng bộ 2D ↔ 3D** | Toàn bộ sàn, lam, mái poly (`corridorSkylight` & `coreEastSkylight`), parapet Tum, xà lô gia, bồn nước, mặt cắt & `facing` đọc 100% từ `SHARED_GEOMETRY` trong `src/data/houseSpec.ts` |

---

## 2. Lệnh phát triển & kiểm thử

```bash
npm install
npm test
npm run build
npm run dev
```
