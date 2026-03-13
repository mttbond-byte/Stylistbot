import { describe, it, expect } from "vitest";
import { CreateWardrobeItemSchema } from "./wardrobe";

describe("CreateWardrobeItemSchema", () => {
  it("validates a valid wardrobe item", () => {
    const result = CreateWardrobeItemSchema.safeParse({
      name: "Navy Blazer",
      category: "outerwear",
      color: "navy",
      season: ["autumn", "winter"],
      occasion: ["work", "formal"],
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing name", () => {
    const result = CreateWardrobeItemSchema.safeParse({
      category: "tops",
      color: "white",
      season: ["spring"],
      occasion: ["casual"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid category", () => {
    const result = CreateWardrobeItemSchema.safeParse({
      name: "Test",
      category: "hats",
      color: "black",
      season: ["spring"],
      occasion: ["casual"],
    });
    expect(result.success).toBe(false);
  });

  it("requires at least one season", () => {
    const result = CreateWardrobeItemSchema.safeParse({
      name: "Test",
      category: "tops",
      color: "white",
      season: [],
      occasion: ["casual"],
    });
    expect(result.success).toBe(false);
  });

  it("requires at least one occasion", () => {
    const result = CreateWardrobeItemSchema.safeParse({
      name: "Test",
      category: "tops",
      color: "white",
      season: ["spring"],
      occasion: [],
    });
    expect(result.success).toBe(false);
  });

  it("allows optional fields", () => {
    const result = CreateWardrobeItemSchema.safeParse({
      name: "Basic Tee",
      category: "tops",
      color: "black",
      season: ["spring", "summer", "autumn", "winter"],
      occasion: ["casual", "lounge"],
      subcategory: "t-shirt",
      pattern: "solid",
      notes: "Favorite shirt",
    });
    expect(result.success).toBe(true);
  });
});
