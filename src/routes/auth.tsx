import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CupcakeDoodle, SparkleDoodle } from "@/components/doodles";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { authQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Login atau Daftar — CAKEBERRY" },
      { name: "description", content: "Masuk atau buat akun CAKEBERRY untuk memesan cake dan melihat status pesananmu." },
      { property: "og:title", content: "Login atau Daftar — CAKEBERRY" },
      { property: "og:description", content: "Masuk atau buat akun CAKEBERRY untuk mulai memesan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const { user, ready } = useAuth();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const goHome = async () => {
    const auth = await queryClient.fetchQuery({ ...authQuery, staleTime: 0 });
    if (auth?.role === "admin") await navigate({ to: "/admin" });
    else {
      const hasCart = (window.localStorage.getItem("cakeberry-cart") ?? "[]") !== "[]";
      await navigate({ to: hasCart ? "/checkout" : "/" });
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          toast.error("Email atau password salah.");
          return;
        }
        toast.success("Selamat datang kembali!");
        await goHome();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: name.trim(), phone: phone.trim() },
          },
        });
        if (error) {
          const weak = error.message.toLowerCase().includes("weak") || error.message.toLowerCase().includes("pwned");
          const exists = error.message.toLowerCase().includes("already");
          toast.error(
            weak
              ? "Password terlalu mudah ditebak. Gunakan password lain."
              : exists
                ? "Email ini sudah terdaftar. Silakan login."
                : "Pendaftaran gagal. Periksa kembali data kamu.",
          );
          return;
        }
        if (data.session) {
          toast.success("Akun berhasil dibuat!");
          await goHome();
        } else {
          setNotice("Akun dibuat. Cek email kamu untuk konfirmasi, lalu login.");
          setMode("login");
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const tab = (active: boolean) =>
    cn(
      "flex-1 cursor-pointer rounded-full py-2 text-sm font-bold transition-colors",
      active ? "bg-primary text-primary-foreground shadow-soft" : "text-foreground/70 hover:text-primary",
    );

  return (
    <SiteShell>
      <div className="relative mx-auto max-w-md px-4 py-12">
        <SparkleDoodle className="absolute -left-2 top-6 size-8 opacity-80" />
        <CupcakeDoodle className="absolute -right-1 top-4 size-12 rotate-12" />
        <div className="rounded-3xl bg-card p-7 shadow-soft">
          <h1 className="text-center text-2xl font-extrabold text-primary">
            {mode === "login" ? "Welcome Back!" : "Join Cakeberry"}
          </h1>
          <p className="mt-1 text-center font-slogan italic text-muted-foreground">
            A Little Sweetness, A Lot of Happiness.
          </p>

          {ready && user ? (
            <div className="mt-6 space-y-3 text-center">
              <p className="text-sm text-foreground/80">
                Kamu sudah masuk sebagai <strong>{user.email}</strong>.
              </p>
              <Button asChild className="w-full">
                {user.role === "admin" ? <Link to="/admin">Buka Admin Dashboard</Link> : <Link to="/menu">Lihat Our Menu</Link>}
              </Button>
              <Button variant="outline" className="w-full" onClick={() => void signOut()}>
                Logout
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-6 flex rounded-full bg-muted p-1" role="tablist">
                <button type="button" role="tab" aria-selected={mode === "login"} className={tab(mode === "login")} onClick={() => setMode("login")}>
                  Login
                </button>
                <button type="button" role="tab" aria-selected={mode === "register"} className={tab(mode === "register")} onClick={() => setMode("register")}>
                  Register
                </button>
              </div>
              {notice && <p className="mt-4 rounded-2xl bg-accent p-3 text-sm text-accent-foreground">{notice}</p>}
              <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-4">
                {mode === "register" && (
                  <>
                    <label className="block text-sm font-bold">
                      Nama lengkap
                      <input className="field mt-1.5 font-normal" required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                    </label>
                    <label className="block text-sm font-bold">
                      Nomor telepon
                      <input className="field mt-1.5 font-normal" type="tel" required pattern="\+?[0-9]{8,15}" title="8-15 angka" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                    </label>
                  </>
                )}
                <label className="block text-sm font-bold">
                  Email
                  <input className="field mt-1.5 font-normal" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </label>
                <label className="block text-sm font-bold">
                  Password
                  <input className="field mt-1.5 font-normal" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} />
                </label>
                <Button type="submit" size="lg" className="w-full" disabled={busy}>
                  {busy ? "Memproses..." : mode === "login" ? "Login" : "Buat Akun"}
                </Button>
              </form>
              {mode === "login" && (
                <div className="mt-5 rounded-2xl border border-dashed border-secondary p-3 text-center text-sm">
                  <p className="text-muted-foreground">Ingin mencoba dulu?</p>
                  <button
                    type="button"
                    className="mt-1 cursor-pointer font-bold text-primary underline-offset-4 hover:underline"
                    onClick={() => {
                      setEmail("client@cakeberry.com");
                      setPassword("Cakeberry-Client-2026");
                    }}
                  >
                    Isi akun demo client
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
