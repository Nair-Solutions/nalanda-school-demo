# Website editor

Live at **https://nalanda-school-demo.vercel.app/admin**. Sign-in details for the first admin are in
`.env.admin` on the developer's machine (never committed). Change that password after the first sign-in
(Users → Set password).

## What staff can do

| Task                               | Where                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------- |
| Change any text, English and Hindi | Pages → pick a page → "Text on this page" (English left, Hindi right)   |
| School phone, email, address       | Pages → Site-wide → School details                                      |
| Menu labels, footer, buttons       | Pages → Site-wide                                                       |
| Homepage picture and notices       | Pages → Home → Homepage hero picture / Notices                          |
| PDFs parents download              | Rules & Regulations pages → Downloadable documents → Upload             |
| Downloads on any other page        | Any page → Extra sections → + Downloads → + Add file → Upload           |
| Text, picture or button sections   | Any page → Extra sections → + Text / + Picture / + Button link          |
| A brand-new page                   | Pages → Add a new page (tick "Show in main menu" to put it in the menu) |
| Gallery, facilities, results       | Pages → Gallery / Facilities / Achievements                             |
| See changes before they go live    | Save draft → Preview (a yellow bar marks preview mode)                  |
| Make changes live                  | Admin: Publish to website                                               |
| Undo a bad publish                 | Admin: Published versions → Load into draft → Publish                   |
| Add or remove staff accounts       | Admin: Users                                                            |

**Roles.** Editors edit and preview. Admins also publish, discard drafts, restore versions, delete
pages and manage accounts.

## How it works

- Content is one JSON document per state in a **private Vercel Blob store**: `cms/draft.json`,
  `cms/published.json`, `cms/history/*.json` and `cms/users.json`. The original TypeScript content
  files are the seed: until something is published the site shows them, and new text added in code is
  merged under saved copy automatically.
- Public pages stay statically generated. They read the published copy through a tagged cache that
  **Publish** clears, so the live site updates immediately.
- **Preview** uses Next.js draft mode for the signed-in user only.
- **Uploads** go straight from the browser to Blob storage (up to 50 MB; PDFs, images, Office files)
  and are served from `/files/<name>`. HTML and SVG are refused, so uploads cannot run scripts on the site.
- **Sign-in:** scrypt-hashed passwords, a signed http-only session cookie (12 hours), rate-limited
  login, and accounts re-checked on every request (removing a user signs them out immediately).
  The first admin comes from `ADMIN_EMAIL`/`ADMIN_PASSWORD` and is saved as a normal account on
  first sign-in.

## Environment variables

| Name                            | Purpose                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `BLOB_READ_WRITE_TOKEN`         | Set by connecting a Blob store (`nalanda-cms` live, `nalanda-cms-dev` local) |
| `AUTH_SECRET`                   | 32+ random characters for signing sessions                                   |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account (used only while no accounts exist)                      |

## Known limits

- Two people saving the same draft at the same moment: the last save wins. Fine for a school office;
  moves to PostgreSQL with row-level saves in the school management system.
- Built-in pages keep their layout; staff change their text and pictures and add sections at the end.
  New pages are built entirely from sections.

## Demo script (5 minutes)

1. Open `/admin`, sign in. Show the page list in menu order.
2. Home → change the hero sentence in English and Hindi → add a notice → Save draft.
3. Preview: show the yellow preview bar; open the live site in another tab to show nothing changed yet.
4. Publish → reload the live site: the change is there.
5. Add a new page "Fee Structure" with "Show in main menu" → + Downloads → upload a PDF → Save → Publish → open it from the menu and download the PDF.
6. Published versions → load the previous version → Publish (undo).
7. Users → add an Editor account to show roles.
