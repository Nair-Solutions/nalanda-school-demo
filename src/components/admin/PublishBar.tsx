"use client";

import { useRouter } from "next/navigation";
import { discardDraft, publish, restoreVersion } from "@/app/admin/actions";
import { ActionButton, btnPrimary, btnQuiet, btnSecondary } from "./forms";

export function PublishBar({
  isAdmin,
  unpublished,
  draftInfo,
  liveInfo,
}: {
  isAdmin: boolean;
  unpublished: boolean;
  draftInfo: string;
  liveInfo: string;
}) {
  const router = useRouter();
  const done = (r: { ok: boolean; message?: string } | void) => {
    if (r?.ok && r.message) window.alert(r.message);
    router.refresh();
  };
  return (
    <section
      aria-label="Publishing"
      className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 ${unpublished ? "bg-gold-100" : "bg-white"}`}
    >
      <div>
        <p className="text-navy-900 text-lg font-bold">
          {unpublished ? "You have unpublished changes" : "Everything is published"}
        </p>
        <p className="text-muted text-sm">{draftInfo}</p>
        <p className="text-muted text-sm">{liveInfo}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href="/api/admin/preview?path=/en" target="_blank" className={btnSecondary}>
          Preview draft ↗
        </a>
        {isAdmin ? (
          <>
            {unpublished && (
              <ActionButton
                run={discardDraft}
                confirm="Throw away all unpublished changes?"
                className={btnQuiet}
                onDone={done}
              >
                Discard changes
              </ActionButton>
            )}
            <ActionButton
              run={publish}
              confirm="Publish the draft? The public website will change immediately."
              className={btnPrimary}
              onDone={done}
            >
              Publish to website
            </ActionButton>
          </>
        ) : (
          <p className="text-muted max-w-56 text-sm">
            An admin reviews and publishes your changes.
          </p>
        )}
      </div>
    </section>
  );
}

export function PublishHistory({ items }: { items: { name: string; label: string }[] }) {
  const router = useRouter();
  if (items.length === 0) return <p className="text-muted mt-4">Nothing published yet.</p>;
  return (
    <ul className="divide-line mt-4 divide-y">
      {items.map((item, i) => (
        <li key={item.name} className="flex items-center justify-between gap-3 py-2">
          <span>
            {item.label}
            {i === 0 && (
              <span className="bg-navy-100 ml-2 rounded-full px-2 py-0.5 text-xs">live</span>
            )}
          </span>
          <ActionButton
            run={() => restoreVersion(item.name)}
            confirm="Load this version into the draft? Your current unpublished changes will be replaced."
            className={btnQuiet}
            onDone={(r) => {
              if (r?.ok && r.message) window.alert(r.message);
              router.refresh();
            }}
          >
            Load into draft
          </ActionButton>
        </li>
      ))}
    </ul>
  );
}
