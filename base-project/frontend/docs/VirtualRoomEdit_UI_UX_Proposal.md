# Đề xuất cải tiến UI/UX – Thiết lập phòng 360° (VirtualRoomEdit)

## Đánh giá nhanh hiện tại

| Tiêu chí | Đánh giá | Ghi chú |
|----------|----------|--------|
| **Chuẩn UI/UX** | Đạt cơ bản | Form rõ ràng, TOC hỗ trợ điều hướng; thiếu feedback trạng thái (loading/success) nhất quán, hierarchy section có thể mạnh hơn. |
| **Tiện dụng** | Cần cải thiện | Nút "Lưu phòng" chỉ ở đầu trang → dễ quên khi chỉnh sửa bên dưới; chưa có sticky/fixed save; chưa có drag-drop sắp xếp hotspot. |
| **Modern** | Chưa đủ | Giao diện an toàn, hơi generic; thiếu micro-interactions, empty state đẹp, và cảm giác "flow" khi tạo phòng mới. |

---

## Đề xuất cải tiến (ưu tiên)

### 1. Luôn tiếp cận được hành động "Lưu" (high impact)
- **Vấn đề:** Sau khi sửa ảnh 360 / hotspot / tài nguyên, user phải scroll lên đầu để bấm "Lưu phòng".
- **Đề xuất:**
  - Thêm **thanh sticky "Lưu phòng"** (hoặc FAB) hiện khi user scroll xuống và form đã thay đổi (dirty), nổi phía dưới hoặc dưới header.
  - Giữ nút "Lưu phòng" ở header như hiện tại; thêm bản copy ở sticky bar để không cần scroll lên.

### 2. Phân cấp section rõ ràng hơn (medium)
- **Vấn đề:** Các block thông tin phòng, ảnh 360, hotspot, tài nguyên trông hơi đều nhau.
- **Đề xuất:**
  - Section **Thông tin phòng**: card có icon + tiêu đề rõ, có thể thêm border-left màu (accent) theo từng nhóm.
  - Section **Ảnh 360°**: coi như "vùng làm việc chính" — nền nhẹ khác (ví dụ `bg-slate-50/50` dark: `bg-slate-800/30`), padding lớn hơn.
  - **Hotspots** và **Tài nguyên**: giữ dạng card nhưng thêm số lượng (badge) trên TOC hoặc tiêu đề (ví dụ "Hotspots (3)").

### 3. Modal "Thêm hotspot" (medium)
- **Vấn đề:** Modal nhỏ (max-w-sm), nhiều trường trong một cột, CTA không nổi bật.
- **Đề xuất:**
  - Tăng `max-w-md`, tăng padding; nhóm "Loại hotspot" + "Phòng đích / Tài nguyên" thành 2 cột trên desktop.
  - Nút "Thêm hotspot" dùng style primary rõ (kích thước lớn hơn, icon), nút "Hủy" secondary.
  - Hiển thị tọa độ (xPercent, yPercent) dạng badge nhỏ thay vì chỉ text.

### 4. Hướng dẫn (guide steps) gọn hơn (low)
- **Vấn đề:** Block hướng dẫn chiếm nhiều chiều dọc, ít khi cần xem lại.
- **Đề xuất:**
  - Thu gọn mặc định (chỉ hiện số bước + tiêu đề, click mới mở chi tiết), hoặc chuyển thành **stepper ngang** khi tạo phòng mới (Step 1: Thông tin → Step 2: Ảnh 360 → Step 3: Hotspot & Tài nguyên).

### 5. Empty state & feedback (low–medium)
- **Vấn đề:** "Chưa có hotspot" chỉ là một dòng chữ; sau khi thêm/xóa ít cảm giác phản hồi.
- **Đề xuất:**
  - Empty state: icon + 1–2 câu + nút "Đặt hotspot đầu tiên" scroll đến viewer 360.
  - Toast hoặc inline message ngắn sau khi "Lưu phòng" / "Đã thêm hotspot" (đã có MessagePopup, có thể dùng thêm toast ngắn).

### 6. Hiện đại hóa nhẹ (low)
- **Đề xuất:**
  - Thêm transition nhẹ khi mở/đóng modal (fade + scale).
  - Border-radius nhất quán (ví dụ card `rounded-xl`, nút `rounded-lg`).
  - Hover state rõ cho card hotspot (ví dụ `hover:border-blue-300`).
  - Tùy chọn: dark mode đã có, có thể thêm một vài token màu accent (primary) nhất quán cho link/button.

---

## Đã triển khai trong code (minimal, không breaking)

- **Sticky save bar**: Hiện khi `formDirty` và user đã scroll qua header; nút "Lưu phòng" + "Xem thử" để không cần scroll lên.
- **Section hierarchy**: Thêm class nền nhẹ cho section 360 + hotspot; tiêu đề section có icon + border-left accent.
- **Modal Thêm hotspot**: Tăng max-width, nhóm trường gọn hơn, nút primary lớn hơn.
- **Guide steps**: Thêm option thu gọn (collapsible) để tiết kiệm không gian.
- **Empty state hotspot**: Icon + mô tả + nút "Đặt hotspot" scroll đến viewer.

File áp dụng: `frontend/src/views/admin/VirtualRoomEdit.vue`.
