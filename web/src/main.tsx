import "./styles/app.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation } from "react-router";
import { countdownVisible } from "../../shared/calendar";
import { visit } from "./announcements/visit";
import { ExchangeCountdownPopup } from "./components/exchange-countdown";
import { NightScene } from "./components/scene";
import { NoticePopup } from "./components/shell";
import { Spinner } from "./components/ui";
import { api, ApiError } from "./lib/api";
import { CountdownOpenContext } from "./lib/countdown";
import { MusicProvider } from "./lib/music";
import type { MeResponse } from "../../shared/api-types";
import { qk, useMe } from "./lib/queries";
import { ToastProvider } from "./lib/toast";
import { AdminLayout } from "./pages/admin/layout";
import { ExchangePage } from "./pages/admin/exchange";
import { ExpensesPage } from "./pages/admin/expenses";
import { GiftFormPage, GiftsPage } from "./pages/admin/gifts";
import { AnswersPage, SettingsPage, UsersPage, WinnersPage } from "./pages/admin/others";
import { LoginPage } from "./pages/auth";
import { CalendarPage } from "./pages/CalendarPage";
import { ErrorPage } from "./pages/ErrorPage";
import { GiftBasketPage } from "./pages/GiftBasketPage";
import { ProfilePage } from "./pages/ProfilePage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
      refetchOnWindowFocus: false,
    },
  },
});

function Splash() {
  return (
    <div className="on-dark relative isolate flex min-h-dvh items-center justify-center">
      <NightScene className="fixed" />
      <Spinner className="size-10 text-star-400" />
    </div>
  );
}

/** Nạp phiên đăng nhập trước khi vào bất kỳ trang nào */
function Root() {
  const me = useMe();
  const [dismissed, setDismissed] = useState(false);
  const [countdownClosed, setCountdownClosed] = useState(false); // POP-006: không lưu – tải lại web là hiện lại
  if (me.isLoading) return <Splash />;
  if (me.isError) return <ErrorPage variant="offline" />;

  // POP-001 hiện ngay khi mở web (chưa cần đăng nhập), mỗi phiên bản thông báo 1 lần / trình duyệt
  const version = me.data?.noticeVersion ?? 1;
  const user = me.data?.user;
  const seenLocal = readSeen() >= version;
  const seenServer = !!user && user.noticeSeenVersion >= version;
  // POP-006 (CHG-039) hiện trước; POP-001 và các popup khác đợi đóng nó
  const countdown = !countdownClosed && !!me.data && countdownVisible(new Date(me.data.serverNow), new Date(me.data.exchangeAt));
  const showNotice = !countdown && !dismissed && !seenLocal && !seenServer;
  const closeNotice = () => {
    setDismissed(true);
    writeSeen(version);
    if (user) {
      api("/api/profile/notice-seen", { json: { version } }).catch(() => {});
      queryClient.setQueryData<MeResponse>(qk.me, (old) => (old?.user ? { ...old, user: { ...old.user, noticeSeenVersion: version } } : old));
    }
  };
  return (
    <>
      <CountdownOpenContext.Provider value={countdown}>
        <Outlet />
      </CountdownOpenContext.Provider>
      <NoticeGate open={showNotice} onClose={closeNotice} />
      {countdown && (
        <ExchangeCountdownPopup
          exchangeAt={me.data!.exchangeAt}
          serverNow={me.data!.serverNow}
          receivedAt={me.dataUpdatedAt}
          onClose={() => setCountdownClosed(true)}
        />
      )}
    </>
  );
}

/** POP-001 + ghi nhận "lượt vào này đã hiện POP-001" để POP-002 nhường (BR-052) */
function NoticeGate({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (open) visit.noticeShown = true;
  }, [open]);
  return <NoticePopup open={open} onClose={onClose} />;
}

const NOTICE_KEY = "cw-notice-seen";
function readSeen(): number {
  try {
    return Number(localStorage.getItem(NOTICE_KEY)) || 0;
  } catch {
    return 0;
  }
}
function writeSeen(v: number) {
  try {
    localStorage.setItem(NOTICE_KEY, String(v));
  } catch {
    /* bỏ qua */
  }
}

function GuestOnly({ children }: { children: ReactNode }) {
  const user = useMe().data?.user;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RequireUser() {
  const user = useMe().data?.user;
  const loc = useLocation();
  if (!user) {
    const next = loc.pathname + loc.search;
    return <Navigate to={next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`} replace />;
  }
  return <Outlet />;
}

function RequireAdmin() {
  const user = useMe().data?.user;
  if (!user || user.role === "participant") return <ErrorPage variant="notfound" />;
  return <Outlet />;
}

function SuperOnly({ children }: { children: ReactNode }) {
  const user = useMe().data?.user;
  if (user?.role !== "super_admin") return <ErrorPage variant="forbidden" />;
  return <>{children}</>;
}

const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <ErrorPage variant="notfound" />,
    children: [
      { path: "/login", element: <GuestOnly><LoginPage /></GuestOnly> },
      {
        element: <RequireUser />,
        children: [
          { path: "/", element: <CalendarPage /> },
          { path: "/gifts", element: <GiftBasketPage /> },
          { path: "/profile", element: <ProfilePage /> },
          // Quảng trường Giáng sinh (CHG-021): tải riêng để Lịch không phải nạp cảnh 2.5D
          { path: "/plaza", lazy: async () => ({ Component: (await import("./pages/PlazaPage")).PlazaPage }) },
          {
            path: "/admin",
            element: <RequireAdmin />,
            children: [
              // CHG-037: trang đổi quà chạy toàn màn hình trên iPad – nằm ngoài AdminLayout
              { path: "exchange", element: <ExchangePage /> },
              {
                element: <AdminLayout />,
                children: [
                  { index: true, element: <Navigate to="/admin/gifts" replace /> },
                  { path: "gifts", element: <GiftsPage /> },
                  { path: "gifts/new", element: <GiftFormPage /> },
                  { path: "gifts/:id", element: <GiftFormPage /> },
                  { path: "answers", element: <AnswersPage /> },
                  { path: "expenses", element: <ExpensesPage /> },
                  { path: "winners", element: <SuperOnly><WinnersPage /></SuperOnly> },
                  { path: "users", element: <SuperOnly><UsersPage /></SuperOnly> },
                  { path: "settings", element: <SuperOnly><SettingsPage /></SuperOnly> },
                ],
              },
            ],
          },
        ],
      },
      { path: "*", element: <ErrorPage variant="notfound" /> },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MusicProvider>
          <RouterProvider router={router} />
        </MusicProvider>
      </ToastProvider>
    </QueryClientProvider>
  </StrictMode>,
);
