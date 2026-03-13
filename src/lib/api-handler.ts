import { NextResponse } from "next/server";
import { AppError } from "./errors";
import { randomUUID } from "crypto";

type RouteHandler = (
  req: Request,
  context: { params: Record<string, string> }
) => Promise<NextResponse>;

export function apiHandler(handler: RouteHandler): RouteHandler {
  return async (req, context) => {
    const requestId = randomUUID();
    try {
      return await handler(req, context);
    } catch (error) {
      if (error instanceof AppError) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: error.code,
              message: error.message,
              details: error.details,
            },
            meta: { timestamp: new Date().toISOString(), requestId },
          },
          { status: error.statusCode }
        );
      }
      console.error("Unhandled error:", error);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "An unexpected error occurred",
          },
          meta: { timestamp: new Date().toISOString(), requestId },
        },
        { status: 500 }
      );
    }
  };
}

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: randomUUID(),
      },
    },
    { status }
  );
}
