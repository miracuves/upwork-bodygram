"use client";

import Link from "next/link";

const RESULTS_HOURS = process.env.NEXT_PUBLIC_RESULTS_EMAIL_HOURS || "24";

export default function DonePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-2xl font-semibold text-slate-100 mb-4">
          Scan complete
        </h1>
        <p className="text-slate-400 mb-8">
          Results will be emailed within {RESULTS_HOURS} hours.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium"
        >
          Back to start
        </Link>
      </div>
    </main>
  );
}
