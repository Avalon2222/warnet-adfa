import type { Lang } from "./types.ts";

/** 12000 menjadi "Rp12.000" (atau "Rp12,000" untuk bahasa Inggris). */
export function rupiah(amount: number, lang: Lang = "id"): string {
  const digits = String(Math.round(Math.abs(amount)));
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "id" ? "." : ",");
  return `${amount < 0 ? "-" : ""}Rp${grouped}`;
}

/** 12000 menjadi "12K", seperti cara pricelist aslinya menulis harga. */
export function kilo(amount: number): string {
  const value = amount / 1000;
  return `${Number.isInteger(value) ? value : value.toFixed(1)}K`;
}

export function hoursLabel(hours: number, lang: Lang): string {
  return lang === "id" ? `${hours} jam` : `${hours} ${hours === 1 ? "hour" : "hours"}`;
}
