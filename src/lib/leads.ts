import "server-only";
import { randomUUID } from "node:crypto";
import { del, get, list, put } from "@vercel/blob";
import { storageConfigured } from "./cms";
import { normalizeIndianMobile, type EnquiryInput } from "./enquiry-schema";

/**
 * Every enquiry is kept as its own private file, leads/<id>.json, so staff can call back
 * even when email is not set up. One file each: two enquiries at once never overwrite each other.
 * shortcut: listing reads every file; fine for a few thousand, move to Postgres with the school management system.
 */
export const leadStatuses = ["new", "called", "follow-up", "admitted", "closed"] as const;
export type LeadStatus = (typeof leadStatuses)[number];

export interface Lead extends Omit<EnquiryInput, "consent"> {
  id: string;
  receivedAt: string;
  source: "form" | "whatsapp" | "chat";
  locale: string;
  status: LeadStatus;
  note: string;
}

export const isLeadId = (id: string) => /^\d{13}-[a-f0-9]{8}$/.test(id);
const path = (id: string) => `leads/${id}.json`;

async function write(lead: Lead) {
  await put(path(lead.id), JSON.stringify(lead), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

/** Returns false when storage is not connected, so the caller can still try email. */
export async function saveLead(
  data: EnquiryInput,
  source: Lead["source"],
  locale: string,
): Promise<boolean> {
  if (!storageConfigured()) return false;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- consent is implied by saving
  const { consent, ...rest } = data;
  await write({
    ...rest,
    phone: normalizeIndianMobile(data.phone) ?? data.phone,
    id: `${Date.now()}-${randomUUID().slice(0, 8)}`,
    receivedAt: new Date().toISOString(),
    source,
    locale,
    status: "new",
    note: "",
  });
  return true;
}

export async function getLead(id: string): Promise<Lead | null> {
  if (!isLeadId(id)) return null;
  const result = await get(path(id), { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return JSON.parse(await new Response(result.stream).text()) as Lead;
}

/** Newest first. */
export async function listLeads(): Promise<Lead[]> {
  if (!storageConfigured()) return [];
  const ids: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "leads/", cursor, limit: 1000 });
    ids.push(...page.blobs.map((b) => b.pathname.slice(6, -5)).filter(isLeadId));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  const leads = await Promise.all(ids.map(getLead));
  return leads.filter((l): l is Lead => l !== null).sort((a, b) => (a.id < b.id ? 1 : -1));
}

export async function updateLead(id: string, patch: Pick<Lead, "status" | "note">) {
  const lead = await getLead(id);
  if (!lead) throw new Error("That enquiry no longer exists.");
  await write({ ...lead, ...patch });
}

export async function deleteLead(id: string) {
  if (isLeadId(id)) await del(path(id));
}
