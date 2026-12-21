"use client";

import { useState } from "react";
import { extras, menu } from "@/data/menu";
import { rupiah } from "@/lib/format";
import { useLang } from "./LangProvider";
import { Section } from "./Section";

export function Menu() {
  const { lang, t } = useLang();
  const id = lang === "id";
  const [current, setCurrent] = useState(menu[0]!.id);
  const category = menu.find((item) => item.id === current) ?? menu[0]!;

  return (
    <Section
      id="menu"
      index="04"
      eyebrow="Cafe"
      title={id ? "Isi tenaga tanpa meninggalkan kursi" : "Refuel without leaving your seat"}
      intro={id ? "Menu cafe, dari kopi sampai makan berat. Tanda bintang berarti paling laris." : "The cafe menu, from coffee to full meals. A star marks the best sellers."}
    >
      <div className="menu">
        <div className="menu-tabs" role="tablist" aria-label={id ? "Kategori menu" : "Menu categories"}>
          {menu.map((item) => (
            <button key={item.id} type="button" role="tab" aria-selected={item.id === current} onClick={() => setCurrent(item.id)}>
              {t(item.name)}
            </button>
          ))}
        </div>
        <ul className="menu-list" role="tabpanel">
          {category.items.map((item) => (
            <li key={item.name} className="dish">
              <div className="dish-main">
                <h3>
                  {item.name}
                  {item.best ? (
                    <span className="best" title={id ? "Paling laris" : "Best seller"}>
                      ★ <span className="sr-only">{id ? "Paling laris" : "Best seller"}</span>
                    </span>
                  ) : null}
                </h3>
                {item.note ? <p>{t(item.note)}</p> : null}
              </div>
              <div className="dish-price">
                {typeof item.price === "number" ? (
                  <b>{rupiah(item.price, lang)}</b>
                ) : (
                  item.price.map((variant) => (
                    <span key={variant.label.id}>
                      <small>{t(variant.label)}</small>
                      <b>{rupiah(variant.price, lang)}</b>
                    </span>
                  ))
                )}
              </div>
            </li>
          ))}
        </ul>
        {current === "mie" || current === "makan" ? (
          <p className="extras">
            <b>Extra</b>
            {extras.map((extra) => (
              <span key={extra.name.id}>
                {t(extra.name)} {rupiah(extra.price, lang)}
              </span>
            ))}
          </p>
        ) : null}
        <p className="source">{id ? "Menu dan harga contoh untuk demo." : "Sample menu and prices for this demo."}</p>
      </div>
    </Section>
  );
}
