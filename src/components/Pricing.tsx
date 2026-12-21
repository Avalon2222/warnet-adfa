"use client";

import { useState } from "react";
import { deviceIds, deviceNames, deviceShort, gadangWindow, rates } from "@/data/prices";
import type { DeviceId } from "@/data/prices";
import { hoursLabel, kilo, rupiah } from "@/lib/format";
import { prefillBooking } from "@/lib/prefill";
import { MAX_HOURS, estimate } from "@/lib/pricing";
import { useLang } from "./LangProvider";
import { Section } from "./Section";

const startOptions = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);

export function Pricing() {
  const { lang, t } = useLang();
  const id = lang === "id";
  const [device, setDevice] = useState<DeviceId>("pc");
  const [hours, setHours] = useState(3);
  const [start, setStart] = useState("");

  const result = estimate(device, hours, start || undefined);
  const perHour = hours * rates[device].packs[1];
  const packLines = (result.gadang ? result.gadang.rest : result.regular).packs;
  const extraHours = result.gadang ? 0 : result.regular.hours - hours;

  return (
    <Section
      id="harga"
      index="02"
      eyebrow={id ? "Harga" : "Prices"}
      title={id ? "Harga per jam, makin lama makin hemat" : "Hourly prices, cheaper the longer you stay"}
      intro={
        id
          ? "Ambil paket 3 atau 5 jam untuk harga per jam yang lebih rendah. Main malam ada Paket Begadang dengan harga tetap."
          : "Take a 3 or 5 hour package for a lower hourly price. For night sessions there is the flat-price Paket Begadang."
      }
    >
      <div className="rates">
        {deviceIds.map((item) => (
          <article key={item} className="pod">
            <header>
              <h3>{deviceShort[item]}</h3>
              <p>{t(deviceNames[item])}</p>
            </header>
            <dl>
              {([1, 3, 5] as const).map((size) => (
                <div key={size}>
                  <dt>{hoursLabel(size, lang)}</dt>
                  <dd>{kilo(rates[item].packs[size])}</dd>
                </div>
              ))}
            </dl>
            <div className="pod-gadang">
              <span>
                Paket Begadang
                <small>
                  {gadangWindow.start} - {gadangWindow.end}
                </small>
              </span>
              <b>{kilo(rates[item].gadang)}</b>
            </div>
          </article>
        ))}
      </div>

      <div className="calc panel">
        <div className="calc-form">
          <h3>{id ? "Kalkulator main" : "Play calculator"}</h3>
          <p className="muted">
            {id ? "Hitung kombinasi paket yang paling murah untuk durasi Anda." : "Work out the cheapest package mix for your session."}
          </p>

          <div className="field">
            <span className="label">{id ? "Main di" : "Play on"}</span>
            <div className="seg" role="group" aria-label={id ? "Perangkat" : "Device"}>
              {deviceIds.map((item) => (
                <button key={item} type="button" aria-pressed={device === item} onClick={() => setDevice(item)}>
                  {deviceShort[item]}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="calc-hours">
              {id ? "Durasi" : "Duration"}
              <b>{hoursLabel(hours, lang)}</b>
            </label>
            <div className="stepper">
              <button type="button" aria-label={id ? "Kurangi durasi" : "Decrease duration"} onClick={() => setHours((value) => Math.max(1, value - 1))} disabled={hours <= 1}>
                −
              </button>
              <input id="calc-hours" type="range" min={1} max={MAX_HOURS} step={1} value={hours} onChange={(event) => setHours(Number(event.target.value))} />
              <button type="button" aria-label={id ? "Tambah durasi" : "Increase duration"} onClick={() => setHours((value) => Math.min(MAX_HOURS, value + 1))} disabled={hours >= MAX_HOURS}>
                +
              </button>
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="calc-start">
              {id ? "Mulai jam" : "Start time"}
            </label>
            <select id="calc-start" value={start} onChange={(event) => setStart(event.target.value)}>
              <option value="">{id ? "Belum tahu" : "Not sure yet"}</option>
              {startOptions.map((option) => (
                <option key={option} value={option}>
                  {option} WIB
                </option>
              ))}
            </select>
            <p className="hint">{id ? "Isi jam mulai supaya Paket Begadang ikut dihitung." : "Set a start time so the Paket Begadang is taken into account."}</p>
          </div>
        </div>

        <div className="calc-result" aria-live="polite">
          <p className="calc-kicker">
            {deviceShort[device]} · {hoursLabel(hours, lang)}
            {start ? ` · ${start} WIB` : ""}
          </p>
          <p className="calc-total">{rupiah(result.total, lang)}</p>
          <ul className="calc-lines">
            {result.gadang ? (
              <li>
                <span>
                  Paket Begadang
                  <small>
                    {id ? "menutup" : "covers"} {Math.round((result.gadang.coveredMinutes / 60) * 10) / 10} {id ? "jam malam" : "night hours"}
                  </small>
                </span>
                <b>{rupiah(result.gadang.price, lang)}</b>
              </li>
            ) : null}
            {packLines.map((pack) => (
              <li key={pack.hours}>
                <span>
                  {pack.count} × {id ? "paket" : "package"} {hoursLabel(pack.hours, lang)}
                </span>
                <b>{rupiah(pack.price * pack.count, lang)}</b>
              </li>
            ))}
          </ul>
          {extraHours > 0 ? (
            <p className="calc-note">
              {id ? `Lebih murah ambil ${result.regular.hours} jam sekalian, jadi dapat bonus ${extraHours} jam.` : `It is cheaper to take ${result.regular.hours} hours, so you get ${extraHours} extra.`}
            </p>
          ) : null}
          {perHour > result.total ? (
            <p className="calc-save">
              {id ? "Hemat" : "You save"} {rupiah(perHour - result.total, lang)} {id ? "dibanding bayar per jam" : "versus paying by the hour"}
            </p>
          ) : (
            <p className="calc-note">{id ? "Tambah durasi untuk mulai hemat." : "Add hours to start saving."}</p>
          )}
          <a href="#booking" className="btn btn-sm" onClick={() => prefillBooking({ kind: device, hours, time: start || undefined })}>
            {id ? "Booking durasi ini" : "Book this session"}
          </a>
          <p className="calc-fine">{id ? "Perkiraan untuk 1 unit. Total pasti dikonfirmasi admin." : "Estimate for one unit. The admin confirms the exact total."}</p>
        </div>
      </div>

      <p className="source">{id ? "Harga contoh untuk demo. Angkanya diganti sesuai pricelist usaha yang sebenarnya." : "Sample prices for this demo. The figures are replaced with the real price list."}</p>
    </Section>
  );
}
