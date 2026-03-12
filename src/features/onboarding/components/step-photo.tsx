"use client";

import { useState, useCallback } from "react";
import { useOnboardingStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { fileToBase64 } from "@/lib/utils";
import type { PhotoAnalysisResult } from "@/types";

export function StepPhoto({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { data, updateData } = useOnboardingStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PhotoAnalysisResult | null>(data.photoAnalysis);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError("Photo must be under 10MB");
      return;
    }

    setError(null);
    setPreview(URL.createObjectURL(file));
    updateData({ photoFile: file });

    // Auto-analyze
    setAnalyzing(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch("/api/onboarding/analyze-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64, gender: data.gender }),
      });

      const result = await res.json();
      if (result.success) {
        setAnalysis(result.data);
        updateData({ photoAnalysis: result.data });
      } else {
        setError(result.error || "Analysis failed. You can skip this step.");
      }
    } catch {
      setError("Analysis failed. You can skip this step and add a photo later.");
    } finally {
      setAnalyzing(false);
    }
  }, [data.gender, updateData]);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Photo analysis</h2>
        <p className="mt-2 text-gray-500">
          Upload a full-body photo for personalized body type and color analysis.
        </p>
      </div>

      {/* Upload area */}
      <div className="relative">
        {preview ? (
          <div className="relative rounded-xl overflow-hidden bg-gray-100">
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-80 object-contain"
            />
            {analyzing && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="h-8 w-8 mx-auto mb-2 animate-spin rounded-full border-3 border-white border-t-transparent" />
                  <p className="text-sm font-medium">Analyzing your photo...</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full h-64 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 cursor-pointer hover:border-violet-400 hover:bg-violet-50 transition-colors">
            <svg className="h-12 w-12 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
            </svg>
            <p className="text-sm font-medium text-gray-600">Click to upload a photo</p>
            <p className="text-xs text-gray-400 mt-1">Full-body photo recommended. Max 10MB.</p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      {/* Analysis results */}
      {analysis && (
        <div className="rounded-xl bg-violet-50 p-4 space-y-3">
          <h3 className="font-semibold text-violet-900">Analysis Results</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-violet-600 font-medium">Body Type</p>
              <p className="text-violet-900 capitalize">{analysis.bodyType}</p>
            </div>
            <div>
              <p className="text-violet-600 font-medium">Skin Tone</p>
              <p className="text-violet-900 capitalize">{analysis.skinTone}</p>
            </div>
          </div>
          <div>
            <p className="text-violet-600 font-medium text-sm">Recommended Colors</p>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {analysis.colorRecommendations.map((color) => (
                <span
                  key={color}
                  className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-violet-700 border border-violet-200"
                >
                  {color}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-violet-600 font-medium text-sm">Style Notes</p>
            <ul className="mt-1 space-y-1">
              {analysis.styleNotes.map((note, i) => (
                <li key={i} className="text-xs text-violet-800">• {note}</li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-violet-500">
            Confidence: {Math.round(analysis.confidence * 100)}%
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button onClick={onNext} className="flex-1" size="lg">
          {analysis ? "Continue" : "Skip for now"}
        </Button>
      </div>
    </div>
  );
}
