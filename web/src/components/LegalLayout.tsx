import type { ReactNode } from 'react';

interface LegalSection {
  heading: string;
  body: ReactNode;
}

export function LegalLayout({ title, updated, sections }: { title: string; updated: string; sections: LegalSection[] }) {
  return (
    <div className="container-narrow" style={{ paddingTop: 44 }}>
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>{title}</h1>
      <p className="muted small" style={{ marginBottom: 30 }}>
        Last updated: {updated}
      </p>
      {sections.map((s) => (
        <section key={s.heading} style={{ marginBottom: 26 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>{s.heading}</h2>
          <div style={{ fontSize: 15, lineHeight: 1.65, color: 'var(--muted)' }}>{s.body}</div>
        </section>
      ))}
    </div>
  );
}
