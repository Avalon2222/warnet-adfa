"use client";

import { useState } from "react";
import { facilities, zones } from "@/data/zones";
import { prefillBooking } from "@/lib/prefill";
import { Scene } from "./Art";
import { useLang } from "./LangProvider";
import { Section } from "./Section";

export function Zones() {
  const { lang, t } = useLang();
  const [current, setCurrent] = useState(0);
  const zone = zones[current]!;
  const id = lang === "id";

  return (
    <Section
      id="arena"
      index="01"
      eyebrow="Arena"
      title={id ? "Satu gedung, empat suasana" : "One building, four moods"}
      intro={
        id
          ? "Tiap area punya warna lampunya sendiri. Pilih area untuk melihat isinya."
          : "Each area has its own light colour. Pick an area to see what is inside."
      }
    >
      <div className={`zones zone-${zone.light}`}>
        <div className="zone-tabs" role="tablist" aria-label={id ? "Area" : "Areas"}>
          {zones.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={index === current}
              aria-controls="zone-panel"
              className={`zone-tab zone-${item.light}`}
              onClick={() => setCurrent(index)}
            >
              <span className="zone-tab-dot" aria-hidden="true" />
              {t(item.name)}
            </button>
          ))}
        </div>
        <div className="zone-panel" role="tabpanel" id="zone-panel" aria-labelledby={`tab-${zone.id}`}>
          <div className="zone-scene">
            <Scene zone={zone.id} />
            <span className="scene-tag">{id ? "Ilustrasi" : "Illustration"}</span>
          </div>
          <div className="zone-copy">
            <h3>{t(zone.name)}</h3>
            <p>{t(zone.lead)}</p>
            <ul className="ticks">
              {zone.points.map((point) => (
                <li key={point.id}>{t(point)}</li>
              ))}
            </ul>
            <a href={zone.cta.href} className="btn btn-sm" onClick={() => zone.cta.book && prefillBooking({ kind: zone.cta.book })}>
              {t(zone.cta.label)}
            </a>
          </div>
        </div>
      </div>

      <div className="facilities">
        <h3>{id ? "Fasilitas" : "Facilities"}</h3>
        <ul>
          {facilities.map((item) => (
            <li key={item.name.id}>{t(item.name)}</li>
          ))}
        </ul>
        <p className="source">
          {id ? "Daftar fasilitas contoh." : "Sample facility list."}
        </p>
      </div>
    </Section>
  );
}
