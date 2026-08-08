import { useEffect, useRef, useState } from 'react';
import { Bot, Bug, Lock, Unlock } from 'lucide-react';

interface Action {
  type: string;
  arg?: unknown;
}

export function ScenePreview({
  actions,
  theme,
  label,
}: {
  actions: Action[] | null;
  theme: string;
  label: string;
}) {
  const isVault = theme.toLowerCase().includes('vault') || theme.toLowerCase().includes('lock');
  const [pos, setPos] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    setPos(0);
    setJumping(false);
    setOpen(false);
    setPin(null);
    setSpinning(false);
    setLog([]);
    if (!actions || actions.length === 0) return;

    let delay = 300;
    const steps: string[] = [];
    for (const a of actions) {
      const t = window.setTimeout(() => {
        switch (a.type) {
          case 'move': {
            setPos((p) => p + Number(a.arg ?? 0));
            steps.push(`move(${a.arg})`);
            break;
          }
          case 'jump': {
            setJumping(true);
            window.setTimeout(() => setJumping(false), 950);
            steps.push('jump');
            break;
          }
          case 'unlock': {
            setOpen(true);
            steps.push('unlock');
            break;
          }
          case 'setPin': {
            setPin(String(a.arg));
            steps.push(`setPin(${a.arg})`);
            break;
          }
          case 'spin': {
            setSpinning(true);
            window.setTimeout(() => setSpinning(false), 900);
            steps.push('spin');
            break;
          }
        }
        setLog([...steps]);
      }, delay);
      timers.current.push(t);
      delay += 600;
    }
  }, [actions]);

  return (
    <div>
      <div className="scene-box">
        <div className="scene-label">{label}</div>
        {pin && <div className="scene-pin">PIN {pin}</div>}
        <div className="scene-stage">
          {isVault ? (
            <span className={`scene-vault ${open ? 'open' : ''}`}>
              {open ? (
                <Unlock size={30} color="var(--cyan)" aria-hidden="true" />
              ) : (
                <Lock size={30} color="var(--dim)" aria-hidden="true" />
              )}
            </span>
          ) : (
            <span className="scene-glitch">
              <Bug size={30} color="var(--amber)" aria-hidden="true" />
            </span>
          )}
          <span
            className={`scene-bot ${jumping ? 'jumping' : ''}`}
            style={
              {
                transform: `translateX(${pos * 34}px) ${spinning ? 'rotate(360deg)' : ''}`,
                '--tx': `${pos * 34}px`,
                transition: spinning ? 'transform 0.9s ease' : undefined,
              } as React.CSSProperties
            }
          >
            <Bot size={30} aria-hidden="true" />
          </span>
        </div>
        <div className="scene-grass" />
        <div className="scene-action-log">{log.length ? log.join('  ·  ') : 'idle'}</div>
      </div>
    </div>
  );
}
