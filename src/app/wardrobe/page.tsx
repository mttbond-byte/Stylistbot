"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Navigation } from "@/components/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { WardrobeItem, ClothingCategory } from "@/types";

const DEMO_USER_ID = "demo";

const categories: { value: ClothingCategory; label: string }[] = [
  { value: "tops", label: "Tops" },
  { value: "bottoms", label: "Bottoms" },
  { value: "dresses", label: "Dresses" },
  { value: "outerwear", label: "Outerwear" },
  { value: "shoes", label: "Shoes" },
  { value: "accessories", label: "Accessories" },
  { value: "activewear", label: "Activewear" },
  { value: "formal", label: "Formal" },
];

const addItemSchema = z.object({
  name: z.string().min(1, "Name required"),
  category: z.string().min(1),
  color: z.string().min(1, "Color required"),
  brand: z.string().optional(),
});

type AddItemForm = z.infer<typeof addItemSchema>;

export default function WardrobePage() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AddItemForm>({
    resolver: zodResolver(addItemSchema),
    defaultValues: { category: "tops" },
  });

  useEffect(() => {
    fetch(`/api/wardrobe?userId=${DEMO_USER_ID}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setItems(data.data);
      })
      .catch(() => {});
  }, []);

  async function onAddItem(values: AddItemForm) {
    setAdding(true);
    try {
      const res = await fetch("/api/wardrobe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: DEMO_USER_ID,
          name: values.name,
          category: values.category,
          color: values.color,
          brand: values.brand || "",
          imageUrl: null,
          seasons: ["spring", "summer", "fall", "winter"],
          occasions: ["casual"],
          lastWorn: null,
          favorite: false,
          notes: "",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setItems((prev) => [...prev, data.data]);
        reset();
        setShowAdd(false);
      }
    } catch {
      // Handle error
    } finally {
      setAdding(false);
    }
  }

  async function toggleFavorite(item: WardrobeItem) {
    try {
      await fetch("/api/wardrobe", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, favorite: !item.favorite }),
      });
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, favorite: !i.favorite } : i
        )
      );
    } catch {
      // Handle error
    }
  }

  async function removeItem(id: string) {
    try {
      await fetch(`/api/wardrobe?id=${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      // Handle error
    }
  }

  const filtered = filter === "all"
    ? items
    : items.filter((i) => i.category === filter);

  const categoryCount = (cat: string) =>
    cat === "all" ? items.length : items.filter((i) => i.category === cat).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Navigation />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Wardrobe</h1>
              <p className="text-gray-500 mt-1">{items.length} items</p>
            </div>
            <Button onClick={() => setShowAdd(!showAdd)}>
              {showAdd ? "Cancel" : "Add Item"}
            </Button>
          </div>

          {/* Add item form */}
          {showAdd && (
            <Card className="mb-6">
              <CardContent className="py-4">
                <form onSubmit={handleSubmit(onAddItem)} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    id="name"
                    placeholder="Item name"
                    error={errors.name?.message}
                    {...register("name")}
                  />
                  <Select
                    id="category"
                    options={categories}
                    {...register("category")}
                  />
                  <Input
                    id="color"
                    placeholder="Color"
                    error={errors.color?.message}
                    {...register("color")}
                  />
                  <div className="flex gap-2">
                    <Input
                      id="brand"
                      placeholder="Brand (optional)"
                      {...register("brand")}
                    />
                    <Button type="submit" loading={adding}>Add</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Category filter */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            <button
              onClick={() => setFilter("all")}
              className={cn(
                "px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                filter === "all"
                  ? "bg-violet-100 text-violet-700"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
            >
              All ({categoryCount("all")})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setFilter(cat.value)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  filter === cat.value
                    ? "bg-violet-100 text-violet-700"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                )}
              >
                {cat.label} ({categoryCount(cat.value)})
              </button>
            ))}
          </div>

          {/* Items grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((item) => (
                <Card key={item.id} className="group relative overflow-hidden">
                  <CardContent className="p-4">
                    <div className="h-24 rounded-lg bg-gray-100 mb-3 flex items-center justify-center">
                      <span className="text-3xl text-gray-300">
                        {item.category === "tops" && "👕"}
                        {item.category === "bottoms" && "👖"}
                        {item.category === "dresses" && "👗"}
                        {item.category === "outerwear" && "🧥"}
                        {item.category === "shoes" && "👟"}
                        {item.category === "accessories" && "👜"}
                        {item.category === "activewear" && "🏃"}
                        {item.category === "formal" && "🤵"}
                      </span>
                    </div>
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge>{item.color}</Badge>
                      {item.brand && (
                        <span className="text-xs text-gray-400 truncate">{item.brand}</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <button
                        onClick={() => toggleFavorite(item)}
                        className="text-lg"
                      >
                        {item.favorite ? "❤️" : "🤍"}
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Remove
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="text-4xl mb-4">👗</div>
              <h2 className="text-lg font-semibold text-gray-900">No items yet</h2>
              <p className="text-gray-500 mt-1 mb-4">Start adding your clothes to build your wardrobe</p>
              <Button onClick={() => setShowAdd(true)}>Add Your First Item</Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
