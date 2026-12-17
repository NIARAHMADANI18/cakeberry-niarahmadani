import { describe, expect, it } from "vitest";
import { cartTotal, type CartItem } from "@/lib/cart";
import { customCakePrice, DEFAULT_CAKE, type CustomCakeConfig } from "@/lib/custom-cake";

const base: CustomCakeConfig = {
  ...DEFAULT_CAKE,
  shape: "Round",
  size: "Small",
  flavor: "Vanilla",
  frostingType: "Buttercream",
  toppings: [],
  decorations: [],
  message: "",
};

describe("custom cake price", () => {
  it("starts from the size price", () => {
    expect(customCakePrice(base)).toBe(85000);
    expect(customCakePrice({ ...base, size: "Large" })).toBe(185000);
  });

  it("adds shape, flavor, frosting, toppings, decorations and message", () => {
    const cake: CustomCakeConfig = {
      ...base,
      size: "Medium",
      shape: "Heart",
      flavor: "Strawberry",
      toppings: ["Strawberry", "Cherry"],
      decorations: ["Ribbon"],
      message: "Happy Birthday Mama",
    };
    // 135000 + 15000 + 5000 + 0 + 10000 + 8000 + 5000 + 5000
    expect(customCakePrice(cake)).toBe(183000);
  });

  it("charges a repeated topping once and ignores a blank message", () => {
    expect(customCakePrice({ ...base, toppings: ["Oreo", "Oreo"], message: "   " })).toBe(92000);
  });
});

describe("cart total", () => {
  it("multiplies each price by its quantity", () => {
    const items: CartItem[] = [
      { key: "a", kind: "product", productId: "1", name: "Berry", price: 85000, image: "", quantity: 2 },
      { key: "b", kind: "custom", config: base, quantity: 1 },
    ];
    expect(cartTotal(items)).toBe(255000);
  });
});
