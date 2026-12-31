import React, { useCallback, useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { useDialogFocus } from '@/lib/useDialogFocus';

export const ImportModal: React.FC = () => {
  const { importModalOpen, setImportModalOpen, replacePortfolio, hasImportBackup, undoLastImport } =
    usePortfolio();
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleClose = useCallback(() => setImportModalOpen(false), [setImportModalOpen]);
  const dialogRef = useDialogFocus(importModalOpen, handleClose);

  if (!importModalOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
      }
    };
    reader.onerror = () => setError('Could not read the selected file.');
    reader.readAsText(file);
  };

  const handleImport = () => {
    setError(null);
    try {
      const parsed: unknown = JSON.parse(rawText);
      const res = replacePortfolio(parsed);
      if (!res.ok) {
        setError(res.reason ?? 'Invalid portfolio JSON.');
        return;
      }
      setRawText('');
      setImportModalOpen(false);
    } catch {
      setError('Could not parse JSON. Check syntax and try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <button
        type="button"
        aria-label="Close import modal backdrop"
        onClick={handleClose}
        tabIndex={-1}
        className="fixed inset-0 bg-ds-scrim backdrop-blur-sm border-0 cursor-default"
      />
      <div
        ref={dialogRef}
        className="relative z-10 ds-card-featured w-full max-w-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-ds-border pb-3">
          <h3
            id="import-modal-title"
            className="font-mono-ds text-sm font-bold text-ds-accent flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            IMPORT portfolio.json
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="ds-btn-ghost p-1.5 min-h-10 min-w-10 flex items-center justify-center"
            aria-label="Close import modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-ds-text-muted">
          Upload or paste a validated <code className="text-ds-accent">portfolio.json</code>{' '}
          snapshot. All shapes, number ranges, and URLs are checked before saving.
        </p>

        <label className="block font-mono-ds text-xs text-ds-text-muted">
          SELECT JSON FILE
          <input
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="mt-1.5 block w-full text-xs text-ds-text file:mr-3 file:rounded-ds file:border-2 file:border-ds-border file:bg-ds-chip file:px-3 file:py-1.5 file:font-mono-ds file:text-xs file:text-ds-text hover:file:border-ds-accent"
          />
        </label>

        <label className="block font-mono-ds text-xs text-ds-text-muted">
          OR PASTE JSON
          <textarea
            data-autofocus="true"
            rows={9}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder='{ "schemaVersion": "1.4.0", "meta": { ... }, ... }'
            className="mt-1.5 w-full border-2 border-ds-border bg-ds-bg p-3 font-mono-ds text-xs text-ds-text rounded-ds focus:border-ds-accent"
          />
        </label>

        {error && (
          <div
            role="alert"
            className="border-2 border-ds-danger bg-ds-bg-alt px-3 py-2 font-mono-ds text-xs text-ds-danger rounded-ds"
          >
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            {hasImportBackup && (
              <button
                type="button"
                onClick={() => {
                  undoLastImport();
                  setImportModalOpen(false);
                }}
                className="ds-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold min-h-10"
              >
                <RotateCcw className="h-3.5 w-3.5 text-ds-accent-2" />
                UNDO LAST IMPORT
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="ds-btn-ghost px-4 py-2 text-xs min-h-10"
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={handleImport}
              className="ds-btn-primary px-4 py-2 text-xs min-h-10"
            >
              VALIDATE &amp; APPLY
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
