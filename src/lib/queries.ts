import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { getCatalog } from "./catalog.functions";

export type Product = Pick<
  Tables<"products">,
  "id" | "name" | "description" | "price" | "image_url" | "stock" | "is_best_seller" | "category_id"
>;
export type Category = Pick<Tables<"categories">, "id" | "name">;
export type Role = "admin" | "client";
export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}

export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 30_000,
});

/** The signed-in user and their role, or null. Browser only: the session lives in localStorage. */
export const authQuery = queryOptions({
  queryKey: ["auth"],
  queryFn: async (): Promise<AuthUser | null> => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    const role: Role = roles?.some((r) => r.role === "admin") ? "admin" : "client";
    return { id: user.id, email: user.email ?? "", role };
  },
  staleTime: 60_000,
});

const ORDER_SELECT =
  "id, order_number, user_id, recipient_name, whatsapp, address, delivery_date, delivery_time, notes, payment_method, status, total, created_at, updated_at, order_items(id, product_name, unit_price, quantity, is_custom, image_url, custom_cake_details(shape, size, flavor, frosting_color, frosting_type, toppings, message, decorations))";

async function fetchOrders(userId?: string) {
  let q = supabase
    .from("orders")
    .select(ORDER_SELECT)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(500);
  if (userId) q = q.eq("user_id", userId);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}
export type OrderWithItems = Awaited<ReturnType<typeof fetchOrders>>[number];

export const myOrdersQuery = (userId: string) =>
  queryOptions({ queryKey: ["orders", "mine", userId], queryFn: () => fetchOrders(userId) });

export const allOrdersQuery = queryOptions({
  queryKey: ["orders", "all"],
  queryFn: () => fetchOrders(),
});

export const profileQuery = (userId: string) =>
  queryOptions({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, address")
        .eq("id", userId)
        .single();
      if (error) throw error;
      return data;
    },
  });

export interface SalesReport {
  total_orders: number;
  revenue: number;
  by_status: Record<string, number>;
  daily: { day: string; orders: number; revenue: number }[];
  top_products: { name: string; qty: number; revenue: number }[];
}

export const salesReportQuery = (from: string, to: string) =>
  queryOptions({
    queryKey: ["orders", "report", from, to],
    queryFn: async (): Promise<SalesReport> => {
      const { data, error } = await supabase.rpc("sales_report", {
        _from: `${from}T00:00:00+08:00`,
        _to: `${to}T24:00:00+08:00`,
      });
      if (error) throw error;
      return data as unknown as SalesReport;
    },
  });

export const customersQuery = queryOptions({
  queryKey: ["customers"],
  queryFn: async () => {
    const { data: roles, error: roleError } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "client")
      .limit(1000);
    if (roleError) throw roleError;
    const ids = roles.map((r) => r.user_id);
    if (ids.length === 0) return [];
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, phone, address, created_at")
      .in("id", ids)
      .order("created_at", { ascending: false })
      .order("id");
    if (error) throw error;
    return data;
  },
});

export const adminCountsQuery = queryOptions({
  queryKey: ["admin-counts"],
  queryFn: async () => {
    const [products, customers] = await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "client"),
    ]);
    return { products: products.count ?? 0, customers: customers.count ?? 0 };
  },
});
