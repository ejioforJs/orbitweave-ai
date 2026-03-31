import { OrbitLab } from "@/components/orbit-lab";
import { artifacts, demoTemplates } from "@/data/site-content";

import styles from "./page.module.css";

export default function DemoPage() {
  return (
    <main className={styles.page}>
      <section className={styles.intro}>
        <div className={styles.copy}>
          <p className="eyebrow">Orbit Studio</p>
          <h1>Model the team week before you ask real people to live inside it.</h1>
          <p>
            This is the OrbitWeave MVP: a structured intake, an operating-health scorecard, a
            weekly redesign, rollout steps, and saved briefs you can reuse with your team. Start
            from a template or bring your own team rhythm.
          </p>
        </div>

        <div className={styles.templateList}>
          {demoTemplates.map((template) => (
            <article key={template.templateName}>
              <span>{template.templateName}</span>
              <p>{template.team}</p>
            </article>
          ))}
        </div>
      </section>

      <OrbitLab variant="full" />

      <section className={styles.artifactSection}>
        <div className={styles.copy}>
          <p className="eyebrow">What Comes Back</p>
          <h2>The output is designed like an operating artifact, not a vague chatbot reply.</h2>
        </div>

        <div className={styles.artifactGrid}>
          {artifacts.map((artifact) => (
            <article key={artifact.title} className={styles.artifactCard}>
              <h3>{artifact.title}</h3>
              <p>{artifact.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
