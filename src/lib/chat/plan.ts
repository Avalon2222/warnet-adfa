import { deviceIds, deviceShort, gadangWindow } from "../../data/prices.ts";
import { bookingKinds, endTime, kindNames, policy, quote } from "../booking.ts";
import type { BookingKind } from "../booking.ts";
import { hoursLabel, rupiah } from "../format.ts";
import { estimate, MAX_HOURS } from "../pricing.ts";
import { addDays, fromMinutes, isDate, isTime, shortDate, toMinutes } from "../time.ts";
import type { LocalNow } from "../time.ts";
import type { Lang } from "../types.ts";

/** Rencana main yang terbaca dari obrolan. Bagian yang belum disebut dibiarkan kosong. */
export type Plan = { kind?: BookingKind; hours?: number; time?: string; players?: number; date?: string };

/** Rencana yang sudah cukup lengkap untuk dihitung dan dimasukkan ke formulir. */
export type ReadyPlan = Plan & { kind: BookingKind; hours: number };

export type PlanCard = {
  title: string;
  lines: string[];
  /** Kosong untuk ruang VIP, karena harganya dikonfirmasi admin. */
  total?: string;
  plan: ReadyPlan;
};

const has = (text: string, pattern: string) => new RegExp(`(^|[^a-z0-9])(${pattern})(?![a-z])`, "i").test(text);

function readKind(text: string): BookingKind | undefined {
  const vip = has(text, "vip");
  if (vip && /(^|[^a-z])(ps|playstation)\s*\d?/i.test(text)) return "vip-ps";
  if (vip && has(text, "pc|komputer|computer")) return "vip-pc";
  if (vip) return undefined;
  if (/(ps|playstation)\s*5/i.test(text)) return "ps5";
  if (/(ps|playstation)\s*4/i.test(text)) return "ps4";
  if (has(text, "pc|komputer|computer")) return "pc";
  return undefined;
}

const numberWords: Record<string, number> = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
const number = `(\\d{1,2}|${Object.keys(numberWords).join("|")})`;
const toNumber = (value: string) => numberWords[value.toLowerCase()] ?? Number(value);

function readHours(text: string): number | undefined {
  // "3 jam" adalah durasi, sedangkan "jam 3" adalah waktu.
  const match = text.match(new RegExp(`(?:^|[^\\d.:a-z])${number}\\s*(?:jam|hours?|hrs?)(?![a-z])(?!\\s*\\d)`, "i"));
  if (!match) return undefined;
  const hours = toNumber(match[1]!);
  return hours >= 1 && hours <= MAX_HOURS ? hours : undefined;
}

/**
 * Apakah durasi ini memang berasal dari obrolan: angkanya tertulis, atau tersirat dari
 * jam selesai dan paket. Tanpa ini, "berdua" bisa terbaca model sebagai 2 jam.
 */
export function mentionsHours(text: string, hours: number): boolean {
  const words = Object.keys(numberWords).filter((word) => numberWords[word] === hours);
  return has(text, "sampai|sampe|hingga|until|till|begadang|semalaman|seharian") || new RegExp(`(^|[^\\d.:a-z])(${[hours, ...words].join("|")})\\s*(jam|hours?|hrs?|h|j)?(?![a-z\\d.:])`, "i").test(text);
}

function readTime(text: string, now: LocalNow): string | undefined {
  const match = text.match(/(?:^|[^a-z])(?:jam|pukul|pkl|at|from)\s*(\d{1,2})(?:[.:](\d{2}))?\s*(am|pm)?(?!\d)(?!\s*(?:jam|hours?|orang))/i);
  if (!match) return undefined;
  let hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  if (hour > 24 || minute > 59) return undefined;
  if (hour === 24) hour = 0;
  if (hour <= 12) {
    const pm = match[3]?.toLowerCase() === "pm";
    const am = match[3]?.toLowerCase() === "am" || has(text, "pagi|subuh|morning");
    if (pm || (!am && has(text, "sore|afternoon|evening"))) hour = (hour % 12) + 12;
    else if (am) hour = hour % 12;
    else if (has(text, "malam|malem|mlm|tonight|night")) hour = hour === 12 ? 0 : hour >= 5 ? hour + 12 : hour;
    else if (has(text, "siang|noon")) hour = hour <= 4 ? hour + 12 : hour;
    // Tanpa keterangan: kalau versi paginya sudah lewat hari ini, yang dimaksud versi sore atau malam.
    else if (hour < 12 && hour * 60 + minute <= now.minutes && (hour + 12) * 60 + minute > now.minutes) hour += 12;
  }
  return fromMinutes(Math.floor((hour * 60 + minute) / 30) * 30);
}

function readPlayers(text: string): number | undefined {
  const words: [string, number][] = [["sendiri|sendirian|solo|alone", 1], ["berdua|couple", 2], ["bertiga", 3], ["berempat", 4], ["berlima", 5], ["berenam", 6]];
  for (const [pattern, count] of words) if (has(text, pattern)) return count;
  const match = text.match(new RegExp(`(?:^|[^\\da-z])${number}\\s*(?:orang|org|pemain|people|players?|friends)(?![a-z])`, "i"));
  const count = match ? toNumber(match[1]!) : 0;
  return count >= 1 && count <= policy.maxPlayers ? count : undefined;
}

function readDate(text: string, now: LocalNow): string | undefined {
  if (has(text, "lusa")) return addDays(now.date, 2);
  if (has(text, "besok|bsk|tomorrow")) return addDays(now.date, 1);
  if (has(text, "hari ini|malam ini|malem ini|nanti|sekarang|today|tonight")) return now.date;
  return undefined;
}

export function readPlan(text: string, now: LocalNow): Plan {
  const plan: Plan = { kind: readKind(text), hours: readHours(text), time: readTime(text, now), players: readPlayers(text), date: readDate(text, now) };
  return Object.fromEntries(Object.entries(plan).filter(([, value]) => value !== undefined)) as Plan;
}

/**
 * Merapikan rencana dari sumber yang tidak dipercaya (keluaran model): nilai di luar aturan
 * dibuang, bukan ditebak. Tanggal digeser ke besok kalau jamnya sudah lewat hari ini.
 */
export function cleanPlan(value: unknown, now: LocalNow): Plan {
  if (!value || typeof value !== "object") return {};
  const raw = value as Record<string, unknown>;
  const plan: Plan = {};
  if (bookingKinds.includes(raw.kind as BookingKind)) plan.kind = raw.kind as BookingKind;
  if (Number.isInteger(raw.hours) && (raw.hours as number) >= 1 && (raw.hours as number) <= MAX_HOURS) plan.hours = raw.hours as number;
  if (Number.isInteger(raw.players) && (raw.players as number) >= 1 && (raw.players as number) <= policy.maxPlayers) plan.players = raw.players as number;
  if (isTime(raw.time)) plan.time = fromMinutes(Math.floor(toMinutes(raw.time) / 30) * 30);
  if (isDate(raw.date) && raw.date >= now.date && raw.date <= addDays(now.date, policy.maxDaysAhead)) plan.date = raw.date;
  if (plan.time && (plan.date ?? now.date) === now.date) plan.date = toMinutes(plan.time) <= now.minutes ? addDays(now.date, 1) : now.date;
  if (plan.kind === "vip-pc") {
    if (plan.hours) plan.hours = Math.max(policy.vipPc.minHours, plan.hours);
    if (plan.players) plan.players = Math.max(policy.vipPc.minPcs, plan.players);
    const first = addDays(now.date, policy.vipPc.minDaysAhead);
    if (plan.date && plan.date < first) plan.date = first;
  }
  return plan;
}

export const isReady = (plan: Plan): plan is ReadyPlan => Boolean(plan.kind && plan.hours);

/** Kartu biaya. Angkanya selalu dari mesin harga, tidak pernah dari teks obrolan. */
export function planCard(plan: ReadyPlan, lang: Lang): PlanCard {
  const id = lang === "id";
  const { kind, hours, time, date } = plan;
  const isPc = kind === "pc" || kind === "vip-pc";
  const players = plan.players ?? (kind === "vip-pc" ? policy.vipPc.minPcs : 1);
  const price = quote({ kind, hours, players, name: "", date: date ?? "", time: time ?? "" });
  const lines: string[] = [];
  if (time) {
    const end = endTime(time, hours);
    lines.push(`${date ? `${shortDate(date, lang)}, ` : ""}${time} - ${end.time} WIB${end.nextDay ? (id ? " (besoknya)" : " (next day)") : ""}`);
  }
  if (price && price.units > 1) lines.push(`${price.units} PC × ${rupiah(price.perUnit, lang)}`);
  if (price?.usesGadang) lines.push(id ? "Sudah memakai Paket Begadang" : "Uses the Paket Begadang");
  if (price && !price.usesGadang && kind !== "vip-pc" && kind !== "vip-ps") {
    const got = estimate(kind, hours, time).regular.hours;
    if (got > hours) lines.push(id ? `Lebih murah ambil ${got} jam sekalian` : `Taking ${got} hours is cheaper`);
  }
  lines.push(
    price
      ? price.payment === "full"
        ? id ? "Bayar penuh untuk mengunci" : "Pay in full to confirm"
        : `${id ? "DP minimal" : "Deposit from"} ${rupiah(price.due, lang)}`
      : id ? "Harga dikonfirmasi admin, DP minimal 30%" : "Price confirmed by the admin, deposit from 30%",
  );
  return {
    title: `${kindNames[kind][lang]} · ${hoursLabel(hours, lang)}${isPc && players > 1 ? ` · ${players} PC` : ""}`,
    lines,
    ...(price ? { total: rupiah(price.total, lang) } : {}),
    plan: { ...plan, ...(plan.players || kind === "vip-pc" ? { players } : {}) },
  };
}

/** Pilihan durasi untuk satu perangkat pada jam tertentu, termasuk main sampai Paket Begadang selesai. */
export function durationOptions(kind: "pc" | "ps4" | "ps5", time: string | undefined, lang: Lang): string[] {
  const options = [3, 5];
  if (time) {
    const untilMorning = (toMinutes(gadangWindow.end) + 1440 - toMinutes(time)) / 60;
    if (toMinutes(time) >= 18 * 60 && Number.isInteger(untilMorning)) options.push(untilMorning);
  }
  return options.map((hours) => {
    const result = estimate(kind, hours, time);
    const until = time ? ` (${lang === "id" ? "sampai" : "until"} ${endTime(time, hours).time})` : "";
    return `${hoursLabel(hours, lang)}${until}: ${rupiah(result.total, lang)}${result.gadang ? ` ${lang === "id" ? "dengan Paket Begadang" : "with the Paket Begadang"}` : ""}`;
  });
}

/** "budget 50rb" atau "uang 50.000" menjadi 50000. */
export function readBudget(text: string): number | undefined {
  if (!has(text, "budget|bujet|duit|uang|modal|punya|dana|cukup|money")) return undefined;
  const match = text.match(/(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(rb|ribu|k)?(?![\d])/i);
  if (!match) return undefined;
  const amount = Number(match[1]!.replace(/[.,]/g, "")) * (match[2] ? 1000 : 1);
  return amount >= 5_000 && amount <= 5_000_000 ? amount : undefined;
}

/** Durasi terpanjang per perangkat yang masuk di anggaran, dengan harga paket biasa. */
export function withinBudget(budget: number): { device: (typeof deviceIds)[number]; name: string; hours: number; total: number }[] {
  return deviceIds.map((device) => {
    let hours = 0;
    for (let h = 1; h <= MAX_HOURS; h++) if (estimate(device, h).total <= budget) hours = h;
    return { device, name: deviceShort[device], hours, total: hours ? estimate(device, hours).total : 0 };
  });
}
