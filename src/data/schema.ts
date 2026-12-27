export type CourseworkStatus = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export type InstructorId =
  | 'tsai-chia-jen'
  | 'lu-hung-yi'
  | 'yu-chen-wei'
  | 'kung-yi-hung'
  | 'wu-chou-chun'
  | 'course-module'
  | 'cross-course';

export interface Instructor {
  id: InstructorId;
  name: string;
  roleLabel: string;
  weeks: string[];
  coreTopics: string[];
  summary: string;
  courseworkSlugs: string[];
  isMainInstructor: boolean;
}

export interface MetricItem {
  label: string;
  value: string;
  detail?: string;
  tone?: 'default' | 'accent' | 'success' | 'warning';
}

export interface ArtifactFigure {
  src: string;
  alt: string;
  caption: string;
}

export interface BarChartDatum {
  label: string;
  value: number;
  displayValue: string;
  note?: string;
  highlight?: boolean;
}

export interface CourseworkSections {
  background: string;
  method: string[];
  implementation: string[];
  results: string[];
  reflection: string[];
}

export interface CourseworkResource {
  label: string;
  url: string;
  badge: string;
  external?: boolean;
}

export interface CourseworkItem {
  slug: string;
  weekCode: string;
  dateLabel: string;
  title: string;
  subtitle: string;
  instructorId: InstructorId;
  instructorName: string;
  status: CourseworkStatus;
  statusLabel: string;
  isSupplementary: boolean;
  supplementaryNote?: string;
  isCrossCourse?: boolean;
  crossCourseName?: string;
  summary: string;
  tags: string[];
  metrics: MetricItem[];
  chart?: {
    title: string;
    subtitle: string;
    unitLabel: string;
    lowerIsBetter?: boolean;
    data: BarChartDatum[];
  };
  figures: ArtifactFigure[];
  reproducibilityCmd?: string;
  githubRepo?: {
    label: string;
    url: string;
  };
  resources?: CourseworkResource[];
  resourceNote?: string;
  sections: CourseworkSections;
}

export interface SkillEvidence {
  id: string;
  category: string;
  skill: string;
  competencySummary: string;
  evidenceLinks: Array<{
    label: string;
    href: string;
  }>;
}

export interface ProfileData {
  name: string;
  department: string;
  courseTitle: string;
  courseCode: string;
  courseSchedule: string;
  githubHandle: string;
  githubUrl: string;
  positioningTitle: string;
  positioningSubtitle: string;
  oralDateLabel: string;
  summaryParagraphs: string[];
  principles: Array<{
    title: string;
    description: string;
  }>;
  skills: SkillEvidence[];
  timeline: Array<{
    period: string;
    title: string;
    detail: string;
  }>;
}

export interface FunnelStep {
  stage: string;
  count: string;
  detail: string;
  delta?: string;
}

export interface AplModelResult {
  id: string;
  name: string;
  featureSet: string;
  mae: number;
  rmse: number;
  r2: number;
  isRecommended?: boolean;
  note: string;
}

export interface AplBootstrapResult {
  comparison: string;
  description: string;
  isPrimary: boolean;
  deltaMae: number;
  pctReduction: number;
  ciLower: number;
  ciUpper: number;
}

export interface StaticScenarioVariant {
  id: string;
  label: string;
  sourceTag: string;
  title: string;
  metadata: string;
  synopsisSummary: string;
  recommendedModel: string;
  recommendedLogPred: string;
  recommendedMembers: string;
  f07Score?: string;
  deltaNote: string;
  modelRows: Array<{
    model: string;
    featureSet: string;
    logPred: string;
    membersPred: string;
    deltaVsBase?: string;
  }>;
}

export interface StaticScenarioCase {
  id: string;
  tabLabel: string;
  versionBadge: string;
  description: string;
  variants: StaticScenarioVariant[];
}
