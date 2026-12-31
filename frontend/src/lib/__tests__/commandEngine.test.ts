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

describe('commandEngine (Strict Validation, Prototype Safety & Honest-Judge Tests)', () => {
  test('tokenizes quoted arguments and matches released schemaVersion 1.4.x (B6)', () => {
    expect(tokenizeCommand('set meta.tagline "Building fast AI harnesses"')).toEqual([
      'set',
      'meta.tagline',
      'Building fast AI harnesses',
    ]);
    expect(sampleData.schemaVersion.startsWith('1.4.')).toBe(true);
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
      'https://www.linkedin.com/in/ankit-singh-tomar/'
    );
    expect(socialRes.ok).toBe(true);
  });

  test('deliberate-fail: blocks prototype properties (meta.toString), read-only roots, bad email, and unsafe URLs', () => {
    expect(applyDotPathEdit(sampleData, '__proto__.polluted', 'true').ok).toBe(false);
    expect(applyDotPathEdit(sampleData, 'constructor.prototype', 'bad').ok).toBe(false);
    expect(applyDotPathEdit(sampleData, 'meta.toString', 'broken').ok).toBe(false);
    expect(applyDotPathEdit(sampleData, 'bossProjects.0', 'hack').ok).toBe(false);
    expect(applyDotPathEdit(sampleData, 'meta.email', 'javascript:alert(1)').ok).toBe(false);
    expect(applyDotPathEdit(sampleData, 'social.linkedin', 'javascript:alert(1)').ok).toBe(false);
    expect(isSafeUrl('http:evil', false)).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeUrl('https://github.com/ankittomar9')).toBe(true);
    expect(isSafeUrl('mailto:tomarankit78@gmail.com')).toBe(true);
  });

  test('A1 honest-judge: validateImportedPortfolio rejects crash, null, nested prototype, bad URL, and range payloads', () => {
    expect(validateImportedPortfolio(sampleData).ok).toBe(true);

    // Z.ai crash-test payload
    const crashPayload = {
      schemaVersion: 'x',
      meta: 'not-an-object',
      social: {
        github: 'https://github.com/x',
        linkedin: 'https://linkedin.com/in/x',
        email: 'mailto:x@y.zz',
      },
      bossProjects: 'oops',
      sideQuests: [],
      skills: [],
      achievements: [],
      experience: [],
    };
    expect(validateImportedPortfolio(crashPayload).ok).toBe(false);

    // Social null crash
    const nullSocial = structuredClone(sampleData) as unknown as Record<string, unknown>;
    nullSocial.social = null;
    expect(validateImportedPortfolio(nullSocial).ok).toBe(false);

    // Negative stat / >100 stat / xp > xpMax
    const negStat = structuredClone(sampleData);
    negStat.coreStats[0].value = -50;
    expect(validateImportedPortfolio(negStat).ok).toBe(false);

    const overStat = structuredClone(sampleData);
    overStat.coreStats[0].value = 150;
    expect(validateImportedPortfolio(overStat).ok).toBe(false);

    const badXp = structuredClone(sampleData);
    badXp.meta.xp = badXp.meta.xpMax + 10;
    expect(validateImportedPortfolio(badXp).ok).toBe(false);

    // Invalid tier & nested unsafe repoUrl
    const badTier = structuredClone(sampleData) as unknown as Record<string, unknown>;
    (badTier.achievements as Array<Record<string, unknown>>)[0].tier = 'GOD';
    expect(validateImportedPortfolio(badTier).ok).toBe(false);

    const badRepo = structuredClone(sampleData);
    badRepo.bossProjects[0].repoUrl = 'javascript:alert(1)';
    expect(validateImportedPortfolio(badRepo).ok).toBe(false);

    const badEmail = structuredClone(sampleData);
    badEmail.meta.email = 'not-an-email';
    expect(validateImportedPortfolio(badEmail).ok).toBe(false);

    // Nested forbidden key
    const protoJson = JSON.parse(
      JSON.stringify(sampleData).replace('"title":', '"__proto__": {"polluted": true}, "title":')
    );
    expect(validateImportedPortfolio(protoJson).ok).toBe(false);
  });

  test('executes theme, layout paired, goto devops, add achievement/quest, and rejects invalid commands', () => {
    const setDesign = vi.fn();
    const resetToPairedLayout = vi.fn();
    const navigate = vi.fn();
    const actions = {
      setDesign,
      setLayout: vi.fn(),
      resetToPairedLayout,
      setScanlines: vi.fn(),
      setSfxEnabled: vi.fn(),
      navigate,
      updatePortfolio: vi.fn(),
      resetPortfolio: vi.fn(),
      exportJson: vi.fn(),
      openImport: vi.fn(),
      clearTerminal: vi.fn(),
      unlockKonami: () => true,
      getStateSummary: () => ({
        design: 'arcade' as const,
        layout: 'arcade' as const,
        layoutOverridden: false,
        scanlines: true,
        sfxEnabled: false,
        backendMode: 'LOCAL_STATIC',
        overrideCount: 0,
      }),
    };

    expect(executeCommand('theme cyber', sampleData, actions).ok).toBe(true);
    expect(setDesign).toHaveBeenCalledWith('cyber');

    expect(executeCommand('layout paired', sampleData, actions).ok).toBe(true);
    expect(resetToPairedLayout).toHaveBeenCalled();

    expect(executeCommand('goto devops', sampleData, actions).ok).toBe(true);
    expect(navigate).toHaveBeenCalledWith('devops');

    expect(executeCommand('theme ultra-broken', sampleData).ok).toBe(false);
    expect(executeCommand('rm -rf /', sampleData).ok).toBe(false);

    const ach = executeCommand('add achievement "OSS Hero" "GitHub" "2026"', sampleData);
    expect(ach.ok).toBe(true);
    expect(ach.nextData?.achievements.length).toBe(sampleData.achievements.length + 1);

    const quest = executeCommand('add quest "Cache Lab" "Redis,Java" "Exploring TTL"', sampleData);
    expect(quest.ok).toBe(true);
    expect(quest.nextData?.sideQuests[0].badge).toBe('LEARNING QUEST');
  });
});
