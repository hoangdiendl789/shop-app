/** Tiện ích định dạng hiển thị (tiền tệ, ngày giờ). */

/** Định dạng số tiền theo VND, ví dụ 150000 -> "150.000 ₫". */
export const formatCurrency = (amount: number): string => {
  try {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    // Fallback nếu môi trường không hỗ trợ Intl đầy đủ.
    return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
  }
};

/** Định dạng ngày giờ ISO sang dd/MM/yyyy HH:mm. */
export const formatDateTime = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number): string => n.toString().padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

/** Định dạng ngày ngắn dd/MM/yyyy. */
export const formatDate = (iso: string): string => formatDateTime(iso).split(' ')[0];
