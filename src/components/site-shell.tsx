import { Link } from "@tanstack/react-router";
import { Instagram, LayoutDashboard, LogOut, MapPin, Menu, MessageCircle, ShoppingBag, UserRound, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StrawberryDoodle } from "@/components/doodles";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import { cartCount, useCart } from "@/lib/cart";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-brand text-2xl tracking-wide text-primary ${className}`}>
      <StrawberryDoodle className="size-7" />
      CAKEBERRY
    </span>
  );
}

const linkClass =
  "rounded-full px-3.5 py-2 text-sm font-bold text-foreground/80 transition-colors hover:bg-accent hover:text-primary data-[status=active]:bg-accent data-[status=active]:text-primary";

function Navbar() {
  const { user } = useAuth();
  const signOut = useSignOut();
  const count = cartCount(useCart());
  const [open, setOpen] = useState(false);
  const isAdmin = user?.role === "admin";
  const close = () => setOpen(false);

  const links = (
    <>
      <Link to="/" className={linkClass} activeOptions={{ exact: true }} onClick={close}>
        Home
      </Link>
      <Link to="/menu" className={linkClass} onClick={close}>
        Our Menu
      </Link>
      <Link to="/custom" className={linkClass} onClick={close}>
        Custom Cake
      </Link>
      {isAdmin ? (
        <Link to="/admin" className={linkClass} onClick={close}>
          Admin Dashboard
        </Link>
      ) : (
        <Link to="/orders" className={linkClass} onClick={close}>
          My Orders
        </Link>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" aria-label="CAKEBERRY, ke Home" onClick={close}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Menu utama">
          {links}
        </nav>
        <div className="flex items-center gap-2">
          {!isAdmin && (
            <Link
              to="/checkout"
              aria-label={`Keranjang, ${count} item`}
              className="relative inline-flex size-10 items-center justify-center rounded-full bg-card text-primary shadow-card transition-transform hover:-translate-y-0.5"
            >
              <ShoppingBag className="size-5" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-berry px-1 text-[11px] font-extrabold text-primary-foreground">
                  {count}
                </span>
              )}
            </Link>
          )}
          {user ? (
            isAdmin ? (
              <Button variant="outline" size="sm" onClick={() => void signOut()}>
                <LogOut /> Logout
              </Button>
            ) : (
              <Button asChild size="sm">
                <Link to="/profile">
                  <UserRound /> Profile
                </Link>
              </Button>
            )
          ) : (
            <Button asChild size="sm">
              <Link to="/auth">Login</Link>
            </Button>
          )}
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full bg-card text-primary shadow-card md:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-border/60 px-4 py-3 md:hidden" aria-label="Menu utama">
          {links}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-brand text-3xl tracking-wide">CAKEBERRY</p>
          <p className="mt-2 font-slogan text-lg italic text-primary-foreground/90">
            A Little Sweetness, A Lot of Happiness.
          </p>
          <p className="mt-4 max-w-sm text-sm text-primary-foreground/80">
            Custom cake dan dessert buatan tangan untuk setiap momen kecil yang ingin kamu rayakan.
          </p>
        </div>
        <div>
          <p className="font-heading font-bold">Jelajahi</p>
          <ul className="mt-3 space-y-2 text-sm text-primary-foreground/85">
            <li><Link to="/menu" className="hover:underline">Our Menu</Link></li>
            <li><Link to="/custom" className="hover:underline">Custom Cake</Link></li>
            <li><Link to="/orders" className="hover:underline">My Orders</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-heading font-bold">Kontak</p>
          <ul className="mt-3 space-y-2 text-sm text-primary-foreground/85">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0" /> Jl. Boulevard No. 10, Makassar</li>
            <li>
              <a href="https://wa.me/6281234500000" target="_blank" rel="noreferrer" className="flex gap-2 hover:underline">
                <MessageCircle className="mt-0.5 size-4 shrink-0" /> WhatsApp 0812-3450-0000
              </a>
            </li>
            <li>
              <a href="https://instagram.com/cakeberry.id" target="_blank" rel="noreferrer" className="flex gap-2 hover:underline">
                <Instagram className="mt-0.5 size-4 shrink-0" /> @cakeberry.id
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-primary-foreground/20 py-4 text-center text-xs text-primary-foreground/75">
        © {new Date().getFullYear()} CAKEBERRY. Dibuat dengan cinta dan banyak frosting.
      </p>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-6 pt-10 text-center">
      <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">{title}</h1>
      {subtitle && <p className="mx-auto mt-2 max-w-xl text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
