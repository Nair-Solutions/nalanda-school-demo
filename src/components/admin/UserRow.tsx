"use client";

import { useRouter } from "next/navigation";
import { removeUser, setUserPassword } from "@/app/admin/actions";
import { ActionButton, btnQuiet } from "./forms";

export function UserRow({
  email,
  name,
  role,
  isSelf,
}: {
  email: string;
  name: string;
  role: string;
  isSelf: boolean;
}) {
  const router = useRouter();
  const done = (r: { ok: boolean; message?: string } | void) => {
    if (r?.ok && r.message) window.alert(r.message);
    router.refresh();
  };
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <span>
        <span className="text-navy-900 block font-semibold">
          {name} {isSelf && <span className="text-muted text-sm">(you)</span>}
        </span>
        <span className="text-muted block text-sm">
          {email} · {role}
        </span>
      </span>
      <span className="flex gap-1">
        <ActionButton
          className={btnQuiet}
          run={async () => {
            const password = window.prompt(`New password for ${email} (10+ characters):`);
            if (!password) return;
            return setUserPassword(email, password);
          }}
          onDone={done}
        >
          Set password
        </ActionButton>
        {!isSelf && (
          <ActionButton
            className={`${btnQuiet} text-crimson-800`}
            run={() => removeUser(email)}
            confirm={`Remove ${email}? They will be signed out immediately.`}
            onDone={done}
          >
            Remove
          </ActionButton>
        )}
      </span>
    </li>
  );
}
