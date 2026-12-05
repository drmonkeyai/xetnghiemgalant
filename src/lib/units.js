/**
 * Quy đổi số người dùng đã nhập khi họ bấm đổi đơn vị.
 * Giữ nguyên ô trống hoặc giá trị không hợp lệ để người dùng tự sửa.
 * decimals: số chữ số thập phân tối đa của đơn vị mới (bỏ số 0 thừa ở cuối).
 */
export function convertInputText(text, factor, decimals) {
  const n = Number(String(text).trim());
  if (String(text).trim() === "" || !Number.isFinite(n)) return text;
  return String(Number((n * factor).toFixed(decimals)));
}
