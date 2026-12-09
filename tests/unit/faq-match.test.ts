import { describe, expect, it } from "vitest";
import { bestFaq } from "@/lib/faq-match";
import { seedContent } from "@/content/site-content";

const faqs = (locale: "en" | "hi") =>
  seedContent.faqs.map((f) => ({
    question: f.question[locale],
    keywords: f.keywords,
    answer: f.answer[locale],
  }));
const find = (q: string, locale: "en" | "hi" = "en") => {
  const i = bestFaq(q, faqs(locale));
  return i < 0 ? null : seedContent.faqs[i]!.id;
};

describe("chat question matching", () => {
  it("finds the right answer for common parent questions", () => {
    expect(find("how much are the fees?")).toBe("fees");
    expect(find("What is the admission process")).toBe("admission");
    expect(find("which classes do you have")).toBe("classes");
    expect(find("where is it located")).toBe("location");
    expect(find("book list for class 5")).toBe("books");
    expect(find("शुल्क कितना है", "hi")).toBe("fees");
    expect(find("प्रवेश कैसे लें", "hi")).toBe("admission");
  });

  it("admits when it has no answer instead of guessing", () => {
    expect(find("do you have a swimming pool")).toBeNull();
    expect(find("hello")).toBeNull();
  });
});
