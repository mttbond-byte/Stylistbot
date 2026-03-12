"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OnboardingCompletePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-violet-50 to-white px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-6 h-16 w-16 rounded-2xl bg-green-100 flex items-center justify-center">
          <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-gray-900">You&apos;re all set!</h1>
        <p className="mt-3 text-gray-500 text-lg">
          Your style profile is ready. Let&apos;s build your wardrobe and start generating
          personalized outfits.
        </p>

        <div className="mt-8 space-y-3">
          <Link href="/dashboard">
            <Button size="lg" className="w-full">
              Go to Dashboard
            </Button>
          </Link>
          <Link href="/wardrobe">
            <Button variant="outline" size="lg" className="w-full">
              Add Wardrobe Items
            </Button>
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-violet-600">1</div>
            <p className="text-xs text-gray-500 mt-1">Add your clothes</p>
          </div>
          <div>
            <div className="text-2xl font-bold text-violet-600">2</div>
            <p className="text-xs text-gray-500 mt-1">Get styled daily</p>
          </div>
          <div>
            <div className="text-2xl font-bold text-violet-600">3</div>
            <p className="text-xs text-gray-500 mt-1">Rate & improve</p>
          </div>
        </div>
      </div>
    </div>
  );
}
