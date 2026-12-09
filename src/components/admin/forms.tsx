"use client";

import { useActionState, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/app/admin/actions";

import { btnSecondary } from "./styles";
export { input, btn, btnPrimary, btnSecondary, btnQuiet } from "./styles";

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
