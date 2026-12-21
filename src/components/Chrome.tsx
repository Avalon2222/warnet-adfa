"use client";

import { useEffect, useState } from "react";
import { fullAddress, site } from "@/data/site";
import { tx } from "@/lib/types";
import { Mark } from "./Art";
import { useLang } from "./LangProvider";
import { LightSwitch } from "./Light";

export const sections = [
  { id: "arena", label: tx("Arena", "Arena") },
  { id: "harga", label: tx("Harga", "Prices") },
  { id: "game", label: tx("Game", "Games") },
  { id: "menu", label: tx("Menu", "Menu") },
  { id: "promo", label: tx("Promo", "Promos") },
  { id: "booking", label: tx("Booking", "Booking") },
  { id: "lokasi", label: tx("Lokasi", "Location") },
] as const;

/** Keterangan proyek konsep. Hilang dengan sendirinya begitu `site.official` bernilai true. */
export function ConceptBar() {
  const { lang } = useLang();
  if (site.official) return null;
  return (
    <div className="concept" role="note">
      <span className="concept-tag">{lang === "id" ? "Proyek konsep" : "Concept project"}</span>
      <span>
        {lang === "id" ? "Demo website warnet. Nama, alamat, dan kontak di halaman ini hanya contoh. Rancangan " : "A demo website for an internet cafe. The name, address and contacts here are samples. Designed by "}
        <a href={site.studio.url} target="_blank" rel="noopener">
          {site.studio.name}
        </a>
        .
      </span>
    </div>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <Mark />
      <span className="wordmark-text">
        <b>{site.wordmark}</b>
        <small>{site.wordmarkSub}</small>
      </span>
    </span>
  );
}

export function Header() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const targets = sections.map((section) => document.getElementById(section.id)).filter((node): node is HTMLElement => Boolean(node));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  return (
    <header className="header">
      <div className="wrap header-row">
        <a href="#top" className="brand" aria-label={site.name} onClick={() => setOpen(false)}>
          <Wordmark />
        </a>
        <nav className={`nav${open ? " nav-open" : ""}`} aria-label={lang === "id" ? "Navigasi utama" : "Main navigation"}>
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} aria-current={active === section.id ? "location" : undefined} onClick={() => setOpen(false)}>
              {t(section.label)}
            </a>
          ))}
          <div className="nav-tools">
            <LightSwitch />
            <div className="lang" role="group" aria-label={lang === "id" ? "Bahasa" : "Language"}>
              <button type="button" aria-pressed={lang === "id"} onClick={() => setLang("id")}>
                ID
              </button>
              <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
                EN
              </button>
            </div>
          </div>
        </nav>
        <a href="#booking" className="btn btn-sm header-cta">
          {lang === "id" ? "Booking" : "Book now"}
        </a>
        <button type="button" className="burger" aria-expanded={open} aria-label={lang === "id" ? "Buka menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  const { lang, t } = useLang();
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Wordmark />
          <p className="footer-tag">{t(site.tagline)}</p>
          <p className="muted">{fullAddress}</p>
        </div>
        <div>
          <h3>{lang === "id" ? "Jelajahi" : "Explore"}</h3>
          <ul>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{t(section.label)}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{lang === "id" ? "Kontak" : "Contact"}</h3>
          <ul>
            <li>WhatsApp {site.whatsapp.display}</li>
            {site.channels.map((channel) => (
              <li key={channel}>{channel}</li>
            ))}
            <li>
              <a href={site.links.maps} target="_blank" rel="noopener">
                Google Maps
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-note">
        {site.official ? (
          <p>
            © {site.year} {site.fullName}.{" "}
            {lang === "id" ? "Harga dan promo bisa berubah, konfirmasi ke admin." : "Prices and promos may change, please confirm with the admin."}
          </p>
        ) : (
          <p>
            {lang === "id"
              ? `Situs ini proyek konsep rancangan ${site.studio.name}. ${site.name} adalah nama contoh; alamat, kontak, harga, menu, dan promo di halaman ini adalah data contoh untuk demo.`
              : `This site is a concept project designed by ${site.studio.name}. ${site.name} is a sample name; the address, contacts, prices, menu and promos on this page are sample data for the demo.`}{" "}
            <a href={site.studio.url} target="_blank" rel="noopener">
              {site.studio.name}
            </a>
          </p>
        )}
      </div>
    </footer>
  );
}
