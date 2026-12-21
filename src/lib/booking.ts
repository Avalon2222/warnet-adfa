import { deviceShort } from "../data/prices.ts";
import type { DeviceId } from "../data/prices.ts";
import { site } from "../data/site.ts";
import { rupiah } from "./format.ts";
import { estimate } from "./pricing.ts";
import { addDays, fromMinutes, isDate, isTime, longDate, toMinutes } from "./time.ts";
import type { LocalNow } from "./time.ts";
import { tx } from "./types.ts";
import type { Lang, Text } from "./types.ts";

export type BookingKind = "pc" | "ps4" | "ps5" | "vip-pc" | "vip-ps";

export const bookingKinds: BookingKind[] = ["pc", "ps4", "ps5", "vip-pc", "vip-ps"];

export const kindNames: Record<BookingKind, Text> = {
  pc: tx("PC", "PC"),
  ps4: tx("PlayStation 4", "PlayStation 4"),
  ps5: tx("PlayStation 5", "PlayStation 5"),
  "vip-pc": tx("VIP PC", "VIP PC"),
  "vip-ps": tx("VIP PlayStation", "VIP PlayStation"),
};

export type BookingRequest = {
  kind: BookingKind;
  name: string;
  date: string;
  time: string;
  /** Durasi dalam jam. Untuk PC berlaku per PC. */
  hours: number;
  /** Jumlah pemain. Untuk PC dan VIP PC, satu pemain memakai satu PC. */
  players: number;
  /** Hanya untuk VIP PlayStation: konsol yang diminta. */
  console?: "ps4" | "ps5";
  memberId?: string;
  note?: string;
};

/** Aturan booking yang berlaku di tempat. */
export const policy = {
  graceMinutes: 20,
  depositRate: 0.3,
  vipPc: { minPcs: 2, minHours: 3, minDaysAhead: 1 },
  maxHours: 24,
  maxPlayers: 20,
  maxDaysAhead: 60,
} as const;

export type Payment = "full" | "deposit";

export const paymentOf = (kind: BookingKind): Payment => (kind === "pc" ? "full" : "deposit");

const isPcKind = (kind: BookingKind) => kind === "pc" || kind === "vip-pc";

export type FieldError = { field: keyof BookingRequest; message: Text };

export function validate(request: BookingRequest, now: LocalNow): FieldError[] {
  const errors: FieldError[] = [];
  const add = (field: keyof BookingRequest, id: string, en: string) => errors.push({ field, message: tx(id, en) });

  if (request.name.trim().length < 2) add("name", "Isi nama pemesan.", "Enter the name for the booking.");

  if (!isDate(request.date)) add("date", "Pilih tanggal main.", "Pick a date.");
  else if (request.date < now.date) add("date", "Tanggal sudah lewat.", "That date has passed.");
  else if (request.date > addDays(now.date, policy.maxDaysAhead)) add("date", "Tanggal terlalu jauh. Pilih dalam 60 hari ke depan.", "That is too far ahead. Pick a date within 60 days.");
  else if (request.kind === "vip-pc" && request.date < addDays(now.date, policy.vipPc.minDaysAhead))
    add("date", "VIP PC harus dibooking paling lambat sehari sebelumnya.", "VIP PC must be booked at least a day ahead.");

  if (!isTime(request.time)) add("time", "Pilih jam mulai.", "Pick a start time.");
  else if (request.date === now.date && toMinutes(request.time) <= now.minutes) add("time", "Jam mulai sudah lewat.", "That start time has passed.");

  if (!Number.isInteger(request.hours) || request.hours < 1 || request.hours > policy.maxHours) add("hours", "Durasi 1 sampai 24 jam.", "Duration is 1 to 24 hours.");
  else if (request.kind === "vip-pc" && request.hours < policy.vipPc.minHours) add("hours", "VIP PC minimal 3 jam per PC.", "VIP PC needs at least 3 hours per PC.");

  if (!Number.isInteger(request.players) || request.players < 1 || request.players > policy.maxPlayers) add("players", "Jumlah pemain 1 sampai 20.", "Players must be 1 to 20.");
  else if (request.kind === "vip-pc" && request.players < policy.vipPc.minPcs) add("players", "VIP PC minimal 2 PC.", "VIP PC needs at least 2 PCs.");

  return errors;
}

export type Quote = {
  /** Perangkat yang dipakai untuk menghitung. Null kalau harganya harus dikonfirmasi admin. */
  device: DeviceId | null;
  units: number;
  perUnit: number;
  total: number;
  /** Jumlah yang perlu dibayar supaya booking dianggap masuk. */
  due: number;
  payment: Payment;
  usesGadang: boolean;
};

/**
 * Perkiraan biaya. Harga ruang VIP tidak ada di pricelist publik, jadi untuk VIP
 * hasilnya null dan pengunjung diarahkan menanyakan ke admin.
 */
export function quote(request: BookingRequest): Quote | null {
  if (request.kind === "vip-pc" || request.kind === "vip-ps") return null;
  const device: DeviceId = request.kind;
  const result = estimate(device, request.hours, isTime(request.time) ? request.time : undefined);
  const units = device === "pc" ? request.players : 1;
  const total = result.total * units;
  const payment = paymentOf(request.kind);
  const due = payment === "full" ? total : Math.ceil((total * policy.depositRate) / 1000) * 1000;
  return { device, units, perUnit: result.total, total, due, payment, usesGadang: Boolean(result.gadang) };
}

/** Batas datang: jam booking ditambah toleransi 20 menit. */
export function lateLimit(time: string): string {
  return fromMinutes(toMinutes(time) + policy.graceMinutes);
}

/** Jam selesai. `nextDay` bernilai true kalau melewati tengah malam. */
export function endTime(time: string, hours: number): { time: string; nextDay: boolean } {
  const end = toMinutes(time) + hours * 60;
  return { time: fromMinutes(end), nextDay: end >= 1440 };
}

/** Pesan WhatsApp yang rapi, berisi semua data yang diminta admin. */
export function bookingMessage(request: BookingRequest, lang: Lang): string {
  const id = lang === "id";
  const kind = request.kind === "vip-ps" && request.console ? `${kindNames[request.kind][lang]} (${deviceShort[request.console]})` : kindNames[request.kind][lang];
  const end = endTime(request.time, request.hours);
  const lines = [
    id ? `Halo ${site.name}, saya mau booking.` : `Hello ${site.name}, I would like to book.`,
    "",
    `${id ? "Nama" : "Name"}: ${request.name.trim()}`,
    `${id ? "Jenis" : "Type"}: ${kind}`,
    `${id ? "Tanggal" : "Date"}: ${longDate(request.date, lang)}`,
    `${id ? "Jam" : "Time"}: ${request.time} - ${end.time} WIB${end.nextDay ? (id ? " (hari berikutnya)" : " (next day)") : ""}`,
    `${id ? "Durasi" : "Duration"}: ${request.hours} ${id ? "jam" : request.hours === 1 ? "hour" : "hours"}${isPcKind(request.kind) ? (id ? " per PC" : " per PC") : ""}`,
    isPcKind(request.kind)
      ? `${id ? "Jumlah pemain" : "Players"}: ${request.players} (${request.players} PC)`
      : `${id ? "Jumlah pemain" : "Players"}: ${request.players}`,
  ];
  if (isPcKind(request.kind)) {
    const member = request.memberId?.trim();
    lines.push(`Member ID: ${member ? member : id ? "belum punya, mohon dibuatkan" : "none yet, please create one"}`);
  }
  const note = request.note?.trim();
  if (note) lines.push(`${id ? "Catatan" : "Note"}: ${note}`);

  const price = quote(request);
  lines.push("");
  if (price) {
    lines.push(`${id ? "Perkiraan biaya dari pricelist" : "Estimate from the price list"}: ${rupiah(price.total, lang)}`);
    lines.push(id ? "Mohon info ketersediaan dan total pastinya. Terima kasih." : "Please confirm availability and the exact total. Thank you.");
  } else {
    lines.push(id ? "Mohon info ketersediaan dan harga ruang VIP. Terima kasih." : "Please confirm availability and the VIP room price. Thank you.");
  }
  return lines.join("\n");
}

/**
 * Tautan WhatsApp. Selama situs masih berstatus konsep, tautannya tidak membawa nomor
 * sehingga WhatsApp menampilkan pemilih kontak.
 */
export function whatsappLink(text: string): string {
  const number = site.official ? site.whatsapp.intl : "";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
