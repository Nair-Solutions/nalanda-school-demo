import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDraft } from "@/lib/cms";
import { findGroup, groupValue, panelsFor } from "@/lib/admin-groups";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Editor } from "@/components/admin/Editor";

export const metadata = { title: "Edit page" };

export default async function EditPage({ params }: PageProps<"/admin/edit/[group]">) {
  const session = await requireUser();
  const key = decodeURIComponent((await params).group);
  const draft = await getDraft();
  const group = findGroup(key, draft);
  if (!group) notFound();
  const value = groupValue(group, draft);
  return (
    <>
      <AdminHeader session={session} />
      <main className="mx-auto max-w-6xl px-4 pb-16">
        <Editor
          key={draft.updatedAt ?? "seed"}
          groupKey={group.key}
          title={group.label.replace(/^— /, "")}
          hint={group.hint}
          previewPath={
            group.slug === undefined ? "/en" : `/en${group.slug ? `/${group.slug}` : ""}`
          }
          isAdmin={session.role === "admin"}
          initial={value}
          panels={panelsFor(group, value)}
        />
      </main>
    </>
  );
}
