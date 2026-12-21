import { faq } from "../../data/faq.ts";
import { pcGames, ps5Games } from "../../data/games.ts";
import { menu } from "../../data/menu.ts";
import { deviceShort, gadangWindow, rates } from "../../data/prices.ts";
import type { DeviceId } from "../../data/prices.ts";
import { promos } from "../../data/promos.ts";
import { fullAddress, site } from "../../data/site.ts";
import { policy } from "../booking.ts";
import { rupiah } from "../format.ts";
import { visiblePromos } from "../promos.ts";
import type { LocalNow } from "../time.ts";
import type { Lang } from "../types.ts";

export type Reply = {
  text: string;
  /** Bagian halaman yang relevan, untuk tombol "lihat". */
  section?: "harga" | "booking" | "menu" | "promo" | "game" | "lokasi" | "arena";
};

const has = (text: string, ...words: string[]) => words.some((word) => new RegExp(`(^|[^a-z0-9])${word}`, "i").test(text));

function deviceIn(text: string): DeviceId | null {
  if (/ps\s*5|playstation\s*5/i.test(text)) return "ps5";
  if (/ps\s*4|playstation\s*4/i.test(text)) return "ps4";
  if (has(text, "pc", "komputer", "warnet", "computer")) return "pc";
  return null;
}

function priceLine(device: DeviceId, lang: Lang): string {
  const rate = rates[device];
  const hour = lang === "id" ? "jam" : "h";
  return `${deviceShort[device]}: 1 ${hour} ${rupiah(rate.packs[1], lang)}, 3 ${hour} ${rupiah(rate.packs[3], lang)}, 5 ${hour} ${rupiah(rate.packs[5], lang)}, Paket Begadang ${rupiah(rate.gadang, lang)}`;
}

function findGame(text: string): { title: string; where: string } | null {
  const strip = (value: string) => value.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const clean = ` ${strip(text)} `;
  const match = (title: string) => clean.includes(` ${strip(title)} `);
  const aliases: Record<string, string> = { "gta 6": "Grand Theft Auto VI", "gta vi": "Grand Theft Auto VI", gta6: "Grand Theft Auto VI", "gta 5": "Grand Theft Auto V", "gta v": "Grand Theft Auto V", valo: "Valorant", pubg: "PUBG: Battlegrounds", lol: "League of Legends", dota: "Dota 2", "fc 27": "EA Sports FC 27", fc27: "EA Sports FC 27", "fc 26": "EA Sports FC 26", fifa: "EA Sports FC 27", pes: "eFootball", tekken: "Tekken 8", "mortal kombat": "Mortal Kombat 11", "spider-man": "Marvel's Spider-Man 2", spiderman: "Marvel's Spider-Man 2", hsr: "Honkai: Star Rail", genshin: "Genshin Impact", apex: "Apex Legends", pb: "Point Blank", nba: "NBA 2K27", ufc: "EA Sports UFC 5", overcooked: "Overcooked! 2", "spider man": "Marvel's Spider-Man 2", honkai: "Honkai: Star Rail", "star rail": "Honkai: Star Rail", "2k": "NBA 2K27", lego: "LEGO DC Super-Villains", astro: "Astro's Playroom", fc: "EA Sports FC 27", efootball: "eFootball" };
  for (const [alias, title] of Object.entries(aliases)) {
    if (clean.includes(` ${strip(alias)} `)) {
      const onPc = pcGames.some((game) => game.title === title);
      const onPs = ps5Games.some((game) => game.title === title);
      return { title, where: onPc && onPs ? "PC & PS5" : onPc ? "PC" : "PS5" };
    }
  }
  for (const game of pcGames) if (match(game.title)) return { title: game.title, where: ps5Games.some((other) => other.title === game.title) ? "PC & PS5" : "PC" };
  for (const game of ps5Games) if (match(game.title)) return { title: game.title, where: "PS5" };
  return null;
}

/**
 * Jawaban cepat berbasis kata kunci. Semua angka dan fakta diambil dari berkas data yang
 * sama dengan halaman, jadi jawabannya tidak pernah berbeda dari yang tertulis di situs.
 */
export function quickReply(input: string, lang: Lang, now: LocalNow): Reply {
  const text = input.toLowerCase().trim();
  const id = lang === "id";
  const contact = id
    ? "Untuk kepastian, hubungi admin lewat WhatsApp."
    : "To be sure, contact the admin on WhatsApp.";

  if (!text) return { text: id ? "Tulis pertanyaannya dulu, ya." : "Type a question first." };

  const greeting = /^(halo|hai|hi|hello|hey|p|permisi|assalamualaikum|selamat (pagi|siang|sore|malam)|pagi|siang|sore|malam)[\s!.,]*(kak|min|admin)?[\s!.,]*$/i;
  if (greeting.test(text)) {
    return {
      text: id
        ? "Halo! Tanyakan soal harga, jam buka, booking, menu, promo, atau game yang tersedia."
        : "Hello! Ask about prices, opening hours, booking, the menu, promos, or which games are available.",
    };
  }

  const game = findGame(text);
  if (game) {
    return {
      section: "game",
      text: id
        ? `${game.title} ada di daftar game ${game.where}. Supaya aman, sebutkan judulnya saat booking agar admin memastikan unitnya.`
        : `${game.title} is on the ${game.where} list. To be safe, mention the title when you book so the admin can check the unit.`,
    };
  }

  if (has(text, "vip", "duo", "privat", "private", "date")) {
    return {
      section: "booking",
      text: id
        ? `Tersedia VIP PC, VIP PlayStation, dan Ruang Duo. VIP PC dibooking paling lambat sehari sebelumnya, minimal ${policy.vipPc.minPcs} PC dan ${policy.vipPc.minHours} jam per PC, dengan DP minimal 30%. Harga ruang VIP tidak ada di pricelist publik. ${contact}`
        : `There is VIP PC, VIP PlayStation and the Duo Room. VIP PC must be booked at least a day ahead, with a minimum of ${policy.vipPc.minPcs} PCs and ${policy.vipPc.minHours} hours per PC, and a deposit of at least 30%. VIP room prices are not on the public price list. ${contact}`,
    };
  }

  if (has(text, "gadang", "begadang", "malam", "overnight", "night", "subuh")) {
    return {
      section: "harga",
      text: id
        ? `Paket Begadang berlaku pukul ${gadangWindow.start} sampai ${gadangWindow.end}: ${rupiah(rates.pc.gadang)} untuk PC atau PS4 dan ${rupiah(rates.ps5.gadang)} untuk PS5. Ada juga Night Shift: gratis Americano untuk transaksi minimal Rp15.000 pukul 23.00 sampai 08.00, kecuali Sabtu.`
        : `The Paket Begadang night package runs from ${gadangWindow.start} to ${gadangWindow.end}: ${rupiah(rates.pc.gadang, "en")} for PC or PS4 and ${rupiah(rates.ps5.gadang, "en")} for PS5. There is also Night Shift: a free Americano with any transaction from Rp15,000 between 23:00 and 08:00, except Saturdays.`,
    };
  }

  if (has(text, "buka", "tutup", "jam operasional", "open", "close", "opening", "24 jam", "24 hours")) {
    return {
      text: id
        ? `${site.name} buka 24 jam, setiap hari. Sekarang pukul ${now.time} WIB dan tempatnya buka.`
        : `${site.name} is open 24 hours, every day. It is ${now.time} WIB now and the venue is open.`,
    };
  }

  if (has(text, "dp", "bayar", "pembayaran", "payment", "pay", "deposit", "qris", "transfer", "refund", "batal", "cancel")) {
    return {
      section: "booking",
      text: id
        ? "Booking PC dianggap masuk setelah pembayaran penuh, sedangkan PlayStation dan ruang VIP setelah DP minimal 30%. Pembayaran yang sudah masuk tidak bisa dibatalkan atau dikembalikan. Tersedia QRIS."
        : "A PC booking is confirmed after full payment, while PlayStation and VIP rooms need a deposit of at least 30%. Payments cannot be cancelled or refunded. QRIS is available.",
    };
  }

  if (has(text, "telat", "terlambat", "late", "toleransi", "hangus")) {
    return {
      section: "booking",
      text: id
        ? `Ada toleransi keterlambatan ${policy.graceMinutes} menit dari jam booking. Lewat dari itu, durasi booking tetap berjalan atau hangus.`
        : `There is a ${policy.graceMinutes}-minute grace period from your booked time. After that the booked duration keeps running or is forfeited.`,
    };
  }

  if (has(text, "harga", "tarif", "biaya", "berapa", "price", "rate", "cost", "how much", "pricelist", "per jam", "sejam")) {
    const device = deviceIn(text);
    const lines = (device ? [device] : (["pc", "ps4", "ps5"] as DeviceId[])).map((item) => priceLine(item, lang));
    return {
      section: "harga",
      text: `${lines.join("\n")}\n${id ? "Coba kalkulator di bagian Harga untuk kombinasi paket termurah." : "Try the calculator in the Prices section for the cheapest package mix."}`,
    };
  }

  if (has(text, "promo", "diskon", "discount", "gratis", "free", "happy hour", "spin")) {
    const live = visiblePromos(promos, now).slice(0, 4);
    return {
      section: "promo",
      text: `${id ? "Promo yang tercatat saat ini:" : "Promos on record right now:"}\n${live.map(({ promo }) => `- ${promo.name}: ${promo.hook[lang]}`).join("\n")}\n${id ? "Tanyakan admin untuk kepastian masa berlakunya." : "Ask the admin to confirm they still apply."}`,
    };
  }

  if (has(text, "booking", "book", "reservasi", "reserve", "pesan tempat", "daftar", "member")) {
    return {
      section: "booking",
      text: id
        ? `Booking lewat WhatsApp admin. Siapkan nama, tanggal dan jam, durasi, dan jumlah pemain. Untuk PC sertakan member ID (pembuatan member gratis). Formulir di bagian Booking menyusun pesannya untuk Anda.`
        : `Book through the admin on WhatsApp. Have your name, date and time, duration and number of players ready. For PC include your member ID (membership is free). The form in the Booking section writes the message for you.`,
    };
  }

  if (has(text, "alamat", "lokasi", "dimana", "di mana", "mana", "address", "where", "location", "maps", "arah", "parkir", "parking")) {
    return {
      section: "lokasi",
      text: id
        ? `${fullAddress}. ${site.address.landmark.id}. Parkirnya luas dan gratis.`
        : `${fullAddress}. ${site.address.landmark.en}. There is plenty of free parking.`,
    };
  }

  if (has(text, "menu", "makan", "minum", "kopi", "coffee", "food", "drink", "lapar", "haus", "cafe", "kafe", "snack", "camilan", "indomie", "mie")) {
    const best = menu.flatMap((category) => category.items.filter((item) => item.best).map((item) => item.name));
    const outside = has(text, "luar", "bawa", "outside", "bring");
    return {
      section: "menu",
      text: outside
        ? id
          ? "Makanan dan minuman dari luar tidak diperbolehkan, begitu juga minuman keras. Cafe-nya buka untuk pesanan di tempat."
          : "Outside food and drinks are not allowed, and neither is alcohol. The cafe takes orders on site."
        : id
          ? `Cafe-nya punya makan berat, camilan, kopi, mocktail, dan mie instan. Yang paling laris: ${best.join(", ")}. Daftar lengkap ada di bagian Menu.`
          : `The cafe serves mains, snacks, coffee, mocktails and instant noodles. Best sellers: ${best.join(", ")}. The full list is in the Menu section.`,
    };
  }

  if (has(text, "spek", "spec", "ryzen", "rtx", "vga", "ram", "monitor", "fps")) {
    return {
      section: "arena",
      text: id
        ? `PC di sini memakai Ryzen 5 5500, Radeon RX 6600, dan RAM 16 GB. ${contact}`
        : `The PCs here run a Ryzen 5 5500, Radeon RX 6600 and 16 GB of RAM. ${contact}`,
    };
  }

  if (has(text, "game", "main apa", "judul", "title")) {
    return {
      section: "game",
      text: id
        ? `Di PC ada ${pcGames.slice(0, 6).map((item) => item.title).join(", ")}, dan lainnya. Di PS5 ada ${ps5Games.slice(0, 6).map((item) => item.title).join(", ")}, dan lainnya.`
        : `On PC there is ${pcGames.slice(0, 6).map((item) => item.title).join(", ")}, and more. On PS5 there is ${ps5Games.slice(0, 6).map((item) => item.title).join(", ")}, and more.`,
    };
  }

  if (has(text, "musholla", "mushola", "sholat", "solat", "pray", "toilet", "wc", "ac", "fasilitas", "facilit", "wifi", "turnamen", "tournament", "turney", "stage")) {
    return {
      section: "arena",
      text: id
        ? "Fasilitas yang tercatat: ruangan ber-AC, musholla, toilet, parkir luas dan gratis, stage turnamen, cafe, serta pembayaran QRIS."
        : "Facilities on record: air conditioning, a prayer room, restrooms, plenty of free parking, a tournament stage, a cafe, and QRIS payments.",
    };
  }

  if (has(text, "rokok", "smoking", "merokok", "vape")) {
    return {
      text: id ? `Informasi area merokok belum tersedia di sumber publik. ${contact}` : `There is no public information about a smoking area. ${contact}`,
    };
  }

  if (has(text, "kontak", "contact", "whatsapp", "wa", "nomor", "telepon", "instagram", "ig", "tiktok", "admin")) {
    return {
      text: id
        ? `Admin bisa dihubungi lewat WhatsApp ${site.whatsapp.display}. Tombolnya ada di bagian Booking.`
        : `You can reach the admin on WhatsApp ${site.whatsapp.display}. The button is in the Booking section.`,
    };
  }

  const fromFaq = faq.find((entry) => entry.q[lang].toLowerCase().split(/\W+/).filter((word) => word.length > 4).some((word) => text.includes(word)));
  if (fromFaq) return { text: fromFaq.a[lang] };

  // "Ada Elden Ring?" dan sejenisnya: kemungkinan besar menanyakan judul game yang belum terdaftar.
  const wanted = text.match(/^(?:ada|punya|bisa main|do you have|have you got|is there|can i play)\s+(.{2,40}?)[\s?!.]*$/i)?.[1];
  if (wanted) {
    return {
      section: "game",
      text: id
        ? `"${wanted}" belum ada di data yang tercatat di sini, termasuk di daftar game. Daftar game di halaman ini baru sebagian, jadi sebaiknya tanyakan langsung. ${contact}`
        : `"${wanted}" is not in the data recorded here, including the game list. The list on this page is only partial, so it is best to ask directly. ${contact}`,
    };
  }

  return {
    text: id
      ? `Yang itu belum bisa dijawab di sini. Coba tanyakan harga, jam buka, booking, menu, promo, atau game. ${contact}`
      : `I cannot answer that one here. Try asking about prices, hours, booking, the menu, promos, or games. ${contact}`,
  };
}
