import { describe, it, expect } from "vitest";
import { CreateUserSchema, UpdateUserSchema } from "./user";

describe("CreateUserSchema", () => {
  it("validates a valid user", () => {
    const result = CreateUserSchema.safeParse({
      name: "Sarah",
      email: "sarah@example.com",
      gender: "female",
      ageRange: "25-34",
      location: "San Francisco, CA",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing name", () => {
    const result = CreateUserSchema.safeParse({
      email: "test@test.com",
      gender: "male",
      ageRange: "25-34",
      location: "NYC",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = CreateUserSchema.safeParse({
      name: "Test",
      email: "not-an-email",
      gender: "male",
      ageRange: "25-34",
      location: "NYC",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid gender", () => {
    const result = CreateUserSchema.safeParse({
      name: "Test",
      email: "test@test.com",
      gender: "invalid",
      ageRange: "25-34",
      location: "NYC",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid age range", () => {
    const result = CreateUserSchema.safeParse({
      name: "Test",
      email: "test@test.com",
      gender: "male",
      ageRange: "10-15",
      location: "NYC",
    });
    expect(result.success).toBe(false);
  });
});

describe("UpdateUserSchema", () => {
  it("allows partial updates", () => {
    const result = UpdateUserSchema.safeParse({
      name: "Updated Name",
    });
    expect(result.success).toBe(true);
  });

  it("validates occupation when provided", () => {
    const result = UpdateUserSchema.safeParse({
      occupation: "corporate",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid occupation", () => {
    const result = UpdateUserSchema.safeParse({
      occupation: "astronaut",
    });
    expect(result.success).toBe(false);
  });
});
