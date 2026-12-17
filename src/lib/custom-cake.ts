// Custom cake options and prices: the single source of truth for the studio UI and the server.
export const SHAPES = ["Round", "Heart", "Square"] as const;
export const SIZES = ["Small", "Medium", "Large"] as const;
export const FLAVORS = ["Chocolate", "Vanilla", "Strawberry", "Red Velvet", "Matcha"] as const;
export const FROSTING_COLORS = ["Pink", "Purple", "White", "Blue", "Cream"] as const;
export const FROSTING_TYPES = ["Buttercream", "Whipped Cream", "Cream Cheese"] as const;
export const TOPPINGS = ["Strawberry", "Cherry", "Oreo", "Chocolate", "Sprinkle"] as const;
export const DECORATIONS = ["Ribbon", "Flower", "Pearl", "Character"] as const;
export const MESSAGE_MAX = 30;

export type Shape = (typeof SHAPES)[number];
export type Size = (typeof SIZES)[number];
export type Flavor = (typeof FLAVORS)[number];
export type FrostingColor = (typeof FROSTING_COLORS)[number];
export type FrostingType = (typeof FROSTING_TYPES)[number];
export type Topping = (typeof TOPPINGS)[number];
export type Decoration = (typeof DECORATIONS)[number];

export interface CustomCakeConfig {
  shape: Shape;
  size: Size;
  flavor: Flavor;
  frostingColor: FrostingColor;
  frostingType: FrostingType;
  toppings: Topping[];
  message: string;
  decorations: Decoration[];
}

export const DEFAULT_CAKE: CustomCakeConfig = {
  shape: "Round",
  size: "Medium",
  flavor: "Vanilla",
  frostingColor: "Purple",
  frostingType: "Buttercream",
  toppings: ["Strawberry"],
  message: "",
  decorations: [],
};

export const PRICES = {
  size: { Small: 85000, Medium: 135000, Large: 185000 } satisfies Record<Size, number>,
  shape: { Round: 0, Heart: 15000, Square: 10000 } satisfies Record<Shape, number>,
  flavor: {
    Chocolate: 0,
    Vanilla: 0,
    Strawberry: 5000,
    "Red Velvet": 10000,
    Matcha: 10000,
  } satisfies Record<Flavor, number>,
  frostingType: {
    Buttercream: 0,
    "Whipped Cream": 5000,
    "Cream Cheese": 15000,
  } satisfies Record<FrostingType, number>,
  topping: {
    Strawberry: 10000,
    Cherry: 8000,
    Oreo: 7000,
    Chocolate: 7000,
    Sprinkle: 5000,
  } satisfies Record<Topping, number>,
  decoration: {
    Ribbon: 5000,
    Flower: 12000,
    Pearl: 8000,
    Character: 20000,
  } satisfies Record<Decoration, number>,
  message: 5000,
} as const;

export function customCakePrice(c: CustomCakeConfig): number {
  let total = PRICES.size[c.size] + PRICES.shape[c.shape] + PRICES.flavor[c.flavor];
  total += PRICES.frostingType[c.frostingType];
  for (const t of new Set(c.toppings)) total += PRICES.topping[t];
  for (const d of new Set(c.decorations)) total += PRICES.decoration[d];
  if (c.message.trim().length > 0) total += PRICES.message;
  return total;
}

export function describeCake(c: CustomCakeConfig): string {
  return `${c.size} ${c.shape} · ${c.flavor} · ${c.frostingColor} ${c.frostingType}`;
}
