import { requireUser, getUsers } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ActionForm } from "@/components/admin/forms";
import { btnPrimary, input } from "@/components/admin/styles";
import { UserRow } from "@/components/admin/UserRow";
import { addUser } from "../actions";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const session = await requireUser("admin");
  const users = await getUsers();
  return (
    <>
      <AdminHeader session={session} />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8">
        <section className="rounded-3xl bg-white p-6">
          <h1 className="text-navy-900 text-2xl font-bold">Users</h1>
          <p className="text-muted mt-1">
            <strong>Admins</strong> edit, publish and manage accounts. <strong>Editors</strong> edit
            and preview; an admin publishes their changes.
          </p>
          <ul className="divide-line mt-6 divide-y">
            {users.map((user) => (
              <UserRow
                key={user.email}
                email={user.email}
                name={user.name}
                role={user.role}
                isSelf={user.email === session.email}
              />
            ))}
          </ul>
        </section>
        <section className="rounded-3xl bg-white p-6">
          <h2 className="text-navy-900 text-xl font-bold">Add a user</h2>
          <ActionForm action={addUser} className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">
              Name
              <input name="name" required className={input} />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Email
              <input name="email" type="email" required className={input} />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Role
              <select name="role" className={input} defaultValue="editor">
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Temporary password (10+ characters)
              <input
                name="password"
                type="text"
                minLength={10}
                required
                className={input}
                autoComplete="new-password"
              />
            </label>
            <div>
              <button type="submit" className={btnPrimary}>
                Create account
              </button>
            </div>
          </ActionForm>
        </section>
      </main>
    </>
  );
}
