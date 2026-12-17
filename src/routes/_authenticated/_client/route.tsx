import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";

// Customer-only pages: admins are sent to their dashboard.
export const Route = createFileRoute("/_authenticated/_client")({
  beforeLoad: ({ context }) => {
    if (context.auth.role === "admin") throw redirect({ to: "/admin" });
  },
  component: () => (
    <SiteShell>
      <Outlet />
    </SiteShell>
  ),
});
