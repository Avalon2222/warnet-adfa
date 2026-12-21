import { gadangWindow, rates } from "../data/prices.ts";
import type { DeviceId } from "../data/prices.ts";
import { toMinutes } from "./time.ts";

export const MAX_HOURS = 24;

const PACK_SIZES = [5, 3, 1] as const;
type PackSize = (typeof PACK_SIZES)[number];

export type PackLine = { hours: PackSize; count: number; price: number };

export type Combo = {
  /** Total harga paket, dalam rupiah. */
  total: number;
  /** Paket yang dipakai, dari yang terbesar. */
  packs: PackLine[];
  /** Jumlah jam yang didapat. Bisa lebih dari yang diminta kalau itu justru lebih murah. */
  hours: number;
};

/**
 * Kombinasi paket 1, 3, dan 5 jam yang paling murah untuk main selama `hours` jam.
 * Contoh: 7 jam di PC lebih murah dengan 3 + 3 + 1 (Rp78.000) daripada 5 + 1 + 1 (Rp79.000).
 */
export function cheapestCombo(device: DeviceId, hours: number): Combo {
  if (!Number.isInteger(hours) || hours < 0 || hours > MAX_HOURS) throw new RangeError("Durasi harus bilangan bulat 0 sampai 24 jam.");
  const price = rates[device].packs;
  const limit = hours + 4;

  // best[h] = harga termurah untuk tepat h jam, pick[h] = paket terakhir yang dipakai.
  const best: number[] = [0];
  const pick: (PackSize | 0)[] = [0];
  for (let h = 1; h <= limit; h++) {
    best[h] = Infinity;
    pick[h] = 0;
    for (const size of PACK_SIZES) {
      if (size > h) continue;
      const candidate = best[h - size]! + price[size];
      if (candidate < best[h]!) {
        best[h] = candidate;
        pick[h] = size;
      }
    }
  }

  // Ambil jam lebih hanya kalau totalnya benar-benar lebih murah.
  let chosen = hours;
  for (let h = hours + 1; h <= limit; h++) if (best[h]! < best[chosen]!) chosen = h;

  const counts: Record<PackSize, number> = { 5: 0, 3: 0, 1: 0 };
  for (let h = chosen; h > 0; h -= pick[h]!) counts[pick[h] as PackSize]++;

  const packs = PACK_SIZES.filter((size) => counts[size] > 0).map((size) => ({ hours: size, count: counts[size], price: price[size] }));
  return { total: best[chosen]!, packs, hours: chosen };
}

/** Berapa menit dari sesi main yang jatuh di dalam satu malam Paket Begadang (22.00 sampai 06.00). */
export function gadangOverlap(startMinutes: number, hours: number): number {
  const start = toMinutes(gadangWindow.start);
  const end = toMinutes(gadangWindow.end) + 1440;
  const sessionEnd = startMinutes + hours * 60;
  let most = 0;
  // Malam sebelumnya, malam ini, dan malam berikutnya.
  for (const shift of [-1440, 0, 1440]) {
    const overlap = Math.min(sessionEnd, end + shift) - Math.max(startMinutes, start + shift);
    if (overlap > most) most = overlap;
  }
  return most;
}

export type Estimate = {
  total: number;
  /** Harga kalau hanya memakai paket per jam. */
  regular: Combo;
  /** Terisi kalau memakai Paket Begadang lebih murah. */
  gadang?: { price: number; coveredMinutes: number; rest: Combo };
  saving: number;
};

/**
 * Perkiraan biaya satu unit. Kalau jam mulai diketahui dan sebagian sesi jatuh di jam
 * malam, Paket Begadang ikut dibandingkan: jam di luar jendela tetap dihitung per paket.
 */
export function estimate(device: DeviceId, hours: number, startTime?: string): Estimate {
  const regular = cheapestCombo(device, hours);
  if (startTime === undefined || hours === 0) return { total: regular.total, regular, saving: 0 };

  const covered = gadangOverlap(toMinutes(startTime), hours);
  if (covered <= 0) return { total: regular.total, regular, saving: 0 };

  const restHours = Math.ceil((hours * 60 - covered) / 60);
  const rest = cheapestCombo(device, restHours);
  const withGadang = rates[device].gadang + rest.total;
  if (withGadang >= regular.total) return { total: regular.total, regular, saving: 0 };

  return {
    total: withGadang,
    regular,
    gadang: { price: rates[device].gadang, coveredMinutes: covered, rest },
    saving: regular.total - withGadang,
  };
}
