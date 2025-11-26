"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("staff1");
  const [password, setPassword] = useState("password123");
  const [hospitalId, setHospitalId] = useState("HIS-1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          hospital_id: hospitalId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      if (data.access_token) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("hospital_id", hospitalId);
      }

      router.push("/patients");
    } catch (err) {
      console.error(err);
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-4 py-8">
        {/* Brand / heading */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/5 px-3 py-1 text-xs font-medium text-slate-700">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            Agnos Search Console
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            Staff Sign In
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Access patient search and analytics for your hospital.
          </p>
        </div>

        {/* Card */}
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm backdrop-blur">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
                Username
              </label>
              <input
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
                Password
              </label>
              <input
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {/* Hospital ID */}
            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-500">
                <span>Hospital ID</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  e.g. HIS-1
                </span>
              </label>
              <input
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
              />
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 text-xs">⚠️</span>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="inline-block h-3 w-3 animate-spin rounded-full border border-white border-t-transparent" />
                  Logging in...
                </>
              ) : (
                <>
                  <span className="text-xs">⏵</span>
                  <span>Login</span>
                </>
              )}
            </button>
          </form>

          {/* API base info */}
          <p className="mt-4 text-center text-[11px] text-slate-500">
            API base:&nbsp;
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-700">
              {API_BASE}
            </span>
          </p>
        </div>

        <p className="mt-6 text-center text-[10px] uppercase tracking-[0.15em] text-slate-400">
          Agnos · Patient Search Demo
        </p>
      </div>
    </main>
  );
}
