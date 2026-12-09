/** Words too common to tell questions apart. */
const stop = new Set(
  "the a an is are was do does did i we you my our your to of in on for and or what which how when where who can could will would it this that there be have has with from about at by me please school नालंदा क्या है हैं का की के को में से और या मैं मेरा मेरी आप कैसे कब कहाँ कौन कितनी कितना विद्यालय स्कूल".split(
    " ",
  ),
);

export const words = (text: string) =>
  (text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).filter(
    (w) => w.length > 1 && !stop.has(w),
  );

// "fee" matches "fees", "admission" matches "admissions".
const same = (a: string, b: string) =>
  a === b || (Math.min(a.length, b.length) >= 3 && (a.startsWith(b) || b.startsWith(a)));

export interface Faq {
  question: string;
  keywords: string;
  answer: string;
}

/** Index of the FAQ that best fits the visitor's question, or -1 when nothing fits well enough. */
export function bestFaq(query: string, faqs: Faq[]): number {
  const q = words(query);
  let best = -1;
  let bestScore = 0;
  faqs.forEach((faq, i) => {
    const strong = words(`${faq.question} ${faq.keywords}`);
    const weak = words(faq.answer);
    const score = q.reduce(
      (sum, w) => sum + (strong.some((s) => same(w, s)) ? 2 : weak.some((s) => same(w, s)) ? 1 : 0),
      0,
    );
    if (score > bestScore) [best, bestScore] = [i, score];
  });
  return bestScore >= 2 ? best : -1;
}
