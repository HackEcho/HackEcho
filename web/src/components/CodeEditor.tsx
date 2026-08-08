import Editor from '@monaco-editor/react';

const MONO_FONT = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const LOADING = (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: 280,
      fontFamily: MONO_FONT,
      fontSize: 13,
      color: '#9cdcfe',
      background: '#1e1e1e',
    }}
  >
    <span className="spinner" style={{ width: 16, height: 16, marginRight: 10 }} />
    Loading editor...
  </div>
);

export function CodeEditor({
  value,
  onChange,
  language,
  readOnly,
}: {
  value: string;
  onChange?: (v: string) => void;
  language: 'js' | 'py';
  readOnly?: boolean;
}) {
  const isJs = language === 'js';
  return (
    <Editor
      height="clamp(320px, 52vh, 560px)"
      language={isJs ? 'javascript' : 'python'}
      theme="vs-dark"
      value={value}
      loading={LOADING}
      onChange={(v) => onChange?.(v ?? '')}
      options={{
        readOnly: !!readOnly,
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: MONO_FONT,
        fontLigatures: true,
        tabSize: isJs ? 2 : 4,
        insertSpaces: true,
        detectIndentation: false,
        scrollBeyondLastLine: false,
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
        automaticLayout: true,
        smoothScrolling: true,
        cursorSmoothCaretAnimation: 'on',
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: 'line',
        renderWhitespace: 'selection',
        wordWrap: 'off',
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: true },
        quickSuggestions: false,
        suggestOnTriggerCharacters: true,
        suggest: { showWords: false },
        folding: true,
        contextmenu: true,
        links: true,
        lineNumbersMinChars: 3,
      }}
    />
  );
}
