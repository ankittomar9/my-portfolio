import React from 'react';
import { describe, expect, test, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  DESIGN_STORAGE_KEY,
  LAYOUT_OVERRIDE_KEY,
  LAYOUT_STORAGE_KEY,
  SCANLINES_STORAGE_KEY,
  DesignProvider,
  resolveDesign,
  resolveLayout,
  useDesign,
} from '@/context/DesignContext';

const Harness: React.FC = () => {
  const {
    design,
    layout,
    layoutOverridden,
    scanlines,
    setDesign,
    setLayout,
    resetToPairedLayout,
    setScanlines,
  } = useDesign();
  return (
    <div>
      <span data-testid="design">{design}</span>
      <span data-testid="layout">{layout}</span>
      <span data-testid="overridden">{String(layoutOverridden)}</span>
      <span data-testid="scanlines">{String(scanlines)}</span>
      <button onClick={() => setDesign('arcade')}>Switch Arcade</button>
      <button onClick={() => setDesign('cyber')}>Switch Cyber</button>
      <button onClick={() => setDesign('handheld')}>Switch Handheld</button>
      <button onClick={() => setLayout('arcade')}>Override Arcade</button>
      <button onClick={() => resetToPairedLayout()}>Use Paired</button>
      <button onClick={() => setScanlines(true)}>Scanlines On</button>
      <button onClick={() => setScanlines(false)}>Scanlines Off</button>
    </div>
  );
};

describe('DesignContext (3 Retro Themes, Layout Override & Scanline Defaults)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-design');
    document.documentElement.removeAttribute('data-layout');
    document.documentElement.removeAttribute('data-scanlines');
  });

  test('defaults to handheld theme, editorial layout, and scanlines off', () => {
    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    expect(screen.getByTestId('design')).toHaveTextContent('handheld');
    expect(screen.getByTestId('layout')).toHaveTextContent('editorial');
    expect(screen.getByTestId('overridden')).toHaveTextContent('false');
    expect(screen.getByTestId('scanlines')).toHaveTextContent('false');
  });

  test('honest-judge: corrupt localStorage values fall back safely', () => {
    window.localStorage.setItem(DESIGN_STORAGE_KEY, 'neon-invalid-theme');
    window.localStorage.setItem(LAYOUT_STORAGE_KEY, 'broken-layout');
    expect(resolveDesign('neon-invalid-theme')).toBe('handheld');
    expect(resolveLayout('broken-layout', 'handheld')).toBe('editorial');

    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    expect(screen.getByTestId('design')).toHaveTextContent('handheld');
    expect(screen.getByTestId('layout')).toHaveTextContent('editorial');
  });

  test('without override, switching themes applies paired layout and theme scanline defaults', () => {
    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    fireEvent.click(screen.getByText('Switch Arcade'));
    expect(screen.getByTestId('design')).toHaveTextContent('arcade');
    expect(screen.getByTestId('layout')).toHaveTextContent('arcade');
    expect(screen.getByTestId('scanlines')).toHaveTextContent('true');

    fireEvent.click(screen.getByText('Switch Cyber'));
    expect(screen.getByTestId('design')).toHaveTextContent('cyber');
    expect(screen.getByTestId('layout')).toHaveTextContent('bento');
    expect(screen.getByTestId('scanlines')).toHaveTextContent('false');

    fireEvent.click(screen.getByText('Switch Handheld'));
    expect(screen.getByTestId('design')).toHaveTextContent('handheld');
    expect(screen.getByTestId('layout')).toHaveTextContent('editorial');
    expect(screen.getByTestId('scanlines')).toHaveTextContent('false');
  });

  test('A8: manual layout override persists across theme switches until USE PAIRED', () => {
    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    fireEvent.click(screen.getByText('Override Arcade'));
    expect(screen.getByTestId('layout')).toHaveTextContent('arcade');
    expect(screen.getByTestId('overridden')).toHaveTextContent('true');
    expect(window.localStorage.getItem(LAYOUT_OVERRIDE_KEY)).toBe('true');

    // Switch theme -> arcade override MUST remain!
    fireEvent.click(screen.getByText('Switch Cyber'));
    expect(screen.getByTestId('design')).toHaveTextContent('cyber');
    expect(screen.getByTestId('layout')).toHaveTextContent('arcade');

    // Clear override -> restores cyber paired layout (bento)
    fireEvent.click(screen.getByText('Use Paired'));
    expect(screen.getByTestId('overridden')).toHaveTextContent('false');
    expect(screen.getByTestId('layout')).toHaveTextContent('bento');
    expect(window.localStorage.getItem(LAYOUT_OVERRIDE_KEY)).toBeNull();
  });

  test('explicit scanline toggle persists to localStorage', () => {
    render(
      <DesignProvider>
        <Harness />
      </DesignProvider>
    );
    fireEvent.click(screen.getByText('Scanlines On'));
    expect(screen.getByTestId('scanlines')).toHaveTextContent('true');
    expect(window.localStorage.getItem(SCANLINES_STORAGE_KEY)).toBe('on');

    fireEvent.click(screen.getByText('Scanlines Off'));
    expect(screen.getByTestId('scanlines')).toHaveTextContent('false');
    expect(window.localStorage.getItem(SCANLINES_STORAGE_KEY)).toBe('off');
  });
});
