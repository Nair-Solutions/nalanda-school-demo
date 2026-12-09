import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { leadStatuses, listLeads } from "@/lib/leads";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ActionButton, ActionForm } from "@/components/admin/forms";
import { btn, btnQuiet, btnSecondary, input } from "@/components/admin/styles";
import { removeLead, saveLead } from "../actions";

export const metadata = { title: "Enquiries" };

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const session = await requireUser();
  const { status } = await searchParams;
  const all = await listLeads();
  const leads = typeof status === "string" ? all.filter((l) => l.status === status) : all;
  const count = (s: string) => all.filter((l) => l.status === s).length;

  return (
    <>
      <AdminHeader session={session} />
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-navy-900 text-2xl font-bold">Enquiries</h1>
            <p className="text-muted mt-1">
              Everyone who used an enquiry form or the WhatsApp chat button. Call them back, then
              set the status and a note so other staff can see it was handled.
            </p>
          </div>
          <a href="/admin/enquiries/export" download className={btnSecondary}>
            Download for Excel (CSV)
          </a>
        </div>

        <nav aria-label="Filter by status" className="flex flex-wrap gap-2 text-sm">
          <Link href="/admin/enquiries" className={`${btnQuiet} ${status ? "" : "bg-navy-100"}`}>
            All ({all.length})
          </Link>
          {leadStatuses.map((s) => (
            <Link
              key={s}
              href={`/admin/enquiries?status=${s}`}
              className={`${btnQuiet} ${status === s ? "bg-navy-100" : ""}`}
            >
              {s} ({count(s)})
            </Link>
          ))}
        </nav>

        {leads.length === 0 && (
          <p className="text-muted rounded-3xl bg-white p-6">No enquiries here yet.</p>
        )}

        <ul className="grid gap-4">
          {leads.map((lead) => (
            <li key={lead.id} className="rounded-3xl bg-white p-6" data-testid="lead">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-navy-900 text-lg font-bold">{lead.parentName}</p>
                  <p className="text-muted text-sm">
                    {when(lead.receivedAt)} ·{" "}
                    {
                      { whatsapp: "WhatsApp button", chat: "Website chat", form: "Enquiry form" }[
                        lead.source
                      ]
                    }{" "}
                    · topic: {lead.topic} · {lead.locale === "hi" ? "Hindi" : "English"} site
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={`tel:+91${lead.phone}`} className={`${btn} bg-navy-800 text-white`}>
                    Call +91 {lead.phone}
                  </a>
                  <a
                    href={`https://wa.me/91${lead.phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${btn} bg-[#146c3c] text-white`}
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm md:grid-cols-3">
                {lead.email && (
                  <div>
                    <dt className="inline font-semibold">Email: </dt>
                    <dd className="inline">{lead.email}</dd>
                  </div>
                )}
                {lead.studentName && (
                  <div>
                    <dt className="inline font-semibold">Student: </dt>
                    <dd className="inline">{lead.studentName}</dd>
                  </div>
                )}
                {lead.studentClass && (
                  <div>
                    <dt className="inline font-semibold">Class: </dt>
                    <dd className="inline">{lead.studentClass}</dd>
                  </div>
                )}
              </dl>
              {lead.message && (
                <p className="bg-navy-50 mt-3 rounded-xl p-3 whitespace-pre-wrap">{lead.message}</p>
              )}
              <ActionForm
                key={`${lead.status}|${lead.note}`}
                action={saveLead}
                className="mt-4 grid gap-3 md:grid-cols-[12rem_1fr_auto]"
              >
                <input type="hidden" name="id" value={lead.id} />
                <label className="grid gap-1 text-sm font-semibold">
                  Status
                  <select name="status" defaultValue={lead.status} className={input}>
                    {leadStatuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Staff note
                  <input
                    name="note"
                    defaultValue={lead.note}
                    maxLength={2000}
                    placeholder="e.g. Called 12 Dec, visiting Saturday"
                    className={input}
                  />
                </label>
                <div className="flex items-end gap-2">
                  <button className={btnSecondary}>Save</button>
                  {session.role === "admin" && (
                    <ActionButton
                      run={removeLead.bind(null, lead.id)}
                      confirm="Delete this enquiry permanently? Do this when the family asks for their details to be removed."
                      className={`${btn} text-crimson-800 hover:bg-crimson-50`}
                    >
                      Delete
                    </ActionButton>
                  )}
                </div>
              </ActionForm>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
