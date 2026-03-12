"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOnboardingStore } from "@/lib/store";
import { Progress } from "@/components/ui/progress";
import { StepBasics } from "@/features/onboarding/components/step-basics";
import { StepBody } from "@/features/onboarding/components/step-body";
import { StepLifestyle } from "@/features/onboarding/components/step-lifestyle";
import { StepPhoto } from "@/features/onboarding/components/step-photo";
import { StepBudget } from "@/features/onboarding/components/step-budget";

const TOTAL_STEPS = 5;

export default function OnboardingPage() {
  const router = useRouter();
  const { data, setStep } = useOnboardingStore();
  const [currentStep, setCurrentStep] = useState(data.step);
  const [, setSubmitting] = useState(false);

  function goTo(step: number) {
    setCurrentStep(step);
    setStep(step);
  }

  async function handleComplete() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (result.success) {
        router.push("/onboarding/complete");
      }
    } catch (error) {
      console.error("Onboarding failed:", error);
    } finally {
      setSubmitting(false);
    }
  }

  const stepLabels = ["Basics", "Body", "Lifestyle", "Photo", "Budget"];

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white">
      <div className="mx-auto max-w-lg px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 mb-3">
            <span className="text-white font-bold">S</span>
          </div>
          <h1 className="text-sm font-medium text-violet-600">StylistBot</h1>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {stepLabels.map((label, i) => (
              <span
                key={label}
                className={`text-xs font-medium ${
                  i + 1 <= currentStep ? "text-violet-600" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            ))}
          </div>
          <Progress value={currentStep} max={TOTAL_STEPS} />
        </div>

        {/* Steps */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
          {currentStep === 1 && (
            <StepBasics onNext={() => goTo(2)} />
          )}
          {currentStep === 2 && (
            <StepBody onNext={() => goTo(3)} onBack={() => goTo(1)} />
          )}
          {currentStep === 3 && (
            <StepLifestyle onNext={() => goTo(4)} onBack={() => goTo(2)} />
          )}
          {currentStep === 4 && (
            <StepPhoto onNext={() => goTo(5)} onBack={() => goTo(3)} />
          )}
          {currentStep === 5 && (
            <StepBudget
              onNext={handleComplete}
              onBack={() => goTo(4)}
            />
          )}
        </div>

        {/* Step indicator */}
        <p className="text-center text-xs text-gray-400 mt-4">
          Step {currentStep} of {TOTAL_STEPS}
        </p>
      </div>
    </div>
  );
}
