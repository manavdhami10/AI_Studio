"use client";

import { useEffect, useState } from "react";

import {
  Badge,
  Card,
  Empty,
  ErrorNote,
  PageHeader,
  statusTone,
} from "@/components/ui";
import { api, fmt } from "@/lib/api";
import type { HistoryItem, Page } from "@/lib/types";

export default function HistoryPage() {
  const [data, setData] = useState<Page<HistoryItem> | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    api<Page<HistoryItem>>("/query/history?limit=100")
      .then(setData)
      .catch(setError);
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Query history"
        description="Review previous queries, execution status, response time, and token usage."
      />

      <ErrorNote error={error} />

      {!data ? (
        <Card>
          <div className="flex items-center gap-3 py-6 text-sm text-muted">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand" />
            Loading query history...
          </div>
        </Card>
      ) : data.items.length === 0 ? (
        <Card>
          <Empty title="No queries yet">
            Your query activity will appear here after you run a query.
          </Empty>
        </Card>
      ) : (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">Recent queries</h2>
              <p className="mt-1 text-xs text-muted">
                {data.items.length} query records
              </p>
            </div>

            <Badge tone="brand">Query activity</Badge>
          </div>

          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-muted">
                <tr>
                  {[
                    "When",
                    "Question / SOQL",
                    "Status",
                    "Source",
                    "Rows",
                    "Duration",
                    "Tokens",
                  ].map((heading) => (
                    <th key={heading} className="px-3 py-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {data.items.map((h) => (
                  <tr
                    key={h.id}
                    className="border-t border-line align-top transition-colors hover:bg-slate-50">
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-muted">
                      {fmt.date(h.created_at)}
                    </td>

                    <td className="max-w-xl px-3 py-3">
                      <p className="max-w-md font-medium text-ink">
                        {h.question ?? (
                          <span className="font-normal text-muted">
                            Manual SOQL
                          </span>
                        )}
                      </p>

                      <p className="mt-1 max-w-md truncate rounded-md bg-slate-50 px-2 py-1 font-mono text-xs text-muted">
                        {h.soql}
                      </p>
                    </td>

                    <td className="px-3 py-3">
                      <Badge tone={statusTone(h.status)}>{h.status}</Badge>
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge tone="brand">{h.source}</Badge>
                        <Badge>{h.interface}</Badge>
                      </div>
                    </td>

                    <td className="px-3 py-3 tabular-nums text-ink">
                      {fmt.num(h.row_count)}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 tabular-nums text-ink">
                      {fmt.num(h.duration_ms)} ms
                    </td>

                    <td className="px-3 py-3 tabular-nums text-ink">
                      {fmt.num(
                        (h.token_usage?.input_tokens ?? 0) +
                          (h.token_usage?.output_tokens ?? 0),
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
