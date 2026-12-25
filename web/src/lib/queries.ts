import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { CalendarDto, MeResponse, MyGiftsDto, PlazaStateDto, PostsResponse, TickerDto } from "../../../shared/api-types";
import type { MyExchangeDto } from "../../../shared/exchange";
import { api } from "./api";
import type { HeirStateDto } from "../../../shared/heir";

export const qk = {
  me: ["me"] as const,
  calendar: ["calendar"] as const,
  gifts: ["admin", "gifts"] as const,
  plazaState: ["plaza", "state"] as const,
  plazaPosts: ["plaza", "posts"] as const,
  ticker: ["ticker"] as const,
  myGifts: ["my-gifts"] as const,
  /** CHG-037: gắn id tài khoản – số quà là bí mật, không được lọt sang người đăng nhập sau trên cùng máy */
  myExchange: (userId: string) => ["my-exchange", userId] as const,
  exchange: ["admin", "exchange"] as const,
  heir: (userId: string) => ["heir", userId] as const,
};

/** CHG-038: còn phải hiện popup tìm admin thừa kế hay không (POP-005) */
export function useHeir(userId: string) {
  return useQuery({ queryKey: qk.heir(userId), queryFn: () => api<HeirStateDto>("/api/me/heir"), retry: false });
}

/** CHG-037: số quà của chính mình (POP-004 + nút trên Lịch) */
export function useMyExchange(userId: string) {
  return useQuery({
    queryKey: qk.myExchange(userId),
    queryFn: () => api<MyExchangeDto>("/api/me/exchange"),
    retry: false,
    refetchOnWindowFocus: true,
  });
}

export function useMe() {
  return useQuery({ queryKey: qk.me, queryFn: () => api<MeResponse>("/api/auth/me"), staleTime: 60_000 });
}

export function useCalendar(enabled = true) {
  return useQuery({
    queryKey: qk.calendar,
    queryFn: () => api<CalendarDto>("/api/calendar"),
    enabled,
    refetchOnWindowFocus: true,
  });
}

/** Quảng trường (CHG-021): trạng thái hôm nay (chip thưởng, quyền gửi bài) */
export function usePlazaState(enabled = true) {
  return useQuery({
    queryKey: qk.plazaState,
    queryFn: () => api<PlazaStateDto>("/api/plaza/state"),
    enabled,
    refetchOnWindowFocus: true,
  });
}

/** Bài chia sẻ, mới nhất trước. Trang đầu (200 bài) đủ cho cây (154 bài mới nhất); Bộ sưu tập nạp thêm khi cần. */
export function usePlazaPosts() {
  return useInfiniteQuery({
    queryKey: qk.plazaPosts,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api<PostsResponse>(`/api/plaza/posts?limit=200${pageParam ? `&cursor=${encodeURIComponent(pageParam)}` : ""}`),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

/** GL-05: mỗi lần gọi server chọn lại người trúng ngẫu nhiên; lỗi → ẩn dải, không thử lại (BR-047) */
export function useTicker(enabled = true) {
  return useQuery({
    queryKey: qk.ticker,
    queryFn: () => api<TickerDto>("/api/ticker"),
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

/** SCR-018 Giỏ quà + huy hiệu trên header – luôn lấy lại khi mở màn (có mã voucher, trạng thái "Đã trao" đổi phía admin) */
export function useMyGifts(enabled = true) {
  return useQuery({
    queryKey: qk.myGifts,
    queryFn: () => api<MyGiftsDto>("/api/me/gifts"),
    enabled,
  });
}

export function useInvalidate() {
  const qc = useQueryClient();
  return (key: readonly unknown[]) => qc.invalidateQueries({ queryKey: key });
}

/** Độ lệch đồng hồ máy chủ – trình duyệt (ms), cập nhật mỗi lần tải lịch */
export function useServerClock(serverNow: string | undefined, fetchedAt: number) {
  const offset = serverNow ? Date.parse(serverNow) - fetchedAt : 0;
  return () => new Date(Date.now() + offset);
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => (typeof window !== "undefined" ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** Tick mỗi `ms` để vẽ lại đồng hồ đếm ngược */
export function useTick(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}
