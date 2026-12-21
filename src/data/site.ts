import { tx } from "../lib/types.ts";

/**
 * Identitas tempat usaha. Warnet ADFA adalah nama contoh untuk demo ini: nama, alamat,
 * kontak, dan angka rating di bawah bukan milik usaha sungguhan. Saat situs dipakai oleh
 * pemilik usaha, cukup berkas ini yang diganti.
 */
export const site = {
  name: "Warnet ADFA",
  fullName: "Warnet ADFA Gaming Hall & Cafe",
  wordmark: "ADFA",
  wordmarkSub: "Warnet",
  tagline: tx("Gaming hall & cafe 24 jam di Bandung", "24-hour gaming hall & cafe in Bandung"),

  /**
   * `false` berarti situs ini masih demo: muncul keterangan di bagian atas, mesin pencari
   * diminta tidak mengindeks, dan tombol WhatsApp membuka pemilih kontak tanpa nomor
   * tujuan. Ubah ke `true` setelah data usaha yang sebenarnya diisi.
   */
  official: false,

  utcOffsetHours: 7,
  year: 2026,

  address: {
    street: "Jl. Dipati Ukur No. 24",
    area: "Lebakgede, Kec. Coblong",
    city: "Kota Bandung",
    province: "Jawa Barat",
    postal: "40132",
    landmark: tx("Lima menit dari Simpang Dago", "Five minutes from Simpang Dago"),
  },
  geo: { lat: -6.8921, lng: 107.6172 },

  /** Nomor contoh. `intl` diisi nomor admin (format 62...) saat situs dipakai sungguhan. */
  whatsapp: { display: "0812-xxxx-xxxx", intl: "" },

  links: {
    maps: "https://www.google.com/maps/search/?api=1&query=Jl.%20Dipati%20Ukur%20Bandung",
    directions: "https://www.google.com/maps/dir/?api=1&destination=-6.8921%2C107.6172",
  },
  /** Kanal media sosial. Tautannya dipasang saat akun usahanya sudah ada. */
  channels: ["Instagram", "TikTok", "YouTube"],

  /** Angka contoh untuk memperlihatkan tampilan rating. */
  rating: { value: 4.7, count: 128 },

  studio: { name: "ADFA STONES", url: "https://adfa-stones.vercel.app/?ref=warnet-adfa" },
} as const;

export const fullAddress = `${site.address.street}, ${site.address.area}, ${site.address.city}, ${site.address.province} ${site.address.postal}`;
