import { tx } from "../lib/types.ts";
import type { Text } from "../lib/types.ts";

export type MenuItem = {
  name: string;
  note?: Text;
  /** Satu harga, atau beberapa pilihan (misalnya ice dan hot). */
  price: number | { label: Text; price: number }[];
  best?: boolean;
};

export type MenuCategory = { id: string; name: Text; items: MenuItem[] };

const iceHot = (ice: number, hot: number) => [
  { label: tx("Ice", "Iced"), price: ice },
  { label: tx("Hot", "Hot"), price: hot },
];
const regJumbo = (regular: number, jumbo: number) => [
  { label: tx("Regular", "Regular"), price: regular },
  { label: tx("Jumbo", "Jumbo"), price: jumbo },
];

/** Menu contoh untuk demo. */
export const menu: MenuCategory[] = [
  {
    id: "makan",
    name: tx("Makan berat", "Mains"),
    items: [
      { name: "Ricebowl Chicken Forest", note: tx("Ayam crispy dengan saus creamy", "Crispy chicken with a creamy sauce"), price: 37_000 },
      { name: "Ricebowl Chicken Mentai", note: tx("Ayam juicy dengan saus mentai creamy", "Juicy chicken with creamy mentai sauce"), price: 37_000 },
      { name: "Nasi Goreng Char Siu", note: tx("Nasi goreng spesial dengan char siu", "Special fried rice with char siu"), price: 35_000, best: true },
      { name: "Nasi Goreng Kampung", note: tx("Nasi goreng gurih khas rumahan dengan telur", "Home-style savoury fried rice with egg"), price: 35_000 },
      { name: "Bakmie Char Siu", note: tx("Mie kenyal dengan char siu manis gurih", "Springy noodles with sweet-savoury char siu"), price: 30_000, best: true },
      { name: "Bakmie Original", note: tx("Mie kenyal gurih klasik", "Classic savoury springy noodles"), price: 20_000 },
    ],
  },
  {
    id: "ayam",
    name: tx("Ayam & kentang", "Chicken & fries"),
    items: [
      { name: "Honey Garlic Katsu & Fries", note: tx("Chicken katsu, kentang goreng, saus honey garlic", "Chicken katsu, fries, honey garlic sauce"), price: 35_000 },
      { name: "BBQ Katsu & Fries", note: tx("Chicken katsu, kentang goreng, saus BBQ", "Chicken katsu, fries, BBQ sauce"), price: 35_000 },
      { name: "Nashville Katsu & Fries", note: tx("Chicken katsu, kentang goreng, bubuk Nashville", "Chicken katsu, fries, Nashville seasoning"), price: 35_000 },
      { name: "Honey Garlic Wing & Fries", note: tx("Sayap ayam saus honey garlic dan kentang crispy", "Honey garlic wings with crispy fries"), price: 32_000 },
      { name: "BBQ Wing & Fries", note: tx("Sayap ayam saus BBQ smoky dan kentang crispy", "Smoky BBQ wings with crispy fries"), price: 32_000 },
      { name: "Nashville Wing & Fries", note: tx("Sayap ayam pedas dengan kentang crispy", "Spicy wings with crispy fries"), price: 32_000 },
    ],
  },
  {
    id: "camilan",
    name: tx("Camilan", "Snacks"),
    items: [
      {
        name: "Pop Corn",
        note: tx("Camilan ringan untuk menemani tiap match", "A light snack for every match"),
        price: [
          { label: tx("Original", "Original"), price: 18_000 },
          { label: tx("Caramel", "Caramel"), price: 28_000 },
        ],
        best: true,
      },
      { name: "Peanut Cheese Bread", note: tx("Roti panggang dengan saus kacang dan keju lumer", "Toasted bread with peanut sauce and melted cheese"), price: 25_000 },
      { name: "Corn Ribs", note: tx("Jagung goreng berbumbu, renyah di luar dan juicy di dalam", "Seasoned fried corn, crunchy outside and juicy inside"), price: 18_000 },
    ],
  },
  {
    id: "mie",
    name: tx("Mie instan", "Instant noodles"),
    items: [
      { name: "Indomie Goreng / Kuah", price: 11_000 },
      { name: "Intel", note: tx("Indomie telur", "Indomie with egg"), price: 16_000 },
      { name: "Internet", note: tx("Indomie telur kornet", "Indomie with egg and corned beef"), price: 21_000 },
      { name: "Interju", note: tx("Indomie telur keju", "Indomie with egg and cheese"), price: 21_000 },
      { name: "Interjunet", note: tx("Indomie telur keju kornet", "Indomie with egg, cheese and corned beef"), price: 26_000 },
      { name: "Indomie Double", price: 18_000 },
    ],
  },
  {
    id: "kopi",
    name: tx("Kopi", "Coffee"),
    items: [
      { name: "Space Latte", note: tx("Kopi susu gula aren dengan sea salt whipped cream", "Palm sugar latte topped with sea salt whipped cream"), price: 25_000, best: true },
      { name: "Aren Boost", note: tx("Kopi susu gula aren bertekstur creamy", "Creamy palm sugar latte"), price: 23_000, best: true },
      { name: "Black Buff", note: tx("Americano atau Aerocano", "Americano or Aerocano"), price: iceHot(20_000, 22_000) },
      { name: "Cafe Latte", note: tx("Tersedia pilihan sirup", "Syrup options available"), price: iceHot(26_000, 28_000) },
      { name: "Cappuccino", note: tx("Kopi yang lebih kuat, tersedia pilihan sirup", "A stronger cup, syrup options available"), price: 26_000 },
    ],
  },
  {
    id: "nonkopi",
    name: tx("Non kopi & mocktail", "Non-coffee & mocktails"),
    items: [
      { name: "Cotton Candy", note: tx("Susu strawberry dengan sirup biru yang manis dan creamy", "Strawberry milk with sweet, creamy blue syrup"), price: 23_000, best: true },
      { name: "Matcha Latte", note: tx("Matcha murni yang creamy", "Creamy pure matcha"), price: iceHot(26_000, 28_000), best: true },
      { name: "Citrus Strike", note: tx("Americano dengan sirup orange, segar dan fruity", "Americano with orange syrup, fresh and fruity"), price: 25_000, best: true },
      { name: "Choco Blaster", note: tx("Cokelat creamy yang lembut", "Smooth, creamy chocolate"), price: 25_000 },
      { name: "Crimson Byte", note: tx("Susu creamy dengan selai strawberry", "Creamy milk with strawberry jam"), price: 23_000 },
      { name: "Red Buff", note: tx("Soda dengan selai strawberry dan lime", "Soda with strawberry jam and lime"), price: 23_000 },
      { name: "Blue Buff", note: tx("Soda biru dengan sirup orange", "Blue soda with orange syrup"), price: 23_000 },
      { name: "Banambon", note: tx("Rasa pisang ambon yang manis dan creamy", "Sweet, creamy Ambon banana"), price: 20_000 },
    ],
  },
  {
    id: "teh",
    name: tx("Teh & lainnya", "Tea & more"),
    items: [
      { name: "Thai Tea", price: regJumbo(20_000, 25_000) },
      { name: "Lemon Tea", note: tx("Berbasis Earl Grey", "Earl Grey based"), price: regJumbo(20_000, 25_000) },
      { name: "Lychee Tea", price: regJumbo(20_000, 25_000) },
      {
        name: "Last Hope",
        note: tx("Teh klasik", "Classic tea"),
        price: [
          { label: tx("Tawar", "Unsweetened"), price: 10_000 },
          { label: tx("Manis", "Sweet"), price: 13_000 },
        ],
      },
      { name: "Air Mineral", price: 10_000 },
    ],
  },
];

export const extras: { name: Text; price: number }[] = [
  { name: tx("Nasi", "Rice"), price: 5_000 },
  { name: tx("Telur", "Egg"), price: 5_000 },
  { name: tx("Keju", "Cheese"), price: 5_000 },
  { name: tx("Sambal", "Sambal"), price: 5_000 },
  { name: tx("Kerupuk", "Crackers"), price: 5_000 },
  { name: tx("Kornet", "Corned beef"), price: 10_000 },
];
