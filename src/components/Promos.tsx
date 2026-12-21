"use client";

import { promos } from "@/data/promos";
import type { Promo } from "@/data/promos";
import { daysLeft, visiblePromos } from "@/lib/promos";
import type { PromoState } from "@/lib/promos";
import { shortDate } from "@/lib/time";
import type { LocalNow } from "@/lib/time";
import type { Lang } from "@/lib/types";
import { useLang } from "./LangProvider";
import { Section } from "./Section";
import { useNow } from "./useNow";

function badge(promo: Promo, state: PromoState, now: LocalNow, lang: Lang): string {
  const id = lang === "id";
  if (state === "upcoming") return `${id ? "Mulai" : "Starts"} ${shortDate(promo.from!, lang)}`;
  if (state === "live") return id ? "Berlaku sekarang" : "On right now";
  if (promo.hours) return `${id ? "Mulai pukul" : "From"} ${promo.hours.start}`;
  if (promo.days) return id ? "Hari kerja" : "Weekdays";
  return id ? "Sedang berjalan" : "Running";
}

function period(promo: Promo, now: LocalNow, lang: Lang): string {
  const id = lang === "id";
  if (promo.from && promo.to) {
    const left = daysLeft(promo, now);
    const range = `${shortDate(promo.from, lang)} - ${shortDate(promo.to, lang)}`;
    if (left !== null && left > 0 && now.date >= promo.from) return `${range} · ${id ? `sisa ${left} hari` : `${left} ${left === 1 ? "day" : "days"} left`}`;
    return range;
  }
  return id ? "Promo rutin" : "Ongoing";
}

export function Promos() {
  const { lang, t } = useLang();
  const id = lang === "id";
  const now = useNow();
  const entries = now ? visiblePromos(promos, now) : promos.filter((promo) => !promo.to).map((promo) => ({ promo, state: "running" as PromoState }));

  return (
    <Section
      id="promo"
      index="05"
      eyebrow="Promo"
      title={id ? "Selalu ada alasan untuk balik lagi" : "Always a reason to come back"}
      intro={
        id
          ? "Promo mengikuti tanggal dan jam. Yang sedang berlaku muncul paling depan, yang sudah lewat hilang sendiri."
          : "Promos follow the date and time. Live ones come first, expired ones drop off on their own."
      }
    >
      <ul className="promos">
        {entries.map(({ promo, state }) => (
          <li key={promo.id} className={`promo promo-${promo.accent} promo-${state}`}>
            <p className="promo-top">
              <span className="promo-badge">{now ? badge(promo, state, now, lang) : id ? "Promo" : "Promo"}</span>
              <span className="promo-period">{now ? period(promo, now, lang) : ""}</span>
            </p>
            <h3>{promo.name}</h3>
            <p className="promo-hook">{t(promo.hook)}</p>
            <ul>
              {promo.detail.map((line) => (
                <li key={line.id}>{t(line)}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="source">{id ? "Promo contoh untuk demo. Tanggalnya sengaja diisi supaya terlihat cara kerjanya." : "Sample promos for this demo. They are dated on purpose to show how it works."}</p>
    </Section>
  );
}
