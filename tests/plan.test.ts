import assert from "node:assert/strict";
import { test } from "node:test";
import { systemPrompt } from "../src/lib/chat/knowledge.ts";
import { amountsIn, readModelReply } from "../src/lib/chat/model.ts";
import { cleanPlan, readBudget, readPlan } from "../src/lib/chat/plan.ts";
import { localAnswer } from "../src/lib/chat/reply.ts";
import type { Turn } from "../src/lib/chat/reply.ts";
import { localNow } from "../src/lib/time.ts";

const now = localNow(new Date("2026-12-22T14:10:00+07:00"));
const user = (...texts: string[]): Turn[] => texts.map((text) => ({ role: "user", text }));
const ask = (...texts: string[]) => localAnswer(user(...texts), "id", now);

test("durasi dan jam mulai tidak tertukar", () => {
  assert.deepEqual(readPlan("ps5 3 jam dari jam 9 malam", now), { kind: "ps5", hours: 3, time: "21:00" });
  assert.equal(readPlan("jam 3 sore", now).hours, undefined);
  assert.equal(readPlan("jam 3 sore", now).time, "15:00");
  assert.equal(readPlan("jam 12 malam", now).time, "00:00");
  assert.equal(readPlan("jam 2 malam", now).time, "02:00");
  assert.equal(readPlan("jam 9 pagi", now).time, "09:00");
  assert.equal(readPlan("jam 9", now).time, "21:00");
  assert.equal(readPlan("pukul 19.30", now).time, "19:30");
  assert.equal(readPlan("PS5 tonight at 9pm, 5 hours", now).time, "21:00");
  assert.equal(readPlan("main dua jam", now).hours, 2);
});

test("jenis, jumlah pemain, dan tanggal", () => {
  assert.equal(readPlan("vip pc 4 jam", now).kind, "vip-pc");
  assert.equal(readPlan("vip ps5", now).kind, "vip-ps");
  assert.equal(readPlan("bertiga main pc", now).players, 3);
  assert.equal(readPlan("pc buat 5 orang", now).players, 5);
  assert.equal(readPlan("besok", now).date, "2026-12-23");
});

test("rencana lengkap mendapat kartu biaya dari mesin harga", () => {
  const one = ask("ps5 malam ini jam 9, 5 jam");
  assert.equal(one.card?.total, "Rp75.000");
  assert.deepEqual(one.card?.plan, { kind: "ps5", hours: 5, time: "21:00", date: "2026-12-22" });
  assert.equal(ask("pc 8 jam dari jam 10 malam berempat").card?.total, "Rp240.000");
  const vip = ask("vip pc besok 2 jam");
  assert.equal(vip.card?.total, undefined);
  assert.equal(vip.card?.plan.hours, 3);
});

test("obrolan diingat dan pesan terbaru menang", () => {
  assert.equal(ask("ps5 3 jam", "kalau 5 jam?").card?.total, "Rp75.000");
  assert.equal(ask("ps5 3 jam", "kalau pc?").card?.total, "Rp33.000");
  assert.equal(ask("mau main ps5 jam 9 malam", "3 jam saja").card?.plan.time, "21:00");
});

test("rencana yang belum lengkap ditanya balik", () => {
  const noHours = ask("berdua mau main ps5 malam ini dari jam 9 enaknya paket apa?");
  assert.match(noHours.text, /berapa jam/);
  assert.match(noHours.text, /9 jam \(sampai 06:00\): Rp117\.000 dengan Paket Begadang/);
  assert.match(ask("3 jam berapa?").text, /PC: Rp33\.000[\s\S]*PS5: Rp48\.000/);
});

test("anggaran dijawab dengan durasi terpanjang", () => {
  assert.equal(readBudget("budget 50 ribu dapat berapa jam?"), 50_000);
  assert.equal(readBudget("budget 50.000"), 50_000);
  assert.match(ask("budget 50rb dapat berapa jam?").text, /PC: sampai 4 jam \(Rp45\.000\)[\s\S]*PS5: sampai 3 jam/);
  assert.match(ask("uang 10rb cukup?").text, /belum cukup/);
});

test("pertanyaan aturan tidak dianggap rencana main", () => {
  assert.equal(ask("ps5 3 jam", "kalau telat 1 jam bagaimana?").card, undefined);
  assert.match(ask("buka jam 3 pagi?").text, /24 jam/);
});

test("jam yang sudah lewat digeser ke besok, nilai aneh dibuang", () => {
  assert.equal(cleanPlan({ kind: "pc", hours: 2, time: "09:00" }, now).date, "2026-12-23");
  assert.deepEqual(cleanPlan({ kind: "xbox", hours: 99, time: "25:00", players: -1, date: "2020-01-01" }, now), {});
  assert.deepEqual(cleanPlan("teks", now), {});
});

const model = (reply: string, plan: object = { kind: "", hours: 0, time: "", players: 0, date: "" }, turns = user("halo")) =>
  readModelReply(JSON.stringify({ reply, section: "harga", plan }), turns, "id", now);

test("jawaban model dengan nominal karangan ditolak", () => {
  assert.deepEqual(amountsIn("Rp12.000, 33K, dan 55 ribu"), [12_000, 33_000, 55_000]);
  assert.equal(model("PC 1 jam Rp12.000.")?.section, "harga");
  assert.equal(model("PC 1 jam hanya Rp9.500."), null);
  assert.equal(model("VIP hanya 200 ribu."), null);
  assert.ok(model("Dengan 50 ribu bisa main PC 4 jam.", undefined, user("budget 50 ribu")));
  assert.equal(readModelReply("bukan json", user("halo"), "id", now), null);
});

test("kartu biaya mode AI tetap dari mesin harga", () => {
  const reply = model("Siap, ini perkiraannya.", { kind: "ps5", hours: 5, time: "21:00", players: 2, date: "2026-12-22" }, user("ps5 berdua malam ini jam 9, 5 jam"));
  assert.equal(reply?.card?.total, "Rp75.000");
  assert.equal(reply?.section, "booking");
});

test("durasi tebakan model diganti pertanyaan balik", () => {
  const plan = { kind: "ps5", hours: 2, time: "21:00", players: 2, date: "" };
  const guessed = model("PS5 2 jam Rp34.000.", plan, user("berdua mau main ps5 malam ini dari jam 9"));
  assert.equal(guessed?.card, undefined);
  assert.match(guessed?.text ?? "", /berapa jam/);
  assert.equal(model("Siap.", plan, user("ps5 dari jam 9 malam, dua jam"))?.card?.total, "Rp34.000");
  assert.ok(model("Siap.", { ...plan, hours: 9 }, user("ps5 dari jam 9 sampai jam 6 pagi"))?.card);
  assert.ok(model("Siap.", { ...plan, hours: 5 }, user("mau main ps5", "5"))?.card);
});

test("prompt cukup ringkas untuk kuota per menit", () => {
  assert.ok(systemPrompt(now).length < 9_000, String(systemPrompt(now).length));
});
