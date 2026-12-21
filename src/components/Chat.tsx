"use client";

import { useEffect, useRef, useState } from "react";
import type { Reply } from "@/lib/chat/quick";
import { localAnswer } from "@/lib/chat/reply";
import type { Answer } from "@/lib/chat/reply";
import { prefillBooking } from "@/lib/prefill";
import { localNow } from "@/lib/time";
import { useLang } from "./LangProvider";

type Message = Answer & { role: "user" | "assistant" };

const sectionNames: Record<NonNullable<Reply["section"]>, { id: string; en: string }> = {
  harga: { id: "Lihat harga", en: "See prices" },
  booking: { id: "Buka formulir booking", en: "Open the booking form" },
  menu: { id: "Lihat menu", en: "See the menu" },
  promo: { id: "Lihat promo", en: "See promos" },
  game: { id: "Lihat daftar game", en: "See the game list" },
  lokasi: { id: "Lihat peta", en: "See the map" },
  arena: { id: "Lihat arena", en: "See the arena" },
};

const starters = [
  { id: "Harga main berapa?", en: "How much is it to play?" },
  { id: "PS5 malam ini jam 9, 5 jam", en: "PS5 tonight at 9pm, 5 hours" },
  { id: "Budget 50 ribu dapat berapa jam?", en: "How long can I play with a budget of 50k?" },
  { id: "Ada GTA VI?", en: "Do you have GTA VI?" },
];

/** Tombol tanya jawab di pojok kanan bawah. */
export function Chat() {
  const { lang } = useLang();
  const id = lang === "id";
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, busy]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const ask = async (raw: string) => {
    const text = raw.trim().slice(0, 600);
    if (!text || busy) return;
    const turns = [...messages, { role: "user" as const, text }];
    setMessages(turns);
    setDraft("");
    setBusy(true);
    let answer: Message;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang, turns: turns.map((turn) => ({ role: turn.role, text: turn.text })) }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as Answer;
      answer = { role: "assistant", text: data.text, section: data.section, card: data.card };
    } catch {
      // Server tidak terjangkau: jawabannya dihitung langsung di browser.
      answer = { role: "assistant", ...localAnswer(turns, lang, localNow()) };
    }
    setMessages([...turns, answer]);
    setBusy(false);
  };

  return (
    <div className={`chat${open ? " chat-open" : ""}`}>
      {open ? (
        <div className="chat-panel" role="dialog" aria-label={id ? "Tanya admin" : "Ask the admin"}>
          <header>
            <div>
              <b>{id ? "Tanya admin" : "Ask the admin"}</b>
              <small>{id ? "Jawaban dari data di halaman ini" : "Answers from the data on this page"}</small>
            </div>
            <button type="button" aria-label={id ? "Tutup" : "Close"} onClick={() => setOpen(false)}>
              ×
            </button>
          </header>
          <div className="chat-log" ref={logRef} aria-live="polite">
            <p className="bubble bubble-bot">
              {id ? "Halo! Mau tanya soal harga, booking, menu, promo, atau game?" : "Hello! Questions about prices, booking, the menu, promos or games?"}
            </p>
            {messages.length === 0 ? (
              <div className="chat-starters">
                {starters.map((starter) => (
                  <button key={starter.id} type="button" onClick={() => ask(starter[lang])}>
                    {starter[lang]}
                  </button>
                ))}
              </div>
            ) : null}
            {messages.map((message, index) => (
              <div key={index} className={`bubble bubble-${message.role === "user" ? "user" : "bot"}`}>
                {message.text.split("\n").map((line, lineIndex) => (
                  <p key={lineIndex}>{line}</p>
                ))}
                {message.card ? (
                  <div className="plan-card">
                    <b>{message.card.title}</b>
                    {message.card.total ? <strong>{message.card.total}</strong> : null}
                    <ul>
                      {message.card.lines.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    <a
                      href="#booking"
                      className="btn btn-sm"
                      onClick={() => {
                        prefillBooking(message.card!.plan);
                        setOpen(false);
                      }}
                    >
                      {id ? "Isi ke formulir booking" : "Fill in the booking form"}
                    </a>
                  </div>
                ) : message.section ? (
                  <a href={`#${message.section}`} onClick={() => setOpen(false)}>
                    {sectionNames[message.section][lang]} →
                  </a>
                ) : null}
              </div>
            ))}
            {busy ? <p className="bubble bubble-bot bubble-wait">…</p> : null}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(draft);
            }}
          >
            <input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={600} placeholder={id ? "Tulis pertanyaan" : "Type a question"} aria-label={id ? "Pertanyaan" : "Question"} />
            <button type="submit" disabled={busy || !draft.trim()}>
              {id ? "Kirim" : "Send"}
            </button>
          </form>
        </div>
      ) : null}
      <button type="button" className="chat-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 4h16v12H9l-5 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <span>{open ? (id ? "Tutup" : "Close") : id ? "Tanya" : "Ask"}</span>
      </button>
    </div>
  );
}
