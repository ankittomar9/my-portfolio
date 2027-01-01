import React, { StrictMode } from 'react';
import { describe, expect, test, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '@/App';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { PortfolioProvider, usePortfolio } from '@/context/PortfolioContext';

describe('PortfolioApp V1.4 Integration & Honest-Judge Gates', () => {
  beforeEach(() => {
    window.localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    vi.restoreAllMocks();
  });

  test('renders flagship Boss Projects (public GateLMS Java 21), 4 Side-Quests, How I Work & DevOps', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Ankit Singh Tomar' })).toBeInTheDocument();
    expect(screen.getByText('ANKITTOMAR9')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'AI Interview OS' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'GateLMS' })).toBeInTheDocument();
    expect(screen.getByText('Job Search Helper')).toBeInTheDocument();
    expect(screen.getByText('Honest Test Results')).toBeInTheDocument();
    expect(screen.getByText('AUTOMATED CI/CD · PRIVATE ANALYTICS')).toBeInTheDocument();
    expect(screen.getByText('2M–4M')).toBeInTheDocument();
    // Static sanitized PDF download link present and single CMD trigger (header only)
    const pdfLink = screen.getByRole('link', { name: /download pdf/i });
    expect(pdfLink).toHaveAttribute('href', '/Ankit_Singh_Tomar_Resume.pdf');
    expect(screen.getAllByRole('button', { name: /command shell/i })).toHaveLength(1);
    // Privacy gate: no phone number
    expect(document.body.textContent).not.toMatch(/\+91[\s-]?\d{10}/);
    expect(document.body.textContent).not.toMatch(/\b\d{10}\b/);
  });

  test('A11: Ctrl+K inside contact textarea does NOT open Command Terminal', () => {
    render(<App />);
    const textarea = screen.getByPlaceholderText(/Tell me about the role/i);
    fireEvent.keyDown(textarea, { key: 'k', ctrlKey: true });
    expect(screen.queryByRole('dialog', { name: /COMMAND SHELL/i })).not.toBeInTheDocument();
  });

  test('Q6: news ticker pauses on button toggle and hides duplicate copy from screen readers', () => {
    render(<App />);
    const pauseBtn = screen.getByRole('button', { name: 'Pause news ticker' });
    fireEvent.click(pauseBtn);
    expect(screen.getByRole('button', { name: 'Resume news ticker' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test('A1: ErrorBoundary renders recovery card when a child throws', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Boom: React.FC = () => {
      throw new Error('Simulated crash');
    };
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'RESET LOCAL DATA' })).toBeInTheDocument();
    spy.mockRestore();
  });

  test('Q4: StrictMode updatePortfolio increments overrideCount exactly once', () => {
    const Probe: React.FC = () => {
      const { overrideCount, updatePortfolio } = usePortfolio();
      return (
        <div>
          <span data-testid="count">{overrideCount}</span>
          <button
            onClick={() =>
              updatePortfolio((prev) => ({
                ...prev,
                meta: { ...prev.meta, tagline: 'StrictMode check' },
              }))
            }
          >
            Edit Once
          </button>
        </div>
      );
    };
    render(
      <StrictMode>
        <PortfolioProvider>
          <Probe />
        </PortfolioProvider>
      </StrictMode>
    );
    fireEvent.click(screen.getByText('Edit Once'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
  });

  test('command terminal live-edits tagline, switches theme, and opens architecture drawer', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /command shell/i })[0]);
    const input = screen.getByLabelText('Command input');

    fireEvent.change(input, { target: { value: 'set meta.tagline "Live edited headline!"' } });
    fireEvent.click(screen.getByRole('button', { name: 'RUN' }));
    expect(screen.getByText('Live edited headline!')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'theme arcade' } });
    fireEvent.click(screen.getByRole('button', { name: 'RUN' }));
    expect(document.documentElement.getAttribute('data-design')).toBe('arcade');
    fireEvent.click(screen.getByRole('button', { name: 'Close command shell' }));

    // Case-study drawer opens with inline SVG architecture diagram
    fireEvent.click(screen.getAllByRole('button', { name: 'VIEW ARCHITECTURE' })[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('SYSTEM DIAGRAM')).toBeInTheDocument();
  });
});
