# Phân tích UI thiết lập phòng truyền thống ảo (VirtualRoomEdit)

## Nghiệp vụ thiết lập phòng

1. **Thông tin phòng**: Tên, slug, công khai, mô tả — cần thiết nhưng là bước khai báo, không phải điểm nhấn.
2. **Ảnh 360° (scene)**: Tải/URL ảnh equirectangular — **core**: không có ảnh thì không có tour.
3. **Hotspot**: Đặt điểm trên ảnh 360 (hoặc ảnh phẳng), gắn hành động: chuyển scene hoặc mở tài nguyên — **core**: tạo trải nghiệm tương tác.
4. **Tài nguyên**: Link/ảnh/video gắn vào hotspot — **hỗ trợ**: nội dung hiển thị khi user click hotspot.

## Nhận định UI hiện tại

| Khía cạnh | Đạt | Chưa đạt |
|-----------|-----|----------|
| Luồng thao tác | Có (TOC, từng section) | Hướng dẫn + hint lặp, tốn diện tích |
| Thông tin phòng | Đủ field | **Section quá lớn** (p-5, 2 hàng + mô tả + hint), chiếm diện tích không tương xứng |
| Đặt / hiển thị hotspot | 360 + flat, list có badge | Viewer 360 chưa nổi bật; list hotspot từng card to; nhiều dòng chữ hướng dẫn |
| Thêm tài nguyên | Có upload + URL + loại | **Form dàn trải**: loại + vùng upload to + URL + title + nút; chiếm nhiều vertical space |
| Selling point | Chức năng đủ | Giao diện **flat**, ít hierarchy; không có “hero” (viewer 360 là trung tâm); thiếu cảm giác “sản phẩm cao cấp” |

**Kết luận:** Chưa đạt chuẩn UI/UX cho một công cụ thiết lập phòng ảo cần gây ấn tượng. Nội dung chiếm diện tích không đáng có (room info lớn, hint lặp, form tài nguyên dàn trải), thiếu điểm nhấn visual.

---

## Đề xuất đã thực hiện trong code

1. **Thông tin phòng gọn**: Một hàng Tên | Slug | Công khai; mô tả một input nhỏ phía dưới; section padding giảm (p-4); tiêu đề section ngắn gọn.
2. **Hướng dẫn tối giản**: Mặc định đóng, chỉ một dòng tiêu đề + chevron; khi mở hiện list bước ngắn.
3. **Section 360 = “hero”**: Viewer 360 có shadow + bo góc rõ; bớt hint text (một dòng); card ảnh scene một hàng gọn.
4. **Hotspots compact**: Từng hotspot một hàng: label/position | badge loại | select | nút xóa; giảm padding.
5. **Tài nguyên inline**: Một hàng Loại | URL (flex) | Tiêu đề (tùy chọn) | nút Tạo; upload = nút nhỏ bên cạnh; bỏ vùng upload zone lớn.
6. **Preview CTA**: Một nút nhỏ “Xem thử” cạnh tiêu đề Hotspots hoặc cuối list, không section riêng to.
7. **Hierarchy nhẹ**: Tiêu đề section nhỏ (text-sm), border-left mảnh; section 360 nền nhẹ để tách với form.

File áp dụng: `frontend/src/views/admin/VirtualRoomEdit.vue`.
