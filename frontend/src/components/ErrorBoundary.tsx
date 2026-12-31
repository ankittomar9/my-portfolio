import React from 'react';
import { PORTFOLIO_OVERRIDES_COUNT_KEY, PORTFOLIO_STORAGE_KEY } from '@/context/PortfolioContext';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  private handleReset = () => {
    try {
      window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
      window.localStorage.removeItem(PORTFOLIO_OVERRIDES_COUNT_KEY);
    } catch {
      // Ignore storage access errors.
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-ds-bg p-6">
          <div className="ds-card-featured max-w-lg w-full p-6 space-y-4 text-center">
            <p className="ds-pixel-title text-sm text-ds-danger">SYSTEM RECOVERY</p>
            <h1 className="font-mono-ds text-lg font-bold text-ds-text">Something went wrong</h1>
            <p className="text-xs text-ds-text-muted leading-relaxed">
              A rendering error occurred (often caused by invalid local override data). Resetting
              local overrides restores the default portfolio safely.
            </p>
            <pre className="border border-ds-border bg-ds-bg-alt p-3 text-left font-mono-ds text-xs text-ds-danger overflow-x-auto rounded-ds">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={this.handleReset}
              className="ds-btn-primary px-4 py-2.5 text-xs"
            >
              RESET LOCAL DATA
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
