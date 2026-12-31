import React from 'react';
import { describe, expect, test, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  DESIGN_STORAGE_KEY,
  LAYOUT_STORAGE_KEY,
  SCANLINES_STORAGE_KEY,
  DesignProvider,
  resolveDesign,
  resolveLayout,
  useDesign,
} from '@/context/DesignContext';

const Harness: React.FC = () => {
  const { design, layout, scanlines, setDesign, setLayout, setScanlines } = useDesign();
  return (
    <div>
      <span data-testid="design">{design}</span>
      <span data-testid="layout">{layout}</span>
      <span data-testid="scanlines">{String(scanlines)}</span>
      <button onClick={() => setDesign('cyber')}>Switch Cyber</button>
      <button onClick={() => setDesign('handheld')}>Switch Handheld</button>
      <button onClick={() => setLayout('bento')}>Override Bento</button>
      <button onClick={() => setScanlines(false)}>Scanlines Off</button>
    </div>
  );
};

describe('DesignContext (3 Retro Themes + Paired Layouts)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-design');
    document.documentElement.removeAttribute('data-layout');
    document.documentElement.removeAttribute('data-scanlines');
  });

  test('defaults to arcade theme and arcade layout (known-good)', () => {
    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    expect(screen.getByTestId('design')).toHaveTextContent('arcade');
    expect(screen.getByTestId('layout')).toHaveTextContent('arcade');
    expect(document.documentElement.getAttribute('data-design')).toBe('arcade');
    expect(document.documentElement.getAttribute('data-scanlines')).toBe('on');
  });

  test('honest-judge: corrupt localStorage values fall back safely', () => {
    window.localStorage.setItem(DESIGN_STORAGE_KEY, 'neon-invalid-theme');
    window.localStorage.setItem(LAYOUT_STORAGE_KEY, 'broken-layout');
    expect(resolveDesign('neon-invalid-theme')).toBe('arcade');
    expect(resolveLayout('broken-layout', 'handheld')).toBe('editorial');

    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    expect(screen.getByTestId('design')).toHaveTextContent('arcade');
    expect(screen.getByTestId('layout')).toHaveTextContent('arcade');
  });

  test('switching themes auto-applies paired layout and persists to localStorage', () => {
    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    fireEvent.click(screen.getByText('Switch Cyber'));
    expect(screen.getByTestId('design')).toHaveTextContent('cyber');
    expect(screen.getByTestId('layout')).toHaveTextContent('bento');
    expect(window.localStorage.getItem(DESIGN_STORAGE_KEY)).toBe('cyber');
    expect(window.localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('bento');

    fireEvent.click(screen.getByText('Switch Handheld'));
    expect(screen.getByTestId('design')).toHaveTextContent('handheld');
    expect(screen.getByTestId('layout')).toHaveTextContent('editorial');
    expect(document.documentElement.getAttribute('data-design')).toBe('handheld');
  });

  test('allows manual layout override and scanline toggle independently', () => {
    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    fireEvent.click(screen.getByText('Switch Handheld'));
    fireEvent.click(screen.getByText('Override Bento'));
    fireEvent.click(screen.getByText('Scanlines Off'));

    expect(screen.getByTestId('design')).toHaveTextContent('handheld');
    expect(screen.getByTestId('layout')).toHaveTextContent('bento');
    expect(screen.getByTestId('scanlines')).toHaveTextContent('false');
    expect(window.localStorage.getItem(SCANLINES_STORAGE_KEY)).toBe('off');
  });
});
