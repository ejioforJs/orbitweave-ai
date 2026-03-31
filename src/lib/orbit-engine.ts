import {
  asyncMaturityValues,
  horizonValues,
  meetingLoadValues,
  teamSizeValues,
  timezoneValues,
  urgencyValues,
  type OrbitBreakpoint,
  type OrbitDay,
  type OrbitMetric,
  type OrbitRequest,
  type OrbitResult,
  type RoleConcern,
  type RolloutStep,
  type SuccessMetric,
} from "@/lib/orbit-types";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const contains = (input: string, patterns: string[]) =>
  patterns.some((pattern) => input.includes(pattern));

const average = (values: number[]) =>
  Math.round(values.reduce((total, value) => total + value, 0) / values.length);

const withFallback = <T extends readonly string[]>(
  value: string | undefined,
  options: T,
  fallback: T[number],
) => (options.includes((value ?? "") as T[number]) ? (value as T[number]) : fallback);

const meetingPenalty = {
  light: 0,
  moderate: 6,
  heavy: 12,
  severe: 18,
} as const;

const urgencyPenalty = {
  stable: 0,
  mixed: 5,
  high: 10,
} as const;

const timezonePenalty = {
  single: 0,
  regional: 4,
  global: 8,
} as const;

const sizePenalty = {
  "1-5": 0,
  "6-15": 2,
  "16-40": 5,
  "41+": 8,
} as const;

const asyncBonus = {
  low: -2,
  medium: 2,
  high: 6,
} as const;

const horizonBoost = {
  "14": -1,
  "30": 2,
  "90": 5,
} as const;

const buildMetrics = (request: OrbitRequest, context: string): OrbitMetric[] => {
  const focusProtection = clamp(
    82 -
      meetingPenalty[request.meetingLoad] -
      urgencyPenalty[request.urgency] -
      timezonePenalty[request.timezones] +
      asyncBonus[request.asyncMaturity] +
      horizonBoost[request.horizon] -
      (contains(context, ["ad hoc", "standup", "meeting", "sync", "review"]) ? 6 : 0) -
      (contains(context, ["interrupt", "fragment", "hijack", "context switching"]) ? 4 : 0),
    38,
    94,
  );

  const decisionClarity = clamp(
    78 -
      Math.round(meetingPenalty[request.meetingLoad] / 2) -
      Math.round(timezonePenalty[request.timezones] / 2) +
      asyncBonus[request.asyncMaturity] +
      (contains(context, ["decision", "approval", "roadmap", "clarity", "tradeoff"]) ? 2 : -3) -
      (contains(context, ["bounce", "waiting", "review", "client"]) ? 6 : 0),
    42,
    95,
  );

  const handoffHealth = clamp(
    76 -
      sizePenalty[request.teamSize] -
      timezonePenalty[request.timezones] +
      asyncBonus[request.asyncMaturity] +
      horizonBoost[request.horizon] -
      (contains(context, ["handoff", "ownership", "slip", "between teams"]) ? 5 : 0) -
      (contains(context, ["support", "operations", "onboarding"]) ? 3 : 0),
    40,
    92,
  );

  const resilience = clamp(
    75 -
      urgencyPenalty[request.urgency] -
      Math.round(meetingPenalty[request.meetingLoad] / 3) +
      horizonBoost[request.horizon] +
      asyncBonus[request.asyncMaturity] -
      (contains(context, ["burnout", "collapse", "overload", "reactive", "escalation"]) ? 7 : 0),
    36,
    92,
  );

  return [
    {
      label: "Focus Protection",
      score: focusProtection,
      insight:
        focusProtection >= 75
          ? "The team can protect real execution time if it keeps live collaboration narrow."
          : "Focus windows are too easy to break; the week needs harder edges around live work.",
    },
    {
      label: "Decision Clarity",
      score: decisionClarity,
      insight:
        decisionClarity >= 75
          ? "Decision timing is salvageable if pre-reads close before the live decision window."
          : "Too much decision-making is arriving late or in the wrong room.",
    },
    {
      label: "Handoff Health",
      score: handoffHealth,
      insight:
        handoffHealth >= 75
          ? "Transitions can stay clean if ownership and response lanes remain explicit."
          : "Cross-team transitions are fuzzy enough to create repeat work and silent delay.",
    },
    {
      label: "Team Resilience",
      score: resilience,
      insight:
        resilience >= 75
          ? "The operating rhythm can absorb pressure without turning the whole week reactive."
          : "Urgency is bleeding into too many parts of the week, so recovery never fully happens.",
    },
  ];
};

const buildOrbitName = (request: OrbitRequest, context: string) => {
  if (request.scenarioName?.trim()) {
    return `${request.scenarioName.trim()} Orbit`;
  }

  if (contains(context, ["support", "operations", "reactive", "onboarding"])) {
    return "Recovery Control Orbit";
  }

  if (contains(context, ["creative", "studio", "client", "review"])) {
    return "Craft Protection Orbit";
  }

  if (contains(context, ["design", "engineering", "product", "roadmap"])) {
    return "Decision Cadence Orbit";
  }

  return "Clarity Reset Orbit";
};

const buildHeadline = (weakestMetric: OrbitMetric, context: string) => {
  if (contains(context, ["support", "operations", "reactive", "escalation"])) {
    return "The week is reactive by design, so improvement work never gets enough oxygen.";
  }

  if (contains(context, ["creative", "client", "feedback", "review"])) {
    return "Creative energy is being spent on loose review loops instead of finished work.";
  }

  if (weakestMetric.label === "Focus Protection") {
    return "The calendar is consuming too much of the attention the team needs to ship.";
  }

  if (weakestMetric.label === "Decision Clarity") {
    return "Decisions are arriving in the wrong places, which makes alignment feel slower than work.";
  }

  if (weakestMetric.label === "Handoff Health") {
    return "The team has a rhythm problem at the boundaries, not only in the meetings themselves.";
  }

  return "The current rhythm leaves too little slack for pressure, recovery, and proactive work.";
};

const buildBreakpoints = (
  request: OrbitRequest,
  context: string,
  metrics: OrbitMetric[],
): OrbitBreakpoint[] => {
  const breakpoints: OrbitBreakpoint[] = [];

  const add = (title: string, detail: string, severity: "high" | "medium" = "medium") => {
    if (!breakpoints.some((item) => item.title === title)) {
      breakpoints.push({ title, detail, severity });
    }
  };

  for (const metric of [...metrics].sort((left, right) => left.score - right.score)) {
    if (metric.label === "Focus Protection") {
      add(
        "Focus Fragmentation",
        "Execution time is getting broken into pieces by live coordination and late interruptions.",
        metric.score < 60 ? "high" : "medium",
      );
    }

    if (metric.label === "Decision Clarity") {
      add(
        "Decision Jam",
        "Key approvals and tradeoffs are arriving too late or piling into the same meeting.",
        metric.score < 60 ? "high" : "medium",
      );
    }

    if (metric.label === "Handoff Health") {
      add(
        "Handoff Fog",
        "Ownership changes are not crisp enough, which creates quiet delay and duplicate effort.",
        metric.score < 60 ? "high" : "medium",
      );
    }

    if (metric.label === "Team Resilience") {
      add(
        "Recovery Debt",
        "Pressure keeps rolling into every day of the week, so the team never fully resets.",
        metric.score < 60 ? "high" : "medium",
      );
    }
  }

  if (contains(context, ["support", "operations", "reactive", "escalation"])) {
    add(
      "Escalation Spillover",
      "Urgent work has no trusted container, so it keeps leaking into planning and systems work.",
      "high",
    );
  }

  if (contains(context, ["client", "feedback", "review"])) {
    add(
      "Feedback Drift",
      "Review loops are happening on emotion instead of on a predictable schedule.",
      "medium",
    );
  }

  if (request.timezones === "global") {
    add(
      "Timezone Compression",
      "The team is squeezing decisions into a narrow overlap window, which raises coordination cost.",
      "medium",
    );
  }

  return breakpoints.slice(0, 3);
};

const buildRoles = (context: string): RoleConcern[] => {
  const roles: RoleConcern[] = [];

  const addRole = (role: string, concern: string) => {
    if (!roles.some((item) => item.role === role)) {
      roles.push({ role, concern });
    }
  };

  if (contains(context, ["design", "engineering", "product"])) {
    addRole(
      "Product Trio",
      "The design-product-engineering loop needs one reliable decision window instead of repeated status syncs.",
    );
  }

  if (contains(context, ["support", "operations", "customer", "onboarding"])) {
    addRole(
      "Support Lead",
      "Reactive work needs a clear lane or proactive fixes will keep slipping to next week.",
    );
  }

  if (contains(context, ["creative", "studio", "client", "review"])) {
    addRole(
      "Creative Director",
      "Feedback needs sharper boundaries so the team can protect craft quality and finish work cleanly.",
    );
  }

  addRole(
    "Team Lead",
    "The new rhythm has to feel calmer and easier to uphold, not just more controlled on paper.",
  );
  addRole(
    "Operator",
    "Escalations and handoffs need a home so they stop bleeding into every block of the week.",
  );
  addRole(
    "Executive Sponsor",
    "Leadership needs visibility without asking the team to generate another reporting ritual.",
  );
  addRole(
    "Individual Contributor",
    "Protected focus only works if urgent work has a defined exception path.",
  );

  return roles.slice(0, 4);
};

const buildRitualSwaps = (request: OrbitRequest, context: string) => {
  const swaps = [
    "Replace one recurring status meeting with an async checkpoint that closes before the live decision window.",
    "Create a named escalation lane with a service-level expectation so the rest of the calendar stops pretending everything is urgent.",
    "Protect one recurring deep-work block on Tuesday or Thursday and treat it as harder to break than a normal meeting.",
    "End Friday with a 20-minute orbit review that captures drag, decisions, and one ritual to keep or remove next week.",
  ];

  if (request.timezones !== "single") {
    swaps[0] =
      "Move updates into an async brief that closes before the overlap window so teammates in different timezones only join live for actual decisions.";
  }

  if (contains(context, ["client", "creative", "feedback", "review"])) {
    swaps[2] =
      "Batch review into one deliberate window and stop accepting live feedback requests outside that boundary unless the work is genuinely blocked.";
  }

  if (contains(context, ["support", "operations", "onboarding"])) {
    swaps[1] =
      "Introduce one visible triage lane for urgent issues so systems work and root-cause fixes stop being interrupted all week.";
  }

  return swaps;
};

const buildOperatingPrinciples = (request: OrbitRequest) => [
  "Live meetings exist to decide, unblock, or repair trust. Everything else should prefer async by default.",
  `The team should protect at least ${
    request.meetingLoad === "severe" ? "two" : "one"
  } non-negotiable focus block${request.meetingLoad === "severe" ? "s" : ""} every week.`,
  "Escalations need a named lane, an owner, and a stopping rule so urgency does not colonize the whole rhythm.",
];

const buildWeeklyOrbit = (request: OrbitRequest, context: string): OrbitDay[] => [
  {
    day: "Monday",
    theme: "Narrow the week",
    primaryFocus:
      "Run one short orbit sync, confirm the top priorities, and close any ambiguity about ownership before execution starts.",
    collaborationWindow:
      request.timezones === "global"
        ? "Keep live time inside the main overlap window and publish the recap immediately afterward."
        : "Use one live planning window, then close Slack-heavy coordination for the rest of the day.",
    asyncWindow: "Publish the weekly brief, owners, and decision queue before end of day.",
    risk: "If Monday expands into broad reporting, the whole week inherits its noise floor.",
  },
  {
    day: "Tuesday",
    theme: "Protect execution",
    primaryFocus:
      "Treat Tuesday as the hardest day to interrupt and reserve it for delivery, systems work, and problem-solving.",
    collaborationWindow:
      request.urgency === "high"
        ? "Keep one contained escalation slot instead of allowing ad hoc interruptions."
        : "Limit live collaboration to blockers that truly cannot wait for Wednesday.",
    asyncWindow: "Collect questions and tradeoffs that need the midweek decision window.",
    risk: contains(context, ["support", "operations", "reactive"])
      ? "Escalations will try to colonize Tuesday first."
      : "Ad hoc coordination can quietly erase the best focus day of the week.",
  },
  {
    day: "Wednesday",
    theme: "Make decisions",
    primaryFocus:
      "Use one deliberate decision window for cross-functional issues, approvals, and tradeoff calls.",
    collaborationWindow:
      request.timezones === "global"
        ? "Keep the overlap window tight and require pre-reads so live time is for decisions only."
        : "Run one compact decision forum with a published agenda and explicit owners.",
    asyncWindow: "Record decisions, follow-ups, and what does not need another meeting.",
    risk: "If unresolved threads arrive unprepared, Wednesday turns into backlog disguised as coordination.",
  },
  {
    day: "Thursday",
    theme: "Return to flow",
    primaryFocus:
      "Push execution forward with smaller review loops, limited stakeholder touchpoints, and clear handoffs.",
    collaborationWindow:
      contains(context, ["creative", "client", "review"])
        ? "Batch review into one clear window instead of scattered feedback pings."
        : "Use short handoff checks only where work crosses teams.",
    asyncWindow: "Close open loops early enough that Friday stays lighter and more reflective.",
    risk:
      request.timezones === "global"
        ? "Timezone lag can create false urgency if handoff notes are not explicit."
        : "Context switching is the biggest threat to momentum here.",
  },
  {
    day: "Friday",
    theme: "Review and recover",
    primaryFocus:
      "Close loops, capture learning, and leave the team with less ambiguity than it started with.",
    collaborationWindow:
      "Run a short orbit review focused on drag removed, decisions made, and changes to keep next week.",
    asyncWindow: "Publish a lightweight recap so Monday starts with continuity instead of residue.",
    risk: "If Friday turns into reporting theatre, recovery disappears and next week inherits the same drag.",
  },
];

const buildRolloutPlan = (request: OrbitRequest): RolloutStep[] => {
  const finalWindow =
    request.horizon === "14"
      ? "Day 14"
      : request.horizon === "30"
        ? "Day 30"
        : "Day 90";

  return [
    {
      window: "Week 1",
      action:
        "Remove or shorten one low-value recurring meeting, define the escalation lane, and publish the weekly orbit in writing.",
      owner: "Team Lead",
      successSignal: "Everyone can name the new decision window and the new place urgent work should go.",
    },
    {
      window: "Week 2",
      action:
        "Start using async pre-reads before the live decision forum and protect the first non-negotiable focus block.",
      owner: "Operator",
      successSignal: "At least one meeting is replaced by an async artifact and Tuesday stays mostly intact.",
    },
    {
      window: "Weeks 3-4",
      action:
        "Measure meeting load, decision turnaround, and interruption patterns; then tighten handoff rules where drag remains.",
      owner: "Executive Sponsor",
      successSignal: "The team sees fewer surprise syncs and can point to where work now moves faster.",
    },
    {
      window: finalWindow,
      action:
        "Run an orbit review against the success metrics and decide which rituals become the new default.",
      owner: "Whole Team",
      successSignal: "The redesigned rhythm feels easier to sustain than the one it replaced.",
    },
  ];
};

const buildSuccessMetrics = (request: OrbitRequest): SuccessMetric[] => [
  {
    name: "Meeting Hours Per Person",
    target:
      request.meetingLoad === "severe"
        ? "Reduce by 30% in the first month"
        : "Reduce by 15-20% without slowing decisions",
    whyItMatters: "This measures whether the redesign is creating real space instead of just renaming meetings.",
  },
  {
    name: "Protected Focus Blocks",
    target:
      request.meetingLoad === "light"
        ? "Maintain 1 high-quality protected block per week"
        : "Land 2 protected blocks per person each week",
    whyItMatters: "Teams feel the benefit of a new rhythm when they can predict time to actually do the work.",
  },
  {
    name: "Decision Turnaround",
    target:
      request.timezones === "global"
        ? "Close priority decisions within 48 hours with written owners"
        : "Close priority decisions within 24 hours with written owners",
    whyItMatters: "Faster, cleaner decisions prevent coordination from turning into delay.",
  },
  {
    name: "Escalation Containment",
    target:
      request.urgency === "high"
        ? "Handle 80% of urgent issues inside the defined lane"
        : "Keep urgent work from interrupting protected blocks more than once per week",
    whyItMatters: "This is the clearest signal that urgency is no longer colonizing the whole week.",
  },
];

const buildQuickWins = (request: OrbitRequest) => [
  "Name the weekly decision window and publish it where the team already works.",
  "Replace the noisiest recurring status meeting with a written checkpoint this week.",
  request.timezones === "global"
    ? "Define the overlap hours that are truly protected for live decisions."
    : "Mark one protected focus block on the calendar before the week begins.",
];

const buildCheckInQuestions = (request: OrbitRequest) => [
  "Which ritual protected the most focus this week, and which one stole it back?",
  "Where did a decision wait too long for the room it thought it needed?",
  request.urgency === "high"
    ? "Did urgent work stay inside the escalation lane, or did it spill back into the full calendar?"
    : "Which interruptions were legitimate exceptions, and which ones revealed a weak boundary?",
];

export const validateOrbitRequest = (body: Partial<OrbitRequest>) => {
  const scenarioName = body.scenarioName?.trim() ?? "";
  const team = body.team?.trim() ?? "";
  const currentRhythm = body.currentRhythm?.trim() ?? "";
  const drag = body.drag?.trim() ?? "";
  const goal = body.goal?.trim() ?? "";

  if (!team || !currentRhythm || !drag || !goal) {
    return {
      error: "Team, current rhythm, hidden drag, and desired outcome are required to generate an orbit.",
    };
  }

  const request: OrbitRequest = {
    scenarioName,
    team,
    currentRhythm,
    drag,
    goal,
    horizon: withFallback(body.horizon, horizonValues, "30"),
    teamSize: withFallback(body.teamSize, teamSizeValues, "6-15"),
    timezones: withFallback(body.timezones, timezoneValues, "regional"),
    meetingLoad: withFallback(body.meetingLoad, meetingLoadValues, "moderate"),
    urgency: withFallback(body.urgency, urgencyValues, "mixed"),
    asyncMaturity: withFallback(body.asyncMaturity, asyncMaturityValues, "medium"),
  };

  return { request };
};

export const generateOrbitPlan = (request: OrbitRequest): OrbitResult => {
  const context = `${request.team} ${request.currentRhythm} ${request.drag} ${request.goal}`.toLowerCase();
  const metrics = buildMetrics(request, context);
  const syncScore = average(metrics.map((metric) => metric.score));
  const weakestMetric = [...metrics].sort((left, right) => left.score - right.score)[0];

  const summaryLens =
    weakestMetric.label === "Focus Protection"
      ? "protecting execution time from constant coordination"
      : weakestMetric.label === "Decision Clarity"
        ? "making decisions in a tighter, more predictable rhythm"
        : weakestMetric.label === "Handoff Health"
          ? "cleaning up ownership boundaries and transitions"
          : "containing pressure so the team can recover and stay proactive";

  return {
    syncScore,
    recommendedOrbitName: buildOrbitName(request, context),
    headline: buildHeadline(weakestMetric, context),
    summary: `OrbitWeave predicts that ${request.team.toLowerCase()} will respond best to a weekly redesign centered on ${summaryLens}. The goal is not to remove collaboration, but to give it a shape the team can trust, repeat, and improve without burning out.`,
    stance:
      syncScore >= 80
        ? "This team can move fast if it keeps one clean decision window and protects the focus time around it."
        : syncScore >= 68
          ? "The rhythm is recoverable, but it needs one real redesign instead of another patch."
          : "Do not scale the current week. Rebuild the ritual structure before adding more pressure to it.",
    metrics,
    breakpoints: buildBreakpoints(request, context, metrics),
    ritualSwaps: buildRitualSwaps(request, context),
    operatingPrinciples: buildOperatingPrinciples(request),
    roles: buildRoles(context),
    weeklyOrbit: buildWeeklyOrbit(request, context),
    rolloutPlan: buildRolloutPlan(request),
    successMetrics: buildSuccessMetrics(request),
    quickWins: buildQuickWins(request),
    checkInQuestions: buildCheckInQuestions(request),
    generatedAt: new Date().toISOString(),
  };
};
