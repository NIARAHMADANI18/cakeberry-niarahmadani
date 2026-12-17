import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { RouteError, RouteNotFound } from "@/components/route-error";
import { PageHeader } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_client/profile")({
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery(context.auth.id)),
  head: () => ({
    meta: [
      { title: "My Profile — CAKEBERRY" },
      { name: "description", content: "Kelola nama, email, nomor telepon, dan alamat akun CAKEBERRY kamu." },
      { property: "og:title", content: "My Profile — CAKEBERRY" },
      { property: "og:description", content: "Kelola profil akun CAKEBERRY kamu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ProfilePage() {
  const { auth } = Route.useRouteContext();
  const { data: profile } = useSuspenseQuery(profileQuery(auth.id));
  const queryClient = useQueryClient();
  const signOut = useSignOut();
  const [fullName, setFullName] = useState(profile.full_name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);

  const save = useMutation({
    mutationFn: async () => {
      const nextEmail = email.trim().toLowerCase();
      if (nextEmail !== profile.email.toLowerCase()) {
        const { error } = await supabase.auth.updateUser({ email: nextEmail });
        if (error) throw new Error("Email tidak dapat diubah. Mungkin sudah dipakai akun lain.");
      }
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim(), email: nextEmail, phone: phone.trim(), address: address.trim() })
        .eq("id", auth.id);
      if (error) throw new Error("Profil tidak dapat disimpan. Coba lagi.");
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", auth.id] });
      await queryClient.invalidateQueries({ queryKey: ["auth"] });
      toast.success("Profil berhasil disimpan");
    },
    onError: (e) => toast.error(e.message),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate();
  };

  return (
    <>
      <PageHeader title="My Profile" subtitle="Data ini dipakai untuk mengisi detail pesananmu." />
      <div className="mx-auto max-w-xl px-4">
        <form onSubmit={submit} className="space-y-4 rounded-3xl bg-card p-6 shadow-card">
          <div className="flex items-center gap-4">
            <span className="flex size-16 items-center justify-center rounded-full bg-gradient-primary font-heading text-2xl font-bold text-primary-foreground">
              {(profile.full_name || profile.email).charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate font-heading text-lg font-bold text-foreground">{profile.full_name || "Pelanggan Cakeberry"}</p>
              <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
            </div>
          </div>
          <label className="block text-sm font-bold">
            Nama
            <input className="field mt-1.5 font-normal" required minLength={2} maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </label>
          <label className="block text-sm font-bold">
            Email
            <input className="field mt-1.5 font-normal" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block text-sm font-bold">
            Nomor telepon
            <input className="field mt-1.5 font-normal" type="tel" pattern="\+?[0-9]{8,15}" title="8-15 angka" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <label className="block text-sm font-bold">
            Alamat
            <textarea className="field mt-1.5 font-normal" rows={3} maxLength={300} value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" disabled={save.isPending}>{save.isPending ? "Menyimpan..." : "Simpan Perubahan"}</Button>
            <Button type="button" variant="outline" onClick={() => void signOut()}>
              <LogOut /> Logout
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
