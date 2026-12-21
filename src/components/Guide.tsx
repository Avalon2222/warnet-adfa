"use client";

import { faq, rules } from "@/data/faq";
import { useLang } from "./LangProvider";
import { Section } from "./Section";

export function Guide() {
  const { lang, t } = useLang();
  const id = lang === "id";
  return (
    <Section
      id="aturan"
      index="07"
      eyebrow={id ? "Aturan main" : "House rules"}
      title={id ? "Baca sebentar, main lebih tenang" : "A quick read for a smoother session"}
    >
      <ol className="rules">
        {rules.map((rule, index) => (
          <li key={rule.title.id} className="rule">
            <span className="rule-no">{String(index + 1).padStart(2, "0")}</span>
            <h3>{t(rule.title)}</h3>
            <p>{t(rule.body)}</p>
          </li>
        ))}
      </ol>
      <div className="faq">
        <h3>{id ? "Yang sering ditanyakan" : "Frequently asked"}</h3>
        {faq.map((entry) => (
          <details key={entry.q.id}>
            <summary>{t(entry.q)}</summary>
            <p>{t(entry.a)}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
