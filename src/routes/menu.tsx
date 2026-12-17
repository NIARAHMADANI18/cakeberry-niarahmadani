import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Minus, Plus, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ProductCard, useOrderNow } from "@/components/product-card";
import { RouteError, RouteNotFound } from "@/components/route-error";
import { PageHeader, SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cart } from "@/lib/cart";
import { formatRupiah } from "@/lib/format";
import { catalogQuery, type Product } from "@/lib/queries";
import { cn } from "@/lib/utils";

interface MenuSearch {
  q?: string;
  category?: string;
  sort?: "asc" | "desc";
  product?: string;
}

export const Route = createFileRoute("/menu")({
  validateSearch: (s: Record<string, unknown>): MenuSearch => {
    const out: MenuSearch = {};
    const q = s["q"];
    const category = s["category"];
    const sort = s["sort"];
    const product = s["product"];
    if (typeof q === "string" && q) out.q = q.slice(0, 60);
    if (typeof category === "string" && category) out.category = category;
    if (sort === "asc" || sort === "desc") out.sort = sort;
    if (typeof product === "string" && product) out.product = product;
    return out;
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => ({
    meta: [
      { title: "Our Menu — CAKEBERRY" },
      {
        name: "description",
        content: "Katalog CAKEBERRY: birthday cake, Korean cake, cupcake, brownies, dessert box, cookies, dan mini cake.",
      },
      { property: "og:title", content: "Our Menu — CAKEBERRY" },
      { property: "og:description", content: "Lihat semua cake dan dessert CAKEBERRY, lalu pesan favoritmu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MenuPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function MenuPage() {
  const { data } = useSuspenseQuery(catalogQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const categoryName = (id: string) => data.categories.find((c) => c.id === id)?.name ?? "";

  const update = (patch: { q?: string; category?: string; sort?: string; product?: string }) =>
    void navigate({
      to: ".",
      search: (prev) => {
        const merged = { ...prev, ...patch };
        const next: MenuSearch = {};
        if (merged.q) next.q = merged.q;
        if (merged.category) next.category = merged.category;
        if (merged.sort === "asc" || merged.sort === "desc") next.sort = merged.sort;
        if (merged.product) next.product = merged.product;
        return next;
      },
      replace: true,
      resetScroll: false,
    });

  const term = (search.q ?? "").toLowerCase();
  let list = data.products.filter(
    (p) =>
      (!search.category || p.category_id === search.category) &&
      (!term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)),
  );
  if (search.sort) {
    const dir = search.sort === "asc" ? 1 : -1;
    list = [...list].sort((a, b) => (a.price - b.price) * dir);
  }
  const selected = data.products.find((p) => p.id === search.product);
  const keep: { q?: string; category?: string; sort?: "asc" | "desc" } = {};
  if (search.q) keep.q = search.q;
  if (search.category) keep.category = search.category;
  if (search.sort) keep.sort = search.sort;

  const chip = (active: boolean) =>
    cn(
      "rounded-full px-4 py-1.5 text-sm font-bold transition-colors cursor-pointer",
      active ? "bg-primary text-primary-foreground shadow-soft" : "bg-card text-foreground/75 hover:bg-accent hover:text-primary",
    );

  return (
    <SiteShell>
      <PageHeader title="Our Menu" subtitle="Temukan cake dan dessert favoritmu, lalu pesan dalam beberapa klik." />
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <label className="relative block">
            <span className="sr-only">Cari produk</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              className="field pl-10"
              placeholder="Cari produk..."
              value={search.q ?? ""}
              onChange={(e) => update({ q: e.target.value })}
            />
          </label>
          <label>
            <span className="sr-only">Urutkan harga</span>
            <select
              className="field"
              value={search.sort ?? ""}
              onChange={(e) => update({ sort: e.target.value })}
            >
              <option value="">Urutkan harga</option>
              <option value="asc">Harga terendah</option>
              <option value="desc">Harga tertinggi</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
          <button type="button" className={chip(!search.category)} onClick={() => update({ category: "" })}>
            Semua
          </button>
          {data.categories.map((c) => (
            <button key={c.id} type="button" className={chip(search.category === c.id)} onClick={() => update({ category: c.id })}>
              {c.name}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="mt-12 rounded-3xl bg-card p-10 text-center text-muted-foreground shadow-card">
            Belum ada produk yang cocok. Coba kata kunci atau kategori lain.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} category={categoryName(p.category_id)} keep={keep} />
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && update({ product: "" })}>
        {selected && (
          <ProductDetail key={selected.id} product={selected} category={categoryName(selected.category_id)} />
        )}
      </Dialog>
    </SiteShell>
  );
}

function ProductDetail({ product, category }: { product: Product; category: string }) {
  const [quantity, setQuantity] = useState(1);
  const orderNow = useOrderNow();
  const max = Math.min(50, product.stock);
  const soldOut = product.stock <= 0;
  return (
    <DialogContent className="max-w-2xl">
      <div className="grid gap-5 sm:grid-cols-2">
        <img src={product.image_url} alt={product.name} width={800} height={800} className="aspect-square w-full rounded-2xl bg-muted object-cover" />
        <div className="flex flex-col">
          <span className="w-fit rounded-full bg-accent px-3 py-1 text-xs font-extrabold text-primary">{category}</span>
          <DialogTitle className="mt-3 text-2xl font-extrabold text-foreground">{product.name}</DialogTitle>
          <DialogDescription className="mt-2 text-sm text-muted-foreground">{product.description}</DialogDescription>
          <p className="mt-4 text-2xl font-extrabold text-primary">{formatRupiah(product.price)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{soldOut ? "Stok habis" : `Stok tersedia: ${product.stock}`}</p>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-sm font-bold">Jumlah</span>
            <div className="flex items-center rounded-full border border-border">
              <button type="button" aria-label="Kurangi jumlah" className="flex size-9 cursor-pointer items-center justify-center text-primary disabled:opacity-40" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)}>
                <Minus className="size-4" />
              </button>
              <span className="w-8 text-center font-bold" aria-live="polite">{quantity}</span>
              <button type="button" aria-label="Tambah jumlah" className="flex size-9 cursor-pointer items-center justify-center text-primary disabled:opacity-40" disabled={quantity >= max} onClick={() => setQuantity((q) => q + 1)}>
                <Plus className="size-4" />
              </button>
            </div>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
            <Button
              variant="outline"
              disabled={soldOut}
              onClick={() => {
                cart.addProduct(product, quantity);
                toast.success(`${product.name} masuk keranjang`);
              }}
            >
              Add to Cart
            </Button>
            <Button disabled={soldOut} onClick={() => orderNow(product, quantity)}>
              Order Now
            </Button>
          </div>
        </div>
      </div>
    </DialogContent>
  );
}
