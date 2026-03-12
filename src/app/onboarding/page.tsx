"use client";

import { useState } from "react";
import { useOnboardingStore } from "@/hooks/use-onboarding-store";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Step1BasicInfo } from "@/components/features/onboarding/step-1-basic-info";
import { Step2Lifestyle } from "@/components/features/onboarding/step-2-lifestyle";
import { Step3Preferences } from "@/components/features/onboarding/step-3-preferences";
import { Step4Photo } from "@/components/features/onboarding/step-4-photo";
import { Step5Wardrobe } from "@/components/features/onboarding/step-5-wardrobe";

const stepLabels = ["Basics", "Lifestyle", "Style", "Photo", "Wardrobe"];

export default function OnboardingPage() {
  const { currentStep } = useOnboardingStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <div>
      <ProgressBar
        currentStep={currentStep}
        totalSteps={5}
        labels={stepLabels}
      />

      <div className="mt-8 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
        {currentStep === 1 && (
          <Step1BasicInfo isSubmitting={isSubmitting} setIsSubmitting={setIsSubmitting} />
        )}
        {currentStep === 2 && <Step2Lifestyle />}
        {currentStep === 3 && <Step3Preferences />}
        {currentStep === 4 && (
          <Step4Photo isSubmitting={isSubmitting} setIsSubmitting={setIsSubmitting} />
        )}
        {currentStep === 5 && (
          <Step5Wardrobe isSubmitting={isSubmitting} setIsSubmitting={setIsSubmitting} />
        )}
      </div>
    </div>
  );
}
