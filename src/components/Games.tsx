"use client";

import { useMemo, useState } from "react";
import { pcGames, ps5Games, tagNames } from "@/data/games";
import { useLang } from "./LangProvider";
import { Section } from "./Section";

export function Games() {
  const { lang } = useLang();
  const id = lang === "id";
  const [platform, setPlatform] = useState<"pc" | "ps5">("pc");
  const [query, setQuery] = useState("");

  const list = platform === "pc" ? pcGames : ps5Games;
  const shown = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return clean ? list.filter((game) => game.title.toLowerCase().includes(clean)) : list;
  }, [list, query]);

  return (
    <Section
      id="game"
      index="03"
      eyebrow={id ? "Game" : "Games"}
      title={id ? "Dari push rank sampai main berdua" : "From ranked grinds to games for two"}
      intro={id ? "Sebagian judul yang tersedia. Daftarnya terus bertambah." : "Some of the titles available. The list keeps growing."}
    >
      <div className={`games games-${platform}`}>
        <div className="games-bar">
          <div className="seg" role="group" aria-label="Platform">
            <button type="button" aria-pressed={platform === "pc"} onClick={() => setPlatform("pc")}>
              PC <span>{pcGames.length}</span>
            </button>
            <button type="button" aria-pressed={platform === "ps5"} onClick={() => setPlatform("ps5")}>
              PS5 <span>{ps5Games.length}</span>
            </button>
          </div>
          <label className="search">
            <span className="sr-only">{id ? "Cari game" : "Search games"}</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={id ? "Cari judul game" : "Search a title"} />
          </label>
        </div>
        {shown.length > 0 ? (
          <ul className="game-grid">
            {shown.map((game, index) => (
              <li key={game.title} className={`game tag-${game.tag}`}>
                <span className="game-no">{String(index + 1).padStart(2, "0")}</span>
                <span className="game-title">{game.title}</span>
                <span className="game-tag">{tagNames[game.tag][lang]}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">
            {id
              ? "Judul itu belum ada di daftar ini. Tanyakan ke admin, bisa jadi sudah terpasang."
              : "That title is not on this list. Ask the admin, it may already be installed."}
          </p>
        )}
        <p className="source">
          {id ? "Daftar judul contoh untuk demo." : "Sample title list for this demo."}
        </p>
      </div>
    </Section>
  );
}
