import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { login } from "../actions";
import { ActionForm } from "@/components/admin/forms";
import { btnPrimary, input } from "@/components/admin/styles";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <Image
          src="/branding/nalanda-official-logo.png"
          alt="Nalanda English Medium Hr. Sec. School"
          width={2000}
          height={218}
          className="h-auto w-full"
          priority
        />
        <h1 className="text-navy-900 mt-8 text-2xl font-bold">Website editor</h1>
        <p className="text-muted mt-1">Sign in to edit and publish the school website.</p>
        <ActionForm action={login} className="mt-6 grid gap-4">
          <label className="grid gap-1 font-semibold">
            Email
            <input name="email" type="email" autoComplete="username" required className={input} />
          </label>
          <label className="grid gap-1 font-semibold">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={input}
            />
          </label>
          <button type="submit" className={`${btnPrimary} mt-2 min-h-12 w-full`}>
            Sign in
          </button>
        </ActionForm>
      </div>
    </main>
  );
}
