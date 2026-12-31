import type {
  AchievementItem,
  DesignPreset,
  LayoutVariant,
  PortfolioData,
  SideQuest,
} from '@/types/portfolio';
import { VALID_DESIGNS, VALID_LAYOUTS } from '@/context/DesignContext';

export const FORBIDDEN_PATH_SEGMENTS = new Set(['__proto__', 'prototype', 'constructor']);
export const EDITABLE_ROOT_KEYS = new Set(['meta', 'social']);
export const URL_PATH_ALLOWLIST = new Set(['social.github', 'social.linkedin', 'social.email']);

export interface CommandContextActions {
  setDesign: (preset: DesignPreset) => void;
  setLayout: (layout: LayoutVariant) => void;
  setScanlines: (on: boolean) => void;
  setSfxEnabled: (on: boolean) => void;
  navigate: (sectionId: string) => void;
  updatePortfolio: (updater: (prev: PortfolioData) => PortfolioData) => void;
  resetPortfolio: () => void;
  exportJson: () => void;
  openImport: () => void;
  clearTerminal: () => void;
  unlockKonami: () => boolean;
  getStateSummary: () => {
    design: DesignPreset;
    layout: LayoutVariant;
    scanlines: boolean;
    sfxEnabled: boolean;
    backendMode: string;
    overrideCount: number;
  };
}

export interface CommandResult {
  ok: boolean;
  lines: string[];
  sfx?: 'blip' | 'select' | 'coin' | 'error' | 'powerup';
  nextData?: PortfolioData;
  action?: 'clear' | 'export' | 'import' | 'reset';
}

export function tokenizeCommand(raw: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === '\\' && i + 1 < raw.length) {
        current += raw[i + 1];
        i++;
      } else if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current.length > 0) tokens.push(current);
  return tokens;
}

export function isSafeUrl(value: string, allowMailto = true): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return true;
    if (allowMailto && parsed.protocol === 'mailto:') return true;
    return false;
  } catch {
    return false;
  }
}

export function validateDotPath(dotPath: string): { ok: true; segments: string[] } | { ok: false; reason: string } {
  const segments = dotPath.split('.').map((s) => s.trim());
  if (segments.length !== 2 || segments.some((s) => !s)) {
    return {
      ok: false,
      reason: `INVALID PATH "${dotPath}". Allowed format: meta.<field> or social.<field>.`,
    };
  }
  if (segments.some((s) => FORBIDDEN_PATH_SEGMENTS.has(s))) {
    return { ok: false, reason: `SECURITY BLOCK: Forbidden path segment in "${dotPath}".` };
  }
  if (!EDITABLE_ROOT_KEYS.has(segments[0])) {
    return {
      ok: false,
      reason: `PATH READ-ONLY: Only meta.* and social.* are editable via "set".`,
    };
  }
  if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(segments[1])) {
    return { ok: false, reason: `INVALID FIELD NAME "${segments[1]}".` };
  }
  return { ok: true, segments };
}

export function applyDotPathEdit(
  data: PortfolioData,
  dotPath: string,
  value: string
): { ok: true; data: PortfolioData } | { ok: false; reason: string } {
  const check = validateDotPath(dotPath);
  if (!check.ok) return check;
  const [rootKey, fieldKey] = check.segments;

  if (URL_PATH_ALLOWLIST.has(dotPath) && !isSafeUrl(value, true)) {
    return {
      ok: false,
      reason: `INVALID URL: "${value}". Only http://, https://, or mailto: schemes are allowed.`,
    };
  }

  const clone: PortfolioData = structuredClone(data);
  if (rootKey === 'meta') {
    const metaRecord = clone.meta as unknown as Record<string, unknown>;
    if (!(fieldKey in metaRecord)) {
      return { ok: false, reason: `UNKNOWN FIELD: meta.${fieldKey}` };
    }
    const existingType = typeof metaRecord[fieldKey];
    if (existingType === 'number') {
      const parsedNum = Number(value);
      if (!Number.isFinite(parsedNum) || parsedNum < 0) {
        return { ok: false, reason: `INVALID NUMBER for meta.${fieldKey}: "${value}"` };
      }
      metaRecord[fieldKey] = parsedNum;
    } else {
      metaRecord[fieldKey] = value;
    }
  } else if (rootKey === 'social') {
    const socialRecord = clone.social as unknown as Record<string, string>;
    if (!(fieldKey in socialRecord)) {
      return { ok: false, reason: `UNKNOWN FIELD: social.${fieldKey}` };
    }
    socialRecord[fieldKey] = value;
  }

  return { ok: true, data: clone };
}

export function validateImportedPortfolio(raw: unknown): { ok: true; data: PortfolioData } | { ok: false; reason: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: 'JSON root must be an object.' };
  }
  const obj = raw as Record<string, unknown>;
  const required = ['meta', 'social', 'bossProjects', 'sideQuests', 'skills', 'achievements', 'experience'];
  for (const key of required) {
    if (!(key in obj)) {
      return { ok: false, reason: `Missing required key "${key}" in portfolio JSON.` };
    }
  }
  const social = obj.social as Record<string, unknown>;
  for (const urlKey of ['github', 'linkedin', 'email']) {
    const val = social[urlKey];
    if (typeof val !== 'string' || !isSafeUrl(val, true)) {
      return { ok: false, reason: `Unsafe or invalid URL at social.${urlKey}.` };
    }
  }
  return { ok: true, data: raw as PortfolioData };
}

export const COMMAND_LIST: { cmd: string; desc: string }[] = [
  { cmd: 'help', desc: 'List all available commands' },
  { cmd: 'theme arcade|cyber|handheld', desc: 'Switch retro theme & paired layout' },
  { cmd: 'layout arcade|bento|editorial', desc: 'Override layout variant independently' },
  { cmd: 'scanlines on|off', desc: 'Toggle CRT scanline overlay' },
  { cmd: 'sfx on|off', desc: 'Toggle 8-bit Web Audio sound effects' },
  { cmd: 'goto <section>', desc: 'Jump to: home, boss, quests, skills, achievements, experience, devops, contact' },
  { cmd: 'set meta.<field> "<value>"', desc: 'Live-edit meta fields (title, tagline, availability, location, ...)' },
  { cmd: 'set social.<field> "<url>"', desc: 'Update github, linkedin, or email URL (scheme validated)' },
  { cmd: 'add achievement "<title>" "<issuer>" "<date>"', desc: 'Unlock a new trophy in the Trophy Cabinet' },
  { cmd: 'add quest "<title>" "<stackCSV>" "<summary>"', desc: 'Add a new learning side-quest card' },
  { cmd: 'add skill <category> "<name>" <0-100>', desc: 'Add or update a skill (backend|observability|data|devops|frontend|ai)' },
  { cmd: 'ls boss | ls quests', desc: 'List flagship Boss builds or learning side-quests' },
  { cmd: 'stats | whoami | status', desc: 'Inspect player profile, edits, and backend mode' },
  { cmd: 'export | import | reset', desc: 'Download JSON, import JSON, or reset local overrides' },
  { cmd: 'konami', desc: 'Trigger the secret Konami achievement' },
  { cmd: 'clear', desc: 'Clear terminal history' },
];

export function executeCommand(
  rawInput: string,
  data: PortfolioData,
  actions?: CommandContextActions
): CommandResult {
  const trimmed = rawInput.trim();
  if (!trimmed) return { ok: true, lines: [] };

  const tokens = tokenizeCommand(trimmed);
  const cmd = tokens[0].toLowerCase();

  switch (cmd) {
    case 'help':
      return {
        ok: true,
        sfx: 'blip',
        lines: [
          '=== ANKIT.DEV COMMAND SHELL v1.0 ===',
          ...COMMAND_LIST.map((c) => `  ${c.cmd.padEnd(46)} ${c.desc}`),
        ],
      };

    case 'clear':
      actions?.clearTerminal();
      return { ok: true, lines: [], action: 'clear' };

    case 'whoami':
      return {
        ok: true,
        sfx: 'blip',
        lines: [
          `${data.meta.playerName} [${data.meta.handle}]`,
          `ROLE   : ${data.meta.title}`,
          `CLASS  : ${data.meta.class} (LVL ${data.meta.level} · ${data.meta.xp}/${data.meta.xpMax} XP)`,
          `BASE   : ${data.meta.location}`,
          `GITHUB : ${data.social.github}`,
        ],
      };

    case 'stats':
      return {
        ok: true,
        sfx: 'blip',
        lines: [
          '=== CORE RPG STATS ===',
          ...data.coreStats.map((s) => `  ${s.label.padEnd(18)} ${'█'.repeat(Math.round(s.value / 10)).padEnd(10, '░')} ${s.value}/100`),
          `BOSS BUILDS  : ${data.bossProjects.length}`,
          `SIDE-QUESTS  : ${data.sideQuests.length}`,
          `ACHIEVEMENTS : ${data.achievements.length}`,
        ],
      };

    case 'status': {
      const s = actions?.getStateSummary();
      return {
        ok: true,
        sfx: 'blip',
        lines: [
          `THEME     : ${s?.design ?? 'arcade'}`,
          `LAYOUT    : ${s?.layout ?? 'arcade'}`,
          `SCANLINES : ${s?.scanlines ? 'ON' : 'OFF'}`,
          `SFX       : ${s?.sfxEnabled ? 'ON' : 'OFF'}`,
          `BACKEND   : ${s?.backendMode ?? 'LOCAL_STATIC'}`,
          `OVERRIDES : ${s?.overrideCount ?? 0} local change(s)`,
        ],
      };
    }

    case 'ls': {
      const target = (tokens[1] ?? '').toLowerCase();
      if (target === 'boss') {
        return {
          ok: true,
          sfx: 'blip',
          lines: data.bossProjects.map((b) => `  [${b.code}] LVL ${b.level} · ${b.title} (${b.status})`),
        };
      }
      if (target === 'quests') {
        return {
          ok: true,
          sfx: 'blip',
          lines: data.sideQuests.map((q) => `  [${q.code}] ${q.title} — ${q.badge}`),
        };
      }
      return { ok: false, sfx: 'error', lines: ['USAGE: ls boss | ls quests'] };
    }

    case 'theme': {
      const preset = (tokens[1] ?? '').toLowerCase();
      if (!(VALID_DESIGNS as string[]).includes(preset)) {
        return {
          ok: false,
          sfx: 'error',
          lines: [`INVALID THEME "${preset}". Choose: ${VALID_DESIGNS.join(' | ')}`],
        };
      }
      actions?.setDesign(preset as DesignPreset);
      return { ok: true, sfx: 'select', lines: [`THEME SWITCHED -> ${preset.toUpperCase()} (paired layout applied)`] };
    }

    case 'layout': {
      const layout = (tokens[1] ?? '').toLowerCase();
      if (!(VALID_LAYOUTS as string[]).includes(layout)) {
        return {
          ok: false,
          sfx: 'error',
          lines: [`INVALID LAYOUT "${layout}". Choose: ${VALID_LAYOUTS.join(' | ')}`],
        };
      }
      actions?.setLayout(layout as LayoutVariant);
      return { ok: true, sfx: 'blip', lines: [`LAYOUT SWITCHED -> ${layout.toUpperCase()}`] };
    }

    case 'scanlines': {
      const flag = (tokens[1] ?? '').toLowerCase();
      if (flag !== 'on' && flag !== 'off') {
        return { ok: false, sfx: 'error', lines: ['USAGE: scanlines on | off'] };
      }
      actions?.setScanlines(flag === 'on');
      return { ok: true, sfx: 'blip', lines: [`CRT SCANLINES -> ${flag.toUpperCase()}`] };
    }

    case 'sfx': {
      const flag = (tokens[1] ?? '').toLowerCase();
      if (flag !== 'on' && flag !== 'off') {
        return { ok: false, sfx: 'error', lines: ['USAGE: sfx on | off'] };
      }
      actions?.setSfxEnabled(flag === 'on');
      return { ok: true, sfx: flag === 'on' ? 'coin' : undefined, lines: [`8-BIT SFX -> ${flag.toUpperCase()}`] };
    }

    case 'goto': {
      const allowed = ['home', 'boss', 'quests', 'skills', 'achievements', 'experience', 'devops', 'contact'];
      const section = (tokens[1] ?? '').toLowerCase();
      if (!allowed.includes(section)) {
        return { ok: false, sfx: 'error', lines: [`UNKNOWN SECTION "${section}". Valid: ${allowed.join(', ')}`] };
      }
      actions?.navigate(section);
      return { ok: true, sfx: 'select', lines: [`WARPING TO #${section}...`] };
    }

    case 'set': {
      if (tokens.length < 3) {
        return { ok: false, sfx: 'error', lines: ['USAGE: set meta.<field> "<value>"  or  set social.<field> "<url>"'] };
      }
      const path = tokens[1];
      const value = tokens.slice(2).join(' ');
      const result = applyDotPathEdit(data, path, value);
      if (!result.ok) {
        return { ok: false, sfx: 'error', lines: [result.reason] };
      }
      actions?.updatePortfolio(() => result.data);
      return {
        ok: true,
        sfx: 'coin',
        nextData: result.data,
        lines: [`UPDATED ${path} -> "${value}"`, 'TIP: Run "export" to download portfolio.json for git.'],
      };
    }

    case 'add': {
      const entity = (tokens[1] ?? '').toLowerCase();
      if (entity === 'achievement') {
        if (tokens.length < 4) {
          return { ok: false, sfx: 'error', lines: ['USAGE: add achievement "<title>" "<issuer>" ["<date>"]'] };
        }
        const title = tokens[2];
        const issuer = tokens[3];
        const date = tokens[4] ?? new Date().toISOString().slice(0, 10);
        const item: AchievementItem = {
          id: `custom-${Date.now()}`,
          title,
          issuer,
          date,
          tier: 'RARE',
          detail: 'Added live via the ANKIT.DEV command shell.',
        };
        const next: PortfolioData = { ...data, achievements: [item, ...data.achievements] };
        actions?.updatePortfolio(() => next);
        return { ok: true, sfx: 'powerup', nextData: next, lines: [`TROPHY UNLOCKED: ${title} (${issuer})`] };
      }

      if (entity === 'quest') {
        if (tokens.length < 5) {
          return { ok: false, sfx: 'error', lines: ['USAGE: add quest "<title>" "<stackCSV>" "<summary>"'] };
        }
        const title = tokens[2];
        const stack = tokens[3]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const summary = tokens.slice(4).join(' ');
        const quest: SideQuest = {
          id: `quest-${Date.now()}`,
          code: `LAB-${String(data.sideQuests.length + 1).padStart(2, '0')}`,
          title,
          badge: 'LEARNING QUEST',
          type: 'Custom Lab',
          summary,
          highlights: ['Added live via command console'],
          stack: stack.length > 0 ? stack : ['Learning'],
        };
        const next: PortfolioData = { ...data, sideQuests: [quest, ...data.sideQuests] };
        actions?.updatePortfolio(() => next);
        return { ok: true, sfx: 'powerup', nextData: next, lines: [`SIDE-QUEST LOGGED: ${title}`] };
      }

      if (entity === 'skill') {
        if (tokens.length < 5) {
          return { ok: false, sfx: 'error', lines: ['USAGE: add skill <backend|observability|data|devops|frontend|ai> "<name>" <0-100>'] };
        }
        const cat = tokens[2].toLowerCase();
        const name = tokens[3];
        const level = Number(tokens[4]);
        if (!Number.isFinite(level) || level < 0 || level > 100) {
          return { ok: false, sfx: 'error', lines: ['INVALID LEVEL: must be a number between 0 and 100.'] };
        }
        const found = data.skills.find((s) => s.category === cat);
        if (!found) {
          return {
            ok: false,
            sfx: 'error',
            lines: [`UNKNOWN CATEGORY "${cat}". Valid: ${data.skills.map((s) => s.category).join(', ')}`],
          };
        }
        const next: PortfolioData = {
          ...data,
          skills: data.skills.map((group) => {
            if (group.category !== cat) return group;
            const exists = group.items.some((i) => i.name.toLowerCase() === name.toLowerCase());
            return {
              ...group,
              items: exists
                ? group.items.map((i) => (i.name.toLowerCase() === name.toLowerCase() ? { ...i, level } : i))
                : [...group.items, { name, level }],
            };
          }),
        };
        actions?.updatePortfolio(() => next);
        return { ok: true, sfx: 'coin', nextData: next, lines: [`SKILL UPDATED: ${name} -> ${level}/100 (${cat})`] };
      }

      return { ok: false, sfx: 'error', lines: ['USAGE: add achievement|quest|skill ... (type "help")'] };
    }

    case 'export':
      actions?.exportJson();
      return { ok: true, sfx: 'coin', action: 'export', lines: ['EXPORTED portfolio.json — commit to data/portfolio.json to persist in git.'] };

    case 'import':
      actions?.openImport();
      return { ok: true, sfx: 'select', action: 'import', lines: ['OPENED JSON IMPORT MODAL.'] };

    case 'reset':
      actions?.resetPortfolio();
      return { ok: true, sfx: 'select', action: 'reset', lines: ['RESET COMPLETE: Restored canonical data/portfolio.json.'] };

    case 'konami': {
      const unlocked = actions?.unlockKonami() ?? false;
      return {
        ok: true,
        sfx: 'powerup',
        lines: unlocked
          ? ['↑ ↑ ↓ ↓ ← → ← → B A', 'SECRET TROPHY UNLOCKED: "Konami Code Breaker" (+500 XP)!']
          : ['Secret trophy already unlocked! GGWP.'],
      };
    }

    default:
      return {
        ok: false,
        sfx: 'error',
        lines: [`UNKNOWN COMMAND "${cmd}". Type "help" for available commands.`],
      };
  }
}
