import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingMessage, endTime, lateLimit, quote, validate, whatsappLink } from "../src/lib/booking.ts";
import type { BookingRequest } from "../src/lib/booking.ts";
import { localNow, longDate } from "../src/lib/time.ts";

// Selasa, 22 Desember 2026 pukul 14.10 WIB.
const now = localNow(new Date("2026-12-22T14:10:00+07:00"));

const base: BookingRequest = { kind: "pc", name: "Raka", date: "2026-12-22", time: "19:00", hours: 3, players: 2 };
const fields = (request: BookingRequest) => validate(request, now).map((error) => error.field);

test("jam lokal dihitung dalam WIB", () => {
  assert.deepEqual(now, { date: "2026-12-22", time: "14:10", minutes: 850, dow: 2 });
  assert.equal(longDate("2026-12-22", "id"), "Selasa, 22 Desember 2026");
  assert.equal(longDate("2026-12-22", "en"), "Tuesday, 22 December 2026");
  assert.equal(localNow(new Date("2026-12-31T18:30:00Z")).date, "2027-01-01");
});

test("booking yang benar lolos", () => {
  assert.deepEqual(fields(base), []);
  assert.deepEqual(fields({ ...base, kind: "ps5", players: 4 }), []);
});

test("data wajib diperiksa", () => {
  assert.deepEqual(fields({ ...base, name: " " }), ["name"]);
  assert.deepEqual(fields({ ...base, date: "2026-12-21" }), ["date"]);
  assert.deepEqual(fields({ ...base, date: "2026-02-30" }), ["date"]);
  assert.deepEqual(fields({ ...base, time: "14:10" }), ["time"]);
  assert.deepEqual(fields({ ...base, time: "14:11" }), []);
  assert.deepEqual(fields({ ...base, hours: 0 }), ["hours"]);
  assert.deepEqual(fields({ ...base, hours: 25 }), ["hours"]);
  assert.deepEqual(fields({ ...base, players: 0 }), ["players"]);
  assert.deepEqual(fields({ ...base, date: "2027-03-01" }), ["date"]);
});

test("aturan khusus VIP PC", () => {
  const vip: BookingRequest = { ...base, kind: "vip-pc", date: "2026-12-23", hours: 3, players: 2 };
  assert.deepEqual(fields(vip), []);
  // Hari yang sama tidak boleh: booking paling lambat sehari sebelumnya.
  assert.deepEqual(fields({ ...vip, date: "2026-12-22" }), ["date"]);
  assert.deepEqual(fields({ ...vip, hours: 2 }), ["hours"]);
  assert.deepEqual(fields({ ...vip, players: 1 }), ["players"]);
});

test("perkiraan biaya dan pembayaran", () => {
  // PC: bayar penuh, dihitung per PC.
  assert.deepEqual(quote(base), { device: "pc", units: 2, perUnit: 33_000, total: 66_000, due: 66_000, payment: "full", usesGadang: false });
  // PlayStation: satu unit, DP 30% dibulatkan ke atas ke ribuan.
  const ps = quote({ ...base, kind: "ps5", players: 4 });
  assert.equal(ps?.total, 48_000);
  assert.equal(ps?.due, 15_000);
  assert.equal(ps?.payment, "deposit");
  // Harga VIP tidak dipublikasikan.
  assert.equal(quote({ ...base, kind: "vip-pc" }), null);
  assert.equal(quote({ ...base, kind: "vip-ps" }), null);
  // Semalaman memakai Paket Begadang.
  assert.equal(quote({ ...base, time: "22:00", hours: 8, players: 1 })?.usesGadang, true);
});

test("batas datang dan jam selesai", () => {
  assert.equal(lateLimit("19:00"), "19:20");
  assert.equal(lateLimit("23:50"), "00:10");
  assert.deepEqual(endTime("19:00", 3), { time: "22:00", nextDay: false });
  assert.deepEqual(endTime("22:00", 8), { time: "06:00", nextDay: true });
});

test("pesan WhatsApp memuat semua data yang diminta admin", () => {
  const message = bookingMessage({ ...base, memberId: "ADF-1024", note: "Mau main Valorant" }, "id");
  assert.match(message, /^Halo Warnet ADFA, saya mau booking\./);
  assert.match(message, /Nama: Raka/);
  assert.match(message, /Jenis: PC/);
  assert.match(message, /Tanggal: Selasa, 22 Desember 2026/);
  assert.match(message, /Jam: 19:00 - 22:00 WIB/);
  assert.match(message, /Durasi: 3 jam per PC/);
  assert.match(message, /Jumlah pemain: 2 \(2 PC\)/);
  assert.match(message, /Member ID: ADF-1024/);
  assert.match(message, /Catatan: Mau main Valorant/);
  assert.match(message, /Rp66\.000/);

  const noMember = bookingMessage(base, "id");
  assert.match(noMember, /Member ID: belum punya/);

  const vip = bookingMessage({ ...base, kind: "vip-ps", console: "ps5", players: 4 }, "en");
  assert.match(vip, /Type: VIP PlayStation \(PS5\)/);
  assert.match(vip, /VIP room price/);
  assert.doesNotMatch(vip, /Member ID/);
});

test("selama masih konsep, tautan WhatsApp tidak membawa nomor", () => {
  const link = whatsappLink("Halo, mau booking");
  assert.equal(link, "https://wa.me/?text=Halo%2C%20mau%20booking");
});
