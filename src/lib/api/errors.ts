import { NextResponse } from "next/server";
import type { ApiErrorBody } from "@/types/dto";

export function apiError(
  code: string,
  message: string,
  status: number,
  retryAfterMs?: number,
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    {
      error: { code, message },
      ...(retryAfterMs !== undefined ? { retryAfterMs } : {}),
    },
    { status },
  );
}

export function isSquareRateLimitError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const statusCode =
    "statusCode" in error && typeof error.statusCode === "number"
      ? error.statusCode
      : undefined;
  return statusCode === 429;
}

export function getRetryAfterMs(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  if ("retryAfter" in error && typeof error.retryAfter === "number") {
    return error.retryAfter * 1000;
  }
  return 5000;
}

export function handleRouteError(error: unknown): NextResponse<ApiErrorBody> {
  if (isSquareRateLimitError(error)) {
    return apiError(
      "RATE_LIMITED",
      "Square API rate limit reached. Please try again shortly.",
      429,
      getRetryAfterMs(error),
    );
  }

  if (error instanceof Error && error.message.includes("environment")) {
    return apiError("CONFIG_ERROR", "Server configuration error.", 500);
  }

  console.error("[api]", error);
  return apiError(
    "INTERNAL_ERROR",
    "Something went wrong loading data. Please try again.",
    500,
  );
}
