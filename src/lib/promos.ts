import type { Promo } from "../data/promos.ts";
import { toMinutes } from "./time.ts";
import type { LocalNow } from "./time.ts";

export type PromoState =
  /** Sedang berlaku saat ini juga. */
  | "live"
  /** Masih dalam masa promo, tetapi hari atau jamnya belum cocok. */
  | "running"
  /** Belum mulai. */
  | "upcoming"
  /** Sudah lewat. */
  | "ended";

function inHours(hours: { start: string; end: string }, minutes: number): "now" | "earlier-today" | "no" {
  const start = toMinutes(hours.start);
  const end = toMinutes(hours.end);
  if (start <= end) return minutes >= start && minutes < end ? "now" : "no";
  // Melewati tengah malam: bagian setelah tengah malam masih milik hari sebelumnya.
  if (minutes >= start) return "now";
  if (minutes < end) return "earlier-today";
  return "no";
}

export function promoState(promo: Promo, now: LocalNow): PromoState {
  if (promo.to && now.date > promo.to) return "ended";
  if (promo.from && now.date < promo.from) return "upcoming";

  const dayOk = (dow: number) => !promo.days || promo.days.includes(dow);

  if (!promo.hours) return dayOk(now.dow) ? "live" : "running";

  const slot = inHours(promo.hours, now.minutes);
  if (slot === "now") return dayOk(now.dow) ? "live" : "running";
  // Dini hari: yang dihitung adalah hari saat promonya dimulai, yaitu kemarin.
  if (slot === "earlier-today") return dayOk((now.dow + 6) % 7) ? "live" : "running";
  return "running";
}

/** Promo yang masih relevan, yang sedang berlaku ditaruh paling depan. */
export function visiblePromos(all: Promo[], now: LocalNow): { promo: Promo; state: PromoState }[] {
  const order: Record<PromoState, number> = { live: 0, running: 1, upcoming: 2, ended: 3 };
  return all
    .map((promo) => ({ promo, state: promoState(promo, now) }))
    .filter((entry) => entry.state !== "ended")
    .sort((a, b) => order[a.state] - order[b.state]);
}

/** Sisa hari sampai promo berakhir, termasuk hari ini. Null untuk promo tanpa tanggal akhir. */
export function daysLeft(promo: Promo, now: LocalNow): number | null {
  if (!promo.to) return null;
  return Math.round((Date.parse(`${promo.to}T00:00:00Z`) - Date.parse(`${now.date}T00:00:00Z`)) / 86_400_000) + 1;
}
