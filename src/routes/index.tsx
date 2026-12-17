import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Cake, Heart, Palette, Star, Truck } from "lucide-react";
import heroCake from "@/assets/hero-cake.webp.asset.json";
import {
  CakeSliceDoodle,
  CherryDoodle,
  CupcakeDoodle,
  HeartDoodle,
  RibbonDoodle,
  RollingPinDoodle,
  SparkleDoodle,
  StrawberryDoodle,
  WhiskDoodle,
} from "@/components/doodles";
import { ProductCard } from "@/components/product-card";
import { RouteError, RouteNotFound } from "@/components/route-error";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { catalogQuery } from "@/lib/queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => ({
    meta: [
      { title: "CAKEBERRY — Make Your Day Sweeter!" },
      {
        name: "description",
        content:
          "Create your dream cake di CAKEBERRY: custom cake, Korean cake, cupcake, brownies, dan dessert box kawaii.",
      },
      { property: "og:title", content: "CAKEBERRY — Make Your Day Sweeter!" },
      {
        property: "og:description",
        content: "Custom cake dan dessert kawaii. A Little Sweetness, A Lot of Happiness.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const COLLECTION_DOODLES = [
  CakeSliceDoodle,
  HeartDoodle,
  RibbonDoodle,
  CupcakeDoodle,
  RollingPinDoodle,
  StrawberryDoodle,
  WhiskDoodle,
  CherryDoodle,
];

const WHY = [
  { icon: Palette, title: "Desain sesukamu", text: "Pilih bentuk, rasa, warna, dan topping di Custom Cake Studio." },
  { icon: Cake, title: "Dibuat fresh", text: "Setiap kue dipanggang saat dipesan dengan bahan pilihan." },
  { icon: Heart, title: "Detail yang manis", text: "Dekorasi rapi dan cute, dikerjakan dengan tangan." },
  { icon: Truck, title: "Antar atau ambil", text: "Tentukan sendiri tanggal dan jam pengambilan pesananmu." },
];

const TESTIMONIALS = [
  { name: "Salsa", text: "Kuenya persis seperti desain yang aku buat di studio. Lucu banget dan rasanya lembut!" },
  { name: "Kirana", text: "Pesan Korean cake untuk ulang tahun adik, semua tamu nanya belinya di mana." },
  { name: "Tiara", text: "Dessert box stroberinya nagih. Proses pesannya gampang dan statusnya jelas." },
];

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8 text-center">
      <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function Index() {
  const { data } = useSuspenseQuery(catalogQuery);
  const categoryName = (id: string) => data.categories.find((c) => c.id === id)?.name ?? "";
  const best = data.products.filter((p) => p.is_best_seller).slice(0, 4);

  return (
    <SiteShell>
      <section className="relative overflow-hidden bg-hero">
        <SparkleDoodle className="absolute left-[6%] top-10 size-8 animate-floaty opacity-80" />
        <CherryDoodle className="absolute bottom-8 left-[42%] hidden size-10 animate-floaty opacity-80 [--tilt:-10deg] md:block" />
        <WhiskDoodle className="absolute right-[4%] top-8 hidden size-11 opacity-70 [--tilt:12deg] lg:block" />
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-2 md:py-20">
          <div className="text-center md:text-left">
            <p className="font-slogan text-lg italic text-primary-deep">
              A Little Sweetness, A Lot of Happiness.
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight text-primary sm:text-5xl lg:text-6xl">
              Make Your Day Sweeter!
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg text-foreground/80 md:mx-0">
              Create your dream cake and turn every little moment into something special.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <Button asChild size="lg">
                <Link to="/menu">Explore Our Menu</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/custom">Create Your Cake</Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute inset-[8%] rounded-full bg-card/60 blur-2xl" />
            <img
              src={heroCake.url}
              alt="Ilustrasi kue kawaii dua tingkat dengan stroberi dan ceri"
              width={900}
              height={900}
              fetchPriority="high"
              className="relative w-full animate-floaty drop-shadow-xl"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <SectionTitle title="Best Seller" subtitle="Favorit pelanggan Cakeberry yang paling sering dipesan." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {best.map((p) => (
            <ProductCard key={p.id} product={p} category={categoryName(p.category_id)} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <SectionTitle title="Our Sweet Collection" subtitle="Dari birthday cake sampai cookies, pilih kategori manismu." />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {data.categories.map((c, i) => {
            const Doodle = COLLECTION_DOODLES[i % COLLECTION_DOODLES.length] ?? CupcakeDoodle;
            return (
              <Link
                key={c.id}
                to="/menu"
                search={{ category: c.id }}
                className="group flex flex-col items-center gap-3 rounded-3xl bg-card p-5 text-center shadow-card transition-all hover:-translate-y-1 hover:shadow-soft"
              >
                <span className="flex size-16 items-center justify-center rounded-full bg-accent transition-transform group-hover:rotate-6">
                  <Doodle className="size-10" />
                </span>
                <span className="font-heading text-sm font-bold text-foreground">{c.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <SectionTitle title="Why Choose Cakeberry" subtitle="Alasan kecil yang membuat setiap pesanan terasa spesial." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (
            <div key={w.title} className="rounded-3xl bg-card p-6 text-center shadow-card">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground">
                <w.icon className="size-7" />
              </span>
              <h3 className="mt-4 font-bold text-foreground">{w.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <SectionTitle title="Kata Mereka" subtitle="Cerita manis dari pelanggan Cakeberry." />
        <div className="grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="rounded-3xl bg-card p-6 shadow-card">
              <div className="flex gap-0.5 text-primary" aria-label="5 dari 5 bintang">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-3 text-foreground/85">"{t.text}"</blockquote>
              <figcaption className="mt-4 flex items-center gap-2 text-sm font-bold text-primary">
                <span className="flex size-9 items-center justify-center rounded-full bg-accent font-heading">
                  {t.name[0]}
                </span>
                {t.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
