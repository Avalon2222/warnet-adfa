import { site } from "../data/site.ts";
import type { Lang } from "./types.ts";

/** Jam lokal tempatnya (WIB). Semua tanggal dan jam di aplikasi ini berupa teks lokal. */
export type LocalNow = { date: string; time: string; minutes: number; dow: number };

const pad = (value: number) => String(value).padStart(2, "0");

export function localNow(now: Date = new Date()): LocalNow {
  const shifted = new Date(now.getTime() + site.utcOffsetHours * 3_600_000);
  const minutes = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  return {
    date: `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`,
    time: fromMinutes(minutes),
    minutes,
    dow: shifted.getUTCDay(),
  };
}

export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function isTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h! * 60 + m!;
}

export function fromMinutes(minutes: number): string {
  const wrapped = ((minutes % 1440) + 1440) % 1440;
  return `${pad(Math.floor(wrapped / 60))}:${pad(wrapped % 60)}`;
}

export function addDays(date: string, days: number): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function dayOfWeek(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

const dayNames: Record<Lang, string[]> = {
  id: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

const monthNames: Record<Lang, string[]> = {
  id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

/** "Selasa, 22 Desember 2026" atau "Tuesday, 22 December 2026". */
export function longDate(date: string, lang: Lang): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${dayNames[lang][dayOfWeek(date)]}, ${d} ${monthNames[lang][m! - 1]} ${y}`;
}

/** "22 Desember 2026" atau "22 December 2026". */
export function plainDate(date: string, lang: Lang): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${monthNames[lang][m! - 1]} ${y}`;
}

/** "31 Des" atau "31 Dec". */
export function shortDate(date: string, lang: Lang): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${monthNames[lang][m! - 1]!.slice(0, 3)}`;
}
