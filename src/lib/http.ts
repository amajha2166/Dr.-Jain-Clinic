import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, {
    ...init,
    headers: {
      "Cache-Control": "no-store",
      ...(init?.headers || {})
    }
  });
}

export function fail(error: unknown, status = 400) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Validation failed.", details: error.flatten() },
      { status, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (error instanceof Error) {
    return NextResponse.json(
      { error: error.message },
      { status, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { error: "Unexpected error." },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}
