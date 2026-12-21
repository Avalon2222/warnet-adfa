import assert from "node:assert/strict";
import { test } from "node:test";
import { rates } from "../src/data/prices.ts";
import { kilo, rupiah } from "../src/lib/format.ts";
import { cheapestCombo, estimate, gadangOverlap } from "../src/lib/pricing.ts";

test("harga satuan sama dengan pricelist", () => {
  assert.equal(cheapestCombo("pc", 1).total, 12_000);
  assert.equal(cheapestCombo("pc", 3).total, 33_000);
  assert.equal(cheapestCombo("pc", 5).total, 55_000);
  assert.equal(cheapestCombo("ps5", 1).total, 17_000);
  assert.equal(cheapestCombo("ps5", 3).total, 48_000);
  assert.equal(cheapestCombo("ps5", 5).total, 75_000);
});

test("kombinasi paket selalu yang termurah", () => {
  assert.deepEqual(cheapestCombo("pc", 2).packs, [{ hours: 1, count: 2, price: 12_000 }]);
  assert.equal(cheapestCombo("pc", 4).total, 45_000);
  // 7 jam: 3 + 3 + 1 = 78K lebih murah daripada 5 + 1 + 1 = 79K.
  const seven = cheapestCombo("pc", 7);
  assert.equal(seven.total, 78_000);
  assert.deepEqual(seven.packs, [
    { hours: 3, count: 2, price: 33_000 },
    { hours: 1, count: 1, price: 12_000 },
  ]);
  assert.equal(cheapestCombo("ps5", 8).total, 75_000 + 48_000);
  assert.equal(cheapestCombo("ps5", 10).total, 150_000);
});

test("tidak pernah lebih mahal daripada bayar per jam, dan jamnya cukup", () => {
  for (const device of ["pc", "ps4", "ps5"] as const) {
    for (let hours = 0; hours <= 24; hours++) {
      const combo = cheapestCombo(device, hours);
      assert.ok(combo.total <= hours * rates[device].packs[1]);
      assert.ok(combo.hours >= hours);
      assert.equal(combo.packs.reduce((sum, pack) => sum + pack.hours * pack.count, 0), combo.hours);
      assert.equal(combo.packs.reduce((sum, pack) => sum + pack.price * pack.count, 0), combo.total);
    }
  }
});

test("durasi yang tidak wajar ditolak", () => {
  assert.throws(() => cheapestCombo("pc", 25));
  assert.throws(() => cheapestCombo("pc", 1.5));
  assert.throws(() => cheapestCombo("pc", -1));
});

test("irisan dengan jam Paket Begadang", () => {
  assert.equal(gadangOverlap(22 * 60, 8), 480);
  assert.equal(gadangOverlap(20 * 60, 4), 120);
  assert.equal(gadangOverlap(23 * 60, 3), 180);
  assert.equal(gadangOverlap(2 * 60, 3), 180);
  assert.equal(gadangOverlap(4 * 60, 5), 120);
  assert.equal(gadangOverlap(10 * 60, 5), 0);
  assert.equal(gadangOverlap(6 * 60, 16), 0);
});

test("Paket Begadang dipakai hanya kalau lebih murah", () => {
  // 8 jam semalam penuh di PC: per paket 5 + 3 = 88K, Paket Begadang 60K.
  const night = estimate("pc", 8, "22:00");
  assert.equal(night.total, 60_000);
  assert.equal(night.saving, 28_000);
  assert.ok(night.gadang);

  // 3 jam di malam hari: 33K tetap lebih murah daripada 60K.
  const short = estimate("pc", 3, "23:00");
  assert.equal(short.total, 33_000);
  assert.equal(short.gadang, undefined);

  // Mulai 20.00 selama 10 jam: 2 jam biasa + Paket Begadang.
  const mixed = estimate("pc", 10, "20:00");
  assert.equal(mixed.total, 60_000 + 24_000);
  assert.equal(mixed.gadang?.rest.hours, 2);

  // Siang hari tidak pernah memakai Paket Begadang.
  assert.equal(estimate("ps5", 8, "09:00").gadang, undefined);
  assert.equal(estimate("ps5", 8, "22:00").total, 100_000);

  // Tanpa jam mulai, hanya paket biasa.
  assert.equal(estimate("pc", 8).total, 88_000);
});

test("format rupiah", () => {
  assert.equal(rupiah(12_000), "Rp12.000");
  assert.equal(rupiah(179_000, "en"), "Rp179,000");
  assert.equal(rupiah(0), "Rp0");
  assert.equal(kilo(12_000), "12K");
  assert.equal(kilo(100_000), "100K");
});
