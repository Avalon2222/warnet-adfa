import assert from "node:assert/strict";
import { test } from "node:test";
import { quickReply } from "../src/lib/chat/quick.ts";
import { localNow } from "../src/lib/time.ts";

const now = localNow(new Date("2026-12-22T14:10:00+07:00"));
const ask = (text: string, lang: "id" | "en" = "id") => quickReply(text, lang, now);

test("harga dijawab dari pricelist", () => {
  const all = ask("harga main berapa?");
  assert.equal(all.section, "harga");
  assert.match(all.text, /PC: 1 jam Rp12\.000, 3 jam Rp33\.000, 5 jam Rp55\.000, Paket Begadang Rp60\.000/);
  assert.match(all.text, /PS5: 1 jam Rp17\.000/);
  const ps5 = ask("berapa harga ps5 per jam");
  assert.match(ps5.text, /^PS5:/);
  assert.doesNotMatch(ps5.text, /PS4:/);
  assert.match(ask("how much is the pc?", "en").text, /PC: 1 h Rp12,000/);
});

test("jam buka, lokasi, dan booking", () => {
  assert.match(ask("buka jam berapa?").text, /buka 24 jam/);
  assert.match(ask("alamatnya di mana").text, /Dipati Ukur/);
  assert.equal(ask("alamatnya di mana").section, "lokasi");
  assert.match(ask("cara booking gimana").text, /WhatsApp admin/);
  assert.match(ask("kalau telat gimana").text, /20 menit/);
  assert.match(ask("dp berapa persen").text, /30%/);
});

test("game dicari dari daftar", () => {
  assert.match(ask("ada gta 6 ga").text, /Grand Theft Auto VI ada di daftar game PS5/);
  assert.match(ask("bisa main valorant?").text, /Valorant ada di daftar game PC/);
  assert.match(ask("ada gta v?").text, /PC & PS5/);
  assert.match(ask("do you have tekken", "en").text, /Tekken 8 is on the PS5 list/);
});

test("promo mengikuti tanggal", () => {
  assert.match(ask("ada promo apa").text, /Holiday Happy Hour/);
  const later = quickReply("ada promo apa", "id", localNow(new Date("2027-02-01T14:10:00+07:00")));
  assert.doesNotMatch(later.text, /Holiday Happy Hour/);
  assert.match(later.text, /Night Shift|Weekday Booster/);
});

test("sapaan, aturan makanan, dan pertanyaan di luar topik", () => {
  assert.match(ask("selamat malam").text, /^Halo!/);
  assert.match(ask("halo kak").text, /^Halo!/);
  assert.match(ask("boleh bawa makanan dari luar?").text, /tidak diperbolehkan/);
  assert.match(ask("paket begadang berapa").text, /Paket Begadang/);
  assert.match(ask("ada smoking area?").text, /belum tersedia/);
  assert.match(ask("cuaca besok gimana").text, /belum bisa dijawab/);
  assert.match(ask("vip room berapa").text, /tidak ada di pricelist publik/);
});

test("judul yang tidak terdaftar dijawab jujur, bukan diiyakan", () => {
  const reply = quickReply("ada elden ring?", "id", now);
  assert.equal(reply.section, "game");
  assert.match(reply.text, /belum ada/);
  assert.match(reply.text, /elden ring/);
});
