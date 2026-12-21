import { hoursLabel, rupiah } from "../format.ts";
import { estimate } from "../pricing.ts";
import type { LocalNow } from "../time.ts";
import type { Lang } from "../types.ts";
import { cleanPlan, durationOptions, isReady, planCard, readBudget, readPlan, withinBudget } from "./plan.ts";
import type { Plan, PlanCard } from "./plan.ts";
import { findGame, quickReply } from "./quick.ts";
import type { Reply } from "./quick.ts";

export type Turn = { role: "user" | "assistant"; text: string };
export type Answer = Reply & { card?: PlanCard };

/** Rencana dari seluruh obrolan: pesan terbaru menimpa yang lama. */
export function planFromTurns(turns: Turn[], now: LocalNow): Plan {
  const merged = turns.filter((turn) => turn.role === "user").reduce<Plan>((plan, turn) => ({ ...plan, ...readPlan(turn.text, now) }), {});
  return cleanPlan(merged, now);
}

/**
 * Jawaban tanpa model bahasa. Kalau pesannya berisi rencana main, biayanya dihitung dan
 * disertai kartu yang bisa langsung dimasukkan ke formulir. Selain itu, jawaban kata kunci.
 */
export function localAnswer(turns: Turn[], lang: Lang, now: LocalNow): Answer {
  const id = lang === "id";
  const text = turns.at(-1)?.text ?? "";
  const fresh = readPlan(text, now);
  const before = planFromTurns(turns.slice(0, -1), now);
  const plan = planFromTurns(turns, now);

  const budget = readBudget(text);
  if (budget && !fresh.hours) {
    const fits = withinBudget(budget).filter((item) => !fresh.kind || item.device === fresh.kind);
    if (fits.every((item) => item.hours === 0)) {
      return { section: "harga", text: id ? `Dengan ${rupiah(budget)} belum cukup untuk 1 jam. PC dan PS4 mulai Rp12.000 per jam, PS5 mulai Rp17.000.` : `${rupiah(budget, lang)} does not cover an hour yet. PC and PS4 start at Rp12,000 an hour, PS5 at Rp17,000.` };
    }
    const lines = fits.map((item) => (item.hours ? `${item.name}: ${id ? "sampai" : "up to"} ${hoursLabel(item.hours, lang)} (${rupiah(item.total, lang)})` : `${item.name}: ${id ? "belum cukup untuk 1 jam" : "not enough for an hour"}`));
    return { section: "harga", text: `${id ? `Dengan ${rupiah(budget)} per orang, bisa main:` : `With ${rupiah(budget, lang)} per person you can play:`}\n${lines.join("\n")}` };
  }

  const followUp = Boolean(before.kind || before.hours || before.time) && Object.keys(fresh).length > 0 && text.trim().split(/\s+/).length <= 7;
  const asksRules = /telat|terlambat|late|toleransi|buka|tutup|open|close|refund|batal|cancel/i.test(text);
  const planning = !asksRules && (Boolean(fresh.hours) || (Boolean(fresh.time) && Boolean(fresh.kind ?? before.kind)) || (followUp && !findGame(text.toLowerCase())));

  if (planning) {
    if (isReady(plan)) {
      return { section: "booking", card: planCard(plan, lang), text: id ? "Ini perkiraan biayanya. Kalau sudah cocok, langsung masukkan ke formulir booking." : "Here is the estimate. If it looks right, put it straight into the booking form." };
    }
    if (plan.kind === "pc" || plan.kind === "ps4" || plan.kind === "ps5") {
      return { section: "harga", text: `${id ? "Mau main berapa jam? Contohnya:" : "How many hours? For example:"}\n${durationOptions(plan.kind, plan.time, lang).join("\n")}` };
    }
    if (plan.hours) {
      const hours = plan.hours;
      const lines = (["pc", "ps4", "ps5"] as const).map((device) => `${device.toUpperCase()}: ${rupiah(estimate(device, hours, plan.time).total, lang)}`);
      return { section: "harga", text: `${id ? `Untuk ${hoursLabel(hours, lang)}:` : `For ${hoursLabel(hours, lang)}:`}\n${lines.join("\n")}\n${id ? "Mau main di PC, PS4, atau PS5?" : "PC, PS4 or PS5?"}` };
    }
  }

  return quickReply(text, lang, now);
}
