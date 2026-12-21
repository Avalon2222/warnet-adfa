import assert from "node:assert/strict";
import { test } from "node:test";
import { faq, rules } from "../src/data/faq.ts";
import { pcGames, ps5Games } from "../src/data/games.ts";
import { extras, menu } from "../src/data/menu.ts";
import { rates } from "../src/data/prices.ts";
import { promos } from "../src/data/promos.ts";
import { site } from "../src/data/site.ts";
import { facilities, zones } from "../src/data/zones.ts";
import { isDate, isTime } from "../src/lib/time.ts";

const filled = (text: { id: string; en: string }) => text.id.trim().length > 0 && text.en.trim().length > 0;

test("semua teks tersedia dalam dua bahasa", () => {
  for (const zone of zones) {
    assert.ok(filled(zone.name) && filled(zone.lead) && filled(zone.cta.label), zone.id);
    for (const point of zone.points) assert.ok(filled(point));
  }
  for (const item of facilities) assert.ok(filled(item.name));
  for (const item of [...rules]) assert.ok(filled(item.title) && filled(item.body));
  for (const item of faq) assert.ok(filled(item.q) && filled(item.a));
  for (const promo of promos) {
    assert.ok(filled(promo.hook), promo.id);
    for (const line of promo.detail) assert.ok(filled(line));
  }
  for (const category of menu) {
    assert.ok(filled(category.name));
    for (const item of category.items) if (item.note) assert.ok(filled(item.note), item.name);
  }
});

test("menu dan harga masuk akal", () => {
  const names = menu.flatMap((category) => category.items.map((item) => item.name));
  assert.equal(new Set(names).size, names.length);
  for (const category of menu) {
    for (const item of category.items) {
      const prices = typeof item.price === "number" ? [item.price] : item.price.map((variant) => variant.price);
      for (const price of prices) assert.ok(price >= 5_000 && price <= 60_000 && price % 1_000 === 0, item.name);
    }
  }
  for (const extra of extras) assert.ok(extra.price % 1_000 === 0);
  for (const rate of Object.values(rates)) {
    assert.ok(rate.packs[3] < rate.packs[1] * 3);
    assert.ok(rate.packs[5] < rate.packs[1] * 5);
    assert.ok(rate.gadang > rate.packs[5]);
  }
});

test("promo punya tanggal dan jam yang sah", () => {
  const ids = promos.map((promo) => promo.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const promo of promos) {
    if (promo.from) assert.ok(isDate(promo.from), promo.id);
    if (promo.to) assert.ok(isDate(promo.to), promo.id);
    if (promo.from && promo.to) assert.ok(promo.from <= promo.to, promo.id);
    if (promo.hours) assert.ok(isTime(promo.hours.start) && isTime(promo.hours.end), promo.id);
  }
});

test("daftar game tidak berulang", () => {
  for (const list of [pcGames, ps5Games]) {
    const titles = list.map((game) => game.title);
    assert.equal(new Set(titles).size, titles.length);
  }
});

test("fakta dasar situs", () => {
  assert.equal(site.official, false);
  // Selama masih demo, tidak ada nomor WhatsApp yang dituju.
  assert.equal(site.whatsapp.intl, "");
  assert.doesNotMatch(site.whatsapp.display, /\d{4}-\d{4}-\d{4}/);
  for (const url of Object.values(site.links)) assert.match(url, /^https:\/\//);
});
