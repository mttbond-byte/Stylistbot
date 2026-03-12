import { describe, it, expect, beforeEach } from "vitest";
import { useOnboardingStore } from "./use-onboarding-store";

describe("useOnboardingStore", () => {
  beforeEach(() => {
    useOnboardingStore.getState().reset();
  });

  it("starts at step 1", () => {
    expect(useOnboardingStore.getState().currentStep).toBe(1);
  });

  it("advances to next step", () => {
    useOnboardingStore.getState().nextStep();
    expect(useOnboardingStore.getState().currentStep).toBe(2);
  });

  it("goes back to previous step", () => {
    useOnboardingStore.getState().setStep(3);
    useOnboardingStore.getState().prevStep();
    expect(useOnboardingStore.getState().currentStep).toBe(2);
  });

  it("does not go below step 1", () => {
    useOnboardingStore.getState().prevStep();
    expect(useOnboardingStore.getState().currentStep).toBe(1);
  });

  it("does not go above step 5", () => {
    useOnboardingStore.getState().setStep(5);
    useOnboardingStore.getState().nextStep();
    expect(useOnboardingStore.getState().currentStep).toBe(5);
  });

  it("updates data", () => {
    useOnboardingStore.getState().updateData({ name: "Sarah", email: "sarah@test.com" });
    const { name, email } = useOnboardingStore.getState().data;
    expect(name).toBe("Sarah");
    expect(email).toBe("sarah@test.com");
  });

  it("sets userId", () => {
    useOnboardingStore.getState().setUserId("user-123");
    expect(useOnboardingStore.getState().userId).toBe("user-123");
  });

  it("resets to initial state", () => {
    useOnboardingStore.getState().updateData({ name: "Test" });
    useOnboardingStore.getState().setStep(4);
    useOnboardingStore.getState().setUserId("abc");
    useOnboardingStore.getState().reset();

    const state = useOnboardingStore.getState();
    expect(state.currentStep).toBe(1);
    expect(state.data.name).toBe("");
    expect(state.userId).toBeNull();
  });
});
