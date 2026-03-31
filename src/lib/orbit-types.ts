export const horizonValues = ["14", "30", "90"] as const;
export const teamSizeValues = ["1-5", "6-15", "16-40", "41+"] as const;
export const timezoneValues = ["single", "regional", "global"] as const;
export const meetingLoadValues = ["light", "moderate", "heavy", "severe"] as const;
export const urgencyValues = ["stable", "mixed", "high"] as const;
export const asyncMaturityValues = ["low", "medium", "high"] as const;

export type Horizon = (typeof horizonValues)[number];
export type TeamSize = (typeof teamSizeValues)[number];
export type TimezoneSpread = (typeof timezoneValues)[number];
export type MeetingLoad = (typeof meetingLoadValues)[number];
export type UrgencyLevel = (typeof urgencyValues)[number];
export type AsyncMaturity = (typeof asyncMaturityValues)[number];

export type OrbitRequest = {
  scenarioName?: string;
  team: string;
  currentRhythm: string;
  drag: string;
  goal: string;
  horizon: Horizon;
  teamSize: TeamSize;
  timezones: TimezoneSpread;
  meetingLoad: MeetingLoad;
  urgency: UrgencyLevel;
  asyncMaturity: AsyncMaturity;
};

export type OrbitMetric = {
  label: string;
  score: number;
  insight: string;
};

export type OrbitBreakpoint = {
  title: string;
  detail: string;
  severity: "high" | "medium";
};

export type RoleConcern = {
  role: string;
  concern: string;
};

export type OrbitDay = {
  day: string;
  theme: string;
  primaryFocus: string;
  collaborationWindow: string;
  asyncWindow: string;
  risk: string;
};

export type RolloutStep = {
  window: string;
  action: string;
  owner: string;
  successSignal: string;
};

export type SuccessMetric = {
  name: string;
  target: string;
  whyItMatters: string;
};

export type OrbitResult = {
  syncScore: number;
  recommendedOrbitName: string;
  headline: string;
  summary: string;
  stance: string;
  metrics: OrbitMetric[];
  breakpoints: OrbitBreakpoint[];
  ritualSwaps: string[];
  operatingPrinciples: string[];
  roles: RoleConcern[];
  weeklyOrbit: OrbitDay[];
  rolloutPlan: RolloutStep[];
  successMetrics: SuccessMetric[];
  quickWins: string[];
  checkInQuestions: string[];
  generatedAt: string;
};

export type SavedOrbit = {
  id: string;
  savedAt: string;
  request: OrbitRequest;
  result: OrbitResult;
};
