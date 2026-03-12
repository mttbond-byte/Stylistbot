"use client";

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Outfit History</h1>
        <p className="mt-1 text-gray-500">
          Track your outfits, ratings, and style evolution over time.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          No outfit history yet
        </h2>
        <p className="text-gray-500">
          Start getting daily outfit recommendations to build your history. Your
          ratings and feedback help our AI learn your preferences.
        </p>
      </div>
    </div>
  );
}
