import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";

const cx = (...c: (string | false | null | undefined)[]) =>
  c.filter(Boolean).join(" ");

export function Button({
  variant = "primary",
  className,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  return (
    <button
      {...p}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" &&
          "bg-brand text-brand-ink shadow-sm hover:bg-blue-700 hover:shadow",
        variant === "secondary" &&
          "border border-line bg-white text-ink hover:border-blue-200 hover:bg-brand-soft",
        variant === "ghost" && "text-brand hover:bg-brand-soft",
        variant === "danger" &&
          "border border-red-200 bg-white text-bad hover:bg-bad-soft",
        className,
      )}
    />
  );
}

export function Input(p: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...p}
      className={cx(
        "w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm transition placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-blue-100",
        p.className,
      )}
    />
  );
}

export function Textarea(p: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...p}
      className={cx(
        "w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink shadow-sm transition placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-blue-100",
        p.className,
      )}
    />
  );
}

export function Card({
  title,
  actions,
  children,
  className,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        "rounded-2xl border border-line bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_4px_12px_rgba(15,23,42,0.04)]",
        className,
      )}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-4 border-b border-line/80 px-5 py-4">
          <h2 className="text-sm font-semibold tracking-tight text-slate-900">
            {title}
          </h2>

          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}

      <div className="p-5">{children}</div>
    </section>
  );
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "ok" | "warn" | "bad" | "brand";
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        tone === "neutral" && "bg-slate-100 text-slate-600",
        tone === "ok" && "bg-emerald-50 text-emerald-700",
        tone === "warn" && "bg-amber-50 text-amber-700",
        tone === "bad" && "bg-red-50 text-red-700",
        tone === "brand" && "bg-blue-50 text-blue-700",
      )}>
      {children}
    </span>
  );
}

export function statusTone(
  s: string,
): "ok" | "warn" | "bad" | "neutral" | "brand" {
  if (["active", "succeeded", "success", "validated"].includes(s)) return "ok";

  if (["rejected", "failure", "failed", "error", "revoked"].includes(s))
    return "bad";

  if (["queued", "running", "partial", "planned"].includes(s)) return "warn";

  return "neutral";
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h1>

        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            {description}
          </p>
        )}
      </div>

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0f1722] p-4 font-mono text-xs leading-relaxed text-[#e6edf3] whitespace-pre-wrap break-words">
      {children}
    </pre>
  );
}

export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-10 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-600">
        ✦
      </div>

      <p className="text-sm font-semibold text-slate-800">{title}</p>

      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function ErrorNote({ error }: { error: unknown }) {
  if (!error) return null;

  const e = error as {
    message?: string;
    code?: string;
    correlationId?: string;
  };

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span className="font-medium">{e.message ?? "Something went wrong"}</span>

      {e.correlationId && (
        <span className="ml-2 inline-block font-mono text-xs text-red-600/80">
          ref {e.correlationId.slice(0, 12)}
        </span>
      )}
    </div>
  );
}

export function DataTable({
  columns,
  rows,
  empty = "No rows",
}: {
  columns: string[];
  rows: Record<string, unknown>[];
  empty?: string;
}) {
  if (!rows.length) return <Empty title={empty} />;

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {columns.map((c) => (
              <th key={c} className="whitespace-nowrap px-4 py-3 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              className="border-t border-line transition-colors hover:bg-slate-50/70">
              {columns.map((c) => (
                <td
                  key={c}
                  className={cx(
                    "whitespace-nowrap px-4 py-3 text-slate-700",
                    typeof r[c] === "number" && "text-right tabular-nums",
                  )}>
                  {r[c] == null ? (
                    <span className="text-muted">—</span>
                  ) : typeof r[c] === "number" ? (
                    (r[c] as number).toLocaleString()
                  ) : (
                    String(r[c])
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:shadow-sm">
      <p className="text-xs font-medium tracking-wide text-muted">{label}</p>

      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
        {value}
      </p>

      {hint && <p className="mt-2 text-xs leading-5 text-muted">{hint}</p>}
    </div>
  );
}

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-sm font-medium text-brand transition-colors hover:text-blue-700 hover:underline">
      {children}
    </Link>
  );
}
