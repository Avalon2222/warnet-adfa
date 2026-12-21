"use client";

import { fullAddress, site } from "@/data/site";
import { useLang } from "./LangProvider";
import { Section } from "./Section";

const span = 0.0045;
const bbox = [site.geo.lng - span, site.geo.lat - span * 0.6, site.geo.lng + span, site.geo.lat + span * 0.6].map((value) => value.toFixed(6)).join("%2C");
const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${site.geo.lat}%2C${site.geo.lng}`;

/** Contoh topik yang sering dibahas pengunjung di ulasan. */
const topics = [
  { id: "PC", en: "PC" },
  { id: "Game", en: "Games" },
  { id: "Spek", en: "Specs" },
  { id: "Dingin", en: "Cool air" },
  { id: "PS", en: "PS" },
  { id: "Keyboard", en: "Keyboards" },
  { id: "Lighting", en: "Lighting" },
];

export function Visit() {
  const { lang, t } = useLang();
  const id = lang === "id";
  const rating = String(site.rating.value).replace(".", id ? "," : ".");

  return (
    <Section id="lokasi" index="08" eyebrow={id ? "Lokasi" : "Location"} title={id ? "Di Jalan Dipati Ukur, tidak pernah tutup" : "On Jalan Dipati Ukur, never closed"}>
      <div className="visit">
        <div className="map">
          <iframe title={id ? "Peta lokasi" : "Location map"} src={mapSrc} loading="lazy" referrerPolicy="no-referrer" />
        </div>
        <div className="visit-info">
          <dl>
            <div>
              <dt>{id ? "Alamat" : "Address"}</dt>
              <dd>
                {fullAddress}
                <small>{t(site.address.landmark)}</small>
              </dd>
            </div>
            <div>
              <dt>{id ? "Jam buka" : "Hours"}</dt>
              <dd>{id ? "Buka 24 jam, setiap hari" : "Open 24 hours, every day"}</dd>
            </div>
            <div>
              <dt>{id ? "Parkir" : "Parking"}</dt>
              <dd>{id ? "Luas dan gratis" : "Plenty, and free"}</dd>
            </div>
            <div>
              <dt>WhatsApp</dt>
              <dd>{site.whatsapp.display}</dd>
            </div>
          </dl>
          <div className="visit-cta">
            <a className="btn btn-sm" href={site.links.directions} target="_blank" rel="noopener">
              {id ? "Petunjuk arah" : "Get directions"}
            </a>
            <a className="btn btn-ghost btn-sm" href={site.links.maps} target="_blank" rel="noopener">
              {id ? "Buka di Google Maps" : "Open in Google Maps"}
            </a>
          </div>
        </div>
      </div>

      <div className="proof">
        <div className="rating panel">
          <p className="rating-value">
            {rating}
            <span>/ 5</span>
          </p>
          <p className="rating-stars" aria-hidden="true">
            ★★★★★
          </p>
          <p>
            {id
              ? `Contoh tampilan rating Google Maps (${site.rating.count} ulasan). Angka aslinya ditarik dari profil usaha.`
              : `A sample Google Maps rating (${site.rating.count} reviews). The real figure comes from the business profile.`}
          </p>
        </div>
        <div className="panel topics">
          <h3>{id ? "Yang paling sering dibahas pengunjung" : "What visitors talk about most"}</h3>
          <ul>
            {topics.map((topic) => (
              <li key={topic.id}>{topic[lang]}</li>
            ))}
          </ul>
          <p className="muted">{id ? "Topik contoh. Ulasan tidak dikutip tanpa izin penulisnya." : "Sample topics. Reviews are never quoted without the writer's consent."}</p>
        </div>
        <div className="panel channels">
          <h3>{id ? "Ikuti kabar terbarunya" : "Follow the latest"}</h3>
          <p className="muted">
            {id ? "Tautan media sosial dan galeri foto tempat usaha dipasang di sini." : "Social links and the venue's photo gallery go here."}
          </p>
          <ul>
            {site.channels.map((channel) => (
              <li key={channel}>
                <span>{channel}</span>
              </li>
            ))}
            <li>
              <a href={site.links.maps} target="_blank" rel="noopener">
                Google Maps
              </a>
            </li>
          </ul>
        </div>
      </div>
    </Section>
  );
}
