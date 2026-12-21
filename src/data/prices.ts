import { tx } from "../lib/types.ts";
import type { Text } from "../lib/types.ts";

export type DeviceId = "pc" | "ps4" | "ps5";

export type Rate = {
  /** Harga paket 1, 3, dan 5 jam dalam rupiah. */
  packs: Record<1 | 3 | 5, number>;
  /** Paket Begadang: harga tetap untuk main di jam malam. */
  gadang: number;
};

/** Harga contoh untuk demo. */
export const rates: Record<DeviceId, Rate> = {
  pc: { packs: { 1: 12_000, 3: 33_000, 5: 55_000 }, gadang: 60_000 },
  ps4: { packs: { 1: 12_000, 3: 33_000, 5: 55_000 }, gadang: 60_000 },
  ps5: { packs: { 1: 17_000, 3: 48_000, 5: 75_000 }, gadang: 100_000 },
};

/** Jendela Paket Begadang, jam lokal (WIB). */
export const gadangWindow = { start: "22:00", end: "06:00" } as const;

export const deviceNames: Record<DeviceId, Text> = {
  pc: tx("PC gaming", "Gaming PC"),
  ps4: tx("PlayStation 4", "PlayStation 4"),
  ps5: tx("PlayStation 5", "PlayStation 5"),
};

export const deviceShort: Record<DeviceId, string> = { pc: "PC", ps4: "PS4", ps5: "PS5" };

export const deviceIds: DeviceId[] = ["pc", "ps4", "ps5"];
