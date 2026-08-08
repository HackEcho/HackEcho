import { HandCoins } from 'lucide-react';

export function Donate() {
  return (
    <div className="container-narrow">
      <section style={{ padding: '30px 0 12px' }}>
        <h1 style={{ fontSize: 24 }}>Support HackEcho</h1>
        <p className="muted small">
          HackEcho is a free, open-source project built by and for the Hack Club community. Donations help cover
          hosting, tooling, and prizes, all processed transparently through Hack Club Bank (HCB).
        </p>
      </section>

      <section style={{ marginTop: 16 }}>
        <div className="card" style={{ padding: '16px 16px 8px' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <HandCoins size={20} color="var(--cyan)" aria-hidden="true" />
            <div>
              <div style={{ fontWeight: 800 }}>Donate via Hack Club Bank</div>
              <div className="tiny dim">Tax-deductible in the US · fully transparent · every dollar tracked</div>
            </div>
          </div>
          <iframe
            src="https://hcb.hackclub.com/donations/start/hackecho"
            title="Donate to HackEcho on Hack Club Bank"
            style={{
              width: '100%',
              height: 900,
              border: 'none',
              borderRadius: 10,
              background: '#fff',
            }}
            allowFullScreen
          />
        </div>
      </section>
    </div>
  );
}
