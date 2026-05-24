/**
 * Tạo slug từ chuỗi (tên phòng, tiêu đề...): lowercase, bỏ dấu tiếng Việt, khoảng trắng → gạch ngang.
 * Dùng cho URL / identifier (ví dụ "Cổng chính học viện" → "cong-chinh-hoc-vien").
 * @param {string} input
 * @returns {string}
 */
export function slugify(input) {
  if (input == null || typeof input !== "string") return "";
  let s = input.trim();
  if (!s) return "";
  // đ/Đ không phân tách bởi NFD, cần thay thủ công
  s = s.replace(/đ/g, "d").replace(/Đ/g, "d");
  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").trim();
  s = s.replace(/[\s-]+/g, "-").replace(/^-|-$/g, "");
  return s;
}
