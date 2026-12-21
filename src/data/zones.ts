import { tx } from "../lib/types.ts";
import type { Text } from "../lib/types.ts";

export type Zone = {
  id: "pc" | "ps" | "vip" | "cafe";
  name: Text;
  light: "violet" | "cyan" | "red" | "ice";
  lead: Text;
  points: Text[];
  /** `book` mengisi jenis booking di formulir sebelum menggulir ke sana. */
  cta: { label: Text; href: string; book?: "pc" | "ps5" | "vip-pc" };
};

export const zones: Zone[] = [
  {
    id: "pc",
    name: tx("PC Arena", "PC Arena"),
    light: "violet",
    lead: tx(
      "Deretan PC di bawah cahaya ungu, dengan kursi gaming dan keyboard mekanikal. Tempat push rank, mabar, sampai war tiket.",
      "Rows of PCs under violet light, with gaming chairs and mechanical keyboards. For ranked grinds, squad nights, even ticket wars.",
    ),
    points: [
      tx("Mulai Rp12.000 per jam", "From Rp12,000 an hour"),
      tx("Pembuatan member gratis", "Free membership"),
      tx("Ryzen 5 5500, Radeon RX 6600, RAM 16 GB", "Ryzen 5 5500, Radeon RX 6600, 16 GB RAM"),
    ],
    cta: { label: tx("Booking PC", "Book a PC"), href: "#booking", book: "pc" },
  },
  {
    id: "ps",
    name: tx("PlayStation Zone", "PlayStation Zone"),
    light: "cyan",
    lead: tx(
      "Pod konsol putih berjajar di bawah garis LED biru. Ada PS4 dan PS5, dari bola sampai game co-op untuk main berdua.",
      "White console pods lined up under blue LED lines. PS4 and PS5, from football to co-op games for two.",
    ),
    points: [
      tx("PS4 mulai Rp12.000 per jam", "PS4 from Rp12,000 an hour"),
      tx("PS5 mulai Rp17.000 per jam", "PS5 from Rp17,000 an hour"),
      tx("Grand Theft Auto VI sudah tersedia di PS5", "Grand Theft Auto VI is available on PS5"),
    ],
    cta: { label: tx("Booking PlayStation", "Book a PlayStation"), href: "#booking", book: "ps5" },
  },
  {
    id: "vip",
    name: tx("VIP Room", "VIP Room"),
    light: "red",
    lead: tx(
      "Ruang privat untuk satu squad atau berdua. Tersedia VIP PC, VIP PlayStation, dan Ruang Duo untuk paket date.",
      "Private rooms for a squad or for two. VIP PC, VIP PlayStation, and the Duo Room for date packages.",
    ),
    points: [
      tx("VIP PC: minimal 2 PC, masing-masing 3 jam", "VIP PC: at least 2 PCs, 3 hours each"),
      tx("Booking VIP PC paling lambat sehari sebelumnya", "VIP PC must be booked at least a day ahead"),
      tx("Harga ruang VIP dikonfirmasi admin", "VIP room prices are confirmed by the admin"),
    ],
    cta: { label: tx("Booking VIP", "Book VIP"), href: "#booking", book: "vip-pc" },
  },
  {
    id: "cafe",
    name: tx("Cafe & Hangout", "Cafe & Hangout"),
    light: "ice",
    lead: tx(
      "Tidak main pun tetap bisa nongkrong. Kopi, mocktail, ricebowl, bakmie, sampai mie instan dengan nama-nama anak warnet.",
      "You can hang out without playing. Coffee, mocktails, rice bowls, noodles, and instant noodles named after net cafe slang.",
    ),
    points: [
      tx("Space Latte, Cotton Candy, Nasi Goreng Char Siu", "Space Latte, Cotton Candy, Char Siu Fried Rice"),
      tx("Pesanan bisa dinikmati sambil main", "Enjoy your order while you play"),
      tx("Makanan dan minuman dari luar tidak diperbolehkan", "Outside food and drinks are not allowed"),
    ],
    cta: { label: tx("Lihat menu", "See the menu"), href: "#menu" },
  },
];

export const facilities: { name: Text }[] = [
  { name: tx("Buka 24 jam, setiap hari", "Open 24 hours, every day") },
  { name: tx("Parkir luas dan gratis", "Plenty of free parking") },
  { name: tx("Ruangan ber-AC", "Air-conditioned") },
  { name: tx("Musholla", "Prayer room") },
  { name: tx("Toilet", "Restrooms") },
  { name: tx("Stage turnamen", "Tournament stage") },
  { name: tx("Bayar pakai QRIS", "Pay with QRIS") },
  { name: tx("Gacha roulette berhadiah", "Prize roulette") },
];
