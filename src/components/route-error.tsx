import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md rounded-3xl bg-card p-8 text-center shadow-card">
        <h1 className="text-xl font-bold text-primary">Halaman tidak dapat dimuat</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Terjadi kendala saat mengambil data. Coba muat ulang.
        </p>
        <Button
          className="mt-5"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Coba lagi
        </Button>
      </div>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md rounded-3xl bg-card p-8 text-center shadow-card">
        <h1 className="text-xl font-bold text-primary">Halaman tidak ditemukan</h1>
        <Button asChild className="mt-5">
          <Link to="/">Kembali ke Home</Link>
        </Button>
      </div>
    </div>
  );
}
