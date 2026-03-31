"use client";

import {
  startTransition,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { demoTemplates } from "@/data/site-content";
import type { DemoTemplate } from "@/data/site-content";
import type { OrbitRequest, OrbitResult, SavedOrbit } from "@/lib/orbit-types";

import styles from "./orbit-lab.module.css";

type LabVariant = "compact" | "full";

const savedOrbitsKey = "orbitweave:saved-orbits";

const defaultState: OrbitRequest = toRequest(demoTemplates[0]);

const teamSizeOptions = [
  { value: "1-5", label: "1-5 people" },
  { value: "6-15", label: "6-15 people" },
  { value: "16-40", label: "16-40 people" },
  { value: "41+", label: "41+ people" },
] as const;

const timezoneOptions = [
  { value: "single", label: "Single timezone" },
  { value: "regional", label: "A few nearby timezones" },
  { value: "global", label: "Global overlap only" },
] as const;

const meetingLoadOptions = [
  { value: "light", label: "Light" },
  { value: "moderate", label: "Moderate" },
  { value: "heavy", label: "Heavy" },
  { value: "severe", label: "Severe" },
] as const;

const urgencyOptions = [
  { value: "stable", label: "Mostly stable" },
  { value: "mixed", label: "Some urgency" },
  { value: "high", label: "Constant pressure" },
] as const;

const asyncOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

function toRequest(template: DemoTemplate): OrbitRequest {
  return {
    scenarioName: template.scenarioName,
    team: template.team,
    currentRhythm: template.currentRhythm,
    drag: template.drag,
    goal: template.goal,
    horizon: template.horizon,
    teamSize: template.teamSize,
    timezones: template.timezones,
    meetingLoad: template.meetingLoad,
    urgency: template.urgency,
    asyncMaturity: template.asyncMaturity,
  };
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function createBrief(request: OrbitRequest, result: OrbitResult) {
  const metricLines = result.metrics
    .map((metric) => `- ${metric.label}: ${metric.score}/100. ${metric.insight}`)
    .join("\n");
  const breakpointLines = result.breakpoints
    .map((item) => `- ${item.title} (${item.severity}): ${item.detail}`)
    .join("\n");
  const swapLines = result.ritualSwaps.map((item) => `- ${item}`).join("\n");
  const rolloutLines = result.rolloutPlan
    .map(
      (step) =>
        `- ${step.window}: ${step.action} Owner: ${step.owner}. Success signal: ${step.successSignal}`,
    )
    .join("\n");
  const successLines = result.successMetrics
    .map((metric) => `- ${metric.name}: ${metric.target}. ${metric.whyItMatters}`)
    .join("\n");

  return `# ${result.recommendedOrbitName}

Generated ${formatDate(result.generatedAt)}

## Context
- Scenario: ${request.scenarioName?.trim() || "Untitled orbit"}
- Team: ${request.team}
- Goal: ${request.goal}
- Horizon: ${request.horizon} days

## Summary
${result.headline}

${result.summary}

${result.stance}

## Scorecard
- Sync score: ${result.syncScore}/100
${metricLines}

## Overload Zones
${breakpointLines}

## Ritual Swaps
${swapLines}

## Rollout Plan
${rolloutLines}

## Success Metrics
${successLines}
`;
}

export function OrbitLab({ variant = "compact" }: { variant?: LabVariant }) {
  const [formState, setFormState] = useState<OrbitRequest>(defaultState);
  const [result, setResult] = useState<OrbitResult | null>(null);
  const [savedOrbits, setSavedOrbits] = useState<SavedOrbit[]>([]);
  const [error, setError] = useState("");
  const [saveFeedback, setSaveFeedback] = useState("");
  const [shareFeedback, setShareFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    try {
      const storedValue = window.localStorage.getItem(savedOrbitsKey);

      if (!storedValue) {
        return;
      }

      const parsed = JSON.parse(storedValue) as SavedOrbit[];
      setSavedOrbits(parsed);
    } catch {
      setSavedOrbits([]);
    }
  }, []);

  const persistSavedOrbits = (nextValue: SavedOrbit[]) => {
    setSavedOrbits(nextValue);
    window.localStorage.setItem(savedOrbitsKey, JSON.stringify(nextValue));
  };

  const applyTemplate = (index: number) => {
    const template = demoTemplates[index];

    startTransition(() => {
      setFormState(toRequest(template));
      setResult(null);
      setError("");
      setSaveFeedback("");
      setShareFeedback("");
    });
  };

  const loadSavedOrbit = (savedOrbit: SavedOrbit) => {
    startTransition(() => {
      setFormState(savedOrbit.request);
      setResult(savedOrbit.result);
      setError("");
      setSaveFeedback(`Loaded ${savedOrbit.request.scenarioName || savedOrbit.result.recommendedOrbitName}.`);
      setShareFeedback("");
    });
  };

  const deleteSavedOrbit = (id: string) => {
    const nextValue = savedOrbits.filter((savedOrbit) => savedOrbit.id !== id);
    persistSavedOrbits(nextValue);
  };

  const handleChange =
    (field: keyof OrbitRequest) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const value = event.target.value;

      setFormState((current) => ({
        ...current,
        [field]: value,
      }) as OrbitRequest);
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSaveFeedback("");
    setShareFeedback("");

    try {
      const response = await fetch("/api/orbit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const payload = (await response.json()) as OrbitResult | { error: string };

      if (!response.ok) {
        throw new Error("error" in payload ? payload.error : "OrbitWeave could not generate a weekly orbit.");
      }

      setResult(payload as OrbitResult);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong while generating the operating orbit.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveOrbit = () => {
    if (!result) {
      return;
    }

    const savedOrbit: SavedOrbit = {
      id: `${Date.now()}`,
      savedAt: new Date().toISOString(),
      request: formState,
      result,
    };

    const deduped = savedOrbits.filter(
      (item) =>
        item.request.scenarioName !== savedOrbit.request.scenarioName ||
        item.result.recommendedOrbitName !== savedOrbit.result.recommendedOrbitName,
    );

    const nextValue = [savedOrbit, ...deduped].slice(0, 6);
    persistSavedOrbits(nextValue);
    setSaveFeedback(`Saved ${formState.scenarioName?.trim() || result.recommendedOrbitName}.`);
  };

  const handleCopyBrief = async () => {
    if (!result) {
      return;
    }

    try {
      await navigator.clipboard.writeText(createBrief(formState, result));
      setShareFeedback("Copied the orbit brief to your clipboard.");
    } catch {
      setShareFeedback("Clipboard access was unavailable, so the brief could not be copied.");
    }
  };

  const handleDownloadBrief = () => {
    if (!result) {
      return;
    }

    const blob = new Blob([createBrief(formState, result)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `${(formState.scenarioName || result.recommendedOrbitName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "orbitweave-brief"}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setShareFeedback("Downloaded the orbit brief as Markdown.");
  };

  return (
    <section className={`${styles.shell} ${variant === "full" ? styles.full : styles.compact}`}>
      <div className={styles.heading}>
        <div>
          <p className="eyebrow">AI Rhythm Engine</p>
          <h2>Design a team operating system you can actually ship</h2>
        </div>
        <p>
          Capture how the team works today, score the weak spots, and generate a weekly orbit with
          rollout steps, success metrics, and a saved brief you can share internally.
        </p>
      </div>

      {variant === "full" ? (
        <div className={styles.templates}>
          {demoTemplates.map((template, index) => (
            <button
              key={template.templateName}
              type="button"
              className={styles.templateButton}
              onClick={() => applyTemplate(index)}
            >
              <span>{template.templateName}</span>
              <small>{template.goal}</small>
            </button>
          ))}
        </div>
      ) : null}

      <div className={styles.workspace}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formBlock}>
            <label className={styles.field}>
              <span>Scenario Name</span>
              <input
                type="text"
                value={formState.scenarioName ?? ""}
                onChange={handleChange("scenarioName")}
                placeholder="Name this orbit so it can be saved later"
              />
            </label>

            <label className={styles.field}>
              <span>Team Shape</span>
              <input
                type="text"
                value={formState.team}
                onChange={handleChange("team")}
                placeholder="Who lives inside this weekly rhythm?"
                required
              />
            </label>
          </div>

          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Team Size</span>
              <select value={formState.teamSize} onChange={handleChange("teamSize")}>
                {teamSizeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>Timezone Spread</span>
              <select value={formState.timezones} onChange={handleChange("timezones")}>
                {timezoneOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>Meeting Load</span>
              <select value={formState.meetingLoad} onChange={handleChange("meetingLoad")}>
                {meetingLoadOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>Urgency Pressure</span>
              <select value={formState.urgency} onChange={handleChange("urgency")}>
                {urgencyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>Async Maturity</span>
              <select value={formState.asyncMaturity} onChange={handleChange("asyncMaturity")}>
                {asyncOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>Change Horizon</span>
              <select value={formState.horizon} onChange={handleChange("horizon")}>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
              </select>
            </label>
          </div>

          <label className={styles.field}>
            <span>Current Rhythm</span>
            <textarea
              rows={4}
              value={formState.currentRhythm}
              onChange={handleChange("currentRhythm")}
              placeholder="Describe the current meetings, syncs, and recurring rituals."
              required
            />
          </label>

          <label className={styles.field}>
            <span>Hidden Drag</span>
            <textarea
              rows={4}
              value={formState.drag}
              onChange={handleChange("drag")}
              placeholder="What tension, bottleneck, or energy leak keeps repeating?"
              required
            />
          </label>

          <label className={styles.field}>
            <span>Desired Outcome</span>
            <input
              type="text"
              value={formState.goal}
              onChange={handleChange("goal")}
              placeholder="What should the week feel like instead?"
              required
            />
          </label>

          <div className={styles.formActions}>
            <button className="solidButton" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Rebalancing Orbit..." : "Generate Orbit"}
            </button>
            <button className={styles.secondaryButton} type="button" onClick={() => applyTemplate(0)}>
              Load Sample
            </button>
          </div>

          {error ? <p className={styles.error}>{error}</p> : null}
        </form>

        <div className={styles.output} aria-live="polite">
          {result ? (
            <>
              <div className={styles.topRow}>
                <div className={styles.scoreCard}>
                  <span>sync score</span>
                  <strong>{result.syncScore}</strong>
                  <p>{result.stance}</p>
                </div>

                <div className={styles.storyCard}>
                  <div className={styles.storyHeader}>
                    <div>
                      <span className={styles.cardLabel}>recommended orbit</span>
                      <h3>{result.recommendedOrbitName}</h3>
                    </div>
                    <small>{formatDate(result.generatedAt)}</small>
                  </div>
                  <h4>{result.headline}</h4>
                  <p>{result.summary}</p>

                  <div className={styles.inlineActions}>
                    <button className={styles.secondaryButton} type="button" onClick={handleSaveOrbit}>
                      Save Run
                    </button>
                    <button className={styles.secondaryButton} type="button" onClick={handleCopyBrief}>
                      Copy Brief
                    </button>
                    <button
                      className={styles.secondaryButton}
                      type="button"
                      onClick={handleDownloadBrief}
                    >
                      Download Markdown
                    </button>
                  </div>

                  {saveFeedback ? <p className={styles.feedback}>{saveFeedback}</p> : null}
                  {shareFeedback ? <p className={styles.feedback}>{shareFeedback}</p> : null}
                </div>
              </div>

              <div className={styles.metricsGrid}>
                {result.metrics.map((metric) => (
                  <article key={metric.label} className={styles.metricCard}>
                    <span>{metric.label}</span>
                    <strong>{metric.score}</strong>
                    <p>{metric.insight}</p>
                  </article>
                ))}
              </div>

              <div className={styles.duo}>
                <article className={styles.detailCard}>
                  <span className={styles.cardLabel}>Overload Zones</span>
                  <ul>
                    {result.breakpoints.map((item) => (
                      <li key={item.title}>
                        <div className={styles.rowLabel}>
                          <strong>{item.title}</strong>
                          <small>{item.severity}</small>
                        </div>
                        <p>{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                </article>

                <article className={styles.detailCard}>
                  <span className={styles.cardLabel}>Roles In Orbit</span>
                  <ul>
                    {result.roles.map((role) => (
                      <li key={role.role}>
                        <strong>{role.role}</strong>
                        <p>{role.concern}</p>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>

              <div className={styles.duo}>
                <article className={styles.detailCard}>
                  <span className={styles.cardLabel}>Ritual Swaps</span>
                  <ul>
                    {result.ritualSwaps.map((swap) => (
                      <li key={swap}>{swap}</li>
                    ))}
                  </ul>
                </article>

                <article className={styles.detailCard}>
                  <span className={styles.cardLabel}>Operating Principles</span>
                  <ul>
                    {result.operatingPrinciples.map((principle) => (
                      <li key={principle}>{principle}</li>
                    ))}
                  </ul>
                </article>
              </div>

              <article className={styles.timelineCard}>
                <span className={styles.cardLabel}>Weekly Orbit</span>
                <div className={styles.timeline}>
                  {result.weeklyOrbit.map((day) => (
                    <section key={day.day} className={styles.timelineItem}>
                      <div className={styles.timelineHeader}>
                        <strong>{day.day}</strong>
                        <small>{day.theme}</small>
                      </div>
                      <p>{day.primaryFocus}</p>
                      <p>
                        <strong>Live window:</strong> {day.collaborationWindow}
                      </p>
                      <p>
                        <strong>Async move:</strong> {day.asyncWindow}
                      </p>
                      <small>{day.risk}</small>
                    </section>
                  ))}
                </div>
              </article>

              <div className={styles.duo}>
                <article className={styles.detailCard}>
                  <span className={styles.cardLabel}>Rollout Plan</span>
                  <ul>
                    {result.rolloutPlan.map((step) => (
                      <li key={step.window}>
                        <strong>{step.window}</strong>
                        <p>{step.action}</p>
                        <small>
                          {step.owner} owns this. Success looks like {step.successSignal}
                        </small>
                      </li>
                    ))}
                  </ul>
                </article>

                <article className={styles.detailCard}>
                  <span className={styles.cardLabel}>Success Metrics</span>
                  <ul>
                    {result.successMetrics.map((metric) => (
                      <li key={metric.name}>
                        <strong>{metric.name}</strong>
                        <p>{metric.target}</p>
                        <small>{metric.whyItMatters}</small>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>

              <div className={styles.duo}>
                <article className={styles.detailCard}>
                  <span className={styles.cardLabel}>Quick Wins</span>
                  <ul>
                    {result.quickWins.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>

                <article className={styles.detailCard}>
                  <span className={styles.cardLabel}>Orbit Review Questions</span>
                  <ul>
                    {result.checkInQuestions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ul>
                </article>
              </div>
            </>
          ) : (
            <div className={styles.emptyState}>
              <span className={styles.cardLabel}>Preview</span>
              <h3>Your redesigned weekly orbit appears here.</h3>
              <p>
                The MVP now returns a scorecard, overload zones, a weekly operating map, rollout
                steps, and a saved brief you can reuse with your team.
              </p>
            </div>
          )}

          {savedOrbits.length ? (
            <aside className={styles.savedSection}>
              <div className={styles.savedHeader}>
                <div>
                  <span className={styles.cardLabel}>Saved Runs</span>
                  <h3>Reusable orbit briefs</h3>
                </div>
                <small>Stored locally in this browser.</small>
              </div>

              <div className={styles.savedGrid}>
                {savedOrbits.map((savedOrbit) => (
                  <article key={savedOrbit.id} className={styles.savedCard}>
                    <div>
                      <strong>
                        {savedOrbit.request.scenarioName || savedOrbit.result.recommendedOrbitName}
                      </strong>
                      <p>{savedOrbit.request.goal}</p>
                      <small>{formatDate(savedOrbit.savedAt)}</small>
                    </div>
                    <div className={styles.savedActions}>
                      <button
                        className={styles.secondaryButton}
                        type="button"
                        onClick={() => loadSavedOrbit(savedOrbit)}
                      >
                        Open
                      </button>
                      <button
                        className={styles.secondaryButton}
                        type="button"
                        onClick={() => deleteSavedOrbit(savedOrbit.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  );
}
