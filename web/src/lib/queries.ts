import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { CalendarDto, MeResponse } from "../../../shared/api-types";
import { api } from "./api";

export const qk = {
  me: ["me"] as const,
  calendar: ["calendar"] as const,
  gifts: ["admin", "gifts"] as const,
};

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
