import { requireUser } from "@/lib/auth";
import { listLeads } from "@/lib/leads";

// A leading = + - @ would make Excel run the cell as a formula (CSV injection).
const cell = (v: unknown) =>
  `"${String(v ?? "")
    .replace(/^[=+\-@\t\r]/, "'$&")
    .replace(/"/g, '""')}"`;

export async function GET() {
  await requireUser();
  const columns = [
    "receivedAt",
    "source",
    "status",
    "parentName",
    "phone",
    "email",
    "studentName",
    "studentClass",
    "topic",
    "message",
    "note",
    "locale",
  ] as const;
  const rows = (await listLeads()).map((l) => columns.map((c) => cell(l[c])).join(","));
  return new Response("﻿" + [columns.join(","), ...rows].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
