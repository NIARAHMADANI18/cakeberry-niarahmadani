import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { authQuery } from "@/lib/queries";

// Signed-in area. Client-only: the session lives in the browser.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    const auth = await context.queryClient.fetchQuery({ ...authQuery, staleTime: 10_000 });
    if (!auth) throw redirect({ to: "/auth" });
    return { auth };
  },
  component: () => <Outlet />,
});
