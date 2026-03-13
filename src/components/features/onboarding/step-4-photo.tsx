"use client";

import { useState, useRef } from "react";
import { useOnboardingStore } from "@/hooks/use-onboarding-store";
import { Button } from "@/components/ui/button";
import type { PhotoAnalysisResult } from "@/types/api";

interface Step4Props {
  isSubmitting: boolean;
  setIsSubmitting: (v: boolean) => void;
}

export function Step4Photo({ isSubmitting, setIsSubmitting }: Step4Props) {
  const { data, updateData, nextStep, prevStep, userId } = useOnboardingStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PhotoAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be under 10MB");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!preview || !userId) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/users/${userId}/photo-analysis`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: preview }),
      });

      const result = await response.json();
      if (result.success) {
        setAnalysis(result.data);
        updateData({
          photoUrl: preview,
          bodyType: result.data.bodyType.classification,
          skinTone: result.data.skinTone.undertone,
          colorSeason: result.data.skinTone.season,
          analysisComplete: true,
        });
      } else {
        setError(result.error?.message || "Analysis failed. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Photo Analysis</h2>
        <p className="mt-1 text-gray-500">
          Upload a full-body photo and our AI will analyze your body type, skin
          tone, and color season to personalize your recommendations.
        </p>
      </div>

      {/* Upload area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-brand-400 transition-colors"
      >
        {preview ? (
          <div className="flex flex-col items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Your uploaded photo"
              className="max-h-64 rounded-xl object-cover"
            />
            <p className="text-sm text-gray-500">Click to change photo</p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-4xl text-gray-300">+</div>
            <p className="text-sm font-medium text-gray-700">
              Click to upload a full-body photo
            </p>
            <p className="text-xs text-gray-400">
              JPG, PNG up to 10MB. Your photo is private and secure.
            </p>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          aria-label="Upload photo"
        />
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 text-sm rounded-xl p-3">
          {error}
        </div>
      )}

      {/* Analysis Results */}
      {analysis && (
        <div className="bg-brand-50 rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-gray-900">Your Analysis Results</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">
                Body Type
              </div>
              <div className="font-medium text-gray-900 capitalize">
                {analysis.bodyType.classification}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                {Math.round(analysis.bodyType.confidence * 100)}% confidence
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">
                Color Season
              </div>
              <div className="font-medium text-gray-900 capitalize">
                {analysis.skinTone.season}
              </div>
              <div className="text-xs text-gray-500 mt-0.5 capitalize">
                {analysis.skinTone.undertone} undertone
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
              Your Best Colors
            </div>
            <div className="flex flex-wrap gap-1.5">
              {analysis.skinTone.bestColors.map((color) => (
                <span
                  key={color}
                  className="px-2 py-1 bg-white rounded-full text-xs text-gray-700 border border-gray-200"
                >
                  {color}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
              Style Tips
            </div>
            <ul className="space-y-1">
              {analysis.recommendations.highlights.map((tip) => (
                <li key={tip} className="text-sm text-gray-700">
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <Button variant="outline" size="lg" onClick={prevStep}>
          Back
        </Button>
        {!analysis ? (
          <Button
            size="lg"
            className="flex-1"
            onClick={handleAnalyze}
            disabled={!preview || isSubmitting}
          >
            {isSubmitting ? "Analyzing your photo..." : "Analyze Photo"}
          </Button>
        ) : (
          <Button size="lg" className="flex-1" onClick={nextStep}>
            Continue
          </Button>
        )}
      </div>

      {!preview && (
        <button
          onClick={nextStep}
          className="w-full text-center text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          Skip for now
        </button>
      )}
    </div>
  );
}
