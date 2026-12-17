import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { CakePreview } from "@/components/cake-preview";
import { PageHeader, SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { cart } from "@/lib/cart";
import {
  customCakePrice,
  DECORATIONS,
  DEFAULT_CAKE,
  FLAVORS,
  FROSTING_COLORS,
  FROSTING_TYPES,
  MESSAGE_MAX,
  PRICES,
  SHAPES,
  SIZES,
  TOPPINGS,
  type CustomCakeConfig,
  type FrostingColor,
} from "@/lib/custom-cake";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/custom")({
  head: () => ({
    meta: [
      { title: "Custom Cake Studio — CAKEBERRY" },
      {
        name: "description",
        content: "Rancang kue impianmu: pilih bentuk, ukuran, rasa, frosting, topping, tulisan, dan dekorasi dengan preview langsung.",
      },
      { property: "og:title", content: "Custom Cake Studio — CAKEBERRY" },
      { property: "og:description", content: "Rancang kue impianmu dengan preview langsung dan estimasi harga otomatis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CustomPage,
});

const SWATCH: Record<FrostingColor, string> = {
  Pink: "#FFC7DC",
  Purple: "#D9C4F5",
  White: "#FFFFFF",
  Blue: "#C9E4FB",
  Cream: "#FFF1D2",
};

function Group({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-3xl bg-card p-5 shadow-card">
      <legend className="float-left mb-3 flex w-full items-center gap-2 font-heading font-bold text-foreground">
        <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">{step}</span>
        {title}
      </legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Option({ label, extra, active, onClick, swatch }: { label: string; extra: number; active: boolean; onClick: () => void; swatch?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold transition-all",
        active ? "border-primary bg-accent text-primary shadow-soft" : "border-border bg-card text-foreground/75 hover:border-secondary",
      )}
    >
      {swatch && <span className="size-4 rounded-full border border-border" style={{ backgroundColor: swatch }} />}
      {active && !swatch && <Check className="size-4" />}
      {label}
      {extra > 0 && <span className="text-xs font-semibold text-muted-foreground">+{formatRupiah(extra)}</span>}
    </button>
  );
}

function CustomPage() {
  const [cake, setCake] = useState<CustomCakeConfig>(DEFAULT_CAKE);
  const navigate = useNavigate();
  const { user } = useAuth();
  const price = customCakePrice(cake);
  const set = (patch: Partial<CustomCakeConfig>) => setCake((c) => ({ ...c, ...patch }));
  const toggle = <T,>(list: T[], value: T): T[] => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const add = (goCheckout: boolean) => {
    if (user?.role === "admin") {
      toast.error("Akun admin tidak dapat membuat pesanan.");
      return;
    }
    cart.addCustom({ ...cake, message: cake.message.trim() });
    if (goCheckout) void navigate({ to: "/checkout" });
    else toast.success("Custom cake masuk keranjang");
  };

  const summary: [string, string][] = [
    ["Bentuk", cake.shape],
    ["Ukuran", cake.size],
    ["Rasa", cake.flavor],
    ["Frosting", `${cake.frostingColor} · ${cake.frostingType}`],
    ["Topping", cake.toppings.length ? cake.toppings.join(", ") : "-"],
    ["Tulisan", cake.message.trim() ? `"${cake.message.trim()}"` : "-"],
    ["Dekorasi", cake.decorations.length ? cake.decorations.join(", ") : "-"],
  ];

  return (
    <SiteShell>
      <PageHeader title="Custom Cake Studio" subtitle="Rancang kue impianmu. Preview dan harga berubah mengikuti pilihanmu." />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="order-2 space-y-4 lg:order-1">
          <Group step={1} title="Bentuk kue">
            {SHAPES.map((v) => <Option key={v} label={v} extra={PRICES.shape[v]} active={cake.shape === v} onClick={() => set({ shape: v })} />)}
          </Group>
          <Group step={2} title="Ukuran">
            {SIZES.map((v) => <Option key={v} label={`${v} · ${formatRupiah(PRICES.size[v])}`} extra={0} active={cake.size === v} onClick={() => set({ size: v })} />)}
          </Group>
          <Group step={3} title="Rasa">
            {FLAVORS.map((v) => <Option key={v} label={v} extra={PRICES.flavor[v]} active={cake.flavor === v} onClick={() => set({ flavor: v })} />)}
          </Group>
          <Group step={4} title="Warna frosting">
            {FROSTING_COLORS.map((v) => <Option key={v} label={v} extra={0} swatch={SWATCH[v]} active={cake.frostingColor === v} onClick={() => set({ frostingColor: v })} />)}
          </Group>
          <Group step={5} title="Jenis frosting">
            {FROSTING_TYPES.map((v) => <Option key={v} label={v} extra={PRICES.frostingType[v]} active={cake.frostingType === v} onClick={() => set({ frostingType: v })} />)}
          </Group>
          <Group step={6} title="Topping (boleh lebih dari satu)">
            {TOPPINGS.map((v) => <Option key={v} label={v} extra={PRICES.topping[v]} active={cake.toppings.includes(v)} onClick={() => set({ toppings: toggle(cake.toppings, v) })} />)}
          </Group>
          <Group step={7} title="Tulisan pada kue">
            <label className="w-full">
              <span className="sr-only">Tulisan pada kue</span>
              <input
                className="field"
                maxLength={MESSAGE_MAX}
                placeholder="Contoh: Happy Birthday Mama"
                value={cake.message}
                onChange={(e) => set({ message: e.target.value })}
              />
              <span className="mt-1.5 block text-xs text-muted-foreground">
                {cake.message.length}/{MESSAGE_MAX} karakter · +{formatRupiah(PRICES.message)} jika diisi
              </span>
            </label>
          </Group>
          <Group step={8} title="Tambahan dekorasi">
            {DECORATIONS.map((v) => <Option key={v} label={v} extra={PRICES.decoration[v]} active={cake.decorations.includes(v)} onClick={() => set({ decorations: toggle(cake.decorations, v) })} />)}
          </Group>
        </div>

        <aside className="order-1 lg:order-2">
          <div className="rounded-3xl bg-card p-5 shadow-soft lg:sticky lg:top-20">
            <div className="rounded-2xl bg-hero">
              <CakePreview config={cake} className="mx-auto w-full max-w-xs" />
            </div>
            <h2 className="mt-4 font-bold text-foreground">Ringkasan pilihan</h2>
            <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
              {summary.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="break-words text-right font-semibold text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-accent px-4 py-3">
              <span className="text-sm font-bold text-accent-foreground">Estimasi harga</span>
              <span className="text-xl font-extrabold text-primary" data-testid="custom-price">{formatRupiah(price)}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => add(false)}>Add to Cart</Button>
              <Button onClick={() => add(true)}>Order Now</Button>
            </div>
          </div>
        </aside>
      </div>
    </SiteShell>
  );
}
