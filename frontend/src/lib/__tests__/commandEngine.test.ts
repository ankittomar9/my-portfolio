import { describe, expect, test, vi } from 'vitest';
import canonicalData from '@data/portfolio.json';
import type { PortfolioData } from '@/types/portfolio';
import {
  applyDotPathEdit,
  executeCommand,
  isSafeUrl,
  tokenizeCommand,
  validateImportedPortfolio,
} from '@/lib/commandEngine';

const sampleData = canonicalData as PortfolioData;

describe('commandEngine (Editable Shell & Honest-Judge Safety)', () => {
  test('tokenizes quoted arguments accurately', () => {
    expect(tokenizeCommand('set meta.tagline "Building fast AI harnesses"')).toEqual([
      'set',
      'meta.tagline',
      'Building fast AI harnesses',
    ]);
  });

  test('known-good: applies safe meta and social updates', () => {
    const metaRes = applyDotPathEdit(sampleData, 'meta.tagline', 'Shipped from CLI');
    expect(metaRes.ok).toBe(true);
    if (metaRes.ok) {
      expect(metaRes.data.meta.tagline).toBe('Shipped from CLI');
    }

    const socialRes = applyDotPathEdit(
      sampleData,
      'social.linkedin',
      'https://www.linkedin.com/in/ankittomar9'
    );
    expect(socialRes.ok).toBe(true);
    if (socialRes.ok) {
      expect(socialRes.data.social.linkedin).toBe('https://www.linkedin.com/in/ankittomar9');
    }
  });

  test('deliberate-fail: blocks prototype pollution, read-only roots, and javascript URLs', () => {
    expect(applyDotPathEdit(sampleData, '__proto__.polluted', 'true').ok).toBe(false);
    expect(applyDotPathEdit(sampleData, 'constructor.prototype', 'bad').ok).toBe(false);
    expect(applyDotPathEdit(sampleData, 'bossProjects.0', 'hack').ok).toBe(false);
    expect(applyDotPathEdit(sampleData, 'social.linkedin', 'javascript:alert(1)').ok).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeUrl('https://github.com/ankittomar9')).toBe(true);
  });

  test('executes theme, add achievement, add quest, and rejects unknown commands', () => {
    const setDesign = vi.fn();
    const updatePortfolio = vi.fn();
    const resTheme = executeCommand('theme cyber', sampleData, {
      setDesign,
      setLayout: vi.fn(),
      setScanlines: vi.fn(),
      setSfxEnabled: vi.fn(),
      navigate: vi.fn(),
      updatePortfolio,
      resetPortfolio: vi.fn(),
      exportJson: vi.fn(),
      openImport: vi.fn(),
      clearTerminal: vi.fn(),
      unlockKonami: () => true,
      getStateSummary: () => ({
        design: 'arcade',
        layout: 'arcade',
        scanlines: true,
        sfxEnabled: false,
        backendMode: 'LOCAL_STATIC',
        overrideCount: 0,
      }),
    });
    expect(resTheme.ok).toBe(true);
    expect(setDesign).toHaveBeenCalledWith('cyber');

    const badTheme = executeCommand('theme ultra-broken', sampleData);
    expect(badTheme.ok).toBe(false);

    const ach = executeCommand('add achievement "OSS Hero" "GitHub" "2026"', sampleData);
    expect(ach.ok).toBe(true);
    expect(ach.nextData?.achievements.length).toBe(sampleData.achievements.length + 1);

    const quest = executeCommand('add quest "Cache Lab" "Redis,Java" "Exploring TTL eviction"', sampleData);
    expect(quest.ok).toBe(true);
    expect(quest.nextData?.sideQuests[0].badge).toBe('LEARNING QUEST');

    const navigate = vi.fn();
    const goDevops = executeCommand('goto devops', sampleData, {
      setDesign,
      setLayout: vi.fn(),
      setScanlines: vi.fn(),
      setSfxEnabled: vi.fn(),
      navigate,
      updatePortfolio,
      resetPortfolio: vi.fn(),
      exportJson: vi.fn(),
      openImport: vi.fn(),
      clearTerminal: vi.fn(),
      unlockKonami: () => true,
      getStateSummary: () => ({
        design: 'arcade',
        layout: 'arcade',
        scanlines: true,
        sfxEnabled: false,
        backendMode: 'LOCAL_STATIC',
        overrideCount: 0,
      }),
    });
    expect(goDevops.ok).toBe(true);
    expect(navigate).toHaveBeenCalledWith('devops');

    const unknown = executeCommand('rm -rf /', sampleData);
    expect(unknown.ok).toBe(false);
  });

  test('honest-judge: validateImportedPortfolio rejects missing keys and unsafe URLs', () => {
    expect(validateImportedPortfolio(sampleData).ok).toBe(true);
    expect(validateImportedPortfolio({ meta: {} }).ok).toBe(false);
    const badImport = structuredClone(sampleData);
    badImport.social.github = 'javascript:void(0)';
    expect(validateImportedPortfolio(badImport).ok).toBe(false);
  });
});
