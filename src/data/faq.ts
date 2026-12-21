import { tx } from "../lib/types.ts";
import type { Text } from "../lib/types.ts";

export const rules: { title: Text; body: Text }[] = [
  {
    title: tx("Data booking", "Booking details"),
    body: tx(
      "Siapkan nama, tanggal dan jam, durasi, serta jumlah pemain. Untuk PC sertakan member ID (pembuatan member gratis), untuk PlayStation sebutkan PS4 atau PS5.",
      "Have your name, date and time, duration and number of players ready. For PC include your member ID (membership is free), for PlayStation say PS4 or PS5.",
    ),
  },
  {
    title: tx("Pembayaran", "Payment"),
    body: tx(
      "Booking PC dianggap masuk setelah pembayaran penuh. Booking PlayStation dan ruang VIP dianggap masuk setelah DP minimal 30%.",
      "A PC booking is confirmed after full payment. PlayStation and VIP room bookings are confirmed after a deposit of at least 30%.",
    ),
  },
  {
    title: tx("Tidak bisa dibatalkan", "Non-refundable"),
    body: tx(
      "DP atau pembayaran yang sudah masuk tidak bisa dibatalkan atau dikembalikan. Pastikan jadwal sudah pasti sebelum transfer.",
      "Deposits and payments cannot be cancelled or refunded. Make sure your schedule is final before you transfer.",
    ),
  },
  {
    title: tx("Toleransi 20 menit", "20-minute grace period"),
    body: tx(
      "Ada toleransi keterlambatan 20 menit dari jam booking. Lewat dari itu, durasi booking tetap berjalan atau hangus.",
      "You have a 20-minute grace period from your booked time. After that the booked duration keeps running or is forfeited.",
    ),
  },
  {
    title: tx("Khusus VIP PC", "VIP PC only"),
    body: tx(
      "Booking paling lambat sehari sebelumnya, minimal 2 PC, dan tiap PC minimal 3 jam.",
      "Book at least a day ahead, with a minimum of 2 PCs and 3 hours per PC.",
    ),
  },
  {
    title: tx("Makanan dan minuman", "Food and drinks"),
    body: tx(
      "Makanan dan minuman dari luar tidak diperbolehkan, begitu juga minuman keras. Cafe buka untuk pesanan di tempat.",
      "Outside food and drinks are not allowed, and neither is alcohol. The cafe takes orders on site.",
    ),
  },
];

export const faq: { q: Text; a: Text }[] = [
  {
    q: tx("Apakah benar buka 24 jam?", "Is it really open 24 hours?"),
    a: tx(
      "Ya, buka 24 jam setiap hari, termasuk akhir pekan dan hari libur.",
      "Yes, open 24 hours every day, weekends and holidays included.",
    ),
  },
  {
    q: tx("Bisa langsung datang tanpa booking?", "Can I walk in without booking?"),
    a: tx(
      "Bisa selama masih ada unit kosong. Di jam ramai, terutama untuk PS5 dan ruang VIP, lebih aman booking dulu lewat WhatsApp.",
      "Yes, as long as a unit is free. At busy times, especially for PS5 and VIP rooms, it is safer to book on WhatsApp first.",
    ),
  },
  {
    q: tx("Apa itu Paket Begadang?", "What is the Paket Begadang?"),
    a: tx(
      "Paket main malam dengan harga tetap, berlaku pukul 22.00 sampai 06.00: Rp60.000 untuk PC atau PS4 dan Rp100.000 untuk PS5.",
      "A flat-price night package valid from 22:00 to 06:00: Rp60,000 for PC or PS4 and Rp100,000 for PS5.",
    ),
  },
  {
    q: tx("Bayarnya bisa pakai apa?", "How can I pay?"),
    a: tx(
      "Tersedia QRIS, jadi bisa dari aplikasi bank atau dompet digital apa pun. Untuk cara lain, tanyakan ke admin atau kasir.",
      "QRIS is available, so any banking app or e-wallet works. For other methods, ask the admin or cashier.",
    ),
  },
  {
    q: tx("Game yang saya cari ada tidak?", "Do you have the game I want?"),
    a: tx(
      "Daftar di halaman ini baru sebagian. Untuk judul tertentu, sebutkan saat booking supaya admin bisa memastikan unitnya.",
      "The list on this page is only partial. For a specific title, mention it when you book so the admin can check the unit.",
    ),
  },
  {
    q: tx("Ada tempat ibadah dan parkir?", "Is there a prayer room and parking?"),
    a: tx(
      "Ada musholla, dan tempat parkirnya luas serta gratis.",
      "There is a prayer room, and parking is plentiful and free.",
    ),
  },
];
