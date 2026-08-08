interface Props {
  text: string;
}

function renderInline(seg: string, key: number) {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = regex.exec(seg)) !== null) {
    if (m.index > last) parts.push(<span key={`${key}-${i++}`}>{seg.slice(last, m.index)}</span>);
    const tok = m[0];
    if (tok.startsWith('**')) {
      parts.push(
        <strong key={`${key}-${i++}`}>{tok.slice(2, -2)}</strong>,
      );
    } else {
      parts.push(
        <code key={`${key}-${i++}`} className="pill-code">
          {tok.slice(1, -1)}
        </code>,
      );
    }
    last = m.index + tok.length;
  }
  if (last < seg.length) parts.push(<span key={`${key}-${i++}`}>{seg.slice(last)}</span>);
  return parts;
}

export function Instructions({ text }: Props) {
  const lines = text.split('\n');
  const out: React.ReactNode[] = [];
  let list: string[] | null = null;
  let listKey = 0;

  const flushList = (key: number) => {
    if (list) {
      out.push(
        <ul key={`list-${key}`} style={{ margin: '4px 0 10px', paddingLeft: 20 }}>
          {list.map((li, i) => (
            <li key={i}>{renderInline(li, i)}</li>
          ))}
        </ul>,
      );
      list = null;
    }
  };

  lines.forEach((line, idx) => {
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      if (!list) list = [];
      list.push(line.trim().slice(2));
      return;
    }
    flushList(idx);
    if (!line.trim()) return;
    out.push(
      <p key={idx} style={{ margin: '0 0 10px' }}>
        {renderInline(line.trim(), idx)}
      </p>,
    );
  });
  flushList(lines.length + 1);

  return <div className="instructions">{out}</div>;
}
