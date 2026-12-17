import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { orderInputSchema } from "./order-schema";
import { createOrder, type PlaceOrderResult } from "./orders.server";

export const placeOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => orderInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<PlaceOrderResult> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (isAdmin) return { ok: false, error: "Akun admin tidak dapat membuat pesanan." };
    return createOrder(context.userId, data);
  });
