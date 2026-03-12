"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOnboardingStore } from "@/hooks/use-onboarding-store";
import { Button } from "@/components/ui/button";

interface Step5Props {
  isSubmitting: boolean;
  setIsSubmitting: (v: boolean) => void;
}

export function Step5Wardrobe({ isSubmitting, setIsSubmitting }: Step5Props) {
  const router = useRouter();
  const { prevStep, userId, data } = useOnboardingStore();
  const [photos, setPhotos] = useState<string[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPhotos((prev) => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleComplete = async () => {
    if (!userId) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/users/${userId}/onboarding/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wardrobePhotoCount: photos.length,
          userName: data.name,
          email: data.email,
        }),
      });

      const result = await response.json();
      if (result.success) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Wardrobe Snapshot</h2>
        <p className="mt-1 text-gray-500">
          Take a few photos of your wardrobe so we can catalog your items and
          start building outfits. You can always add more later.
        </p>
      </div>

      {/* Upload grid */}
      <div className="grid grid-cols-3 gap-3">
        {photos.map((photo, i) => (
          <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt={`Wardrobe photo ${i + 1}`}
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => removePhoto(i)}
              className="absolute top-1 right-1 w-6 h-6 bg-black/50 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              aria-label={`Remove photo ${i + 1}`}
            >
              x
            </button>
          </div>
        ))}
        <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-brand-400 transition-colors">
          <span className="text-2xl text-gray-300">+</span>
          <span className="text-xs text-gray-400 mt-1">Add photo</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            aria-label="Add wardrobe photos"
          />
        </label>
      </div>

      {photos.length > 0 && (
        <p className="text-sm text-gray-500">
          {photos.length} photo{photos.length !== 1 ? "s" : ""} added
        </p>
      )}

      <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600 space-y-2">
        <p className="font-medium text-gray-700">Tips for great wardrobe photos:</p>
        <ul className="list-disc list-inside space-y-1 text-gray-500">
          <li>Good lighting helps our AI identify colors accurately</li>
          <li>Lay items flat or photograph them on hangers</li>
          <li>Include a variety of categories (tops, bottoms, shoes)</li>
          <li>You can always add more items later from your dashboard</li>
        </ul>
      </div>

      <div className="flex gap-3 pt-4">
        <Button variant="outline" size="lg" onClick={prevStep}>
          Back
        </Button>
        <Button
          size="lg"
          className="flex-1"
          onClick={handleComplete}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Completing setup..." : "Complete Setup"}
        </Button>
      </div>

      {photos.length === 0 && (
        <button
          onClick={handleComplete}
          className="w-full text-center text-sm text-gray-400 hover:text-gray-600 transition-colors"
          disabled={isSubmitting}
        >
          Skip for now — I&apos;ll add items later
        </button>
      )}
    </div>
  );
}
