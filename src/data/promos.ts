import { tx } from "../lib/types.ts";
import type { Text } from "../lib/types.ts";

export type Promo = {
  id: string;
  name: string;
  hook: Text;
  detail: Text[];
  /** Tanggal mulai dan selesai (WIB, inklusif). Tanpa tanggal berarti promo rutin. */
  from?: string;
  to?: string;
  /** Jam berlaku setiap hari, boleh melewati tengah malam. */
  hours?: { start: string; end: string };
  /** Hari berlaku, 0 = Minggu. Kosong berarti setiap hari. */
  days?: number[];
  accent: "cyan" | "violet" | "red" | "gold";
};

/**
 * Promo contoh untuk demo. Promo musiman punya tanggal,
 * sehingga otomatis hilang dari halaman begitu masanya lewat.
 */
export const promos: Promo[] = [
  {
    id: "holiday-happy-hour",
    name: "Holiday Happy Hour",
    hook: tx("PC atau PS4 Rp8.000 per jam, PS5 Rp11.000 per jam", "PC or PS4 Rp8,000 an hour, PS5 Rp11,000 an hour"),
    detail: [
      tx("Bonus Lemon Tea, ice atau hot", "Comes with a Lemon Tea, iced or hot"),
      tx("Maksimal 1 transaksi per hari untuk tiap customer", "One transaction per customer per day"),
    ],
    from: "2026-12-20",
    to: "2026-12-31",
    accent: "cyan",
  },
  {
    id: "duo-date",
    name: "Duo Date",
    hook: tx("Paket berdua Rp179.000, dari harga normal Rp214.000", "A package for two at Rp179,000, down from Rp214,000"),
    detail: [
      tx("Sewa Ruang Duo selama 2 jam", "Two hours in the Duo Room"),
      tx("Bolognese Cheese Bread dan Peanut Cheese Bread", "Bolognese Cheese Bread and Peanut Cheese Bread"),
      tx("Gratis 1 popcorn", "One free popcorn"),
    ],
    from: "2026-12-20",
    to: "2026-12-31",
    accent: "red",
  },
  {
    id: "holiday-begadang",
    name: "Holiday Begadang",
    hook: tx("Beli Paket Begadang, gratis Popcorn Original dan Black Buff", "Buy the all-night package, get an Original Popcorn and a Black Buff free"),
    detail: [tx("Untuk tim no sleep club yang push rank sampai pagi", "For the no sleep club pushing rank until morning")],
    from: "2026-12-20",
    to: "2026-12-31",
    accent: "violet",
  },
  {
    id: "spin-of-the-year",
    name: "Spin Of The Year",
    hook: tx("Belanja minimal Rp100.000, dapat 1 kali spin", "Spend at least Rp100,000 and get one spin"),
    detail: [tx("Hadiah: jam main, minuman, makanan, side dish, sampai jackpot spesial", "Prizes: play hours, drinks, food, side dishes, up to a special jackpot")],
    from: "2026-12-20",
    to: "2026-12-31",
    accent: "gold",
  },
  {
    id: "new-year-surprises",
    name: "New Year Surprises",
    hook: tx("Kejutan malam pergantian tahun", "Surprises on New Year's Eve"),
    detail: [tx("Detailnya diumumkan di Instagram", "Details are announced on Instagram")],
    from: "2026-12-31",
    to: "2027-01-01",
    accent: "gold",
  },
  {
    id: "tamatin-gta-vi",
    name: "Paket Tamatin GTA VI",
    hook: tx("Paket main PS5 3, 5, 10, sampai 15 jam", "PS5 play packages of 3, 5, 10, up to 15 hours"),
    detail: [
      tx("Gratis popcorn di setiap paket", "Free popcorn with every package"),
      tx("Refill popcorn sepuasnya khusus paket 10 dan 15 jam", "Unlimited popcorn refills on the 10 and 15 hour packages"),
    ],
    accent: "violet",
  },
  {
    id: "night-shift",
    name: "Night Shift",
    hook: tx("Gratis Americano untuk transaksi minimal Rp15.000", "A free Americano with any transaction from Rp15,000"),
    detail: [tx("Pukul 23.00 sampai 08.00 WIB, kecuali hari Sabtu", "From 23:00 to 08:00 WIB, except Saturdays")],
    hours: { start: "23:00", end: "08:00" },
    days: [0, 1, 2, 3, 4, 5],
    accent: "cyan",
  },
  {
    id: "weekday-booster",
    name: "Weekday Booster",
    hook: tx("Senin sampai Jumat, 5 hari dengan 5 promo berbeda", "Monday to Friday, five days with five different deals"),
    detail: [tx("Promo tiap harinya diumumkan di Instagram", "Each day's deal is posted on Instagram")],
    days: [1, 2, 3, 4, 5],
    accent: "red",
  },
];
