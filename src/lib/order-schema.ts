import { z } from "zod";
import {
  DECORATIONS,
  FLAVORS,
  FROSTING_COLORS,
  FROSTING_TYPES,
  MESSAGE_MAX,
  SHAPES,
  SIZES,
  TOPPINGS,
} from "./custom-cake";

export const PAYMENT_METHODS = ["Cash", "Transfer Bank", "QRIS"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "In Progress",
  "Ready",
  "Completed",
  "Cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const customCakeSchema = z.object({
  shape: z.enum(SHAPES),
  size: z.enum(SIZES),
  flavor: z.enum(FLAVORS),
  frostingColor: z.enum(FROSTING_COLORS),
  frostingType: z.enum(FROSTING_TYPES),
  toppings: z.array(z.enum(TOPPINGS)).max(TOPPINGS.length),
  message: z.string().max(MESSAGE_MAX),
  decorations: z.array(z.enum(DECORATIONS)).max(DECORATIONS.length),
});

const quantity = z.number().int().min(1).max(50);

export const orderInputSchema = z.object({
  items: z
    .array(
      z.discriminatedUnion("kind", [
        z.object({ kind: z.literal("product"), productId: z.string().uuid(), quantity }),
        z.object({ kind: z.literal("custom"), config: customCakeSchema, quantity }),
      ]),
    )
    .min(1)
    .max(30),
  recipientName: z.string().trim().min(2).max(100),
  whatsapp: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{8,15}$/),
  address: z.string().trim().min(5).max(300),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  deliveryTime: z.string().regex(/^\d{2}:\d{2}$/),
  notes: z.string().trim().max(500),
  paymentMethod: z.enum(PAYMENT_METHODS),
});

export type OrderInput = z.infer<typeof orderInputSchema>;
