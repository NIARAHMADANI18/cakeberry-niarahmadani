import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { authQuery } from "@/lib/queries";

/** Current user for session-driven UI. `ready` is false until the browser has read the session. */
export function useAuth() {
  const { data, isSuccess } = useQuery(authQuery);
  return { user: data ?? null, ready: isSuccess };
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };
}
