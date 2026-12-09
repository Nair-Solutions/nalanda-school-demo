"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { MessageCircle, Send, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { pagePath } from "@/content/routes";
import { bestFaq, type Faq } from "@/lib/faq-match";
import { ActionLinkIcon } from "@/components/ui/ActionLink";

type Message = { from: "bot" | "me"; text: string; href?: string };
type Capture = null | "chat" | "whatsapp";

const field = "border-line rounded-xl border px-3 py-2 text-base";

/**
 * Floating chat: answers from the FAQ list the school edits, and when it cannot,
 * takes name + mobile for a call-back (saved to the enquiries inbox). With a
 * WhatsApp number set, visitors can also continue on WhatsApp after leaving details.
 */
export function ChatWidget({
  faqs,
  whatsapp,
  locale,
  t,
}: {
  faqs: (Faq & { href: string })[];
  whatsapp: string | null;
  locale: Locale;
  t: Dictionary["whatsappChat"];
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ from: "bot", text: t.hello }]);
  const [capture, setCapture] = useState<Capture>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const [chatUrl, setChatUrl] = useState("");
  const [lastQuestion, setLastQuestion] = useState("");
  const startedAt = useRef(0);
  const end = useRef<HTMLDivElement>(null);

  const say = (...m: Message[]) => {
    setMessages((all) => [...all, ...m]);
    requestAnimationFrame(() => end.current?.scrollIntoView({ block: "end" }));
  };

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    setLastQuestion(q);
    const i = bestFaq(q, faqs);
    if (i >= 0) {
      say({ from: "me", text: q }, { from: "bot", text: faqs[i]!.answer, href: faqs[i]!.href });
    } else {
      say({ from: "me", text: q }, { from: "bot", text: t.noAnswer });
      setCapture("chat");
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    setSending(true);
    setError(false);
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
        source: capture,
      }),
    }).catch(() => null);
    setSending(false);
    // Wrong details: ask again. Server trouble on WhatsApp: still let them chat rather than lose them.
    if (response?.status === 422 || response?.status === 400) return setError(true);
    if (capture === "whatsapp" && whatsapp) {
      const text = [t.greeting.replace("{name}", name), message].filter(Boolean).join("\n");
      setChatUrl(`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`);
      say({ from: "bot", text: t.saved });
    } else {
      say({ from: "bot", text: response?.ok ? t.callSaved : t.error });
    }
    setCapture(null);
  };

  return (
    <div className="fixed right-4 bottom-24 z-40 lg:bottom-6" data-testid="chat-widget">
      {open && (
        <div
          role="dialog"
          aria-labelledby="chat-title"
          className="mb-3 flex max-h-[min(36rem,calc(100vh-9rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-white shadow-[var(--shadow-float)]"
        >
          <div className="bg-navy-800 flex items-center justify-between gap-2 px-5 py-3 text-white">
            <h2 id="chat-title" className="font-bold">
              {t.title}
            </h2>
            <div className="flex items-center gap-1">
              {whatsapp && (
                <button
                  type="button"
                  onClick={() => setCapture("whatsapp")}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#146c3c] px-3 text-sm font-semibold"
                >
                  <ActionLinkIcon name="whatsapp" size={16} />
                  {t.whatsappButton}
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 hover:bg-white/10"
              >
                <X aria-hidden="true" size={20} />
                <span className="sr-only">{t.close}</span>
              </button>
            </div>
          </div>

          <div className="grid flex-1 content-start gap-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] ${
                  m.from === "me"
                    ? "bg-navy-800 justify-self-end text-white"
                    : "bg-navy-50 text-ink justify-self-start"
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.href && (
                  <Link
                    href={/^\/(en|hi)(\/|$)/.test(m.href) ? m.href : `/${locale}${m.href}`}
                    className="text-crimson-800 mt-1 inline-block font-semibold underline"
                  >
                    {t.openPage} →
                  </Link>
                )}
              </div>
            ))}

            {chatUrl && (
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 justify-self-start rounded-full bg-[#146c3c] px-5 font-semibold text-white"
              >
                <ActionLinkIcon name="whatsapp" />
                {t.continue}
              </a>
            )}

            {!capture && messages.length < 3 && (
              <div className="grid gap-2">
                <p className="text-muted text-sm font-semibold">{t.popular}</p>
                <div className="flex flex-wrap gap-2">
                  {faqs.slice(0, 6).map((f) => (
                    <button
                      key={f.question}
                      type="button"
                      onClick={() => ask(f.question)}
                      className="text-navy-800 ring-navy-800/30 hover:bg-navy-50 rounded-full px-3 py-1.5 text-left text-sm ring-1"
                    >
                      {f.question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!capture && messages.length >= 3 && (
              <button
                type="button"
                onClick={() => setCapture("chat")}
                className="text-navy-800 justify-self-start text-sm font-semibold underline"
              >
                {t.callMe}
              </button>
            )}

            {capture && (
              <form onSubmit={submit} className="border-line grid gap-2.5 rounded-2xl border p-3">
                <p className="text-sm font-semibold">
                  {capture === "whatsapp" ? t.body : t.callMe}
                </p>
                <label className="grid gap-1 text-sm font-semibold">
                  {t.name}
                  <input
                    name="name"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    className={field}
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
                    className={field}
                  />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  {t.message}
                  <textarea
                    name="message"
                    rows={2}
                    maxLength={1000}
                    defaultValue={lastQuestion}
                    className={field}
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
                {error && (
                  <p role="alert" className="text-crimson-800 text-sm font-semibold">
                    {t.error}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    disabled={sending}
                    className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-4 font-semibold text-white disabled:opacity-60 ${
                      capture === "whatsapp" ? "bg-[#146c3c]" : "bg-crimson-800"
                    }`}
                  >
                    {capture === "whatsapp" ? t.submit : t.callSubmit}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCapture(null)}
                    className="text-navy-800 px-3 text-sm font-semibold"
                  >
                    {t.back}
                  </button>
                </div>
              </form>
            )}
            <div ref={end} />
          </div>

          {!capture && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const input = e.currentTarget.elements.namedItem("q") as HTMLInputElement;
                ask(input.value);
                input.value = "";
              }}
              className="border-line flex gap-2 border-t p-3"
            >
              <label htmlFor="chat-q" className="sr-only">
                {t.ask}
              </label>
              <input
                id="chat-q"
                name="q"
                maxLength={300}
                placeholder={t.ask}
                autoComplete="off"
                className={`${field} flex-1`}
              />
              <button className="bg-crimson-800 rounded-full p-3 text-white">
                <Send aria-hidden="true" size={18} />
                <span className="sr-only">{t.send}</span>
              </button>
            </form>
          )}
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (!open && !startedAt.current) startedAt.current = Date.now();
          setOpen(!open);
        }}
        className="bg-crimson-800 ml-auto flex h-14 items-center gap-2 rounded-full px-5 font-semibold text-white shadow-[var(--shadow-float)] transition-transform hover:scale-105"
      >
        {open ? <X aria-hidden="true" size={22} /> : <MessageCircle aria-hidden="true" size={22} />}
        <span className={open ? "sr-only" : "hidden sm:inline"}>{t.open}</span>
        {open && <span className="sr-only">{t.close}</span>}
      </button>
    </div>
  );
}
