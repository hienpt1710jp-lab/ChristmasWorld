// Trạng thái của "lượt vào web" = một lần tải trang (tải lại trang là lượt mới; điều hướng trong SPA thì không).
// POP-002 dựa vào đây để nhường POP-001 / deep link và chỉ hiện tối đa 1 thông báo mỗi lượt (BR-051, BR-052).
export const visit = {
  /** POP-001 (Thể lệ đổi quà) đã hiện trong lượt vào này */
  noticeShown: false,
  /** Lượt vào này đã hiện một thông báo POP-002 */
  announcementShown: false,
  /** Vào web bằng deep link /?day=… → cả lượt vào nhường */
  deepLink: typeof location !== "undefined" && new URLSearchParams(location.search).has("day"),
};
