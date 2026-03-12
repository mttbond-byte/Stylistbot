"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useOnboardingStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const schema = z.object({
  height: z.string().min(1, "Please enter your height"),
  weight: z.string().min(1, "Please enter your weight"),
});

type FormData = z.infer<typeof schema>;

export function StepBody({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { data, updateData } = useOnboardingStore();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      height: data.height,
      weight: data.weight,
    },
  });

  function onSubmit(values: FormData) {
    updateData(values);
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Body measurements</h2>
        <p className="mt-2 text-gray-500">This helps us recommend the best fits and silhouettes for you.</p>
      </div>

      <Input
        id="height"
        label="Height"
        placeholder="e.g., 5'7&quot; or 170cm"
        error={errors.height?.message}
        {...register("height")}
      />

      <Input
        id="weight"
        label="Weight (optional but helps with fit)"
        placeholder="e.g., 140 lbs or 64 kg"
        error={errors.weight?.message}
        {...register("weight")}
      />

      <div className="rounded-lg bg-violet-50 p-4 text-sm text-violet-700">
        <p className="font-medium">Privacy note</p>
        <p className="mt-1 text-violet-600">
          Your measurements are only used for style recommendations and are never shared.
        </p>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button type="submit" className="flex-1" size="lg">
          Continue
        </Button>
      </div>
    </form>
  );
}
