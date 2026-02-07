import { NextResponse } from "next/server";
import { verifyCodeToken } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createSession } from "@/lib/bodygram";
import { rateLimitFromRequest } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = rateLimitFromRequest(request);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests", retryAfter: limit.retryAfter },
      { status: 429 }
    );
  }

  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return NextResponse.json({ error: "Missing or invalid authorization" }, { status: 401 });
  }

  const payload = await verifyCodeToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Invalid or expired session" }, { status: 401 });
  }

  const db = getDb();
  const row = db.prepare("SELECT id, used_at FROM codes WHERE id = ?").get(payload.codeId) as
    | { id: number; used_at: string | null }
    | undefined;
  if (!row || row.used_at) {
    return NextResponse.json({ error: "Code no longer valid" }, { status: 410 });
  }

  const bodygram = await createSession(String(payload.codeId));
  if (bodygram.error) {
    return NextResponse.json(
      { error: bodygram.error.message || "Failed to create scan session" },
      { status: 502 }
    );
  }
  const ssid = bodygram.scanningSession?.scanningSessionId;
  if (!ssid) {
    return NextResponse.json({ error: "No session ID from scanner" }, { status: 502 });
  }

  return NextResponse.json({ ssid, expireAt: bodygram.scanningSession?.expireAtTimestamp });
}
