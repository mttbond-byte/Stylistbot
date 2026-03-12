"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useOnboardingStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  gender: z.enum(["female", "male", "non-binary"]),
  age: z.number().min(13, "Must be at least 13").max(120),
});

type FormData = z.infer<typeof schema>;

export function StepBasics({ onNext }: { onNext: () => void }) {
  const { data, updateData } = useOnboardingStore();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: data.name,
      gender: data.gender,
      age: data.age || 25,
    },
  });

  function onSubmit(values: FormData) {
    updateData(values);
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Let&apos;s get to know you</h2>
        <p className="mt-2 text-gray-500">We&apos;ll use this to personalize your style recommendations.</p>
      </div>

      <Input
        id="name"
        label="Your name"
        placeholder="Enter your name"
        error={errors.name?.message}
        {...register("name")}
      />

      <Select
        id="gender"
        label="Gender presentation"
        options={[
          { value: "female", label: "Female" },
          { value: "male", label: "Male" },
          { value: "non-binary", label: "Non-binary" },
        ]}
        error={errors.gender?.message}
        {...register("gender")}
      />

      <Input
        id="age"
        label="Age"
        type="number"
        min={13}
        max={120}
        error={errors.age?.message}
        {...register("age", { valueAsNumber: true })}
      />

      <Button type="submit" className="w-full" size="lg">
        Continue
      </Button>
    </form>
  );
}
