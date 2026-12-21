"use client";

import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";

const lights = ["cyan", "violet", "red"] as const;
export type Light = (typeof lights)[number];
const KEY = "warnet:light";

const names: Record<Light, { id: string; en: string }> = {
  cyan: { id: "Biru, seperti area PlayStation", en: "Blue, like the PlayStation zone" },
  violet: { id: "Ungu, seperti area PC", en: "Violet, like the PC arena" },
  red: { id: "Merah, seperti ruang VIP", en: "Red, like the VIP room" },
};

/** Sakelar lampu ruangan: mengganti warna aksen seluruh halaman, seperti lampu di tiap area. */
export function LightSwitch() {
  const { lang } = useLang();
  const [light, setLight] = useState<Light>("cyan");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(KEY);
      if (stored === "violet" || stored === "red") setLight(stored);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.dataset.light = light;
  }, [light]);

  const choose = (next: Light) => {
    setLight(next);
    try {
      window.localStorage.setItem(KEY, next);
    } catch {}
  };

  return (
    <div className="light" role="group" aria-label={lang === "id" ? "Lampu ruangan" : "Room lights"}>
      <span className="light-label" aria-hidden="true">
        {lang === "id" ? "Lampu" : "Lights"}
      </span>
      {lights.map((item) => (
        <button
          key={item}
          type="button"
          className={`light-dot light-${item}`}
          aria-pressed={light === item}
          aria-label={names[item][lang]}
          title={names[item][lang]}
          onClick={() => choose(item)}
        />
      ))}
    </div>
  );
}
