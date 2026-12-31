import { describe, expect, test, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '@/App';

describe('PortfolioApp Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    globalThis.fetch = vi.fn(() => Promise.reject(new Error('static mode'))) as unknown as typeof fetch;
  });

  test('renders flagship Boss Projects, Learning Side-Quests, and DevOps CI/CD showcase', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Ankit Singh Tomar' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'AI Interview OS' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'GateLMS' })).toBeInTheDocument();
    expect(screen.getByText('SIDE-QUESTS (LEARNING PROJECTS)')).toBeInTheDocument();
    expect(screen.getByText('Fitness Management System')).toBeInTheDocument();
    expect(screen.getByText('Patient Management System')).toBeInTheDocument();
    expect(screen.getByText('Microservices E-Commerce Platform')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'HOW THIS SITE DEPLOYS (CI/CD)' })).toBeInTheDocument();
    expect(screen.getByText('$0/MO · NO PUBLIC HIT COUNTER')).toBeInTheDocument();
    expect(screen.getByText('Zero Fake Greens (Honest-Judge)')).toBeInTheDocument();
    expect(screen.getByText('2M–4M')).toBeInTheDocument();
  });

  test('privacy gate: phone number pattern is NOT rendered anywhere in the UI', () => {
    const { container } = render(<App />);
    expect(container.textContent).not.toMatch(/\+91[\s-]?\d{10}/);
    expect(container.textContent).not.toMatch(/\b\d{10}\b/);
  });

  test('command terminal live-edits tagline and switches theme in real time', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Open command shell' }));
    const input = screen.getByLabelText('Command input');

    fireEvent.change(input, { target: { value: 'set meta.tagline "Live edited retro headline!"' } });
    fireEvent.click(screen.getByRole('button', { name: 'RUN' }));
    expect(screen.getByText('Live edited retro headline!')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'theme handheld' } });
    fireEvent.click(screen.getByRole('button', { name: 'RUN' }));
    expect(document.documentElement.getAttribute('data-design')).toBe('handheld');
    expect(document.documentElement.getAttribute('data-layout')).toBe('editorial');
  });
});
