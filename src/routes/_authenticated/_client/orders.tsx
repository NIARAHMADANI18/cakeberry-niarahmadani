import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, CreditCard, Receipt } from "lucide-react";
import { CustomDetails } from "@/components/custom-details";
import { RouteError, RouteNotFound } from "@/components/route-error";
import { PageHeader } from "@/components/site-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { myOrdersQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_client/orders")({
  loader: ({ context }) => context.queryClient.ensureQueryData(myOrdersQuery(context.auth.id)),
  head: () => ({
    meta: [
      { title: "My Orders — CAKEBERRY" },
      { name: "description", content: "Lihat status dan riwayat pesanan CAKEBERRY kamu." },
      { property: "og:title", content: "My Orders — CAKEBERRY" },
      { property: "og:description", content: "Status dan riwayat pesanan CAKEBERRY kamu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrdersPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function OrdersPage() {
  const { auth } = Route.useRouteContext();
  // Refetch regularly so a status change by the admin shows up without a reload.
  const { data: orders } = useSuspenseQuery({ ...myOrdersQuery(auth.id), refetchInterval: 10_000 });

  return (
    <>
      <PageHeader title="My Orders" subtitle="Pantau status pesananmu dan lihat riwayat pembelian." />
      <div className="mx-auto max-w-4xl space-y-4 px-4">
        {orders.length === 0 && (
          <div className="rounded-3xl bg-card p-10 text-center shadow-card">
            <Receipt className="mx-auto size-12 text-secondary" />
            <p className="mt-3 text-muted-foreground">Kamu belum punya pesanan.</p>
            <Button asChild className="mt-5"><Link to="/menu">Explore Our Menu</Link></Button>
          </div>
        )}
        {orders.map((o) => (
          <article key={o.id} className="rounded-3xl bg-card p-5 shadow-card" data-testid="order-card">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-heading text-lg font-bold text-primary">{o.order_number}</p>
                <p className="text-xs text-muted-foreground">Dipesan {formatDateTime(o.created_at)}</p>
              </div>
              <StatusBadge status={o.status} />
            </header>
            <ul className="mt-4 space-y-3 border-t border-border pt-4">
              {o.order_items.map((it) => (
                <li key={it.id} className="text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="min-w-0 font-semibold text-foreground">
                      {it.product_name} <span className="text-muted-foreground">× {it.quantity}</span>
                    </span>
                    <span className="shrink-0 font-semibold">{formatRupiah(it.unit_price * it.quantity)}</span>
                  </div>
                  {it.custom_cake_details && <CustomDetails d={it.custom_cake_details} />}
                </li>
              ))}
            </ul>
            <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" /> {formatDate(o.delivery_date)}, {o.delivery_time}</span>
                <span className="inline-flex items-center gap-1.5"><CreditCard className="size-4" /> {o.payment_method}</span>
              </div>
              <span className="text-lg font-extrabold text-primary">{formatRupiah(o.total)}</span>
            </footer>
          </article>
        ))}
      </div>
    </>
  );
}
