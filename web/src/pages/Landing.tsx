import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ArrowRight, Bot, Gamepad2, Keyboard, Trophy, Users, Zap, type LucideIcon } from 'lucide-react';
import { useAuth } from '../state';
import { LevelMap } from '../components/LevelMap';
import { TrackIcon } from '../components/TrackIcon';
import type { TrackLevel } from '../api';

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Gamepad2, title: 'Game-like challenges', text: 'You patch glitches, crack vaults, and fizzbuzz your way forward. No long lectures, no passive videos.' },
  { icon: Keyboard, title: 'Write real code', text: 'A real in-browser editor, real languages, real errors. Errors come with plain-language explanations.' },
  { icon: Zap, title: 'Instant feedback', text: 'Run your code, see tests pass, fix mistakes fast. You will see progress in your first 10 minutes.' },
  { icon: Trophy, title: 'Rewards that stick', text: 'XP, levels, badges, streaks, and a track map that fills in as you go.' },
  { icon: Bot, title: 'Safe sandbox', text: 'Your code runs in a locked-down sandbox. No network, no files, no surprises.' },
  { icon: Users, title: 'Go social', text: 'Public profiles, friends, leaderboards, and global chat rooms. Learn together.' },
];

const STEPS = [
  { n: '01', t: 'Pick a track', d: 'JavaScript or Python. Start with either one and switch freely any time.' },
  { n: '02', t: 'Write & run', d: 'Short, game-themed levels. Type real code and hit Run.' },
  { n: '03', t: 'Fix & check', d: 'Friendly feedback on every error. Pass the hidden tests to solve a level.' },
  { n: '04', t: 'Earn & continue', d: 'XP, badges, streaks. Solve or skip to unlock the next level.' },
];

const DEMO_LEVELS: TrackLevel[] = [
  {
    id: 1, slug: 'js-first-echo', order: 1, title: 'First Echo', theme: 'Patch the Glitch',
    format: 'console', language: 'js', xp: 25, status: 'solved', unlocked: true, hintsUsed: 0, xpEarned: 25, solvedAt: null,
  },
  {
    id: 2, slug: 'js-glitch-variable', order: 2, title: 'Glitch Variable', theme: 'Patch the Glitch',
    format: 'console', language: 'js', xp: 25, status: 'unlocked', unlocked: true, hintsUsed: 0, xpEarned: 0, solvedAt: null,
  },
  {
    id: 3, slug: 'js-sum-duo', order: 3, title: 'Summon the Duo', theme: 'The Summoner\'s Duo',
    format: 'function', language: 'js', xp: 35, status: 'locked', unlocked: false, hintsUsed: 0, xpEarned: 0, solvedAt: null,
  },
  {
    id: 4, slug: 'js-crack-vault', order: 4, title: 'Crack the Vault', theme: 'Crack the Vault',
    format: 'visual', language: 'js', xp: 40, status: 'locked', unlocked: false, hintsUsed: 0, xpEarned: 0, solvedAt: null,
  },
  {
    id: 5, slug: 'js-temp-check', order: 5, title: 'Temperature Check', theme: 'Reactor Room',
    format: 'console', language: 'js', xp: 40, status: 'locked', unlocked: false, hintsUsed: 0, xpEarned: 0, solvedAt: null,
  },
  {
    id: 6, slug: 'js-odd-even', order: 6, title: 'Odd or Even', theme: 'The Sorting Grid',
    format: 'function', language: 'js', xp: 45, status: 'locked', unlocked: false, hintsUsed: 0, xpEarned: 0, solvedAt: null,
  },
];

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="section-label">
      <span className="dot" />
      {children}
    </div>
  );
}

export function Landing() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="glow" style={{ width: 480, height: 480, left: '50%', top: -160, transform: 'translateX(-50%)', background: 'rgba(77,124,255,0.22)' }} />
        <div className="container relative" style={{ zIndex: 1 }}>
          <div className="hero-badge">
            <span className="dot" />
            13+ · JavaScript &amp; Python · No experience needed
          </div>
          <h1>
            Learn to code by <span className="grad">hacking</span>.
          </h1>
          <p>
            HackEcho turns JavaScript and Python into short, game-like challenges. In your first 10 minutes you'll
            write real code, fix a real mistake, and solve a real level.
          </p>          <div className="hero-actions">
            <Link to="/level/js-first-echo" className="btn btn-primary btn-lg">
              Start JavaScript{' '}
              <ArrowRight size={18} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />
            </Link>
            <Link to="/level/py-first-echo" className="btn btn-violet btn-lg">
              Start Python{' '}
              <ArrowRight size={18} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />
            </Link>
          </div>
          {!user && (
            <p className="tiny dim" style={{ marginTop: 14 }}>
              No account needed. Play the first level free, right now.
            </p>
          )}

          {/* Animated depth: floating code card + rotating ring */}
          <div className="relative" style={{ maxWidth: 680, margin: '64px auto 0' }}>
            <div className="ring-spin" style={{ width: 420, height: 420, top: '50%', left: '50%', marginTop: -210, marginLeft: -210 }} />
            <div className="gradient-border float">
              <div className="rounded-[20px] overflow-hidden text-left" style={{ background: '#0f172a', color: '#e8ebf7' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f87171' }} />
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#fbbf24' }} />
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#34d399' }} />
                  <span className="tiny" style={{ marginLeft: 10, color: '#94a3b8', fontFamily: 'var(--mono)' }}>glitch.js: Patch the Glitch</span>
                </div>
                <pre style={{ margin: 0, padding: '18px 20px', fontFamily: 'var(--mono)', fontSize: 14, lineHeight: 1.7, color: '#cbd5e1' }}>
                  <code>
                    <span style={{ color: '#94a3b8' }}>{'// The echo dropped a '}</span>
                    <span style={{ color: '#4d7cff', fontWeight: 700 }}>G</span>
                    <span style={{ color: '#94a3b8' }}>{'. Pick it up'}</span>
                    {'\nconst greet = (name) => {\n  return '}
                    <span style={{ color: '#34d399' }}>{'\'I wrote that, and it worked.\''}</span>
                    {' + name;\n};\n\ngreet('}
                    <span style={{ color: '#fbbf24' }}>{'"Zap!"'}</span>
                    {');'}
                  </code>
                </pre>
              </div>
            </div>
            <div
              className="float card"
              style={{
                position: 'absolute', top: -26, right: 6, padding: '12px 18px',
                borderRadius: 16, border: '1px solid rgba(0,82,255,0.35)',
                boxShadow: 'var(--shadow-accent)', animationDelay: '1.2s',
              }}
            >
              <div className="tiny dim" style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>Level solved</div>
              <div style={{ fontWeight: 800, color: '#0052ff' }}>+25 XP</div>
            </div>
          </div>
        </div>
      </section>

      {/* Inverted contrast quote */}
      <section className="inverted relative overflow-hidden" style={{ padding: '88px 0' }}>
        <div className="dot-grid absolute inset-0" />
        <div className="glow" style={{ width: 420, height: 420, left: -120, top: -120, background: 'rgba(77,124,255,0.18)' }} />
        <div className="container relative" style={{ zIndex: 1, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 'clamp(28px, 4.4vw, 46px)', marginBottom: 18 }}>
            "I wrote that, and it worked."
          </div>
          <p className="muted" style={{ maxWidth: 560, margin: '0 auto', fontSize: 17 }}>
            That's the feeling. HackEcho is built to give it to you, fast.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <SectionLabel>Why HackEcho</SectionLabel>
            <h2 className="section-title" style={{ marginTop: 16 }}>Built different</h2>
            <p className="section-sub">Small levels, instant feedback, zero friction.</p>
          </div>
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="card feature-card card-hover">
                <div className="f-icon">
                  <f.icon size={24} aria-hidden="true" />
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <SectionLabel>How it works</SectionLabel>
            <h2 className="section-title" style={{ marginTop: 16 }}>Your first 10 minutes</h2>
            <p className="section-sub">Four quick steps and you're a hacker.</p>
          </div>
          <div className="steps-grid">
            {STEPS.map((s) => (
              <div key={s.n} className="card feature-card card-hover">
                <div className="tiny" style={{ color: '#0052ff', fontWeight: 800, letterSpacing: '0.12em', fontFamily: 'var(--mono)' }}>
                  {s.n}
                </div>
                <h3 style={{ marginTop: 8 }}>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Level map + asymmetric track picks */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <SectionLabel>Inside the map</SectionLabel>
            <h2 className="section-title" style={{ marginTop: 16 }}>The JavaScript track</h2>
            <p className="section-sub">Variables, then conditionals, then loops, then functions. A sneak peek at the map:</p>
          </div>
          <div className="container-narrow" style={{ maxWidth: 860 }}>
            <LevelMap levels={DEMO_LEVELS} trackKey="javascript" />
            <div className="center mt">
              <Link to="/level/js-first-echo" className="btn btn-primary btn-lg">
                Play level 1, free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Tracks, asymmetric layout */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <SectionLabel>Pick a path</SectionLabel>
            <h2 className="section-title" style={{ marginTop: 16 }}>Two tracks, one goal</h2>
            <p className="section-sub">Both start the same way. Switch between them any time.</p>
          </div>
          <div className="asym-grid">
            <div className="card track-card card-hover" style={{ minHeight: 220 }}>
              <div className="t-head">
                <span className="t-icon">
                  <TrackIcon language="js" size={26} />
                </span>
                <span className="t-title">JavaScript</span>
              </div>
              <p className="t-desc">Make the browser do your bidding. 12 handcrafted levels, from your first print to the Final Lock.</p>
              <Link to="/tracks/javascript" className="btn btn-primary">View track map</Link>
            </div>
            <div className="card track-card card-hover" style={{ minHeight: 220, marginTop: 28 }}>
              <div className="t-head">
                <span className="t-icon">
                  <TrackIcon language="py" size={26} />
                </span>
                <span className="t-title">Python</span>
              </div>
              <p className="t-desc">Speak Python fluently. 12 handcrafted levels covering the same progression in Python style.</p>
              <Link to="/tracks/python" className="btn btn-violet">View track map</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
