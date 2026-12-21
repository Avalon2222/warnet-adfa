import { faq, rules } from "../../data/faq.ts";
import { pcGames, ps5Games } from "../../data/games.ts";
import { menu } from "../../data/menu.ts";
import { deviceShort, gadangWindow, rates } from "../../data/prices.ts";
import { promos } from "../../data/promos.ts";
import { fullAddress, site } from "../../data/site.ts";
import { facilities } from "../../data/zones.ts";
import { rupiah } from "../format.ts";
import { visiblePromos } from "../promos.ts";
import { estimate } from "../pricing.ts";
import { longDate } from "../time.ts";
import type { LocalNow } from "../time.ts";

/** Ringkasan fakta untuk mode AI. Isinya sama dengan data yang tampil di halaman. */
export function systemPrompt(now: LocalNow): string {
  const prices = (["pc", "ps4", "ps5"] as const)
    .map((device) => `${deviceShort[device]}: 1 jam ${rupiah(rates[device].packs[1])}, 3 jam ${rupiah(rates[device].packs[3])}, 5 jam ${rupiah(rates[device].packs[5])}, Paket Begadang (${gadangWindow.start}-${gadangWindow.end}) ${rupiah(rates[device].gadang)}`)
    .join("\n");
  // Tabel jadi, supaya model tidak perlu berhitung untuk pertanyaan anggaran.
  const table = (["pc", "ps5"] as const)
    .map((device) => `${device === "pc" ? "PC/PS4" : "PS5"}: ${Array.from({ length: 12 }, (_, index) => `${index + 1} jam ${rupiah(estimate(device, index + 1).total)}`).join(", ")}`)
    .join("\n");
  const food = menu
    .map((category) => `${category.name.id}: ${category.items.map((item) => `${item.name}${item.best ? " (paling laris)" : ""} ${typeof item.price === "number" ? rupiah(item.price) : item.price.map((variant) => `${variant.label.id} ${rupiah(variant.price)}`).join("/")}`).join("; ")}`)
    .join("\n");
  const live = visiblePromos(promos, now)
    .map(({ promo }) => `${promo.name}${promo.from && promo.to ? ` (${promo.from} s.d. ${promo.to})` : ""}: ${promo.hook.id}. ${promo.detail.map((line) => line.id).join(". ")}`)
    .join("\n");

  return [
    `Kamu asisten ${site.fullName}, sebuah warnet dan gaming hall. Jawab "reply" dengan ramah dan ringkas (maksimal 4 kalimat pendek), dalam bahasa yang dipakai penanya. Kalau penanya santai, ikuti santainya. Tanpa markdown.`,
    "Pakai HANYA fakta di bawah. Kalau tidak ada, katakan belum tahu dan arahkan ke admin. Jangan mengarang harga, spek, ketersediaan slot, atau promo. Kamu tidak bisa membuat booking; formulir di halaman yang menyusun pesan WhatsApp-nya. Boleh memberi saran game, menu, dan paket sesuai kebutuhan penanya, selama dari daftar. Kalau topiknya di luar warnet, tolak dengan sopan dalam satu kalimat.",
    'Isi "plan" kalau penanya merencanakan main: kind (pc, ps4, ps5, vip-pc, vip-ps), hours, time (HH:MM 24 jam), players, date (YYYY-MM-DD). Ingat isi obrolan sebelumnya. Yang belum disebut: "" atau 0, jangan ditebak. "Berdua" berarti players 2, bukan 2 jam. Kalau kind dan hours terisi, sistem menampilkan kartu biaya dan tombol isi formulir, jadi JANGAN menghitung atau menulis total sendiri; cukup beri pengantar singkat. Kalau perangkat atau durasi belum jelas, tanyakan. "section" adalah bagian halaman yang relevan, atau "".',
    `Sekarang ${longDate(now.date, "id")} (${now.date}) pukul ${now.time} WIB.`,
    `Alamat: ${fullAddress}. ${site.address.landmark.id}. Buka 24 jam setiap hari.`,
    `Harga main:\n${prices}\nTotal termurah per durasi, per unit:\n${table}\nHarga ruang VIP tidak dipublikasikan, tanyakan admin.`,
    `Aturan booking: ${rules.map((rule) => rule.body.id).join(" ")}`,
    `Fasilitas: ${facilities.map((item) => item.name.id).join(", ")}.`,
    `Game PC (sebagian): ${pcGames.map((game) => game.title).join(", ")}.`,
    `Game PS5 (sebagian): ${ps5Games.map((game) => game.title).join(", ")}.`,
    `Menu cafe:\n${food}`,
    `Promo yang tercatat:\n${live}`,
    `Tanya jawab: ${faq.map((entry) => `${entry.q.id} ${entry.a.id}`).join(" ")}`,
  ].join("\n\n");
}
