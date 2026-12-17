import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function fetchCatalog() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const supabasePublic = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const [categories, products] = await Promise.all([
    supabasePublic.from("categories").select("id, name").order("name"),
    supabasePublic
      .from("products")
      .select("id, name, description, price, image_url, stock, is_best_seller, category_id")
      .order("created_at")
      .order("id"),
  ]);
  if (categories.error || products.error) {
    console.error(categories.error ?? products.error);
    throw new Error("Katalog tidak dapat dimuat");
  }
  return { categories: categories.data, products: products.data };
}
