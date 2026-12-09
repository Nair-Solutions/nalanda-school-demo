import { beforeAll, describe, expect, it } from "vitest";
import { hashPassword, readSessionToken, signSession, verifyPassword } from "@/lib/auth";
import { isUploadName } from "@/lib/cms";
import { partsSchema, sameStringShape, seedContent, withSeed } from "@/content/site-content";

beforeAll(() => {
  process.env.AUTH_SECRET = "test-secret-that-is-at-least-32-characters-long";
});

describe("passwords and sessions", () => {
  it("verifies the right password only", () => {
    const hash = hashPassword("correct horse battery");
    expect(verifyPassword("correct horse battery", hash)).toBe(true);
    expect(verifyPassword("wrong password", hash)).toBe(false);
  });

  it("accepts its own session tokens and rejects tampered or expired ones", () => {
    const token = signSession("admin@school.in", 1_000);
    expect(readSessionToken(token, 2_000)).toBe("admin@school.in");
    const [payload, sig] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ email: "x@y.z", exp: 9e15 })).toString("base64url");
    expect(readSessionToken(`${forged}.${sig}`, 2_000)).toBeNull();
    expect(readSessionToken(`${payload}.${sig}`, 1_000 + 13 * 3600_000)).toBeNull();
    expect(readSessionToken(undefined)).toBeNull();
  });
});

describe("content", () => {
  it("fills keys missing from saved content from the seed", () => {
    const merged = withSeed({ dict: { en: { home: { heroLead: "Edited" } } }, pages: [] });
    expect(merged.dict.en.home.heroLead).toBe("Edited");
    expect(merged.dict.en.home.metaTitle).toBe(seedContent.dict.en.home.metaTitle);
    expect(merged.dict.hi.nav.home).toBe(seedContent.dict.hi.nav.home);
  });

  it("the seed passes its own validation", () => {
    expect(partsSchema.safeParse(seedContent).success).toBe(true);
  });

  it("rejects dangerous links and clashing page addresses", () => {
    const bad = partsSchema.shape.notices.safeParse([
      { id: "1", date: "2026-12-10", title: { en: "x", hi: "x" }, href: "javascript:alert(1)" },
    ]);
    expect(bad.success).toBe(false);
    const clash = partsSchema.shape.pages.element.safeParse({
      slug: "about",
      title: { en: "A", hi: "" },
      lead: { en: "", hi: "" },
      inMenu: false,
    });
    expect(clash.success).toBe(false);
  });

  it("only accepts dictionary text with the original shape", () => {
    const home = seedContent.dict.en.home;
    expect(sameStringShape(home, { ...home })).toBe(true);
    expect(sameStringShape(home, { ...home, extra: "x" })).toBe(false);
    expect(sameStringShape(home, { ...home, heroLead: 5 })).toBe(false);
  });
});

describe("uploaded file names", () => {
  it("allows plain names and refuses paths", () => {
    expect(isUploadName("fee-structure-2027-28-T33IP9.pdf")).toBe(true);
    for (const bad of ["../cms/users.json", "cms/users.json", "..", ".env", "a..b", ""]) {
      expect(isUploadName(bad)).toBe(false);
    }
  });
});

describe("editor panels", () => {
  it("show every text key and part of every screen exactly once", async () => {
    const { builtInGroups, groupValue, panelsFor } = await import("@/lib/admin-groups");
    for (const group of builtInGroups) {
      const value = groupValue(group, seedContent);
      const panels = panelsFor(group, value);
      const shown = panels.flatMap((p) =>
        p.dict ? p.dict.keys.map((k) => `${p.dict!.section}.${k}`) : [],
      );
      const expected = group.dict.flatMap((section) =>
        Object.keys(value.dict.en[section] as object).map((k) => `${section}.${k}`),
      );
      expect(shown.sort(), group.key).toEqual(expected.sort());
      expect(panels.flatMap((p) => p.parts ?? []).sort(), group.key).toEqual(
        [...group.parts].sort(),
      );
    }
  });

  it("refuses pictures from other websites and accepts uploads", () => {
    const hero = { ...seedContent.heroImage, width: 10, height: 10 };
    expect(
      partsSchema.shape.heroImage.safeParse({ ...hero, src: "https://x.com/a.jpg" }).success,
    ).toBe(false);
    expect(partsSchema.shape.heroImage.safeParse({ ...hero, src: "/files/a-1.jpg" }).success).toBe(
      true,
    );
  });
});

describe("buttons, enquiries", () => {
  it("gives buttons saved before icons existed their old look", () => {
    const content = withSeed({
      footerLinks: [{ label: { en: "A", hi: "" }, href: "/en", style: "button" }],
      sections: { about: [{ id: "b1", type: "button", label: { en: "B", hi: "" }, href: "/en" }] },
    });
    expect(content.footerLinks[0]).toMatchObject({ icon: "arrow-right", style: "crimson" });
    expect(content.sections.about![0]).toMatchObject({ icon: "arrow-right", style: "crimson" });
  });

  it("accepts only valid enquiry emails and WhatsApp numbers", () => {
    expect(partsSchema.shape.enquiryEmails.safeParse(["office@school.in", ""]).success).toBe(true);
    expect(partsSchema.shape.enquiryEmails.safeParse(["not-an-email"]).success).toBe(false);
    expect(
      partsSchema.shape.whatsappChat.safeParse({ enabled: true, number: "+91 98765 43210" })
        .success,
    ).toBe(true);
    expect(
      partsSchema.shape.whatsappChat.safeParse({ enabled: true, number: "wa.me/123" }).success,
    ).toBe(false);
  });

  it("recognises only inbox ids it created", async () => {
    const { isLeadId } = await import("@/lib/leads");
    expect(isLeadId("1765350000000-a1b2c3d4")).toBe(true);
    expect(isLeadId("../cms/users")).toBe(false);
  });
});
