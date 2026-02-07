"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_BASE || "";

export default function FormPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [height, setHeight] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = sessionStorage.getItem("bodygram_token");
    if (!t) {
      router.replace("/");
      return;
    }
    setToken(t);
  }, [router]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const nameTrim = name.trim();
    const emailTrim = email.trim();
    const heightTrim = height.trim();
    if (!nameTrim) {
      setError("Name is required.");
      return;
    }
    if (!emailTrim) {
      setError("Email is required.");
      return;
    }
    if (!heightTrim) {
      setError("Height is required for the scan.");
      return;
    }
    if (!consent) {
      setError("Please agree to the consent to continue.");
      return;
    }
    sessionStorage.setItem("bodygram_customer", JSON.stringify({
      name: nameTrim,
      email: emailTrim,
      height: heightTrim,
    }));
    router.push("/scan");
  }

  if (token === null) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <p className="text-slate-400">Loading…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold text-center text-slate-100 mb-2">
          Your details
        </h1>
        <p className="text-slate-400 text-center text-sm mb-8">
          We need a few details before starting the scan.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            autoComplete="name"
            disabled={loading}
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            autoComplete="email"
            disabled={loading}
          />
          <input
            type="text"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="Height (e.g. 175 cm or 5 ft 9 in)"
            className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            autoComplete="off"
            disabled={loading}
          />
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 rounded border-slate-600 bg-slate-800 text-sky-500 focus:ring-sky-500"
              disabled={loading}
            />
            <span className="text-sm text-slate-300">
              I consent to the capture and processing of my body scan data and understand that results will be sent to staff for follow-up.
            </span>
          </label>
          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50"
          >
            Start scan
          </button>
        </form>
        <p className="mt-6 text-center">
          <Link href="/" className="text-sm text-slate-400 hover:text-slate-300">
            Back to access code
          </Link>
        </p>
      </div>
    </main>
  );
}
