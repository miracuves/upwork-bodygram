import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { signCodeToken } from "@/lib/auth";
import { rateLimitFromRequest } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = rateLimitFromRequest(request);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests", retryAfter: limit.retryAfter },
      { status: 429, headers: limit.retryAfter ? { "Retry-After": String(limit.retryAfter) } : undefined }
    );
  }

  let body: { code?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const code = typeof body.code === "string" ? body.code.trim() : "";
  if (!code) {
    return NextResponse.json({ error: "Code is required" }, { status: 400 });
  }

  const db = getDb();
  const row = db.prepare("SELECT id, code, used_at FROM codes WHERE code = ?").get(code) as
    | { id: number; code: string; used_at: string | null }
    | undefined;

  if (!row) {
    return NextResponse.json({ error: "Invalid code" }, { status: 404 });
  }
  if (row.used_at) {
    return NextResponse.json({ error: "This code has already been used" }, { status: 410 });
  }

  const token = await signCodeToken(row.id, row.code);
  return NextResponse.json({ valid: true, token });
}
