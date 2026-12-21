"use client";

import { rates } from "@/data/prices";
import { site } from "@/data/site";
import { kilo } from "@/lib/format";
import { Facade } from "./Art";
import { useLang } from "./LangProvider";
import { useNow } from "./useNow";

export function Hero() {
  const { lang } = useLang();
  const now = useNow();
  const id = lang === "id";

  const stats = [
    { value: "24", unit: id ? "jam" : "hrs", label: id ? "Buka setiap hari" : "Open every day" },
    { value: kilo(rates.pc.packs[1]), unit: id ? "/jam" : "/hr", label: id ? "PC dan PS4, mulai dari" : "PC and PS4, from" },
    { value: kilo(rates.ps5.packs[1]), unit: id ? "/jam" : "/hr", label: id ? "PS5, mulai dari" : "PS5, from" },
    { value: String(site.rating.value).replace(".", id ? "," : "."), unit: "★", label: id ? "Rating Google, angka contoh" : "Google rating, sample figure" },
  ];

  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="status" aria-live="polite">
            <span className="status-dot" aria-hidden="true" />
            {id ? "Buka sekarang" : "Open now"}
            <span className="status-time">{now ? `${now.time} WIB` : "24/7"}</span>
          </p>
          <h1>
            {id ? (
              <>
                Main kapan saja.
                <br />
                <em>Lampunya tidak pernah mati.</em>
              </>
            ) : (
              <>
                Play whenever.
                <br />
                <em>The lights never go out.</em>
              </>
            )}
          </h1>
          <p className="lead">
            {id
              ? "Gaming hall dan cafe 24 jam di Jalan Dipati Ukur, Bandung. PC, PS4, PS5, ruang VIP, dan cafe dalam satu tempat."
              : "A 24-hour gaming hall and cafe on Jalan Dipati Ukur, Bandung. PC, PS4, PS5, VIP rooms and a cafe under one roof."}
          </p>
          <div className="hero-cta">
            <a href="#booking" className="btn">
              {id ? "Booking lewat WhatsApp" : "Book on WhatsApp"}
            </a>
            <a href="#harga" className="btn btn-ghost">
              {id ? "Lihat harga" : "See prices"}
            </a>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-frame">
            <Facade />
          </div>
          <p className="art-note">{id ? "Ilustrasi fasad. Foto tempat usaha dipasang di sini." : "Facade illustration. Photos of the venue go here."}</p>
        </div>
      </div>
      <div className="wrap">
        <dl className="stats">
          {stats.map((stat) => (
            <div key={stat.label} className="stat">
              <dt>{stat.label}</dt>
              <dd>
                {stat.value}
                <span>{stat.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
