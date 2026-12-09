"use client";

import { useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { pagePath } from "@/content/routes";
import { ActionLinkIcon } from "@/components/ui/ActionLink";

/**
 * Floating WhatsApp button. Visitors leave name + mobile first (saved to the
 * enquiries inbox so staff can call back), then continue to the school's chat.
 */
export function WhatsAppChat({
  number,
  locale,
  t,
}: {
  number: string;
  locale: Locale;
  t: Dictionary["whatsappChat"];
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "error" | "done">("idle");
  const [chatUrl, setChatUrl] = useState("");
  const startedAt = useRef(0);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    setState("sending");
    const response = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        parentName: name,
        phone: String(data.get("phone") ?? ""),
        email: "",
        studentName: "",
        studentClass: "",
        topic: "other",
        message,
        consent: data.get("consent") === "on",
        website: String(data.get("website") ?? ""),
        startedAt: startedAt.current,
        locale,
        source: "whatsapp",
      }),
    }).catch(() => null);
    // Wrong details: ask again. Server trouble: still let them chat rather than lose the visitor.
    if (response?.status === 422 || response?.status === 400) return setState("error");
    const text = [t.greeting.replace("{name}", name), message].filter(Boolean).join("\n");
    setChatUrl(`https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`);
    setState("done");
  };

  return (
    <div className="fixed right-4 bottom-24 z-40 lg:bottom-6" data-testid="whatsapp-chat">
      {open && (
        <div
          role="dialog"
          aria-labelledby="wa-chat-title"
          className="mb-3 w-[min(22rem,calc(100vw-2rem))] rounded-3xl bg-white p-5 shadow-[var(--shadow-float)]"
        >
          <div className="flex items-start justify-between gap-2">
            <h2 id="wa-chat-title" className="text-navy-900 text-lg font-bold">
              {t.title}
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-navy-800 hover:bg-navy-50 -m-2 rounded-full p-2"
            >
              <X aria-hidden="true" size={20} />
              <span className="sr-only">{t.close}</span>
            </button>
          </div>
          {state === "done" ? (
            <div className="mt-3 grid gap-3">
              <p role="status">{t.saved}</p>
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#146c3c] px-6 font-semibold text-white hover:bg-[#0f5530]"
              >
                <ActionLinkIcon name="whatsapp" />
                {t.continue}
              </a>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-2 grid gap-3">
              <p className="text-muted text-sm">{t.body}</p>
              <label className="grid gap-1 text-sm font-semibold">
                {t.name}
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  className="border-line rounded-xl border px-3 py-2 text-base"
                />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                {t.phone}
                <input
                  name="phone"
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  className="border-line rounded-xl border px-3 py-2 text-base"
                />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                {t.message}
                <textarea
                  name="message"
                  rows={2}
                  maxLength={1000}
                  className="border-line rounded-xl border px-3 py-2 text-base"
                />
              </label>
              <label className="flex items-start gap-2 text-sm">
                <input name="consent" type="checkbox" required className="mt-1 h-4 w-4" />
                <span>
                  {t.consent}{" "}
                  <a href={pagePath(locale, "privacy")} className="underline">
                    {t.privacy}
                  </a>
                </span>
              </label>
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              {state === "error" && (
                <p role="alert" className="text-crimson-800 text-sm font-semibold">
                  {t.error}
                </p>
              )}
              <button
                disabled={state === "sending"}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#146c3c] px-6 font-semibold text-white hover:bg-[#0f5530] disabled:opacity-60"
              >
                {t.submit}
              </button>
            </form>
          )}
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (!open && state !== "done") startedAt.current = Date.now();
          setOpen(!open);
        }}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#146c3c] text-white shadow-[var(--shadow-float)] transition-transform hover:scale-105"
      >
        <ActionLinkIcon name="whatsapp" size={28} />
        <span className="sr-only">{t.open}</span>
      </button>
    </div>
  );
}
