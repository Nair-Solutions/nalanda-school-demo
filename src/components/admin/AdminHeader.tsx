import Link from "next/link";
import type { Session } from "@/lib/auth";
import { logout } from "@/app/admin/actions";
import { btnQuiet } from "./styles";

export function AdminHeader({ session }: { session: Session }) {
  return (
    <header className="bg-navy-800 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/admin" className="font-display text-lg font-bold">
          Nalanda · Website editor
        </Link>
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          <Link href="/admin" className="rounded-full px-3 py-2 hover:bg-white/10">
            Pages
          </Link>
          <Link href="/admin/enquiries" className="rounded-full px-3 py-2 hover:bg-white/10">
            Enquiries
          </Link>
          {session.role === "admin" && (
            <Link href="/admin/users" className="rounded-full px-3 py-2 hover:bg-white/10">
              Users
            </Link>
          )}
          <a href="/en" target="_blank" className="rounded-full px-3 py-2 hover:bg-white/10">
            View live site ↗
          </a>
          <span className="px-3 text-white/70">
            {session.name} ({session.role})
          </span>
          <form action={logout}>
            <button className={`${btnQuiet} text-white hover:bg-white/10`}>Sign out</button>
          </form>
        </nav>
      </div>
    </header>
  );
}
