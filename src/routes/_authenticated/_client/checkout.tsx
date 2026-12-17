import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CakePreview } from "@/components/cake-preview";
import { RouteError, RouteNotFound } from "@/components/route-error";
import { PageHeader } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { cart, cartTotal, itemUnitPrice, useCart } from "@/lib/cart";
import { describeCake } from "@/lib/custom-cake";
import { formatRupiah, todayWita } from "@/lib/format";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/order-schema";
import { placeOrder } from "@/lib/orders.functions";
import { profileQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/_client/checkout")({
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery(context.auth.id)),
  head: () => ({
    meta: [
      { title: "Checkout — CAKEBERRY" },
      { name: "description", content: "Lengkapi detail pengiriman dan pembayaran pesanan CAKEBERRY kamu." },
      { property: "og:title", content: "Checkout — CAKEBERRY" },
      { property: "og:description", content: "Lengkapi detail pesanan CAKEBERRY kamu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const PAYMENT_HINT: Record<PaymentMethod, string> = {
  Cash: "Bayar tunai saat kue diambil atau diantar.",
  "Transfer Bank": "Simulasi: transfer ke rekening Cakeberry setelah pesanan dikonfirmasi.",
  QRIS: "Simulasi: kode QRIS dikirim lewat WhatsApp setelah pesanan dikonfirmasi.",
};

function CheckoutPage() {
  const { auth } = Route.useRouteContext();
  const { data: profile } = useSuspenseQuery(profileQuery(auth.id));
  const items = useCart();
  const total = cartTotal(items);
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const submitOrder = useServerFn(placeOrder);

  const [recipientName, setRecipientName] = useState(profile.full_name);
  const [whatsapp, setWhatsapp] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("10:00");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Transfer Bank");

  const mutation = useMutation({
    mutationFn: submitOrder,
    onSuccess: async (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      cart.clear();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["catalog"] }),
      ]);
      toast.success(`Pesanan ${result.orderNumber} berhasil dibuat!`);
      await navigate({ to: "/orders" });
    },
    onError: () => toast.error("Pesanan gagal dikirim. Periksa data kamu lalu coba lagi."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      data: {
        items: items.map((i) =>
          i.kind === "product"
            ? { kind: "product" as const, productId: i.productId, quantity: i.quantity }
            : { kind: "custom" as const, config: i.config, quantity: i.quantity },
        ),
        recipientName,
        whatsapp: whatsapp.replace(/[\s-]/g, ""),
        address,
        deliveryDate,
        deliveryTime,
        notes,
        paymentMethod,
      },
    });
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-3xl bg-card p-10 shadow-card">
          <ShoppingBag className="mx-auto size-12 text-secondary" />
          <h1 className="mt-4 text-xl font-extrabold text-primary">Keranjangmu masih kosong</h1>
          <p className="mt-2 text-sm text-muted-foreground">Pilih cake favoritmu atau rancang kue sendiri.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button asChild><Link to="/menu">Explore Our Menu</Link></Button>
            <Button asChild variant="outline"><Link to="/custom">Create Your Cake</Link></Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Checkout" subtitle="Periksa pesananmu dan lengkapi detail pengiriman." />
      <form onSubmit={submit} className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <section className="rounded-3xl bg-card p-5 shadow-card">
            <h2 className="font-bold text-foreground">Pesanan kamu</h2>
            <ul className="mt-3 divide-y divide-border">
              {items.map((item) => (
                <li key={item.key} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                  {item.kind === "product" ? (
                    <img src={item.image} alt="" width={160} height={160} className="size-20 rounded-2xl bg-muted object-cover" />
                  ) : (
                    <div className="size-20 rounded-2xl bg-hero">
                      <CakePreview config={item.config} className="size-full" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-foreground">{item.kind === "product" ? item.name : "Custom Cake"}</p>
                    {item.kind === "custom" && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {describeCake(item.config)}
                        {item.config.toppings.length > 0 && ` · Topping: ${item.config.toppings.join(", ")}`}
                        {item.config.decorations.length > 0 && ` · Dekorasi: ${item.config.decorations.join(", ")}`}
                        {item.config.message && ` · Tulisan: "${item.config.message}"`}
                      </p>
                    )}
                    <p className="mt-1 text-sm font-semibold text-primary">{formatRupiah(itemUnitPrice(item))}</p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                    <div className="flex items-center rounded-full border border-border">
                      <button type="button" aria-label="Kurangi jumlah" className="flex size-8 cursor-pointer items-center justify-center text-primary disabled:opacity-40" disabled={item.quantity <= 1} onClick={() => cart.setQuantity(item.key, item.quantity - 1)}>
                        <Minus className="size-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                      <button type="button" aria-label="Tambah jumlah" className="flex size-8 cursor-pointer items-center justify-center text-primary" onClick={() => cart.setQuantity(item.key, item.quantity + 1)}>
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-foreground">{formatRupiah(itemUnitPrice(item) * item.quantity)}</span>
                      <button type="button" aria-label="Hapus dari keranjang" className="flex size-8 cursor-pointer items-center justify-center rounded-full text-destructive hover:bg-destructive/10" onClick={() => cart.remove(item.key)}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl bg-card p-5 shadow-card">
            <h2 className="font-bold text-foreground">Detail pengiriman</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold">
                Nama penerima
                <input className="field mt-1.5 font-normal" required minLength={2} maxLength={100} value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
              </label>
              <label className="block text-sm font-bold">
                Nomor WhatsApp
                <input className="field mt-1.5 font-normal" type="tel" required pattern="\+?[0-9\s\-]{8,18}" title="8-15 angka" placeholder="081234567890" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
              </label>
              <label className="block text-sm font-bold sm:col-span-2">
                Alamat pengiriman
                <textarea className="field mt-1.5 font-normal" required minLength={5} maxLength={300} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
              </label>
              <label className="block text-sm font-bold">
                Tanggal pengambilan/pengiriman
                <input className="field mt-1.5 font-normal" type="date" required min={todayWita()} value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
              </label>
              <label className="block text-sm font-bold">
                Waktu pengambilan
                <input className="field mt-1.5 font-normal" type="time" required value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} />
              </label>
              <label className="block text-sm font-bold sm:col-span-2">
                Catatan tambahan
                <textarea className="field mt-1.5 font-normal" maxLength={500} rows={2} placeholder="Opsional" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
            </div>
          </section>
        </div>

        <aside>
          <div className="rounded-3xl bg-card p-5 shadow-soft lg:sticky lg:top-20">
            <h2 className="font-bold text-foreground">Metode pembayaran</h2>
            <div className="mt-3 space-y-2" role="radiogroup" aria-label="Metode pembayaran">
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition-colors",
                    paymentMethod === m ? "border-primary bg-accent text-primary" : "border-border text-foreground/80",
                  )}
                >
                  <input type="radio" name="payment" className="accent-primary" checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} />
                  {m}
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{PAYMENT_HINT[paymentMethod]}</p>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="font-bold text-foreground">Total</span>
              <span className="text-2xl font-extrabold text-primary" data-testid="checkout-total">{formatRupiah(total)}</span>
            </div>
            <Button type="submit" size="lg" className="mt-4 w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "Mengirim pesanan..." : "Place Order"}
            </Button>
          </div>
        </aside>
      </form>
    </>
  );
}
