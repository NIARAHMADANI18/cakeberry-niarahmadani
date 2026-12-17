import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { cart } from "@/lib/cart";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/lib/queries";

export function useOrderNow() {
  const navigate = useNavigate();
  const { user } = useAuth();
  return (p: Product, quantity = 1) => {
    if (user?.role === "admin") {
      toast.error("Akun admin tidak dapat membuat pesanan.");
      return;
    }
    cart.addProduct(p, quantity);
    void navigate({ to: "/checkout" });
  };
}

export function ProductCard({
  product,
  category,
  keep,
}: {
  product: Product;
  category: string;
  keep?: { q?: string; category?: string; sort?: "asc" | "desc" };
}) {
  const orderNow = useOrderNow();
  const soldOut = product.stock <= 0;
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.image_url && (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            width={800}
            height={800}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-card/90 px-3 py-1 text-xs font-extrabold text-primary">
          {category}
        </span>
        {soldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-foreground/80 px-3 py-1 text-xs font-bold text-background">
            Habis
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-bold leading-snug text-foreground">{product.name}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">{product.description}</p>
        <p className="mt-3 text-lg font-extrabold text-primary">{formatRupiah(product.price)}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/menu" search={{ ...keep, product: product.id }} resetScroll={false}>
              View Details
            </Link>
          </Button>
          <Button size="sm" disabled={soldOut} onClick={() => orderNow(product)}>
            Order Now
          </Button>
        </div>
      </div>
    </article>
  );
}
