"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

import { api } from "@/lib/api";
import type { Me } from "@/lib/types";

const MeContext = createContext<Me | null>(null);
export const useMe = () => useContext(MeContext);

const NAV = [
  { href: "/", label: "Overview", icon: "⌂" },
  { href: "/connections", label: "Connections", icon: "↔" },
  { href: "/catalog", label: "Metadata catalog", icon: "▦" },
  { href: "/query", label: "Query workspace", icon: "✦" },
  { href: "/saved", label: "Saved queries", icon: "☆" },
  { href: "/history", label: "History", icon: "◷" },
  { href: "/audit", label: "Audit log", icon: "≡", admin: true },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    api<Me>("/me")
      .then(setMe)
      .catch(() => router.replace("/login"));
  }, [router]);

  async function logout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await api("/auth/logout", { method: "POST" });
      router.replace("/login");
    } catch {
      setLoggingOut(false);
    }
  }

  if (!me) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <div className="flex items-center gap-3 rounded-xl border border-line bg-white px-5 py-4 shadow-sm">
          <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-brand" />
          <span className="text-sm text-muted">
            Preparing your workspace...
          </span>
        </div>
      </div>
    );
  }

  const isAdmin = me.role === "owner" || me.role === "admin";

  return (
    <MeContext.Provider value={me}>
      <div className="min-h-screen bg-bg md:flex">
        {/* Sidebar */}
        <aside className="sticky top-0 z-20 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-white md:flex">
          {/* Brand */}
          <div className="px-5 pb-6 pt-6">
            <Link href="/" className="group flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm shadow-blue-200 transition group-hover:scale-105">
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true">
                  <path
                    d="M5 16.5C5 12.5 8 9 12 9s7 3.5 7 7.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="6" r="2.5" fill="currentColor" />
                  <path
                    d="M8 19h8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="min-w-0 leading-tight">
                <p className="text-sm font-semibold tracking-tight text-slate-900">
                  AI STUDIO
                </p>
                <p className="mt-1 text-xs text-muted">SF intelligence</p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <div className="px-4 pb-2">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Workspace
            </p>
          </div>

          <nav className="flex-1 space-y-1 px-3" aria-label="Main navigation">
            {NAV.filter((n) => !n.admin || isAdmin).map((n) => {
              const active =
                n.href === "/" ? path === "/" : path.startsWith(n.href);

              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                    active
                      ? "bg-blue-50 font-medium text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}>
                  {active && (
                    <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-blue-600" />
                  )}

                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-base transition ${
                      active
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}>
                    {n.icon}
                  </span>

                  <span>{n.label}</span>

                  {n.href === "/query" && (
                    <span className="ml-auto rounded-md bg-violet-50 px-1.5 py-0.5 text-[10px] font-medium text-violet-600">
                      AI
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom profile */}
          <div className="mt-auto border-t border-line p-4">
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-violet-100 text-sm font-semibold text-blue-700">
                {me.email?.charAt(0).toUpperCase() ?? "U"}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-800">
                  {me.email}
                </p>
                <p className="mt-1 truncate text-[11px] text-muted">
                  {me.tenant_name} · {me.role}
                </p>
                <p className="mt-1 truncate text-[11px] text-muted">
                  Salesforce: {me.salesforce_mode} · AI: {me.ai_provider}
                </p>
              </div>
              <div></div>
            </div>

            <button
              onClick={logout}
              disabled={loggingOut}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50">
              <span>↪</span>
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">
          {/* Mobile brand */}
          <div className="flex items-center justify-between border-b border-line bg-white px-5 py-3 md:hidden">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-sm text-white">
                ✦
              </div>
              <span className="text-sm font-semibold">AI STUDIO</span>
            </Link>

            <Link
              href="/connections"
              className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-slate-600">
              Connections
            </Link>
          </div>

          <div className="mx-auto max-w-7xl px-5 py-6 md:px-10 md:py-8">
            {children}
          </div>
        </main>
      </div>
    </MeContext.Provider>
  );
}
