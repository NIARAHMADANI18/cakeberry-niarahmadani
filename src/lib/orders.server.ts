import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { customCakePrice, type CustomCakeConfig } from "./custom-cake";
import { todayWita } from "./format";
import type { OrderInput } from "./order-schema";

export type PlaceOrderResult = { ok: true; orderNumber: string } | { ok: false; error: string };

async function restoreStock(taken: { id: string; quantity: number }[]) {
  for (const t of taken) {
    const { data } = await supabaseAdmin.from("products").select("stock").eq("id", t.id).single();
    if (data)
      await supabaseAdmin
        .from("products")
        .update({ stock: data.stock + t.quantity })
        .eq("id", t.id);
  }
}

/** Creates an order for a verified user. Prices and stock come from the database, never the client. */
export async function createOrder(userId: string, input: OrderInput): Promise<PlaceOrderResult> {
  if (input.deliveryDate < todayWita())
    return { ok: false, error: "Tanggal pengambilan tidak boleh sebelum hari ini." };

  const wanted = new Map<string, number>();
  for (const item of input.items)
    if (item.kind === "product")
      wanted.set(item.productId, (wanted.get(item.productId) ?? 0) + item.quantity);

  const ids = [...wanted.keys()];
  const { data: products, error: productError } = ids.length
    ? await supabaseAdmin.from("products").select("id, name, price, stock, image_url").in("id", ids)
    : { data: [], error: null };
  if (productError) return { ok: false, error: "Pesanan tidak dapat diproses. Coba lagi." };

  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  for (const [id, quantity] of wanted) {
    const p = byId.get(id);
    if (!p) return { ok: false, error: "Salah satu produk sudah tidak tersedia." };
    if (p.stock < quantity)
      return { ok: false, error: `Stok ${p.name} tinggal ${p.stock}. Kurangi jumlah pesanan.` };
  }

  const productLines = ids.map((id) => {
    const p = byId.get(id)!;
    return {
      product_id: p.id,
      product_name: p.name,
      unit_price: p.price,
      quantity: wanted.get(id)!,
      is_custom: false,
      image_url: p.image_url,
    };
  });
  const customLines: { config: CustomCakeConfig; unit_price: number; quantity: number }[] = [];
  for (const item of input.items)
    if (item.kind === "custom")
      customLines.push({
        config: item.config,
        unit_price: customCakePrice(item.config),
        quantity: item.quantity,
      });

  const total =
    productLines.reduce((s, l) => s + l.unit_price * l.quantity, 0) +
    customLines.reduce((s, l) => s + l.unit_price * l.quantity, 0);

  // Take stock first; the conditional update loses the race safely when stock ran out meanwhile.
  const taken: { id: string; quantity: number }[] = [];
  for (const line of productLines) {
    const current = byId.get(line.product_id)!;
    const { data } = await supabaseAdmin
      .from("products")
      .update({ stock: current.stock - line.quantity })
      .eq("id", line.product_id)
      .eq("stock", current.stock)
      .select("id");
    if (!data || data.length === 0) {
      await restoreStock(taken);
      return { ok: false, error: "Stok berubah saat pesanan dibuat. Silakan coba lagi." };
    }
    taken.push({ id: line.product_id, quantity: line.quantity });
  }

  const { data: order, error: orderError } = await supabaseAdmin
    .from("orders")
    .insert({
      user_id: userId,
      recipient_name: input.recipientName,
      whatsapp: input.whatsapp,
      address: input.address,
      delivery_date: input.deliveryDate,
      delivery_time: input.deliveryTime,
      notes: input.notes,
      payment_method: input.paymentMethod,
      total,
    })
    .select("id, order_number")
    .single();
  if (orderError || !order) {
    console.error(orderError);
    await restoreStock(taken);
    return { ok: false, error: "Pesanan tidak dapat disimpan. Coba lagi." };
  }

  const fail = async (e: unknown): Promise<PlaceOrderResult> => {
    console.error(e);
    await supabaseAdmin.from("orders").delete().eq("id", order.id);
    await restoreStock(taken);
    return { ok: false, error: "Pesanan tidak dapat disimpan. Coba lagi." };
  };

  if (productLines.length) {
    const { error } = await supabaseAdmin
      .from("order_items")
      .insert(productLines.map((l) => ({ ...l, order_id: order.id })));
    if (error) return fail(error);
  }
  for (const line of customLines) {
    const { data: item, error } = await supabaseAdmin
      .from("order_items")
      .insert({
        order_id: order.id,
        product_name: "Custom Cake",
        unit_price: line.unit_price,
        quantity: line.quantity,
        is_custom: true,
      })
      .select("id")
      .single();
    if (error || !item) return fail(error);
    const c = line.config;
    const { error: detailError } = await supabaseAdmin.from("custom_cake_details").insert({
      order_item_id: item.id,
      shape: c.shape,
      size: c.size,
      flavor: c.flavor,
      frosting_color: c.frostingColor,
      frosting_type: c.frostingType,
      toppings: [...new Set(c.toppings)],
      message: c.message.trim(),
      decorations: [...new Set(c.decorations)],
    });
    if (detailError) return fail(detailError);
  }

  return { ok: true, orderNumber: order.order_number };
}
