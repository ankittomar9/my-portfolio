import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';

export const ImportModal: React.FC = () => {
  const { importModalOpen, setImportModalOpen, replacePortfolio } = usePortfolio();
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!importModalOpen) return null;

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Import portfolio JSON"
      onClick={() => setImportModalOpen(false)}
    >
      <div className="ds-card-featured w-full max-w-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ds-border pb-3">
          <h3 className="font-mono-ds text-sm font-bold text-ds-accent flex items-center gap-2">
            <Upload className="h-4 w-4" />
            IMPORT portfolio.json
          </h3>
          <button
            type="button"
            onClick={() => setImportModalOpen(false)}
            className="ds-btn-ghost p-1"
            aria-label="Close import modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-ds-text-muted">
          Paste a validated <code className="text-ds-accent">portfolio.json</code> snapshot exported from the command console to preview changes immediately.
        </p>

        <textarea
          rows={10}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder='{ "schemaVersion": "1.0.0", "meta": { ... }, ... }'
          className="w-full border-2 border-ds-border bg-ds-bg p-3 font-mono-ds text-xs text-ds-text rounded-ds focus:outline-none focus:border-ds-accent"
        />

        {error && (
          <div className="border-2 border-ds-danger bg-ds-bg-alt px-3 py-2 font-mono-ds text-xs text-ds-danger rounded-ds">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setImportModalOpen(false)}
            className="ds-btn-ghost px-4 py-2 text-xs"
          >
            CANCEL
          </button>
          <button type="button" onClick={handleImport} className="ds-btn-primary px-4 py-2 text-xs">
            VALIDATE &amp; APPLY
          </button>
        </div>
      </div>
    </div>
  );
};
