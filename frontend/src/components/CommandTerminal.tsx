import React, { useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import { useDesign } from '@/context/DesignContext';
import { usePortfolio } from '@/context/PortfolioContext';
import { executeCommand } from '@/lib/commandEngine';
import { playSfx } from '@/lib/sfx';

interface LogEntry {
  id: number;
  kind: 'input' | 'ok' | 'err';
  text: string;
}

const QUICK_COMMANDS = [
  'help',
  'theme arcade',
  'theme cyber',
  'theme handheld',
  'ls boss',
  'stats',
  'status',
  'konami',
];

export const CommandTerminal: React.FC = () => {
  const { design, layout, scanlines, sfxEnabled, setDesign, setLayout, setScanlines, setSfxEnabled } =
    useDesign();
  const {
    data,
    backendMode,
    overrideCount,
    terminalOpen,
    setTerminalOpen,
    setImportModalOpen,
    updatePortfolio,
    resetPortfolio,
    exportJson,
    unlockKonami,
  } = usePortfolio();

  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 1, kind: 'ok', text: 'ANKIT.DEV RETRO COMMAND SHELL v1.0 READY.' },
    { id: 2, kind: 'ok', text: 'Type "help" to explore live editing, themes, and navigation commands.' },
  ]);
  const nextIdRef = useRef(3);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen(!terminalOpen);
      } else if (e.key === 'Escape' && terminalOpen) {
        setTerminalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setTerminalOpen, terminalOpen]);

  useEffect(() => {
    if (terminalOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [terminalOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryIdx(-1);

    const inputEntry: LogEntry = { id: nextIdRef.current++, kind: 'input', text: `> ${trimmed}` };

    const result = executeCommand(trimmed, data, {
      setDesign,
      setLayout,
      setScanlines,
      setSfxEnabled,
      navigate: (sectionId) => {
        setTerminalOpen(false);
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth' });
      },
      updatePortfolio,
      resetPortfolio,
      exportJson,
      openImport: () => {
        setTerminalOpen(false);
        setImportModalOpen(true);
      },
      clearTerminal: () => setLogs([]),
      unlockKonami,
      getStateSummary: () => ({
        design,
        layout,
        scanlines,
        sfxEnabled,
        backendMode,
        overrideCount,
      }),
    });

    if (result.sfx) {
      playSfx(result.sfx, sfxEnabled);
    }

    if (result.action === 'clear') {
      return;
    }

    const outputEntries: LogEntry[] = result.lines.map((line) => ({
      id: nextIdRef.current++,
      kind: result.ok ? 'ok' : 'err',
      text: line,
    }));

    setLogs((prev) => [...prev, inputEntry, ...outputEntries]);
  };

  if (!terminalOpen) {
    return (
      <button
        type="button"
        onClick={() => setTerminalOpen(true)}
        aria-label="Open floating command shell"
        className="ds-btn-primary fixed bottom-5 right-5 z-30 flex items-center gap-2 px-3.5 py-2.5 text-xs"
      >
        <Terminal className="h-4 w-4" />
        <span className="hidden sm:inline">CMD</span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Command Terminal"
      onClick={() => setTerminalOpen(false)}
    >
      <div
        className="ds-card-featured w-full max-w-3xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-ds-border bg-ds-bg-alt px-4 py-3">
          <div className="flex items-center gap-2 font-mono-ds text-xs font-bold text-ds-accent">
            <Terminal className="h-4 w-4" />
            ANKIT.DEV // INTERACTIVE COMMAND SHELL
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline font-mono-ds text-[10px] text-ds-text-muted">
              ESC to close · ↑/↓ history
            </span>
            <button
              type="button"
              onClick={() => setTerminalOpen(false)}
              aria-label="Close command shell"
              className="ds-btn-ghost p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-ds-border bg-ds-bg-alt px-4 py-2">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="border border-ds-border bg-ds-chip px-2 py-0.5 font-mono-ds text-[10px] text-ds-text hover:border-ds-accent hover:text-ds-accent rounded-ds transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto bg-ds-bg px-4 py-3 font-mono-ds text-xs space-y-1">
          {logs.map((entry) => (
            <pre
              key={entry.id}
              className={`whitespace-pre-wrap break-words font-mono-ds ${
                entry.kind === 'input'
                  ? 'text-ds-accent-2 font-bold mt-2'
                  : entry.kind === 'err'
                  ? 'text-ds-danger'
                  : 'text-ds-text'
              }`}
            >
              {entry.text}
            </pre>
          ))}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
            setInput('');
          }}
          className="flex items-center gap-2 border-t-2 border-ds-border bg-ds-bg-alt px-4 py-3"
        >
          <span className="font-mono-ds text-sm font-bold text-ds-accent">&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && history.length > 0) {
                e.preventDefault();
                const nextIdx = Math.min(history.length - 1, historyIdx + 1);
                setHistoryIdx(nextIdx);
                setInput(history[nextIdx]);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                const nextIdx = historyIdx - 1;
                if (nextIdx < 0) {
                  setHistoryIdx(-1);
                  setInput('');
                } else {
                  setHistoryIdx(nextIdx);
                  setInput(history[nextIdx]);
                }
              }
            }}
            placeholder='Try: set meta.tagline "Building reliable AI systems" or theme cyber'
            className="flex-1 bg-transparent font-mono-ds text-xs sm:text-sm text-ds-text focus:outline-none"
            aria-label="Command input"
          />
          <button type="submit" className="ds-btn-primary px-3 py-1.5 text-xs">
            RUN
          </button>
        </form>
      </div>
    </div>
  );
};
