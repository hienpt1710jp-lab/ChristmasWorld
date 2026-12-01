import "./styles/app.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation } from "react-router";
import { NightScene } from "./components/scene";
import { Spinner } from "./components/ui";
import { ApiError } from "./lib/api";
import { MusicProvider } from "./lib/music";
import { useMe } from "./lib/queries";
import { ToastProvider } from "./lib/toast";
import { AdminLayout } from "./pages/admin/layout";
import { GiftFormPage, GiftsPage } from "./pages/admin/gifts";
import { AnswersPage, SettingsPage, UsersPage, WinnersPage } from "./pages/admin/others";
import { LoginPage, OnboardingPage, RegisterPage } from "./pages/auth";
import { CalendarPage } from "./pages/CalendarPage";
import { ErrorPage } from "./pages/ErrorPage";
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
  if (me.isLoading) return <Splash />;
  if (me.isError) return <ErrorPage variant="offline" />;
  return <Outlet />;
}

function GuestOnly({ children }: { children: ReactNode }) {
  const user = useMe().data?.user;
  if (user) return <Navigate to={user.profileComplete ? "/" : "/onboarding"} replace />;
  return <>{children}</>;
}

function RequireUser() {
  const user = useMe().data?.user;
  const loc = useLocation();
  if (!user) {
    const next = loc.pathname + loc.search;
    return <Navigate to={next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`} replace />;
  }
  if (!user.profileComplete) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}

function OnboardingGate() {
  const user = useMe().data?.user;
  if (!user) return <Navigate to="/login" replace />;
  if (user.profileComplete) return <Navigate to="/" replace />;
  return <OnboardingPage />;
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
      { path: "/register", element: <GuestOnly><RegisterPage /></GuestOnly> },
      { path: "/onboarding", element: <OnboardingGate /> },
      {
        element: <RequireUser />,
        children: [
          { path: "/", element: <CalendarPage /> },
          { path: "/profile", element: <ProfilePage /> },
          {
            path: "/admin",
            element: <RequireAdmin />,
            children: [
              {
                element: <AdminLayout />,
                children: [
                  { index: true, element: <Navigate to="/admin/gifts" replace /> },
                  { path: "gifts", element: <GiftsPage /> },
                  { path: "gifts/new", element: <GiftFormPage /> },
                  { path: "gifts/:id", element: <GiftFormPage /> },
                  { path: "answers", element: <AnswersPage /> },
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
