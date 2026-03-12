"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { WardrobeCategories, Seasons, Occasions } from "@/types/wardrobe";
import type { WardrobeItem } from "@/types/wardrobe";

export default function WardrobePage() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState<string>("all");

  const userId =
    typeof window !== "undefined"
      ? localStorage.getItem("stylistbot_userId")
      : null;

  const fetchItems = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/users/${userId}/wardrobe`);
      const data = await res.json();
      if (data.success) setItems(data.data);
    } catch (error) {
      console.error("Failed to fetch wardrobe:", error);
    }
  };

  const filteredItems =
    filter === "all" ? items : items.filter((i) => i.category === filter);

  const categoryCounts = items.reduce(
    (acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Wardrobe</h1>
          <p className="mt-1 text-gray-500">{items.length} items</p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          {showAddForm ? "Cancel" : "Add Item"}
        </Button>
      </div>

      {/* Category filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 rounded-full text-sm ${
            filter === "all"
              ? "bg-brand-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          } transition-colors`}
        >
          All ({items.length})
        </button>
        {WardrobeCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-sm capitalize ${
              filter === cat
                ? "bg-brand-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            } transition-colors`}
          >
            {cat} ({categoryCounts[cat] || 0})
          </button>
        ))}
      </div>

      {/* Add form */}
      {showAddForm && <AddItemForm userId={userId} onAdded={() => { setShowAddForm(false); fetchItems(); }} />}

      {/* Items grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-gray-100 p-4 space-y-2"
            >
              {item.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full aspect-square object-cover rounded-lg"
                />
              )}
              <div className="text-sm font-medium text-gray-900">
                {item.name}
              </div>
              <div className="flex gap-1 flex-wrap">
                <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600 capitalize">
                  {item.category}
                </span>
                <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600">
                  {item.color}
                </span>
              </div>
              <div className="text-xs text-gray-400">
                Worn {item.wearCount} times
                {item.lastWorn && ` - Last: ${item.lastWorn}`}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Your wardrobe is empty
          </h2>
          <p className="text-gray-500 mb-4">
            Start adding items to get personalized outfit recommendations.
          </p>
          <Button onClick={() => setShowAddForm(true)}>Add Your First Item</Button>
        </div>
      )}

      {/* Load button for initial fetch */}
      {items.length === 0 && userId && (
        <div className="text-center">
          <Button variant="outline" onClick={fetchItems}>
            Load Wardrobe
          </Button>
        </div>
      )}
    </div>
  );
}

function AddItemForm({
  userId,
  onAdded,
}: {
  userId: string | null;
  onAdded: () => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [color, setColor] = useState("");
  const [season, setSeason] = useState<string[]>(["spring", "summer", "autumn", "winter"]);
  const [occasion, setOccasion] = useState<string[]>(["casual"]);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !name || !category || !color) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/users/${userId}/wardrobe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, color, season, occasion }),
      });
      const data = await res.json();
      if (data.success) onAdded();
    } catch (error) {
      console.error("Failed to add item:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-gray-100 p-6 space-y-4"
    >
      <h3 className="font-semibold text-gray-900">Add Wardrobe Item</h3>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Item name"
          placeholder="e.g. Navy blazer"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Select
          label="Category"
          placeholder="Select..."
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={WardrobeCategories.map((c) => ({
            value: c,
            label: c.charAt(0).toUpperCase() + c.slice(1),
          }))}
        />
        <Input
          label="Color"
          placeholder="e.g. Navy blue"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
      </div>
      <div className="flex gap-3">
        <Button type="submit" disabled={saving || !name || !category || !color}>
          {saving ? "Adding..." : "Add Item"}
        </Button>
      </div>
    </form>
  );
}
