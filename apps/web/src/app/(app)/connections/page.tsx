"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { useMe } from "@/components/AppShell";
import {
  Badge,
  Button,
  Card,
  Empty,
  ErrorNote,
  PageHeader,
  statusTone,
} from "@/components/ui";
import { api, fmt } from "@/lib/api";
import type { Connection, SyncRun } from "@/lib/types";

function ConnectionsInner() {
  const me = useMe();
  const params = useSearchParams();

  const [conns, setConns] = useState<Connection[] | null>(null);
  const [runs, setRuns] = useState<Record<string, SyncRun[]>>({});
  const [error, setError] = useState<unknown>(
    params.get("error")
      ? { message: `Connection failed: ${params.get("error")}` }
      : null,
  );

  const canManage = me?.role === "owner" || me?.role === "admin";

  const load = useCallback(async () => {
    const list = await api<Connection[]>("/salesforce/connections");
    setConns(list);

    const entries = await Promise.all(
      list.map(
        async (c) =>
          [
            c.id,
            await api<SyncRun[]>(
              `/salesforce/connections/${c.id}/sync-runs?limit=5`,
            ),
          ] as const,
      ),
    );

    setRuns(Object.fromEntries(entries));
    return list;
  }, []);

  useEffect(() => {
    load().catch(setError);
  }, [load]);

  // Poll while a sync is in progress.
  useEffect(() => {
    const busy = conns?.some(
      (c) =>
        c.latest_sync && ["queued", "running"].includes(c.latest_sync.status),
    );

    if (!busy) return;

    const t = setInterval(() => load().catch(() => undefined), 1500);
    return () => clearInterval(t);
  }, [conns, load]);

  async function connect() {
    setError(null);

    try {
      const { authorization_url } = await api<{
        authorization_url: string;
      }>("/salesforce/connections", { method: "POST" });

      window.location.href = authorization_url;
    } catch (e) {
      setError(e);
    }
  }

  async function sync(id: string) {
    try {
      await api(`/salesforce/connections/${id}/sync`, {
        method: "POST",
      });
      await load();
    } catch (e) {
      setError(e);
    }
  }

  async function disconnect(id: string) {
    if (
      !confirm(
        "Disconnect this org? Stored credentials are deleted and revoked.",
      )
    ) {
      return;
    }

    try {
      await api(`/salesforce/connections/${id}`, {
        method: "DELETE",
      });
      await load();
    } catch (e) {
      setError(e);
    }
  }

  return (
    <>
      <PageHeader
        title="Salesforce connections"
        description="Connect your Salesforce org to explore its metadata and sync your data."
        actions={
          canManage && (
            <Button onClick={connect}>
              <span className="mr-2">+</span>
              Connect Salesforce
            </Button>
          )
        }
      />

      <div className="mb-5">
        <ErrorNote error={error} />
      </div>

      {params.get("connected") && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-ok/20 bg-ok-soft px-4 py-3 text-sm text-ok">
          <span className="mt-0.5">✓</span>
          <div>
            <p className="font-semibold">Salesforce connected</p>
            <p className="mt-1 opacity-80">Metadata sync has been queued.</p>
          </div>
        </div>
      )}

      {conns === null ? (
        <Card>
          <div className="flex items-center gap-3 py-6 text-sm text-muted">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand" />
            Loading Salesforce connections...
          </div>
        </Card>
      ) : conns.length === 0 ? (
        <Card>
          <Empty title="No Salesforce org connected">
            {canManage
              ? "Connect your Salesforce org to get started."
              : "Ask an admin to connect a Salesforce org."}
          </Empty>
          {canManage && (
            <div className="mt-4 flex justify-center">
              <Button onClick={connect}>Connect Salesforce</Button>
            </div>
          )}
        </Card>
      ) : (
        <div className="space-y-5">
          {conns.map((c) => {
            const latestRun = c.latest_sync;
            const isSyncing =
              latestRun && ["queued", "running"].includes(latestRun.status);

            return (
              <Card
                key={c.id}
                title={
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-ink">
                      {c.org_name ?? c.org_id}
                    </span>
                    <Badge tone={statusTone(c.status)}>{c.status}</Badge>
                    {c.mode === "mock" && <Badge>Mock environment</Badge>}
                  </div>
                }
                actions={
                  canManage &&
                  c.status === "active" && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => sync(c.id)}
                        disabled={!!isSyncing}>
                        {isSyncing ? "Syncing..." : "Sync metadata"}
                      </Button>
                      <Button variant="danger" onClick={() => disconnect(c.id)}>
                        Disconnect
                      </Button>
                    </div>
                  )
                }>
                <div className="mb-5 rounded-xl bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">
                      Organization details
                    </p>
                    <span className="text-xs text-muted">Salesforce</span>
                  </div>

                  <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="min-w-0">
                      <dt className="mb-1 text-xs font-medium text-muted">
                        Salesforce user
                      </dt>
                      <dd className="break-words text-sm font-medium text-ink">
                        {c.sf_username || "—"}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="mb-1 text-xs font-medium text-muted">
                        Org ID
                      </dt>
                      <dd className="break-all font-mono text-xs text-ink">
                        {c.org_id}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="mb-1 text-xs font-medium text-muted">
                        Instance URL
                      </dt>
                      <dd
                        className="truncate text-sm text-ink"
                        title={c.instance_url}>
                        {c.instance_url}
                      </dd>
                    </div>

                    <div>
                      <dt className="mb-1 text-xs font-medium text-muted">
                        API version
                      </dt>
                      <dd className="text-sm text-ink">{c.api_version}</dd>
                    </div>

                    <div>
                      <dt className="mb-1 text-xs font-medium text-muted">
                        Catalog version
                      </dt>
                      <dd className="font-mono text-sm text-ink">
                        {c.catalog_version ?? "—"}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="mb-1 text-xs font-medium text-muted">
                        OAuth scopes
                      </dt>
                      <dd className="break-words text-xs text-ink">
                        {c.scopes.join(", ") || "—"}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">
                      Sync activity
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      Recent metadata synchronization runs
                    </p>
                  </div>

                  {isSyncing && <Badge tone="warn">Sync in progress</Badge>}
                </div>

                {(runs[c.id] ?? []).length === 0 ? (
                  <div className="rounded-xl border border-dashed border-line px-4 py-6 text-center">
                    <p className="text-sm font-medium text-ink">
                      No sync runs yet
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Run a metadata sync to see activity here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-line">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-medium text-muted">
                        <tr>
                          <th className="px-3 py-3">Status</th>
                          <th className="px-3 py-3">Objects</th>
                          <th className="px-3 py-3">Fields</th>
                          <th className="px-3 py-3">Relationships</th>
                          <th className="px-3 py-3">Errors</th>
                          <th className="px-3 py-3">Completed</th>
                        </tr>
                      </thead>

                      <tbody>
                        {(runs[c.id] ?? []).map((r) => (
                          <tr
                            key={r.id}
                            className="border-t border-line transition-colors hover:bg-slate-50">
                            <td className="px-3 py-3">
                              <Badge tone={statusTone(r.status)}>
                                {r.status}
                              </Badge>
                            </td>
                            <td className="px-3 py-3 tabular-nums text-ink">
                              {r.objects_seen}
                            </td>
                            <td className="px-3 py-3 tabular-nums text-ink">
                              {r.fields_seen}
                            </td>
                            <td className="px-3 py-3 tabular-nums text-ink">
                              {r.relationships_seen}
                            </td>
                            <td className="px-3 py-3 tabular-nums text-ink">
                              {r.error_count}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-xs text-muted">
                              {fmt.date(r.completed_at)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function ConnectionsPage() {
  return (
    <Suspense>
      <ConnectionsInner />
    </Suspense>
  );
}
