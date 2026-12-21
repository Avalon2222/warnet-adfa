export type Lang = "id" | "en";

/** Teks dua bahasa. Semua tulisan yang tampil di situs disimpan dalam bentuk ini. */
export type Text = Record<Lang, string>;

export const tx = (id: string, en: string): Text => ({ id, en });
