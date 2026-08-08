export function TrackIcon({ language, size = 20 }: { language: string; size?: number }) {
  const isJs = language === 'js';
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-grid',
        placeItems: 'center',
        width: size,
        height: size,
        borderRadius: 6,
        background: isJs ? '#f7df1e' : '#3776ab',
        color: isJs ? '#1a1a1a' : '#ffffff',
        fontSize: Math.round(size * 0.42),
        fontWeight: 800,
        lineHeight: 1,
        fontFamily: 'var(--font-mono), ui-monospace, monospace',
      }}
    >
      {isJs ? 'JS' : 'PY'}
    </span>
  );
}
