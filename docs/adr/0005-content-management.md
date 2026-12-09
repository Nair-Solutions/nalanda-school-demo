# ADR 0005: Content as typed files, no CMS (for now)

- Status: Superseded (2026-12-10) by the website editor at `/admin` (see `docs/website-editor.md`). The school asked for staff to edit every page, upload documents and add pages themselves, without the agency. The TS files below remain as the seed content.

## Context

School content (calendar, book list, teacher list, disclosures, notices) changes a few times a year, mostly as PDFs.

## Decision

Keep content in `src/content/*.ts` and PDFs in `public/documents/`. Updates go through Git: edit, push, Vercel deploys a preview, merge to publish. The agency (N.A.I.R. Solutions) makes changes on request from the school.

## When to revisit

If school staff need to publish notices themselves weekly:

- **Cheapest:** a Google Sheet (notices, documents) read at build time, plus a Vercel Deploy Hook the staff can trigger. ₹0.
- **Managed CMS:** Sanity or Decap CMS (Git-based, free) with a protected editor login.
  Either way, don't build a custom admin panel or authentication system.
