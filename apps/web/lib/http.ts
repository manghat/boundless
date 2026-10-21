import "server-only";
import { NextResponse } from "next/server";
import { UnauthorizedError } from "@/lib/learner";
import { LearningError } from "@/lib/learning/service";

/** Wrap a route handler so domain errors become friendly JSON responses. */
export function route<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof UnauthorizedError) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
      if (err instanceof LearningError) return NextResponse.json({ error: err.message, ...(err.reason && { reason: err.reason }) }, { status: err.status });
      console.error(err);
      return NextResponse.json({ error: "Something went wrong on our side. Try again in a moment." }, { status: 500 });
    }
  };
}
