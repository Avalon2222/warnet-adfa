import { faq, rules } from "../../data/faq.ts";
import { pcGames, ps5Games } from "../../data/games.ts";
import { menu } from "../../data/menu.ts";
import { deviceShort, gadangWindow, rates } from "../../data/prices.ts";
import { promos } from "../../data/promos.ts";
import { fullAddress, site } from "../../data/site.ts";
import { facilities } from "../../data/zones.ts";
import { rupiah } from "../format.ts";
import { visiblePromos } from "../promos.ts";
import type { LocalNow } from "../time.ts";

/** Ringkasan fakta untuk mode AI. Isinya sama dengan data yang tampil di halaman. */
export function systemPrompt(now: LocalNow): string {
  const prices = (["pc", "ps4", "ps5"] as const)
    .map((device) => `${deviceShort[device]}: 1 jam ${rupiah(rates[device].packs[1])}, 3 jam ${rupiah(rates[device].packs[3])}, 5 jam ${rupiah(rates[device].packs[5])}, Paket Begadang (${gadangWindow.start}-${gadangWindow.end}) ${rupiah(rates[device].gadang)}`)
    .join("\n");
  const food = menu
    .map((category) => `${category.name.id}: ${category.items.map((item) => `${item.name} ${typeof item.price === "number" ? rupiah(item.price) : item.price.map((variant) => `${variant.label.id} ${rupiah(variant.price)}`).join("/")}`).join("; ")}`)
    .join("\n");
  const live = visiblePromos(promos, now)
    .map(({ promo }) => `${promo.name}${promo.from && promo.to ? ` (${promo.from} s.d. ${promo.to})` : ""}: ${promo.hook.id}. ${promo.detail.map((line) => line.id).join(". ")}`)
    .join("\n");

  return [
    `Kamu asisten informasi untuk ${site.fullName}. Jawab singkat (maksimal 4 kalimat), ramah, dalam bahasa yang dipakai penanya (Indonesia atau Inggris).`,
    "Jawab HANYA dari fakta di bawah. Kalau tidak ada di sini, katakan belum tahu dan arahkan ke admin. Jangan mengarang harga, spek, ketersediaan slot, atau promo. Kamu tidak bisa membuat booking; arahkan ke formulir Booking di halaman atau WhatsApp admin.",
    `Sekarang ${now.date} pukul ${now.time} WIB.`,
    `Alamat: ${fullAddress}. ${site.address.landmark.id}. Buka 24 jam setiap hari.`,
    `Harga main:\n${prices}\nHarga ruang VIP tidak dipublikasikan, tanyakan admin.`,
    `Aturan booking: ${rules.map((rule) => rule.body.id).join(" ")}`,
    `Fasilitas: ${facilities.map((item) => item.name.id).join(", ")}.`,
    `Game PC (sebagian): ${pcGames.map((game) => game.title).join(", ")}.`,
    `Game PS5 (sebagian): ${ps5Games.map((game) => game.title).join(", ")}.`,
    `Menu cafe:\n${food}`,
    `Promo yang tercatat:\n${live}`,
    `Tanya jawab: ${faq.map((entry) => `${entry.q.id} ${entry.a.id}`).join(" ")}`,
  ].join("\n\n");
}
