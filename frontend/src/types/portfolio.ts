export type DesignPreset = 'arcade' | 'cyber' | 'handheld';
export type LayoutVariant = 'arcade' | 'bento' | 'editorial';

export interface CounterMetric {
  id: string;
  label: string;
  value: string;
  hint: string;
}

export interface StatBar {
  id: string;
  label: string;
  value: number;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface CaseStudy {
  problem: string;
  approach: string;
  result: string;
  tradeoffs: string[];
  diagramKind: 'interview-os' | 'gatelms';
}

export interface BossProject {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  level: number;
  status: string;
  visibility: string;
  repoUrl: string;
  demoUrl: string;
  summary: string;
  pillars: string[];
  metrics: ProjectMetric[];
  stack: string[];
  caseStudy?: CaseStudy;
}

export interface SideQuest {
  id: string;
  code: string;
  title: string;
  badge: string;
  type: string;
  repoUrl?: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface WorkPrinciple {
  id: string;
  code: string;
  title: string;
  detail: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  client: string;
  xpGain: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
}

export interface SkillItem {
  name: string;
  level: number;
}

export interface SkillCategory {
  category: string;
  label: string;
  items: SkillItem[];
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  tier: 'LEGENDARY' | 'EPIC' | 'RARE' | 'SECRET';
  detail: string;
}

export interface ChangelogItem {
  version: string;
  date: string;
  note: string;
}

export interface PortfolioData {
  schemaVersion: string;
  meta: {
    playerName: string;
    handle: string;
    title: string;
    class: string;
    location: string;
    email: string;
    availability: string;
    tagline: string;
    summary: string;
    level: number;
    xp: number;
    xpMax: number;
    copyright: string;
    ticker?: string[];
  };
  social: {
    github: string;
    linkedin: string;
    email: string;
  };
  heroCounters: CounterMetric[];
  coreStats: StatBar[];
  bossProjects: BossProject[];
  sideQuests: SideQuest[];
  howIWork?: WorkPrinciple[];
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillCategory[];
  achievements: AchievementItem[];
  changelog: ChangelogItem[];
}
