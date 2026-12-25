// CHG-038 – Tìm admin thừa kế hệ thống (POP-005)

/** Kinh phí admin mùa 1 trao cho người thừa kế – trao ngoài hệ thống, web chỉ hiển thị */
export const HEIR_REWARD = "500.000đ";

export interface HeirStateDto {
  /** true = còn phải hiện popup: là thành viên, chưa từng được hiện và chưa ai nhận */
  pending: boolean;
}

export interface HeirSeenResponse {
  /** true đúng 1 lần cho mỗi tài khoản */
  show: boolean;
}

export interface HeirClaimResponse {
  won: boolean;
  winnerName: string;
}
