"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  Badge,
  Card,
  Empty,
  ErrorNote,
  Input,
  PageHeader,
} from "@/components/ui";
import { api } from "@/lib/api";
import type { ObjectDetail } from "@/lib/types";

export default function ObjectPage() {
  const { object } = useParams<{ object: string }>();

  const [d, setD] = useState<ObjectDetail | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    api<ObjectDetail>(`/catalog/objects/${object}`).then(setD).catch(setError);
  }, [object]);

  const fields = useMemo(
    () =>
      (d?.fields ?? []).filter(
        (f) =>
          !filter ||
          f.api_name.toLowerCase().includes(filter.toLowerCase()) ||
          f.label.toLowerCase().includes(filter.toLowerCase()),
      ),
    [d, filter],
  );

  if (error) {
    return (
      <div className="space-y-4">
        <Link href="/catalog" className="text-sm text-brand hover:underline">
          ← Back to catalog
        </Link>
        <ErrorNote error={error} />
      </div>
    );
  }

  if (!d) {
    return (
      <div className="space-y-5">
        <PageHeader title="Object details" />
        <Card>
          <div className="flex items-center gap-3 py-6 text-sm text-muted">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand" />
            Loading object metadata...
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">
          <span>←</span>
          <span>Catalog</span>
        </Link>
      </div>

      <PageHeader
        title={d.label}
        description={
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-ink">
              {d.api_name}
            </span>
            <span>Key prefix: {d.key_prefix ?? "—"}</span>
            <span>Metadata version: {d.metadata_version}</span>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          title={
            <div className="flex flex-wrap items-center gap-2">
              <span>Fields</span>
              <Badge tone="brand">{d.fields.length}</Badge>
            </div>
          }
          actions={
            <Input
              placeholder="Search fields..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-44"
              aria-label="Filter fields"
            />
          }>
          {fields.length === 0 ? (
            <Empty title="No matching fields">
              Try searching with another field name or API name.
            </Empty>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-medium text-muted">
                  <tr>
                    <th className="px-3 py-3">Field</th>
                    <th className="px-3 py-3">Type / Details</th>
                    <th className="px-3 py-3">Capabilities</th>
                  </tr>
                </thead>

                <tbody>
                  {fields.map((f) => (
                    <tr
                      key={f.api_name}
                      className="border-t border-line align-top transition-colors hover:bg-slate-50">
                      <td className="px-3 py-3">
                        <p className="font-medium text-ink">{f.label}</p>
                        <p className="mt-1 break-all font-mono text-xs text-muted">
                          {f.api_name}
                        </p>
                      </td>

                      <td className="px-3 py-3">
                        <Badge
                          tone={
                            f.data_type === "reference" ? "brand" : "neutral"
                          }>
                          {f.data_type}
                        </Badge>

                        {f.reference_to.length > 0 && (
                          <p className="mt-2 text-xs text-muted">
                            <span className="text-brand">→</span>{" "}
                            {f.reference_to.join(", ")}
                            {f.relationship_name && (
                              <>
                                <br />
                                via{" "}
                                <span className="font-mono text-ink">
                                  {f.relationship_name}
                                </span>
                              </>
                            )}
                          </p>
                        )}

                        {f.picklist_values.length > 0 && (
                          <div className="mt-2 max-w-xs">
                            <p className="mb-1 text-xs font-medium text-muted">
                              Picklist values
                            </p>
                            <p className="text-xs leading-5 text-ink">
                              {f.picklist_values.slice(0, 6).join(", ")}
                              {f.picklist_values.length > 6 ? "…" : ""}
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {f.is_filterable && <Badge>Filter</Badge>}
                          {f.is_groupable && <Badge>Group</Badge>}
                          {f.is_sortable && <Badge>Sort</Badge>}
                          {f.is_aggregatable && <Badge>Aggregate</Badge>}
                          {f.is_custom && <Badge tone="brand">Custom</Badge>}
                          {!f.is_filterable &&
                            !f.is_groupable &&
                            !f.is_sortable &&
                            !f.is_aggregatable &&
                            !f.is_custom && (
                              <span className="text-xs text-muted">—</span>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-3 text-xs text-muted">
            Showing {fields.length} of {d.fields.length} fields
          </p>
        </Card>

        <Card
          title={
            <div className="flex flex-wrap items-center gap-2">
              <span>Relationships</span>
              <Badge>{d.relationships.length}</Badge>
            </div>
          }>
          {d.relationships.length === 0 ? (
            <Empty title="No relationships">
              No relationships are cataloged for this object.
            </Empty>
          ) : (
            <ul className="space-y-3">
              {d.relationships.map((r) => (
                <li
                  key={`${r.direction}-${r.relationship_name}`}
                  className="rounded-xl border border-line bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={r.direction === "parent" ? "brand" : "neutral"}>
                      {r.direction === "parent" ? "Parent" : "Child"}
                    </Badge>

                    <span className="break-all font-mono text-xs font-medium text-ink">
                      {r.relationship_name}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-muted">
                    {r.direction === "parent" ? "Looks up " : "Has many "}

                    {r.in_catalog ? (
                      <Link
                        className="font-medium text-brand hover:underline"
                        href={`/catalog/${r.related_object}`}>
                        {r.related_object}
                      </Link>
                    ) : (
                      <span className="font-medium text-ink">
                        {r.related_object}
                      </span>
                    )}

                    {r.relationship_type === "master_detail" && (
                      <span className="mt-1 block text-xs text-muted">
                        Master-detail relationship
                      </span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
