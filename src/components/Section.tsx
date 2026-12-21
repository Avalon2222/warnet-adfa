import type { ReactNode } from "react";

export function Section({ id, index, eyebrow, title, intro, children, className = "" }: { id: string; index: string; eyebrow: string; title: ReactNode; intro?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`section ${className}`}>
      <div className="wrap">
        <header className="section-head">
          <p className="eyebrow">
            <span>{index}</span>
            {eyebrow}
          </p>
          <h2>{title}</h2>
          {intro ? <p className="section-intro">{intro}</p> : null}
        </header>
        {children}
      </div>
    </section>
  );
}
