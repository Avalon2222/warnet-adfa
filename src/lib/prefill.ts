import type { BookingKind } from "./booking.ts";

export type Prefill = { kind?: BookingKind; hours?: number; time?: string; players?: number; date?: string };

const EVENT = "warnet:prefill";

/** Mengisi formulir booking dari bagian lain halaman, misalnya dari kalkulator harga atau tanya jawab. */
export function prefillBooking(detail: Prefill) {
  window.dispatchEvent(new CustomEvent<Prefill>(EVENT, { detail }));
}

export function onPrefill(handler: (detail: Prefill) => void): () => void {
  const listener = (event: Event) => handler((event as CustomEvent<Prefill>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
