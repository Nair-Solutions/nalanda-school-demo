"use client";

import { useActionState, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/app/admin/actions";

export const input =
  "border-line focus:border-navy-800 focus:ring-navy-800/20 w-full rounded-xl border bg-white px-3 py-2 text-base outline-none focus:ring-4";
export const btn =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors disabled:opacity-50";
export const btnPrimary = `${btn} bg-crimson-800 text-white hover:bg-crimson-700`;
export const btnSecondary = `${btn} bg-white text-navy-800 ring-2 ring-inset ring-navy-800 hover:bg-navy-50`;
export const btnQuiet = `${btn} text-navy-800 hover:bg-navy-100`;

export function Message({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return (
    <p
      role={result.ok ? "status" : "alert"}
      className={`rounded-xl px-4 py-2 text-sm font-semibold ${result.ok ? "bg-emerald-50 text-emerald-900" : "bg-crimson-50 text-crimson-800"}`}
    >
      {result.ok ? result.message : result.error}
    </p>
  );
}

/** A form bound to a server action that shows its result inline. */
export function ActionForm({
  action,
  children,
  className = "",
}: {
  action: (prev: ActionResult | null, form: FormData) => Promise<ActionResult>;
  children: ReactNode;
  className?: string;
}) {
  const [result, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className={className} aria-busy={pending}>
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      <div className="mt-3">
        <Message result={result} />
      </div>
    </form>
  );
}

/** A single button that runs a server action, optionally after a confirm prompt. */
export function ActionButton({
  run,
  children,
  confirm: confirmText,
  className = btnSecondary,
  onDone,
}: {
  run: () => Promise<ActionResult | void>;
  children: ReactNode;
  confirm?: string;
  className?: string;
  onDone?: (result: ActionResult | void) => void;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        start(async () => {
          const result = await run();
          if (result && !result.ok) window.alert(result.error);
          onDone?.(result);
        });
      }}
    >
      {pending ? "Working…" : children}
    </button>
  );
}
