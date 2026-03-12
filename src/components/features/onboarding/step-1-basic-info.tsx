"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateUserSchema, type CreateUserInput, GenderOptions, AgeRangeOptions } from "@/types/user";
import { useOnboardingStore } from "@/hooks/use-onboarding-store";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface Step1Props {
  isSubmitting: boolean;
  setIsSubmitting: (v: boolean) => void;
}

export function Step1BasicInfo({ isSubmitting, setIsSubmitting }: Step1Props) {
  const { data, updateData, setUserId, nextStep } = useOnboardingStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(CreateUserSchema),
    defaultValues: {
      name: data.name,
      email: data.email,
      gender: data.gender as CreateUserInput["gender"] || undefined,
      ageRange: data.ageRange as CreateUserInput["ageRange"] || undefined,
      location: data.location,
    },
  });

  const onSubmit = async (formData: CreateUserInput) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (result.success) {
        updateData(formData);
        setUserId(result.data.id);
        nextStep();
      }
    } catch (error) {
      console.error("Failed to create user:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Welcome to StylistBot
        </h2>
        <p className="mt-1 text-gray-500">
          Let&apos;s get to know you. This takes about 5 minutes.
        </p>
      </div>

      <Input
        id="name"
        label="Your name"
        placeholder="Enter your name"
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        id="email"
        label="Email address"
        type="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <Select
        id="gender"
        label="Gender identity"
        placeholder="Select..."
        error={errors.gender?.message}
        options={GenderOptions.map((g) => ({
          value: g,
          label: g.charAt(0).toUpperCase() + g.slice(1).replace(/-/g, " "),
        }))}
        {...register("gender")}
      />

      <Select
        id="ageRange"
        label="Age range"
        placeholder="Select..."
        error={errors.ageRange?.message}
        options={AgeRangeOptions.map((a) => ({ value: a, label: a }))}
        {...register("ageRange")}
      />

      <Input
        id="location"
        label="Location"
        placeholder="City, State or ZIP code"
        error={errors.location?.message}
        {...register("location")}
      />

      <div className="pt-4">
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating your profile..." : "Continue"}
        </Button>
      </div>
    </form>
  );
}
