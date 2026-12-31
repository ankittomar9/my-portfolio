import type {
  AchievementItem,
  DesignPreset,
  LayoutVariant,
  PortfolioData,
  SideQuest,
} from '@/types/portfolio';
import { VALID_DESIGNS, VALID_LAYOUTS } from '@/context/DesignContext';

export const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
export const ALLOWED_META_FIELDS = new Set([
  'playerName',
  'handle',
  'title',
  'class',
  'location',
  'email',
  'availability',
  'tagline',
  'summary',
  'level',
  'xp',
  'xpMax',
  'copyright',
]);
export const ALLOWED_SOCIAL_FIELDS = new Set(['github', 'linkedin', 'email']);
export const URL_PATH_ALLOWLIST = new Set(['social.github', 'social.linkedin', 'social.email']);
export const ALLOWED_TIERS = new Set(['LEGENDARY', 'EPIC', 'RARE', 'SECRET']);
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const HOST_RE = /^[a-zA-Z0-9.-]+$/;

const MAX_ARRAY_LEN = 50;
const MAX_STRING_LEN = 2000;
const MAX_SERIALIZED_LEN = 200_000;

export interface CommandContextActions {
  setDesign: (preset: DesignPreset) => void;
  setLayout: (layout: LayoutVariant) => void;
  resetToPairedLayout: () => void;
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
    layoutOverridden: boolean;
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
    const scheme = parsed.protocol.toLowerCase();
    if (scheme === 'http:' || scheme === 'https:') {
      if (!/^https?:\/\//i.test(trimmed)) return false;
      const host = parsed.hostname;
      return Boolean(host && HOST_RE.test(host) && (host.includes('.') || host === 'localhost'));
    }
    if (allowMailto && scheme === 'mailto:') {
      const addr = parsed.pathname.trim();
      return !parsed.host && EMAIL_RE.test(addr);
    }
    return false;
  } catch {
    return false;
  }
}

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export function hasForbiddenKey(value: unknown, depth = 0): string | null {
  if (depth > 12 || value === null || typeof value !== 'object') return null;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const found = hasForbiddenKey(value[i], depth + 1);
      if (found) return found;
    }
    return null;
  }
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) return key;
    const nested = hasForbiddenKey((value as Record<string, unknown>)[key], depth + 1);
    if (nested) return nested;
  }
  return null;
}

export function validateDotPath(
  dotPath: string
): { ok: true; segments: [string, string] } | { ok: false; reason: string } {
  const segments = dotPath.split('.').map((s) => s.trim());
  if (segments.length !== 2 || !segments[0] || !segments[1]) {
    return {
      ok: false,
      reason: `INVALID PATH "${dotPath}". Allowed format: meta.<field> or social.<field>.`,
    };
  }
  const [rootKey, fieldKey] = segments;
  if (FORBIDDEN_KEYS.has(rootKey) || FORBIDDEN_KEYS.has(fieldKey)) {
    return { ok: false, reason: `SECURITY BLOCK: Forbidden path segment in "${dotPath}".` };
  }
  if (rootKey === 'meta' && !ALLOWED_META_FIELDS.has(fieldKey)) {
    return { ok: false, reason: `FIELD NOT EDITABLE OR UNKNOWN: meta.${fieldKey}` };
  }
  if (rootKey === 'social' && !ALLOWED_SOCIAL_FIELDS.has(fieldKey)) {
    return { ok: false, reason: `FIELD NOT EDITABLE OR UNKNOWN: social.${fieldKey}` };
  }
  if (rootKey !== 'meta' && rootKey !== 'social') {
    return {
      ok: false,
      reason: 'PATH READ-ONLY: Only meta.* and social.* are editable via "set".',
    };
  }
  return { ok: true, segments: [rootKey, fieldKey] };
}

export function applyDotPathEdit(
  data: PortfolioData,
  dotPath: string,
  value: string
): { ok: true; data: PortfolioData } | { ok: false; reason: string } {
  const check = validateDotPath(dotPath);
  if (!check.ok) return check;
  const [rootKey, fieldKey] = check.segments;
  const trimmed = value.trim();

  if (trimmed.length === 0 || trimmed.length > MAX_STRING_LEN) {
    return { ok: false, reason: `INVALID LENGTH for ${dotPath} (1–${MAX_STRING_LEN} chars).` };
  }
  if (dotPath === 'meta.email' && !isValidEmail(trimmed)) {
    return { ok: false, reason: `INVALID EMAIL for meta.email: "${value}".` };
  }
  if (URL_PATH_ALLOWLIST.has(dotPath) && !isSafeUrl(trimmed, true)) {
    return {
      ok: false,
      reason: `INVALID URL: "${value}". Only http://, https:// (with valid host), or mailto: allowed.`,
    };
  }

  const clone: PortfolioData = structuredClone(data);
  if (rootKey === 'meta') {
    const metaRecord = clone.meta as unknown as Record<string, unknown>;
    if (!Object.prototype.hasOwnProperty.call(metaRecord, fieldKey)) {
      return { ok: false, reason: `UNKNOWN FIELD: meta.${fieldKey}` };
    }
    const existingType = typeof metaRecord[fieldKey];
    if (existingType === 'number') {
      const parsedNum = Number(trimmed);
      if (!Number.isInteger(parsedNum) || parsedNum < 0) {
        return { ok: false, reason: `INVALID INTEGER for meta.${fieldKey}: "${value}"` };
      }
      if (fieldKey === 'xp' && parsedNum > clone.meta.xpMax) {
        return { ok: false, reason: 'INVALID RANGE: meta.xp cannot exceed meta.xpMax.' };
      }
      if (fieldKey === 'xpMax' && parsedNum < clone.meta.xp) {
        return { ok: false, reason: 'INVALID RANGE: meta.xpMax cannot be less than meta.xp.' };
      }
      metaRecord[fieldKey] = parsedNum;
    } else {
      metaRecord[fieldKey] = trimmed;
      if (fieldKey === 'email') {
        clone.social.email = `mailto:${trimmed}`;
      }
    }
  } else if (rootKey === 'social') {
    const socialRecord = clone.social as unknown as Record<string, string>;
    if (!Object.prototype.hasOwnProperty.call(socialRecord, fieldKey)) {
      return { ok: false, reason: `UNKNOWN FIELD: social.${fieldKey}` };
    }
    socialRecord[fieldKey] = trimmed;
    if (fieldKey === 'email') {
      clone.meta.email = trimmed.replace(/^mailto:/i, '');
    }
  }

  return { ok: true, data: clone };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function checkStr(
  obj: Record<string, unknown>,
  key: string,
  path: string,
  allowEmpty = true
): string | null {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) return `${path}.${key} is required.`;
  const v = obj[key];
  if (typeof v !== 'string') return `${path}.${key} must be a string.`;
  if (!allowEmpty && v.trim().length === 0) return `${path}.${key} must not be empty.`;
  if (v.length > MAX_STRING_LEN) return `${path}.${key} exceeds ${MAX_STRING_LEN} chars.`;
  return null;
}

function checkInt(
  obj: Record<string, unknown>,
  key: string,
  path: string,
  min = 0,
  max = Number.MAX_SAFE_INTEGER
): string | null {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) return `${path}.${key} is required.`;
  const v = obj[key];
  if (typeof v !== 'number' || !Number.isInteger(v)) return `${path}.${key} must be an integer.`;
  if (v < min || v > max) return `${path}.${key} must be between ${min} and ${max}.`;
  return null;
}

function checkStringArray(obj: Record<string, unknown>, key: string, path: string): string | null {
  const arr = obj[key];
  if (!Array.isArray(arr)) return `${path}.${key} must be an array.`;
  if (arr.length > MAX_ARRAY_LEN) return `${path}.${key} exceeds ${MAX_ARRAY_LEN} items.`;
  for (let i = 0; i < arr.length; i++) {
    if (typeof arr[i] !== 'string') return `${path}.${key}[${i}] must be a string.`;
    if ((arr[i] as string).length > MAX_STRING_LEN) {
      return `${path}.${key}[${i}] exceeds ${MAX_STRING_LEN} chars.`;
    }
  }
  return null;
}

function checkArrayOfObjects(
  obj: Record<string, unknown>,
  key: string,
  path: string,
  validateItem: (item: Record<string, unknown>, itemPath: string) => string | null
): string | null {
  const arr = obj[key];
  if (!Array.isArray(arr)) return `${path}.${key} must be an array.`;
  if (arr.length > MAX_ARRAY_LEN) return `${path}.${key} exceeds ${MAX_ARRAY_LEN} items.`;
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];
    if (!isPlainObject(item)) return `${path}.${key}[${i}] must be an object.`;
    const err = validateItem(item, `${path}.${key}[${i}]`);
    if (err) return err;
  }
  return null;
}

export function validateImportedPortfolio(
  raw: unknown
): { ok: true; data: PortfolioData } | { ok: false; reason: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, reason: 'JSON root must be an object.' };
  }
  const forbidden = hasForbiddenKey(raw);
  if (forbidden) {
    return { ok: false, reason: `SECURITY BLOCK: Forbidden key "${forbidden}" in JSON.` };
  }
  try {
    if (JSON.stringify(raw).length > MAX_SERIALIZED_LEN) {
      return { ok: false, reason: `JSON payload exceeds ${MAX_SERIALIZED_LEN} character limit.` };
    }
  } catch {
    return { ok: false, reason: 'JSON payload could not be serialized.' };
  }

  let err = checkStr(raw, 'schemaVersion', 'root', false);
  if (err) return { ok: false, reason: err };

  if (!isPlainObject(raw.meta)) return { ok: false, reason: 'meta must be an object.' };
  for (const field of [
    'playerName',
    'handle',
    'title',
    'class',
    'location',
    'email',
    'availability',
    'tagline',
    'summary',
    'copyright',
  ]) {
    err = checkStr(raw.meta, field, 'meta');
    if (err) return { ok: false, reason: err };
  }
  if (!isValidEmail(raw.meta.email as string)) {
    return { ok: false, reason: 'meta.email must be a valid email address.' };
  }
  err =
    checkInt(raw.meta, 'level', 'meta', 0, 999) ||
    checkInt(raw.meta, 'xp', 'meta', 0) ||
    checkInt(raw.meta, 'xpMax', 'meta', 1);
  if (err) return { ok: false, reason: err };
  if ((raw.meta.xp as number) > (raw.meta.xpMax as number)) {
    return { ok: false, reason: 'meta.xp cannot exceed meta.xpMax.' };
  }
  if (raw.meta.ticker !== undefined) {
    err = checkStringArray(raw.meta, 'ticker', 'meta');
    if (err) return { ok: false, reason: err };
  }

  if (!isPlainObject(raw.social)) return { ok: false, reason: 'social must be an object.' };
  for (const urlKey of ['github', 'linkedin', 'email']) {
    err = checkStr(raw.social, urlKey, 'social', false);
    if (err) return { ok: false, reason: err };
    if (!isSafeUrl(raw.social[urlKey] as string, urlKey === 'email')) {
      return { ok: false, reason: `Unsafe or invalid URL at social.${urlKey}.` };
    }
  }
  if (!(raw.social.email as string).toLowerCase().startsWith('mailto:')) {
    return { ok: false, reason: 'social.email must use the mailto: scheme.' };
  }
  if (
    (raw.social.email as string).toLowerCase() !==
    `mailto:${(raw.meta.email as string).trim().toLowerCase()}`
  ) {
    return { ok: false, reason: 'social.email must match mailto:<meta.email>.' };
  }

  err = checkArrayOfObjects(raw, 'heroCounters', 'root', (item, p) => {
    return (
      checkStr(item, 'id', p, false) ||
      checkStr(item, 'label', p) ||
      checkStr(item, 'value', p) ||
      checkStr(item, 'hint', p)
    );
  });
  if (err) return { ok: false, reason: err };

  err = checkArrayOfObjects(raw, 'coreStats', 'root', (item, p) => {
    return (
      checkStr(item, 'id', p, false) ||
      checkStr(item, 'label', p) ||
      checkInt(item, 'value', p, 0, 100)
    );
  });
  if (err) return { ok: false, reason: err };

  err = checkArrayOfObjects(raw, 'bossProjects', 'root', (item, p) => {
    for (const f of [
      'id',
      'code',
      'title',
      'subtitle',
      'status',
      'visibility',
      'repoUrl',
      'demoUrl',
      'summary',
    ]) {
      const e = checkStr(item, f, p);
      if (e) return e;
    }
    if ((item.repoUrl as string) && !isSafeUrl(item.repoUrl as string, false)) {
      return `${p}.repoUrl must be a valid http(s) URL.`;
    }
    if ((item.demoUrl as string) && !isSafeUrl(item.demoUrl as string, false)) {
      return `${p}.demoUrl must be a valid http(s) URL.`;
    }
    return (
      checkInt(item, 'level', p, 0, 999) ||
      checkStringArray(item, 'pillars', p) ||
      checkStringArray(item, 'stack', p) ||
      checkArrayOfObjects(
        item,
        'metrics',
        p,
        (m, mp) => checkStr(m, 'label', mp) || checkStr(m, 'value', mp)
      )
    );
  });
  if (err) return { ok: false, reason: err };

  err = checkArrayOfObjects(raw, 'sideQuests', 'root', (item, p) => {
    for (const f of ['id', 'code', 'title', 'badge', 'type', 'summary']) {
      const e = checkStr(item, f, p);
      if (e) return e;
    }
    if (item.repoUrl !== undefined) {
      const e = checkStr(item, 'repoUrl', p);
      if (e) return e;
      if ((item.repoUrl as string) && !isSafeUrl(item.repoUrl as string, false)) {
        return `${p}.repoUrl must be a valid http(s) URL.`;
      }
    }
    return checkStringArray(item, 'highlights', p) || checkStringArray(item, 'stack', p);
  });
  if (err) return { ok: false, reason: err };

  if (raw.howIWork !== undefined) {
    err = checkArrayOfObjects(raw, 'howIWork', 'root', (item, p) => {
      return (
        checkStr(item, 'id', p, false) ||
        checkStr(item, 'code', p) ||
        checkStr(item, 'title', p) ||
        checkStr(item, 'detail', p)
      );
    });
    if (err) return { ok: false, reason: err };
  }

  err = checkArrayOfObjects(raw, 'experience', 'root', (item, p) => {
    for (const f of ['id', 'company', 'role', 'period', 'client', 'xpGain']) {
      const e = checkStr(item, f, p);
      if (e) return e;
    }
    return checkStringArray(item, 'highlights', p);
  });
  if (err) return { ok: false, reason: err };

  err = checkArrayOfObjects(raw, 'education', 'root', (item, p) => {
    return (
      checkStr(item, 'degree', p) ||
      checkStr(item, 'institution', p) ||
      checkStr(item, 'period', p) ||
      checkStr(item, 'score', p)
    );
  });
  if (err) return { ok: false, reason: err };

  err = checkArrayOfObjects(raw, 'skills', 'root', (item, p) => {
    return (
      checkStr(item, 'category', p, false) ||
      checkStr(item, 'label', p) ||
      checkArrayOfObjects(
        item,
        'items',
        p,
        (si, sp) => checkStr(si, 'name', sp) || checkInt(si, 'level', sp, 0, 100)
      )
    );
  });
  if (err) return { ok: false, reason: err };

  err = checkArrayOfObjects(raw, 'achievements', 'root', (item, p) => {
    const e =
      checkStr(item, 'id', p, false) ||
      checkStr(item, 'title', p) ||
      checkStr(item, 'issuer', p) ||
      checkStr(item, 'date', p) ||
      checkStr(item, 'tier', p) ||
      checkStr(item, 'detail', p);
    if (e) return e;
    if (!ALLOWED_TIERS.has(item.tier as string)) {
      return `${p}.tier must be one of LEGENDARY, EPIC, RARE, SECRET.`;
    }
    return null;
  });
  if (err) return { ok: false, reason: err };

  err = checkArrayOfObjects(raw, 'changelog', 'root', (item, p) => {
    return checkStr(item, 'version', p) || checkStr(item, 'date', p) || checkStr(item, 'note', p);
  });
  if (err) return { ok: false, reason: err };

  return { ok: true, data: raw as unknown as PortfolioData };
}

export const COMMAND_LIST: { cmd: string; desc: string }[] = [
  { cmd: 'help', desc: 'List all available commands' },
  { cmd: 'theme arcade|cyber|handheld', desc: 'Switch retro theme (respects layout override)' },
  {
    cmd: 'layout arcade|bento|editorial|paired',
    desc: 'Override layout or restore paired default',
  },
  { cmd: 'scanlines on|off', desc: 'Toggle CRT scanline overlay' },
  { cmd: 'sfx on|off', desc: 'Toggle 8-bit Web Audio sound effects' },
  {
    cmd: 'goto <section>',
    desc: 'Jump to: home, boss, quests, skills, achievements, experience, devops, contact, resume',
  },
  {
    cmd: 'set meta.<field> "<value>"',
    desc: 'Live-edit meta fields (title, tagline, availability, email, ...)',
  },
  { cmd: 'set social.<field> "<url>"', desc: 'Update github, linkedin, or email URL' },
  {
    cmd: 'add achievement "<title>" "<issuer>" "<date>"',
    desc: 'Add a trophy to Certifications & Awards',
  },
  {
    cmd: 'add quest "<title>" "<stackCSV>" "<summary>"',
    desc: 'Add a new learning side-quest card',
  },
  {
    cmd: 'add skill <category> "<name>" <0-100>',
    desc: 'Add or update a skill (backend|observability|data|devops|frontend|ai)',
  },
  { cmd: 'ls boss | ls quests', desc: 'List flagship projects or learning labs' },
  { cmd: 'stats | whoami | status', desc: 'Inspect player profile, edits, and backend mode' },
  { cmd: 'export | import | reset', desc: 'Download JSON, import JSON, or reset local overrides' },
  { cmd: 'konami', desc: 'Trigger the secret Konami achievement' },
  { cmd: 'clear', desc: 'Clear terminal history' },
];

export const AUTOCOMPLETE_COMMANDS = [
  'help',
  'theme arcade',
  'theme cyber',
  'theme handheld',
  'layout arcade',
  'layout bento',
  'layout editorial',
  'layout paired',
  'scanlines on',
  'scanlines off',
  'sfx on',
  'sfx off',
  'goto home',
  'goto boss',
  'goto quests',
  'goto skills',
  'goto achievements',
  'goto experience',
  'goto devops',
  'goto contact',
  'goto resume',
  'ls boss',
  'ls quests',
  'stats',
  'whoami',
  'status',
  'export',
  'import',
  'reset',
  'konami',
  'clear',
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
        lines: [`=== ${data.meta.handle} COMMAND SHELL v${data.schemaVersion} ===`],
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
          '=== CORE STATS ===',
          ...data.coreStats.map((s) => {
            const filled = Math.min(10, Math.max(0, Math.round(s.value / 10)));
            return `  ${s.label.padEnd(18)} ${'█'.repeat(filled).padEnd(10, '░')} ${s.value}/100`;
          }),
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
          `SCHEMA    : v${data.schemaVersion}`,
          `THEME     : ${s?.design ?? 'arcade'}`,
          `LAYOUT    : ${s?.layout ?? 'arcade'}${s?.layoutOverridden ? ' (manual override)' : ' (paired)'}`,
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
          lines: data.bossProjects.map(
            (b) => `  [${b.code}] LVL ${b.level} · ${b.title} (${b.status})`
          ),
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
      return { ok: true, sfx: 'select', lines: [`THEME SWITCHED -> ${preset.toUpperCase()}`] };
    }

    case 'layout': {
      const layout = (tokens[1] ?? '').toLowerCase();
      if (layout === 'paired') {
        actions?.resetToPairedLayout();
        return { ok: true, sfx: 'blip', lines: ['LAYOUT RESET -> PAIRED WITH ACTIVE THEME'] };
      }
      if (!(VALID_LAYOUTS as string[]).includes(layout)) {
        return {
          ok: false,
          sfx: 'error',
          lines: [`INVALID LAYOUT "${layout}". Choose: ${VALID_LAYOUTS.join(' | ')} | paired`],
        };
      }
      actions?.setLayout(layout as LayoutVariant);
      return { ok: true, sfx: 'blip', lines: [`LAYOUT OVERRIDE -> ${layout.toUpperCase()}`] };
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
      return {
        ok: true,
        sfx: flag === 'on' ? 'coin' : undefined,
        lines: [`8-BIT SFX -> ${flag.toUpperCase()}`],
      };
    }

    case 'goto': {
      const allowed = [
        'home',
        'boss',
        'quests',
        'skills',
        'achievements',
        'experience',
        'devops',
        'contact',
        'resume',
      ];
      const section = (tokens[1] ?? '').toLowerCase();
      if (!allowed.includes(section)) {
        return {
          ok: false,
          sfx: 'error',
          lines: [`UNKNOWN SECTION "${section}". Valid: ${allowed.join(', ')}`],
        };
      }
      actions?.navigate(section);
      return { ok: true, sfx: 'select', lines: [`WARPING TO #${section}...`] };
    }

    case 'set': {
      if (tokens.length < 3) {
        return {
          ok: false,
          sfx: 'error',
          lines: ['USAGE: set meta.<field> "<value>"  or  set social.<field> "<url>"'],
        };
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
        lines: [
          `UPDATED ${path} -> "${value}"`,
          'TIP: Run "export" to download portfolio.json for git.',
        ],
      };
    }

    case 'add': {
      const entity = (tokens[1] ?? '').toLowerCase();
      if (entity === 'achievement') {
        if (tokens.length < 4) {
          return {
            ok: false,
            sfx: 'error',
            lines: ['USAGE: add achievement "<title>" "<issuer>" ["<date>"]'],
          };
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
          detail: 'Added live via the command shell.',
        };
        const next: PortfolioData = { ...data, achievements: [item, ...data.achievements] };
        actions?.updatePortfolio(() => next);
        return {
          ok: true,
          sfx: 'powerup',
          nextData: next,
          lines: [`TROPHY UNLOCKED: ${title} (${issuer})`],
        };
      }

      if (entity === 'quest') {
        if (tokens.length < 5) {
          return {
            ok: false,
            sfx: 'error',
            lines: ['USAGE: add quest "<title>" "<stackCSV>" "<summary>"'],
          };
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
          repoUrl: '',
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
          return {
            ok: false,
            sfx: 'error',
            lines: [
              'USAGE: add skill <backend|observability|data|devops|frontend|ai> "<name>" <0-100>',
            ],
          };
        }
        const cat = tokens[2].toLowerCase();
        const name = tokens[3];
        const level = Number(tokens[4]);
        if (!Number.isInteger(level) || level < 0 || level > 100) {
          return {
            ok: false,
            sfx: 'error',
            lines: ['INVALID LEVEL: must be an integer between 0 and 100.'],
          };
        }
        const found = data.skills.find((s) => s.category === cat);
        if (!found) {
          return {
            ok: false,
            sfx: 'error',
            lines: [
              `UNKNOWN CATEGORY "${cat}". Valid: ${data.skills.map((s) => s.category).join(', ')}`,
            ],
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
                ? group.items.map((i) =>
                    i.name.toLowerCase() === name.toLowerCase() ? { ...i, level } : i
                  )
                : [...group.items, { name, level }],
            };
          }),
        };
        actions?.updatePortfolio(() => next);
        return {
          ok: true,
          sfx: 'coin',
          nextData: next,
          lines: [`SKILL UPDATED: ${name} -> ${level}/100 (${cat})`],
        };
      }

      return {
        ok: false,
        sfx: 'error',
        lines: ['USAGE: add achievement|quest|skill ... (type "help")'],
      };
    }

    case 'export':
      actions?.exportJson();
      return {
        ok: true,
        sfx: 'coin',
        action: 'export',
        lines: ['EXPORTED portfolio.json — commit to data/portfolio.json to persist in git.'],
      };

    case 'import':
      actions?.openImport();
      return { ok: true, sfx: 'select', action: 'import', lines: ['OPENED JSON IMPORT MODAL.'] };

    case 'reset':
      actions?.resetPortfolio();
      return {
        ok: true,
        sfx: 'select',
        action: 'reset',
        lines: ['RESET COMPLETE: Restored canonical data/portfolio.json.'],
      };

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
