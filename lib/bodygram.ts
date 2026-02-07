const BODYGRAM_BASE = "https://api.bodyscanner.bodygram.com/scanning/v0";

export type CreateSessionResponse = {
  scanningSession?: {
    scanningSessionId: string;
    clientScanningId?: string;
    expireAtTimestamp?: string;
  };
  error?: { errorType: string; message: string };
};

export type GetResultsResponse = {
  scanningSessionId?: string;
  clientScanningId?: string;
  results?: unknown;
  pending?: { expireAtTimestamp: string };
  error?: { errorType: string; message: string };
};

export async function createSession(clientScanningId?: string): Promise<CreateSessionResponse> {
  const clientId = process.env.BODYGRAM_CLIENT_ID;
  if (!clientId) {
    throw new Error("BODYGRAM_CLIENT_ID is not set");
  }
  const body: Record<string, unknown> = { clientId };
  if (clientScanningId) body.clientScanningId = clientScanningId;

  const res = await fetch(`${BODYGRAM_BASE}/create-session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Bodygram create-session failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<CreateSessionResponse>;
}

export async function getResults(ssid: string): Promise<GetResultsResponse> {
  const res = await fetch(`${BODYGRAM_BASE}/results/${encodeURIComponent(ssid)}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Bodygram get-results failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<GetResultsResponse>;
}
