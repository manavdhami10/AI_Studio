"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useMe } from "@/components/AppShell";
import {
  Badge,
  Card,
  Empty,
  PageHeader,
  Stat,
  TextLink,
  statusTone,
} from "@/components/ui";
import { api, fmt } from "@/lib/api";
import type { Connection, Metrics } from "@/lib/types";

const pct = (n: number) => `${Math.round(n * 100)}%`;

const prompts = [
  {
    title: "Customer insights",
    question: "Show me the top 10 customers by opportunity revenue this year",
    icon: "✦",
    color: "blue",
  },
  {
    title: "Case overview",
    question: "How many open cases by priority",
    icon: "◈",
    color: "violet",
  },
  {
    title: "Sales pipeline",
    question: "Open pipeline by stage",
    icon: "↗",
    color: "indigo",
  },
  {
    title: "Contact search",
    question: "List contacts at Acme Corp",
    icon: "⌕",
    color: "sky",
  },
];

export default function Overview() {
  const me = useMe();
  const [conns, setConns] = useState<Connection[] | null>(null);
  const [m, setM] = useState<Metrics | null>(null);

  const isAdmin = me?.role === "owner" || me?.role === "admin";

  useEffect(() => {
    api<Connection[]>("/salesforce/connections")
      .then(setConns)
      .catch(() => setConns([]));

    if (isAdmin) {
      api<Metrics>("/metrics/summary")
        .then(setM)
        .catch(() => undefined);
    }
  }, [isAdmin]);

  const conn = conns?.find((c) => c.status === "active");

  return (
    <>
      <PageHeader
        title="Overview"
        description="Your Salesforce data, made easier to explore with AI."
      />

      {/* Welcome section */}
      <section className="relative mb-6 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-violet-50 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-28 h-40 w-40 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-medium text-blue-700">
            <span className="text-violet-500">✦</span>
            AI-powered Salesforce workspace
          </div>

          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Your Salesforce data.
            <span className="block text-blue-600">Just ask.</span>
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
            Explore customer information, understand your pipeline, and find
            answers using natural language.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/query"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700">
              <span>✦</span>
              Start asking
              <span>→</span>
            </Link>

            <Link
              href="/connections"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-blue-200 hover:bg-white">
              Manage connections
            </Link>
          </div>
        </div>
      </section>

      {/* Salesforce and prompts */}
      <div className="grid gap-5 lg:grid-cols-5">
        <Card title="Salesforce" className="lg:col-span-2">
          {conns === null ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
              Checking connection...
            </div>
          ) : conn ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
                  ☁
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {conn.org_name ?? conn.org_id}
                  </p>
                  <p className="mt-1 truncate text-sm text-muted">
                    {conn.sf_username}
                  </p>
                </div>

                <Badge tone={statusTone(conn.status)}>{conn.status}</Badge>
              </div>

              <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                <p className="text-xs text-muted">Metadata last synced</p>
                <p className="mt-1 text-sm font-medium">
                  {fmt.date(conn.last_sync_at)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <TextLink href="/query">Ask about your data →</TextLink>

                <TextLink href="/connections">View connection</TextLink>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-5 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl text-blue-600 shadow-sm">
                ☁
              </div>

              <p className="font-medium">Connect your Salesforce</p>

              <p className="mt-1 text-sm text-muted">
                Bring your CRM data into your AI workspace.
              </p>

              <div className="mt-4">
                <TextLink href="/connections">Connect Salesforce →</TextLink>
              </div>
            </div>
          )}
        </Card>

        <Card title="Try asking" className="lg:col-span-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {prompts.map((prompt) => (
              <Link
                key={prompt.question}
                href={`/query?q=${encodeURIComponent(prompt.question)}`}
                className="group flex min-h-[100px] flex-col justify-between rounded-xl border border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-lg text-blue-600 transition group-hover:bg-blue-100">
                    {prompt.icon}
                  </span>

                  <span className="text-sm text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600">
                    →
                  </span>
                </div>

                <div className="mt-3">
                  <p className="text-xs font-medium text-muted">
                    {prompt.title}
                  </p>
                  <p className="mt-1 text-sm font-medium leading-5 text-slate-800">
                    {prompt.question}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Metrics */}
      {m && (
        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                Workspace activity
              </h2>
              <p className="mt-1 text-sm text-muted">
                A snapshot of the last 30 days
              </p>
            </div>

            <span className="rounded-full border border-line bg-white px-3 py-1 text-xs text-muted">
              Last 30 days
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Questions planned"
              value={fmt.num(m.queries.total)}
              hint={`${pct(m.queries.validation_rejection_rate)} rejected by validation`}
            />

            <Stat
              label="Saved-query reuse"
              value={pct(m.saved_query_reuse_rate)}
              hint="Answers served from templates, no AI call"
            />

            <Stat
              label="AI tokens"
              value={fmt.num(m.ai.input_tokens + m.ai.output_tokens)}
              hint={`$${m.ai.estimated_cost_usd.toFixed(4)} est. · ${m.ai.requests} calls`}
            />

            <Stat
              label="Salesforce latency"
              value={`${Math.round(m.queries.avg_execution_ms)} ms`}
              hint={`p95 ${Math.round(m.queries.p95_execution_ms)} ms`}
            />

            <Stat
              label="OAuth"
              value={`${m.oauth.success} / ${m.oauth.failure}`}
              hint="success / failure"
            />

            <Stat
              label="Metadata syncs"
              value={m.metadata_sync.runs}
              hint={`${m.metadata_sync.avg_duration_s}s avg · ${m.metadata_sync.errors} errors`}
            />

            <Stat
              label="MCP tool calls"
              value={fmt.num(
                Object.values(m.mcp_tool_calls).reduce((a, b) => a + b, 0),
              )}
              hint={`${m.mcp_tool_calls.failure ?? 0} failed`}
            />

            <Stat
              label="Salesforce API calls today"
              value={fmt.num(
                Object.values(m.salesforce_api_calls_today).reduce(
                  (a, b) => a + b,
                  0,
                ),
              )}
            />
          </div>
        </section>
      )}
    </>
  );
}
