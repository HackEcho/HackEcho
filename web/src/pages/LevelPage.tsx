import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Lightbulb, Lock, Play, X } from 'lucide-react';
import { api, Progress } from '../api';
import { LevelApi, RunOutcome } from '../types';
import { useAuth, useToast, guestSave, guestSolved } from '../state';
import { runCode, markHiddenFailures, prewarmPython } from '../lib/sandbox';
import { explainError } from '../lib/explain';
import { CodeEditor } from '../components/CodeEditor';
import { Instructions } from '../components/Instructions';
import { ScenePreview } from '../components/ScenePreview';
import { RewardModal } from '../components/RewardModal';
import { SignupPrompt } from '../components/SignupPrompt';

export function LevelPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [level, setLevel] = useState<LevelApi | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [result, setResult] = useState<RunOutcome | null>(null);
  const [running, setRunning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [modal, setModal] = useState<'reward' | 'signup' | null>(null);
  const [rewardInfo, setRewardInfo] = useState<any>(null);
  const [nextSlug, setNextSlug] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const saveTimer = useRef<number | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    setResult(null);
    setHintsUsed(0);
    setModal(null);
    setRewardInfo(null);
    api
      .get<{ level: LevelApi; savedCode: string | null }>(`/api/levels/${slug}`)
      .then((res) => {
        if (!mounted.current) return;
        setLevel(res.level);
        setCode(res.savedCode ?? res.level.starterCode);
        if (res.level.state?.hints_used) setHintsUsed(res.level.state.hints_used);
      })
      .catch((e) => {
        if (!mounted.current) return;
        setLoadError(e.message);
      })
      .finally(() => mounted.current && setLoading(false));
    if (slug && slug.startsWith('py-')) prewarmPython();
  }, [slug]);

  const refreshProgress = useCallback(async () => {
    if (!user) return;
    try {
      const p = await api.get<Progress>('/api/progress');
      setProgress(p);
      if (level) {
        const track = p.tracks.find((t) => t.key === level.track);
        if (track) {
          const idx = track.levels.findIndex((l) => l.slug === level.slug);
          const next = track.levels[idx + 1];
          setNextSlug(next ? next.slug : null);
        }
      }
    } catch {
      // ignore
    }
  }, [user, level]);

  useEffect(() => {
    if (level) refreshProgress();
  }, [level, refreshProgress]);

  const persistCode = useCallback(
    (value: string) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(async () => {
        if (!level) return;
        if (user) {
          try {
            await api.post(`/api/levels/${level.slug}/save`, { code: value });
          } catch {
            // offline, ignore
          }
        } else {
          guestSave(level.slug, value);
        }
      }, 1200);
    },
    [level, user],
  );

  const onChange = (value: string) => {
    setCode(value);
    persistCode(value);
  };

  const buildTests = useCallback(
    (includeHidden: boolean) => {
      if (!level) return [];
      return includeHidden ? [...level.visibleTests, ...level.hiddenTests] : level.visibleTests;
    },
    [level],
  );

  const doRun = useCallback(async () => {
    if (!level || running) return;
    setRunning(true);
    setResult(null);
    const outcome = await runCode(
      level.language,
      level.format,
      code,
      level.functionName,
      buildTests(false),
    );
    if (mounted.current) setResult(outcome);
    setRunning(false);
  }, [level, running, code, buildTests]);

  const doCheck = useCallback(async () => {
    if (!level || checking) return;
    setChecking(true);
    setResult(null);
    const raw = await runCode(level.language, level.format, code, level.functionName, buildTests(true));
    const outcome = markHiddenFailures(raw, level.hiddenTests);
    if (!mounted.current) {
      setChecking(false);
      return;
    }
    setResult(outcome);

    if (outcome.error) {
      setChecking(false);
      return;
    }
    const allPass = outcome.results.length > 0 && outcome.results.every((r) => r.pass);
    if (!allPass) {
      setChecking(false);
      return;
    }

    try {
      const res = await api.post<{
        ok: boolean;
        xpEarned: number;
        alreadySolved: boolean;
        reward: any;
        newBadge: any;
        streak: number;
        level: number;
        guest?: boolean;
      }>(`/api/levels/${level.slug}/solve`, { hintsUsed });
      if (res.guest) {
        guestSolved(level.slug);
        if (mounted.current) {
          setModal('signup');
          setRewardInfo({ reward: res.reward, xpEarned: level.xp, streak: 1 });
        }
      } else {
        if (mounted.current) {
          setRewardInfo({
            reward: res.reward,
            xpEarned: res.xpEarned,
            alreadySolved: res.alreadySolved,
            newBadge: res.newBadge,
            streak: res.streak,
            levelUp: res.level > (level.state?.status === 'solved' ? res.level : (progress?.user.level ?? res.level)),
          });
          setModal('reward');
          guestSolved(level.slug);
        }
        refreshProgress();
        if (user) {
          try {
            await api.get('/api/auth/me');
          } catch {
            // ignore
          }
        }
      }
    } catch (e: any) {
      push('error', e.message);
    }
    setChecking(false);
  }, [level, checking, code, hintsUsed, buildTests, refreshProgress, user, push, progress?.user.level]);

  const doSkip = useCallback(async () => {
    if (!level) return;
    try {
      await api.post(`/api/levels/${level.slug}/skip`, {});
      push('info', 'Level skipped. No XP awarded.');
      refreshProgress();
      const next = await findNextAfterSkip();
      navigate(next ? `/level/${next}` : `/tracks/${level.track}`);
    } catch (e: any) {
      push('error', e.message);
    }
  }, [level, push, refreshProgress, navigate]);

  const findNextAfterSkip = useCallback(async () => {
    if (!user) return null;
    if (progress && level) {
      const track = progress.tracks.find((t) => t.key === level.track);
      if (track) {
        const idx = track.levels.findIndex((l) => l.slug === level.slug);
        return track.levels[idx + 1]?.slug ?? null;
      }
    }
    return null;
  }, [user, progress, level]);

  const openNext = useCallback(() => {
    if (nextSlug) navigate(`/level/${nextSlug}`);
    else if (level) navigate(`/tracks/${level.track}`);
    setModal(null);
  }, [nextSlug, level, navigate]);

  const hintCosts = useMemo(() => level ? level.xp : 0, [level]);

  if (loading) {
    return (
      <div className="container loading-screen">
        <div className="spinner" />
        <div>Loading challenge…</div>
      </div>
    );
  }

  if (loadError || !level) {
    return (
      <div className="container-narrow" style={{ paddingTop: 60 }}>
        <div className="alert alert-error">{loadError ?? 'Level not found.'}</div>
        <Link to="/learn" className="btn">
          <ArrowLeft size={16} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Back to
          tracks
        </Link>
      </div>
    );
  }

  const solved = level.state?.status === 'solved';
  const passedCount = result?.results?.filter((r) => r.pass).length ?? 0;

  return (
    <div className="container">
      <div className="challenge-title-bar mt">
        <h1>{level.title}</h1>
        <span className="chip chip-cyan">{level.track}</span>
        <span className="chip chip-violet">{level.format} challenge</span>
        <span className="chip chip-green">+{level.xp} XP</span>
        {solved && (
          <span className="chip chip-green">
            <Check size={14} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Solved
          </span>
        )}
        <Link to={`/tracks/${level.track}`} className="btn btn-sm btn-ghost" style={{ marginLeft: 'auto' }}>
          <ArrowLeft size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Track map
        </Link>
      </div>

      <div className="challenge-layout">
        <div className="challenge-left">
          <div className="card">
            <div className="chip chip-amber" style={{ marginBottom: 10 }}>
              {level.theme}
            </div>
            <Instructions text={level.instructions} />
          </div>

          <div className="card">
            <div className="flex" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Tests</h3>
              <span className="tiny dim">
                {result ? `${passedCount}/${result.results.length} passing` : 'Run your code to see results'}
              </span>
            </div>
            {result?.error && !result.timeout && (
              <div className="error-box mb8">
                <div className="e-label">
                  {explainError(level.language, result.error.message).label}
                </div>
                <div className="e-plain">{explainError(level.language, result.error.message).plain}</div>
                <div className="e-next">Next step: {explainError(level.language, result.error.message).next}</div>
                <div className="e-raw">{result.error.message}</div>
              </div>
            )}
            {result?.timeout && (
              <div className="error-box mb8">
                <div className="e-label">Time limit</div>
                <div className="e-plain">Your code ran too long and was stopped. Check for an infinite loop.</div>
                <div className="e-next">Next step: make sure your loop condition can eventually be false.</div>
              </div>
            )}
            {result?.hiddenFailed && (
              <div className="alert alert-amber mb8">
                Hidden test "<strong>{result.hiddenFailed.name}</strong>" failed. Think about edge cases: zero,
                empty input, and very small or very large values.
              </div>
            )}
            <div className="test-list">
              {(result?.results ?? []).map((t, i) => (
                <div key={i} className={`test-row ${t.pass ? 'pass' : 'fail'} ${t.hidden ? 'hidden-row' : ''}`}>
                  <span className="t-state">
                    {t.pass ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <X size={15} aria-hidden="true" />
                    )}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="t-name">
                      {t.hidden && (
                        <Lock size={12} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />
                      )}{' '}
                      {t.name}
                    </div>
                    {t.pass ? (
                      t.hidden ? (
                        <div className="t-detail">hidden edge case passed</div>
                      ) : (
                        <div className="t-detail">
                          got <strong>{formatActual(t.actual)}</strong>
                        </div>
                      )
                    ) : (
                      <div className="t-detail">
                        expected {formatActual(t.expected)}
                        {t.error ? `: ${t.error}` : ` · got ${formatActual(t.actual)}`}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {result && result.results.length === 0 && !result.error && (
                <div className="empty">No output. Did your code print anything?</div>
              )}
            </div>
          </div>

          {level.format === 'visual' && (
            <div className="card">
              <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Scene preview</h3>
              <ScenePreview
                actions={result?.actions ?? null}
                theme={level.theme}
                label={level.format === 'visual' ? 'Your bot' : 'Scene'}
              />
            </div>
          )}
        </div>

        <div className="challenge-right">
          <div className="editor-shell">
            <div className="editor-toolbar">
              <span className="lang">{level.language === 'js' ? 'JavaScript' : 'Python'}</span>
              <span className="spacer" />
              {solved && (
                <span className="chip chip-green">
                  Solved <Check size={13} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />
                </span>
              )}
            </div>
            <CodeEditor value={code} onChange={onChange} language={level.language} />
          </div>

          <div className="run-bar">
            <button className="btn" onClick={doRun} disabled={running || checking}>
              {running ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Play size={14} aria-hidden="true" />}
              {running ? ' Running…' : ' Run'}
            </button>
            <button className="btn btn-primary" onClick={doCheck} disabled={running || checking}>
              {checking ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <CheckCircle2 size={15} aria-hidden="true" />}
              {checking ? ' Checking…' : ' Check & Solve'}
            </button>
            {!solved && !level.state?.solved_at && level.order > 1 && (
              <button className="btn btn-ghost" onClick={doSkip} disabled={running || checking}>
                Skip
              </button>
            )}
            <span className="spacer" />
            {hintsUsed > 0 && (
              <span className="tiny dim">
                XP reduced ×{Math.max(0.25, 1 - 0.25 * Math.min(hintsUsed, 3)).toFixed(2)}
              </span>
            )}
          </div>

          <div className="card" style={{ padding: 14 }}>
            <div className="flex" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>Hints</h3>
              <span className="tiny dim">each hint lowers XP · max {hintCosts} XP</span>
            </div>
            {hintsUsed >= 3 ? (
              <div className="hint-revealed">
                <div className="h-label">Hint 3</div>
                {level.hints[2]}
                <div className="tiny dim mt8">No more hints. You've got this.</div>
              </div>
            ) : (
              <div className="hints">
                {level.hints.slice(0, hintsUsed).map((h, i) => (
                  <div key={i} className="hint-revealed">
                    <div className="h-label">Hint {i + 1}</div>
                    {h}
                  </div>
                ))}
                {hintsUsed < level.hints.length && (
                  <button className="hint-btn" onClick={() => setHintsUsed((n) => n + 1)}>
                    <Lightbulb size={14} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />{' '}
                    Reveal hint {hintsUsed + 1} {hintsUsed > 0 ? `(lowers XP by 25%)` : ''}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: 14 }}>
            <div className="flex" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>Output</h3>
              <span className="tiny dim">{level.language === 'js' ? 'console' : 'stdout'}</span>
            </div>
            <div className="output-panel" style={{ marginTop: 8 }}>
              {result ? (
                result.output.length ? (
                  result.output.map((line, i) => (
                    <div key={i} className="out-line">
                      {line}
                    </div>
                  ))
                ) : (
                  <div className="out-empty">(no output)</div>
                )
              ) : (
                <div className="out-empty">Press Run to execute your code…</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {modal === 'reward' && rewardInfo && (
        <RewardModal
          reward={rewardInfo.reward}
          xpEarned={rewardInfo.xpEarned}
          newBadge={rewardInfo.newBadge}
          streak={rewardInfo.streak}
          alreadySolved={rewardInfo.alreadySolved}
          levelUp={rewardInfo.levelUp}
          onClose={() => setModal(null)}
          onNext={openNext}
          hasNext={!!nextSlug}
        />
      )}
      {modal === 'signup' && (
        <SignupPrompt levelTitle={level.title} onClose={() => setModal(null)} />
      )}
    </div>
  );
}

function formatActual(v: unknown): string {
  if (Array.isArray(v)) return JSON.stringify(v);
  if (typeof v === 'string') return `"${v}"`;
  if (v === undefined) return 'undefined';
  return JSON.stringify(v);
}
