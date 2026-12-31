import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import { useDesign } from '@/context/DesignContext';
import { usePortfolio } from '@/context/PortfolioContext';
import { AUTOCOMPLETE_COMMANDS, COMMAND_LIST, executeCommand } from '@/lib/commandEngine';
import { playSfx } from '@/lib/sfx';
import { useDialogFocus } from '@/lib/useDialogFocus';

interface LogEntry {
  id: number;
  kind: 'input' | 'ok' | 'err' | 'help';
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

function isEditableElement(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

export const CommandTerminal: React.FC = () => {
  const {
    design,
    layout,
    layoutOverridden,
    scanlines,
    sfxEnabled,
    setDesign,
    setLayout,
    resetToPairedLayout,
    setScanlines,
    setSfxEnabled,
  } = useDesign();
  const {
    data,
    backendMode,
    overrideCount,
    terminalOpen,
    setTerminalOpen,
    setImportModalOpen,
    setResumeOpen,
    updatePortfolio,
    resetPortfolio,
    exportJson,
    unlockKonami,
  } = usePortfolio();

  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 1, kind: 'ok', text: `${data.meta.handle} COMMAND SHELL v${data.schemaVersion} READY.` },
    { id: 2, kind: 'ok', text: 'Type "help" (or press Tab to autocomplete) for commands.' },
  ]);
  const nextIdRef = useRef(3);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => setTerminalOpen(false), [setTerminalOpen]);
  const dialogRef = useDialogFocus(terminalOpen, handleClose);

  // A11: Ignore Ctrl/Cmd+K inside other inputs/textareas; always allow closing when open.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (!terminalOpen && isEditableElement(e.target)) {
          return;
        }
        e.preventDefault();
        setTerminalOpen(!terminalOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setTerminalOpen, terminalOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: 'smooth' });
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
      resetToPairedLayout,
      setScanlines,
      setSfxEnabled,
      navigate: (sectionId) => {
        setTerminalOpen(false);
        if (sectionId === 'resume') {
          setResumeOpen(true);
          return;
        }
        const el = document.getElementById(sectionId);
        el?.scrollIntoView?.({ behavior: 'smooth' });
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
        layoutOverridden,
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

    const isHelp = trimmed.toLowerCase() === 'help';
    const outputEntries: LogEntry[] = result.lines.map((line) => ({
      id: nextIdRef.current++,
      kind: result.ok ? 'ok' : 'err',
      text: line,
    }));
    if (isHelp) {
      outputEntries.push({ id: nextIdRef.current++, kind: 'help', text: 'help-table' });
    }

    setLogs((prev) => [...prev, inputEntry, ...outputEntries]);
  };

  if (!terminalOpen) {
    // A4: Hidden below sm (keep header button on mobile); >= 44px touch target where visible.
    return (
      <button
        type="button"
        onClick={() => setTerminalOpen(true)}
        aria-label="Open floating command shell"
        className="ds-btn-primary fixed bottom-5 right-5 z-30 hidden sm:inline-flex items-center gap-2 px-4 py-2.5 text-xs min-h-11 min-w-11"
      >
        <Terminal className="h-4 w-4" />
        <span>CMD</span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="command-shell-title"
    >
      <button
        type="button"
        aria-label="Close command shell backdrop"
        onClick={handleClose}
        tabIndex={-1}
        className="fixed inset-0 bg-ds-scrim backdrop-blur-sm border-0 cursor-default"
      />
      <div
        ref={dialogRef}
        className="relative z-10 ds-card-featured w-full max-w-3xl overflow-hidden flex flex-col max-h-[82vh]"
      >
        <div className="flex items-center justify-between border-b-2 border-ds-border bg-ds-bg-alt px-4 py-3">
          <h2
            id="command-shell-title"
            className="flex items-center gap-2 font-mono-ds text-xs font-bold text-ds-accent"
          >
            <Terminal className="h-4 w-4" />
            {data.meta.handle} // COMMAND SHELL v{data.schemaVersion}
          </h2>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline font-mono-ds text-xs text-ds-text-muted">
              ESC close · Tab complete · ↑/↓ history
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close command shell"
              className="ds-btn-ghost p-1.5 min-h-10 min-w-10 flex items-center justify-center"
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
              className="border border-ds-border bg-ds-chip px-2.5 py-1 font-mono-ds text-xs text-ds-text hover:border-ds-accent hover:text-ds-accent rounded-ds transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>

        <div
          role="log"
          aria-live="polite"
          className="flex-1 overflow-y-auto bg-ds-bg px-4 py-3 font-mono-ds text-xs space-y-1.5"
        >
          {logs.map((entry) =>
            entry.kind === 'help' ? (
              <div
                key={entry.id}
                className="grid grid-cols-1 sm:grid-cols-[minmax(220px,1.2fr)_1.4fr] gap-x-4 gap-y-1.5 border border-ds-border bg-ds-bg-alt p-3 rounded-ds"
              >
                {COMMAND_LIST.map((row) => (
                  <React.Fragment key={row.cmd}>
                    <span className="text-ds-accent font-semibold break-words">{row.cmd}</span>
                    <span className="text-ds-text-muted">{row.desc}</span>
                  </React.Fragment>
                ))}
              </div>
            ) : (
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
            )
          )}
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
            data-autofocus="true"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault();
                const prefix = input.trim().toLowerCase();
                if (!prefix) return;
                const match = AUTOCOMPLETE_COMMANDS.find((c) => c.startsWith(prefix));
                if (match) setInput(match);
              } else if (e.key === 'ArrowUp' && history.length > 0) {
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
            className="flex-1 bg-ds-bg border border-ds-border px-2.5 py-1.5 font-mono-ds text-xs sm:text-sm text-ds-text rounded-ds focus:border-ds-accent"
            aria-label="Command input"
          />
          <button type="submit" className="ds-btn-primary px-3.5 py-2 text-xs min-h-10">
            RUN
          </button>
        </form>
      </div>
    </div>
  );
};
