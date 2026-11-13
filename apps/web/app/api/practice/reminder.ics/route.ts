import { NextResponse } from "next/server";
import { icsFor } from "@/lib/learning/reminder";

/** Remind me: a calendar file for `?due=<iso>`. It carries no learner content, so it needs no session. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const due = url.searchParams.get("due");
  const dueAt = due ? new Date(due) : null;
  if (!dueAt || Number.isNaN(dueAt.getTime())) return NextResponse.json({ error: "That reminder link isn't complete." }, { status: 400 });
  return new Response(icsFor({ dueAt, url: `${url.origin}/` }), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'attachment; filename="broadly-practice.ics"',
    },
  });
}
