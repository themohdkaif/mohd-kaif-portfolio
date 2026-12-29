export type Choice = "go" | "stop" | "ask";

/** From Recoup's own rules: backend/app/engine/policy_engine.py, and its README for the reasons. */
export const cases: { q: string; rule: Choice; stamp: string; why: string }[] = [
  { q: "A payment failed because the bank was down. It was the first try.", rule: "go", stamp: "TRY AGAIN", why: "The cause can be fixed by a retry, and there are tries left." },
  { q: "A customer paused their autopay. Now a charge has failed.", rule: "stop", stamp: "HARD STOP", why: "Retrying would break their consent. Even a person can’t override this one." },
  { q: "Someone left a ₹240 cart behind. Send a reminder?", rule: "stop", stamp: "HOLD", why: "Under ₹300, the reminder costs more than the sale would earn." },
  { q: "A failed payment was flagged as risky.", rule: "ask", stamp: "ASK A PERSON", why: "Risky payments go to a person. They are never retried automatically." },
  { q: "A strategic client is late paying an invoice. Chase them?", rule: "ask", stamp: "ASK A PERSON", why: "These clients hear from a person from the very first message." },
];

/** The Ledger's sums, as in its src/lib/ledger.ts: TDS is taken on the work, not on the total. */
export function gst(hours: number, rate: number, held: boolean) {
  const work = hours * rate, tax = Math.round(work * 18) / 100, total = Math.round(work + tax), tds = held ? Math.round(work / 10) : 0;
  return { work, tax, total, tds, net: total - tds };
}
