"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button, ErrorNote, Input } from "@/components/ui";
import { api } from "@/lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      await api("/auth/dev-login", {
        method: "POST",
        json: { email },
      });

      router.replace("/");
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f8fc]">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-300/20 blur-[100px]" />
        <div className="absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-violet-300/20 blur-[110px]" />
        <div className="absolute bottom-[-180px] left-[35%] h-[450px] w-[450px] rounded-full bg-indigo-200/20 blur-[100px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(#334155 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-6 py-10 lg:grid-cols-2 lg:px-12">
        {/* Brand and product introduction */}
        <section className="hidden lg:block">
          <div className="mb-12 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-lg shadow-indigo-500/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7 text-white"
                aria-hidden="true">
                <path
                  d="M12 2.5L14.2 9.8L21.5 12L14.2 14.2L12 21.5L9.8 14.2L2.5 12L9.8 9.8L12 2.5Z"
                  fill="currentColor"
                />
                <path
                  d="M19 2.5L19.8 5.2L22.5 6L19.8 6.8L19 9.5L18.2 6.8L15.5 6L18.2 5.2L19 2.5Z"
                  fill="currentColor"
                  opacity="0.7"
                />
              </svg>
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                AI STUDIO
              </h1>
              <p className="text-xs font-medium tracking-[0.18em] text-slate-500">
                INTELLIGENCE WORKSPACE
              </p>
            </div>
          </div>

          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-3 py-1.5 text-xs font-medium text-indigo-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Your AI-powered business workspace
            </div>

            <h2 className="text-5xl font-semibold leading-[1.15] tracking-tight text-slate-900 xl:text-6xl">
              Turn your data
              <br />
              into{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                smarter decisions.
              </span>
            </h2>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-500">
              Explore your Salesforce data, ask questions in natural language,
              and transform business information into meaningful insights.
            </p>
          </div>

          {/* Decorative workspace preview */}
          <div className="relative mt-12 max-w-lg">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-r from-blue-200/40 to-violet-200/40 blur-2xl" />

            <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/80 p-5 shadow-2xl shadow-slate-900/5 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span className="text-sm font-semibold text-slate-800">
                    AI Query Assistant
                  </span>
                </div>

                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
                  Ready
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Your question
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Show me the top customers by opportunity revenue
                </p>
              </div>

              <div className="mt-4 rounded-xl bg-slate-950 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-violet-400" />
                  <span className="text-[10px] font-medium text-slate-400">
                    GENERATED SOQL
                  </span>
                </div>

                <div className="space-y-2 font-mono text-[11px] leading-5">
                  <p className="text-violet-300">SELECT Account.Name,</p>
                  <p className="pl-3 text-blue-200">SUM(Amount)</p>
                  <p className="text-violet-300">FROM Opportunity</p>
                  <p className="text-violet-300">GROUP BY Account.Name</p>
                  <p className="text-violet-300">ORDER BY SUM(Amount) DESC</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 text-emerald-500"
                    aria-hidden="true">
                    <path
                      d="M5 12.5L9.5 17L19 7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Validated and ready
                </div>

                <span className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-1.5 text-[10px] font-semibold text-white">
                  AI Generated
                </span>
              </div>
            </div>
          </div>

          <p className="mt-8 text-xs text-slate-400">
            Built for secure, intelligent business workflows.
          </p>
        </section>

        {/* Login panel */}
        <section className="mx-auto w-full max-w-md">
          {/* Mobile brand */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-lg shadow-indigo-500/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6 text-white"
                aria-hidden="true">
                <path
                  d="M12 2.5L14.2 9.8L21.5 12L14.2 14.2L12 21.5L9.8 14.2L2.5 12L9.8 9.8L12 2.5Z"
                  fill="currentColor"
                />
              </svg>
            </div>

            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              AI STUDIO
            </h1>
          </div>

          <div className="rounded-[2rem] border border-white/80 bg-white/85 p-7 shadow-2xl shadow-slate-900/[0.07] backdrop-blur-xl sm:p-10">
            <div className="mb-8">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-violet-100 text-indigo-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-6 w-6"
                  aria-hidden="true">
                  <path
                    d="M12 3L14.3 9.7L21 12L14.3 14.3L12 21L9.7 14.3L3 12L9.7 9.7L12 3Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Welcome back
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Sign in to continue to your AI workspace.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700">
                  Work email
                </label>

                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="h-12 rounded-xl border-slate-200 bg-white px-4 text-sm shadow-sm transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <ErrorNote error={error} />

              <Button
                type="submit"
                disabled={busy}
                className="group h-12 w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/25 disabled:translate-y-0 disabled:opacity-60">
                {busy ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in…
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Continue to AI STUDIO
                    <span className="transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true">
                <path
                  d="M12 3L19 6V11.5C19 16 16 19 12 21C8 19 5 16 5 11.5V6L12 3Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 12L11 14L15 10"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <p className="text-xs leading-5 text-slate-500">
                Prototype sign-in for controlled users. Your Salesforce password
                is never requested or stored by AI STUDIO.
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            AI STUDIO
            <span className="mx-2">·</span>
            Intelligent data, simplified
          </p>
        </section>
      </div>
    </main>
  );
}
