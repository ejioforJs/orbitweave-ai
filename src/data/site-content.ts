import type { OrbitRequest } from "@/lib/orbit-types";

export const metrics = [
  { value: "11 hrs", label: "meeting gravity removed in a typical week" },
  { value: "3 swaps", label: "ritual changes proposed per run" },
  { value: "5 days", label: "of team energy mapped in one orbit" },
];

export const capabilities = [
  {
    title: "Meeting Gravity Map",
    description:
      "OrbitWeave spots where recurring meetings eat decision time, attention, and deep-work momentum.",
  },
  {
    title: "Ritual Composer",
    description:
      "It replaces bloated rituals with tighter syncs, async moments, and decision checkpoints the team can actually sustain.",
  },
  {
    title: "Handoff Radar",
    description:
      "The system highlights which cross-team transitions create the most drag between product, operations, support, and leadership.",
  },
  {
    title: "Energy Forecast",
    description:
      "It predicts where a team week will collapse first when launches, incidents, or growth pressure start stacking.",
  },
];

export const tracks = [
  {
    title: "Distributed Product Teams",
    description:
      "Tame meeting sprawl, stop shipping in a fog, and keep design, product, and engineering in the same orbit.",
  },
  {
    title: "Support-Heavy Operations",
    description:
      "Protect proactive work by separating escalation time from problem-solving time before every day turns reactive.",
  },
  {
    title: "Creative And Strategy Studios",
    description:
      "Design a weekly rhythm that leaves space for deep craft without starving stakeholder visibility.",
  },
];

export const orbitLoop = [
  {
    step: "Read the current week",
    detail: "Feed in the team shape, the rhythm you have now, and the drag everyone feels but rarely names.",
  },
  {
    step: "Surface the gravity wells",
    detail: "OrbitWeave shows where alignment rituals have quietly become performance theatre.",
  },
  {
    step: "Swap the rituals",
    detail: "The engine proposes a tighter orbit with fewer interruptions and clearer handoff contracts.",
  },
  {
    step: "Run the week again",
    detail: "Leaders pressure-test the new cadence before asking the whole team to live inside it.",
  },
];

export const testimonials = [
  {
    quote:
      "We thought we had a communication problem. OrbitWeave showed us we really had a timing problem and a ritual problem.",
    name: "Lena Park",
    role: "COO, Field Current",
  },
  {
    quote:
      "The product was strange enough that investors remembered it, and practical enough that our team wanted to use it immediately.",
    name: "Ayo Martins",
    role: "Founder, Mesh North",
  },
];

export const founderProfile = {
  name: "Solomon James",
  role: "CTO",
  image: "/founder.png",
  summary:
    "OrbitWeave is being built around a simple operating belief: teams should not have to choose between speed, clarity, and a sustainable week.",
  detail:
    "The product turns meeting chaos, reactive work, and handoff drag into a designed operating rhythm leaders can actually run, test, and improve.",
  focusAreas: [
    "AI operating design",
    "Calmer team cadence",
    "Sharper decision flow",
  ],
};

export type DemoTemplate = OrbitRequest & {
  templateName: string;
};

export const demoTemplates: DemoTemplate[] = [
  {
    templateName: "Scale-Up Sprint",
    scenarioName: "Scale-Up Sprint",
    team: "A distributed product team across design, engineering, and operations",
    currentRhythm:
      "Standup every morning, roadmap review twice a week, scattered ad hoc syncs, and a Friday launch recap.",
    drag:
      "Decisions keep bouncing between meetings, deep work is fragmented, and support questions hijack afternoons.",
    goal: "Create a calmer week with fewer meetings and sharper decision moments.",
    horizon: "30",
    teamSize: "16-40",
    timezones: "regional",
    meetingLoad: "heavy",
    urgency: "mixed",
    asyncMaturity: "medium",
  },
  {
    templateName: "Support Shock",
    scenarioName: "Support Shock",
    team: "A customer support and operations team absorbing a new onboarding surge",
    currentRhythm:
      "Back-to-back service huddles, reactive Slack triage, and no protected planning block for recurring issues.",
    drag:
      "The team spends all week reacting, which means root-cause fixes keep slipping into next week.",
    goal: "Separate urgent response from systems work without making support slower.",
    horizon: "14",
    teamSize: "6-15",
    timezones: "single",
    meetingLoad: "severe",
    urgency: "high",
    asyncMaturity: "low",
  },
  {
    templateName: "Creative Studio Reset",
    scenarioName: "Creative Studio Reset",
    team: "A creative strategy studio juggling client reviews, production, and growth experiments",
    currentRhythm:
      "Client check-ins are spread across the week and internal review loops happen whenever someone panics.",
    drag:
      "Craft quality dips because focused work gets interrupted by feedback rituals with no real boundaries.",
    goal: "Protect deep creative blocks while still keeping clients informed.",
    horizon: "90",
    teamSize: "6-15",
    timezones: "regional",
    meetingLoad: "heavy",
    urgency: "mixed",
    asyncMaturity: "medium",
  },
];

export const artifacts = [
  {
    title: "Operating Scorecard",
    description: "A four-part health read on focus protection, decision clarity, handoff health, and team resilience.",
  },
  {
    title: "Overload Zones",
    description: "The specific pressure points where meetings, handoffs, or escalation patterns are most likely to bend the week out of shape.",
  },
  {
    title: "Rollout Plan",
    description: "A staged adoption sequence so the team can change its rhythm without creating a second layer of chaos.",
  },
  {
    title: "Shareable Orbit Brief",
    description: "A saved and exportable operating brief that can be reused, compared, and socialized with the team.",
  },
];
