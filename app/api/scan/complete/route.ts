import { NextResponse } from "next/server";
import { verifyCodeToken } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getResults } from "@/lib/bodygram";
import { sendStaffNotification } from "@/lib/email";
import { rateLimitFromRequest } from "@/lib/rate-limit";

type CompleteBody = {
  ssid: string;
  customerName: string;
  customerEmail: string;
};

export async function POST(request: Request) {
  const limit = rateLimitFromRequest(request);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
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

  let body: CompleteBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { ssid, customerName, customerEmail } = body;
  if (!ssid || !customerName || !customerEmail) {
    return NextResponse.json(
      { error: "ssid, customerName, and customerEmail are required" },
      { status: 400 }
    );
  }

  const db = getDb();
  const codeRow = db.prepare("SELECT id, code, used_at FROM codes WHERE id = ?").get(payload.codeId) as
    | { id: number; code: string; used_at: string | null }
    | undefined;
  if (!codeRow || codeRow.used_at) {
    return NextResponse.json({ error: "Code no longer valid" }, { status: 410 });
  }

  const resultsResponse = await getResults(ssid);
  if (resultsResponse.error) {
    return NextResponse.json(
      { error: resultsResponse.error.message || "Scan failed", code: resultsResponse.error.errorType },
      { status: 400 }
    );
  }
  if (resultsResponse.pending) {
    return NextResponse.json(
      { error: "Scan still processing", status: "pending" },
      { status: 202 }
    );
  }

  const resultsJson = JSON.stringify(resultsResponse.results ?? {}, null, 2);
  const now = new Date().toISOString();

  db.prepare("UPDATE codes SET used_at = ? WHERE id = ?").run(now, codeRow.id);
  db.prepare(
    "INSERT INTO scan_results (code_id, scanning_session_id, customer_name, customer_email, results_json) VALUES (?, ?, ?, ?, ?)"
  ).run(codeRow.id, ssid, customerName, customerEmail, resultsJson);

  await sendStaffNotification({
    customerName,
    customerEmail,
    codeUsed: codeRow.code,
    scanSessionId: ssid,
    timestamp: now,
    resultsJson,
  });

  return NextResponse.json({ success: true });
}
