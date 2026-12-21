import assert from "node:assert/strict";
import { test } from "node:test";
import { promos } from "../src/data/promos.ts";
import { daysLeft, promoState, visiblePromos } from "../src/lib/promos.ts";
import { localNow } from "../src/lib/time.ts";

const at = (iso: string) => localNow(new Date(`${iso}:00+07:00`));
const find = (id: string) => promos.find((promo) => promo.id === id)!;

test("promo musiman mengikuti tanggalnya", () => {
  const happyHour = find("holiday-happy-hour");
  assert.equal(promoState(happyHour, at("2026-12-19T12:00")), "upcoming");
  assert.equal(promoState(happyHour, at("2026-12-20T00:00")), "live");
  assert.equal(promoState(happyHour, at("2026-12-31T23:59")), "live");
  assert.equal(promoState(happyHour, at("2027-01-01T00:00")), "ended");
  assert.equal(daysLeft(happyHour, at("2026-12-22T10:00")), 10);
  assert.equal(daysLeft(happyHour, at("2026-12-31T10:00")), 1);
  assert.equal(daysLeft(find("night-shift"), at("2026-12-22T10:00")), null);
});

test("Night Shift berlaku 23.00 sampai 08.00 kecuali Sabtu", () => {
  const nightShift = find("night-shift");
  // Selasa malam.
  assert.equal(promoState(nightShift, at("2026-12-22T23:30")), "live");
  // Rabu dini hari masih lanjutan Selasa malam.
  assert.equal(promoState(nightShift, at("2026-12-23T03:00")), "live");
  assert.equal(promoState(nightShift, at("2026-12-23T08:00")), "running");
  assert.equal(promoState(nightShift, at("2026-12-22T15:00")), "running");
  // Sabtu malam tidak berlaku, begitu juga Minggu dini hari yang masih lanjutannya.
  assert.equal(promoState(nightShift, at("2026-12-26T23:30")), "running");
  assert.equal(promoState(nightShift, at("2026-12-27T02:00")), "running");
  // Jumat malam sampai Sabtu pagi masih berlaku.
  assert.equal(promoState(nightShift, at("2026-12-26T02:00")), "live");
});

test("Weekday Booster hanya Senin sampai Jumat", () => {
  const booster = find("weekday-booster");
  assert.equal(promoState(booster, at("2026-12-22T10:00")), "live");
  assert.equal(promoState(booster, at("2026-12-26T10:00")), "running");
  assert.equal(promoState(booster, at("2026-12-27T10:00")), "running");
});

test("promo yang sudah lewat tidak ditampilkan, yang berlaku di depan", () => {
  const december = visiblePromos(promos, at("2026-12-22T14:00"));
  assert.equal(december[0]!.state, "live");
  assert.ok(december.some((entry) => entry.promo.id === "duo-date"));
  assert.equal(december.find((entry) => entry.promo.id === "new-year-surprises")?.state, "upcoming");

  const january = visiblePromos(promos, at("2027-01-05T14:00")).map((entry) => entry.promo.id);
  assert.deepEqual(january.sort(), ["night-shift", "tamatin-gta-vi", "weekday-booster"]);
});
