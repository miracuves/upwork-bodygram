"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";

const API = process.env.NEXT_PUBLIC_API_BASE || "";
const WIDGET_SCRIPT = "https://widget.bodyscanner.bodygram.com/v0/widget.js";
const WIDGET_CSS = "https://widget.bodyscanner.bodygram.com/v0/widget.css";

declare global {
  interface Window {
    BodygramScanningWidget?: new (
      containerId: string,
      options: {
        ssid: string;
        systemOfMeasurement?: string;
        userStats?: { heightCm: number; weightKg?: number; age?: number; gender?: string };
        onError?: (err: unknown) => void;
        onResult?: (result: unknown) => void;
        onLoad?: () => void;
      }
    ) => {
      insert: () => void;
      toggle: () => void;
      remove: () => void;
    };
  }
}

export default function ScanPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<{ name: string; email: string; height: string } | null>(null);
  const [ssid, setSsid] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<{ insert: () => void; remove: () => void } | null>(null);

  useEffect(() => {
    const t = sessionStorage.getItem("bodygram_token");
    const c = sessionStorage.getItem("bodygram_customer");
    if (!t) {
      router.replace("/");
      return;
    }
    if (!c) {
      router.replace("/form");
      return;
    }
    setToken(t);
    try {
      setCustomer(JSON.parse(c));
    } catch {
      router.replace("/form");
      return;
    }
  }, [router]);

  useEffect(() => {
    if (!token || !customer) return;
    (async () => {
      try {
        const res = await fetch(`${API}/api/scan/session`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || "Failed to start scan session.");
          setLoading(false);
          return;
        }
        setSsid(data.ssid);
        setLoading(false);
      } catch {
        setError("Network error. Please try again.");
        setLoading(false);
      }
    })();
  }, [token, customer]);

  const completeScan = useCallback(
    async (result: unknown) => {
      if (!token || !customer || !ssid) return;
      setError("");
      try {
        const res = await fetch(`${API}/api/scan/complete`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ssid,
            customerName: customer.name,
            customerEmail: customer.email,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 202) {
          setError("Scan still processing. Retrying in a few seconds…");
          setTimeout(() => completeScan(result), 3000);
          return;
        }
        if (!res.ok) {
          setError(data.error || "Failed to save results.");
          return;
        }
        sessionStorage.removeItem("bodygram_token");
        sessionStorage.removeItem("bodygram_customer");
        router.push("/done");
      } catch {
        setError("Network error. Please try again.");
      }
    },
    [token, customer, ssid, router]
  );

  useEffect(() => {
    if (!ssid || !containerRef.current || typeof window.BodygramScanningWidget === "undefined") return;
    const heightCm = parseFloat(customer?.height?.replace(/\D/g, "") || "170") || 170;
    const widget = new window.BodygramScanningWidget!("scan-widget-container", {
      ssid,
      systemOfMeasurement: "metric",
      userStats: { heightCm, gender: "male" },
      onError: (err) => {
        setError(typeof err === "object" && err && "message" in err ? String((err as { message: string }).message) : "Scan error.");
      },
      onResult: (result) => {
        completeScan(result);
      },
      onLoad: () => {},
    });
    widget.insert();
    widgetRef.current = widget;
    return () => {
      try {
        widgetRef.current?.remove();
      } catch {}
      widgetRef.current = null;
    };
  }, [ssid, customer?.height, completeScan]);

  if (token === null || customer === null) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <p className="text-slate-400">Loading…</p>
      </main>
    );
  }

  return (
    <>
      <link rel="stylesheet" href={WIDGET_CSS} />
      <Script src={WIDGET_SCRIPT} strategy="afterInteractive" />
      <main className="min-h-screen flex flex-col p-6">
        <h1 className="text-xl font-semibold text-slate-100 mb-2 text-center">
          Body scan
        </h1>
        <p className="text-slate-400 text-sm text-center mb-6">
          Follow the on-screen instructions. Stand in a clear area and allow camera access.
        </p>
        {loading && (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-slate-400">Starting scan…</p>
          </div>
        )}
        {error && (
          <p className="text-sm text-red-400 mb-4 text-center" role="alert">
            {error}
          </p>
        )}
        <div
          id="scan-widget-container"
          ref={containerRef}
          className="min-h-[400px] w-full rounded-lg overflow-hidden bg-slate-800"
          style={{ display: loading ? "none" : "block" }}
        />
      </main>
    </>
  );
}
