"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { deviceShort } from "@/data/prices";
import { site } from "@/data/site";
import { bookingKinds, bookingMessage, endTime, kindNames, lateLimit, paymentOf, policy, quote, validate, whatsappLink } from "@/lib/booking";
import type { BookingKind, BookingRequest } from "@/lib/booking";
import { rupiah } from "@/lib/format";
import { onPrefill } from "@/lib/prefill";
import { addDays, fromMinutes, isTime, longDate } from "@/lib/time";
import { useLang } from "./LangProvider";
import { Section } from "./Section";
import { useNow } from "./useNow";

const timeOptions = Array.from({ length: 48 }, (_, index) => `${String(Math.floor(index / 2)).padStart(2, "0")}:${index % 2 ? "30" : "00"}`);

const isKind = (value: unknown): value is BookingKind => bookingKinds.includes(value as BookingKind);

function Stepper({ id, value, min, max, onChange, less, more }: { id: string; value: number; min: number; max: number; onChange: (value: number) => void; less: string; more: string }) {
  return (
    <div className="count">
      <button type="button" aria-label={less} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}>
        −
      </button>
      <output id={id}>{value}</output>
      <button type="button" aria-label={more} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}>
        +
      </button>
    </div>
  );
}

export function Booking() {
  const { lang, t } = useLang();
  const id = lang === "id";
  const now = useNow();

  const [kind, setKind] = useState<BookingKind>("pc");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("19:00");
  const [hours, setHours] = useState(3);
  const [players, setPlayers] = useState(1);
  const [gameConsole, setGameConsole] = useState<"ps4" | "ps5">("ps5");
  const [memberId, setMemberId] = useState("");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState(false);

  // Tautan seperti ?jenis=ps5&durasi=5&jam=20:00#booking langsung mengisi formulir.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wantedKind = params.get("jenis");
    const wantedHours = Number(params.get("durasi"));
    const wantedTime = params.get("jam");
    if (isKind(wantedKind)) setKind(wantedKind);
    if (Number.isInteger(wantedHours) && wantedHours >= 1 && wantedHours <= policy.maxHours) setHours(wantedHours);
    if (isTime(wantedTime)) setTime(wantedTime);
  }, []);

  useEffect(
    () =>
      onPrefill((detail) => {
        if (detail.kind) setKind(detail.kind);
        if (detail.hours) setHours(detail.hours);
        if (detail.time) setTime(detail.time);
        if (detail.players) setPlayers(detail.players);
        if (detail.date) setDate(detail.date);
      }),
    [],
  );

  // Jam awal: slot setengah jam berikutnya yang masih sempat, kecuali tautan sudah menentukannya.
  const started = useRef(false);
  useEffect(() => {
    if (!now || started.current) return;
    started.current = true;
    if (isTime(new URLSearchParams(window.location.search).get("jam"))) return;
    const slot = Math.ceil((now.minutes + 30) / 30) * 30;
    setTime(fromMinutes(slot));
    if (slot >= 1440) setDate(addDays(now.date, 1));
  }, [now]);

  // Tanggal awal: hari ini, atau besok untuk VIP PC yang harus dibooking sehari sebelumnya.
  const today = now?.date ?? "";
  const earliest = today ? (kind === "vip-pc" ? addDays(today, policy.vipPc.minDaysAhead) : today) : "";
  useEffect(() => {
    if (earliest && (!date || date < earliest)) setDate(earliest);
  }, [earliest, date]);

  useEffect(() => {
    if (kind === "vip-pc") {
      setHours((value) => Math.max(policy.vipPc.minHours, value));
      setPlayers((value) => Math.max(policy.vipPc.minPcs, value));
    }
  }, [kind]);

  const request: BookingRequest = useMemo(
    () => ({ kind, name, date, time, hours, players, console: kind === "vip-ps" ? gameConsole : undefined, memberId, note }),
    [kind, name, date, time, hours, players, gameConsole, memberId, note],
  );

  const errors = now ? validate(request, now) : [];
  const errorOf = (field: keyof BookingRequest) => (tried ? errors.find((error) => error.field === field) : undefined);
  const softErrors = errors.filter((error) => error.field !== "name");
  const ready = Boolean(now) && errors.length === 0;
  const price = quote(request);
  const isPc = kind === "pc" || kind === "vip-pc";
  const payment = paymentOf(kind);
  const end = endTime(time, hours);
  const message = date ? bookingMessage(request, lang) : "";

  const send = (event: React.MouseEvent<HTMLAnchorElement>) => {
    setTried(true);
    if (!ready) {
      event.preventDefault();
      document.getElementById(`bk-${errors[0]?.field ?? "name"}`)?.focus();
    }
  };

  const copy = async () => {
    setTried(true);
    if (!ready) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  return (
    <Section
      id="booking"
      index="06"
      eyebrow="Booking"
      title={id ? "Amankan slot sebelum berangkat" : "Lock in a slot before you head out"}
      intro={
        id
          ? "Isi formulirnya, pesan WhatsApp tersusun otomatis lengkap dengan data yang diminta admin."
          : "Fill in the form and a WhatsApp message is written for you with everything the admin asks for."
      }
    >
      <div className="booking">
        <form className="panel booking-form" onSubmit={(event) => event.preventDefault()} noValidate>
          <div className="field">
            <span className="label">{id ? "Mau booking apa?" : "What are you booking?"}</span>
            <div className="seg seg-wrap" role="group" aria-label={id ? "Jenis booking" : "Booking type"}>
              {bookingKinds.map((item) => (
                <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)}>
                  {item === "pc" || item === "ps4" || item === "ps5" ? deviceShort[item] : t(kindNames[item])}
                </button>
              ))}
            </div>
          </div>

          {kind === "vip-ps" ? (
            <div className="field">
              <span className="label">{id ? "Konsol" : "Console"}</span>
              <div className="seg" role="group" aria-label={id ? "Konsol" : "Console"}>
                <button type="button" aria-pressed={gameConsole === "ps4"} onClick={() => setGameConsole("ps4")}>
                  PS4
                </button>
                <button type="button" aria-pressed={gameConsole === "ps5"} onClick={() => setGameConsole("ps5")}>
                  PS5
                </button>
              </div>
            </div>
          ) : null}

          <div className="field">
            <label className="label" htmlFor="bk-name">
              {id ? "Nama pemesan" : "Name"}
            </label>
            <input id="bk-name" type="text" autoComplete="name" maxLength={60} value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errorOf("name"))} placeholder={id ? "Nama Anda" : "Your name"} />
            {errorOf("name") ? <p className="error">{t(errorOf("name")!.message)}</p> : null}
          </div>

          <div className="field-row">
            <div className="field">
              <label className="label" htmlFor="bk-date">
                {id ? "Tanggal" : "Date"}
              </label>
              <input id="bk-date" type="date" value={date} min={earliest} max={today ? addDays(today, policy.maxDaysAhead) : undefined} onChange={(event) => setDate(event.target.value)} aria-invalid={Boolean(softErrors.find((error) => error.field === "date"))} />
            </div>
            <div className="field">
              <label className="label" htmlFor="bk-time">
                {id ? "Jam mulai" : "Start time"}
              </label>
              <select id="bk-time" value={time} onChange={(event) => setTime(event.target.value)} aria-invalid={Boolean(softErrors.find((error) => error.field === "time"))}>
                {timeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option} WIB
                  </option>
                ))}
              </select>
            </div>
          </div>
          {softErrors
            .filter((error) => error.field === "date" || error.field === "time")
            .map((error) => (
              <p key={error.field} className="error">
                {t(error.message)}
              </p>
            ))}

          <div className="field-row">
            <div className="field">
              <label className="label" htmlFor="bk-hours">
                {isPc ? (id ? "Durasi per PC (jam)" : "Hours per PC") : id ? "Durasi (jam)" : "Hours"}
              </label>
              <Stepper id="bk-hours" value={hours} min={kind === "vip-pc" ? policy.vipPc.minHours : 1} max={policy.maxHours} onChange={setHours} less={id ? "Kurangi durasi" : "Fewer hours"} more={id ? "Tambah durasi" : "More hours"} />
            </div>
            <div className="field">
              <label className="label" htmlFor="bk-players">
                {isPc ? (id ? "Jumlah pemain (1 PC per orang)" : "Players (one PC each)") : id ? "Jumlah pemain" : "Players"}
              </label>
              <Stepper id="bk-players" value={players} min={kind === "vip-pc" ? policy.vipPc.minPcs : 1} max={policy.maxPlayers} onChange={setPlayers} less={id ? "Kurangi pemain" : "Fewer players"} more={id ? "Tambah pemain" : "More players"} />
            </div>
          </div>

          {isPc ? (
            <div className="field">
              <label className="label" htmlFor="bk-member">
                Member ID <span className="optional">{id ? "opsional" : "optional"}</span>
              </label>
              <input id="bk-member" type="text" maxLength={40} value={memberId} onChange={(event) => setMemberId(event.target.value)} placeholder={id ? "Kosongkan kalau belum punya" : "Leave empty if you have none"} />
              <p className="hint">{id ? "Belum punya? Pembuatan member gratis." : "No membership yet? It is free to create one."}</p>
            </div>
          ) : null}

          <div className="field">
            <label className="label" htmlFor="bk-note">
              {id ? "Catatan" : "Note"} <span className="optional">{id ? "opsional" : "optional"}</span>
            </label>
            <input id="bk-note" type="text" maxLength={140} value={note} onChange={(event) => setNote(event.target.value)} placeholder={id ? "Contoh: mau main Tekken 8" : "For example: we want to play Tekken 8"} />
          </div>
        </form>

        <aside className="ticket" aria-live="polite">
          <header className="ticket-head">
            <span>{id ? "Ringkasan booking" : "Booking summary"}</span>
            <b>{kind === "vip-ps" ? `${t(kindNames[kind])} · ${deviceShort[gameConsole]}` : t(kindNames[kind])}</b>
          </header>
          <dl className="ticket-rows">
            <div>
              <dt>{id ? "Tanggal" : "Date"}</dt>
              <dd>{date ? longDate(date, lang) : "-"}</dd>
            </div>
            <div>
              <dt>{id ? "Jam" : "Time"}</dt>
              <dd>
                {time} - {end.time} WIB{end.nextDay ? (id ? " (besoknya)" : " (next day)") : ""}
              </dd>
            </div>
            <div>
              <dt>{id ? "Datang paling lambat" : "Arrive no later than"}</dt>
              <dd>{lateLimit(time)} WIB</dd>
            </div>
            <div>
              <dt>{id ? "Perkiraan biaya" : "Estimate"}</dt>
              <dd>
                {price ? (
                  <>
                    {rupiah(price.total, lang)}
                    {price.units > 1 ? (
                      <small>
                        {price.units} PC × {rupiah(price.perUnit, lang)}
                      </small>
                    ) : null}
                    {price.usesGadang ? <small>{id ? "sudah memakai Paket Begadang" : "uses the Paket Begadang"}</small> : null}
                  </>
                ) : id ? (
                  "Dikonfirmasi admin"
                ) : (
                  "Confirmed by the admin"
                )}
              </dd>
            </div>
            <div>
              <dt>{payment === "full" ? (id ? "Bayar penuh untuk mengunci" : "Pay in full to confirm") : id ? "DP minimal 30%" : "Deposit, at least 30%"}</dt>
              <dd>{price ? rupiah(price.due, lang) : id ? "30% dari total" : "30% of the total"}</dd>
            </div>
          </dl>

          <ul className="ticket-rules">
            <li>{id ? `Toleransi telat ${policy.graceMinutes} menit, setelah itu durasi tetap berjalan.` : `A ${policy.graceMinutes}-minute grace period, after which the clock keeps running.`}</li>
            <li>{id ? "Pembayaran yang sudah masuk tidak bisa dikembalikan." : "Payments are non-refundable."}</li>
            {kind === "vip-pc" ? <li>{id ? "VIP PC: paling lambat H-1, minimal 2 PC dan 3 jam per PC." : "VIP PC: a day ahead at the latest, minimum 2 PCs and 3 hours each."}</li> : null}
          </ul>

          <a className="btn btn-wa" href={ready ? whatsappLink(message) : "#booking"} target={ready ? "_blank" : undefined} rel="noopener" onClick={send}>
            {id ? "Kirim lewat WhatsApp" : "Send on WhatsApp"}
          </a>
          <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
            {copied ? (id ? "Pesan tersalin" : "Message copied") : id ? "Salin pesan" : "Copy message"}
          </button>
          {tried && !ready && errors[0] ? <p className="error">{t(errors[0].message)}</p> : null}
          {site.official ? (
            <p className="ticket-fine">{id ? `Pesan terkirim ke admin di ${site.whatsapp.display}.` : `The message goes to the admin at ${site.whatsapp.display}.`}</p>
          ) : (
            <p className="ticket-fine">
              {id
                ? "Di demo ini WhatsApp terbuka tanpa nomor tujuan. Nomor admin dipasang saat situs dipakai sungguhan."
                : "In this demo WhatsApp opens without a recipient. The admin number is added when the site goes into real use."}
            </p>
          )}
        </aside>
      </div>
    </Section>
  );
}
