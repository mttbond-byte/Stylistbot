import { describe, it, expect } from "vitest";
import {
  AppError,
  ValidationError,
  NotFoundError,
  ExternalServiceError,
} from "./errors";

describe("AppError", () => {
  it("creates an error with code and status", () => {
    const error = new AppError("test error", "TEST_ERROR", 400);
    expect(error.message).toBe("test error");
    expect(error.code).toBe("TEST_ERROR");
    expect(error.statusCode).toBe(400);
    expect(error.name).toBe("AppError");
  });

  it("defaults to status 500", () => {
    const error = new AppError("test", "TEST");
    expect(error.statusCode).toBe(500);
  });

  it("accepts details", () => {
    const error = new AppError("test", "TEST", 400, { field: "email" });
    expect(error.details).toEqual({ field: "email" });
  });
});

describe("ValidationError", () => {
  it("creates a 400 error", () => {
    const error = new ValidationError("Invalid input");
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe("VALIDATION_ERROR");
  });
});

describe("NotFoundError", () => {
  it("creates a 404 error", () => {
    const error = new NotFoundError("User");
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe("NOT_FOUND");
    expect(error.message).toBe("User not found");
  });
});

describe("ExternalServiceError", () => {
  it("creates a 502 error", () => {
    const error = new ExternalServiceError("OpenAI");
    expect(error.statusCode).toBe(502);
    expect(error.code).toBe("EXTERNAL_SERVICE_ERROR");
    expect(error.details?.service).toBe("OpenAI");
  });

  it("includes original error message", () => {
    const original = new Error("timeout");
    const error = new ExternalServiceError("Notion", original);
    expect(error.details?.originalMessage).toBe("timeout");
  });
});
