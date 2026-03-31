import Image from "next/image";
import Link from "next/link";

import { OrbitLab } from "@/components/orbit-lab";
import {
  capabilities,
  founderProfile,
  metrics,
  orbitLoop,
  testimonials,
  tracks,
} from "@/data/site-content";

import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className="eyebrow">AI Operating Design</p>
          <h1>Design the rhythm your company has to live inside next week.</h1>
          <p>
            OrbitWeave is an AI operating-design product for teams drowning in meetings, blurry
            handoffs, and energy collapse. It rewires the week itself instead of merely summarizing
            what went wrong inside it, then turns the redesign into a shareable operating brief.
          </p>

          <div className={styles.heroActions}>
            <Link href="/demo" className="solidButton">
              Open Orbit Lab
            </Link>
            <Link href="#capabilities" className="ghostButton">
              See What It Maps
            </Link>
          </div>

          <div className={styles.metricGrid}>
            {metrics.map((metric) => (
              <article key={metric.label}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </article>
            ))}
          </div>
        </div>

        <aside className={styles.heroBoard}>
          <div className={styles.boardHeader}>
            <span>Weekly Orbit</span>
            <span className={styles.boardBadge}>calibrated</span>
          </div>

          <div className={styles.orbitRows}>
            <div>
              <span>Mon</span>
              <div className={styles.barTrack}>
                <i style={{ width: "76%" }} />
              </div>
              <small>Alignment only</small>
            </div>
            <div>
              <span>Tue</span>
              <div className={styles.barTrack}>
                <i style={{ width: "38%" }} />
              </div>
              <small>Deep work protected</small>
            </div>
            <div>
              <span>Wed</span>
              <div className={styles.barTrack}>
                <i style={{ width: "58%" }} />
              </div>
              <small>Decision window</small>
            </div>
            <div>
              <span>Thu</span>
              <div className={styles.barTrack}>
                <i style={{ width: "44%" }} />
              </div>
              <small>Execution flow</small>
            </div>
            <div>
              <span>Fri</span>
              <div className={styles.barTrack}>
                <i style={{ width: "32%" }} />
              </div>
              <small>Recovery and review</small>
            </div>
          </div>

          <div className={styles.boardCallout}>
            <span className={styles.calloutLabel}>Current signal</span>
            <strong>Tuesday is where focus collapses.</strong>
            <p>Move cross-functional review to Wednesday and convert Tuesday into a protected build block.</p>
          </div>
        </aside>
      </section>

      <section className={styles.ribbon}>
        <span>meeting gravity</span>
        <span>handoff drag</span>
        <span>deep work protection</span>
        <span>ritual redesign</span>
      </section>

      <section className={styles.section} id="capabilities">
        <div className={styles.sectionIntro}>
          <p className="eyebrow">Core Capabilities</p>
          <h2>It redesigns the week, not just the status update.</h2>
        </div>

        <div className={styles.cardGrid}>
          {capabilities.map((capability, index) => (
            <article key={capability.title} className={styles.card}>
              <span className={styles.cardIndex}>0{index + 1}</span>
              <h3>{capability.title}</h3>
              <p>{capability.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.tracksSection}>
        <div className={styles.sectionIntro}>
          <p className="eyebrow">Where It Fits</p>
          <h2>Three kinds of teams that would feel this product immediately.</h2>
        </div>

        <div className={styles.trackGrid}>
          {tracks.map((track) => (
            <article key={track.title} className={styles.trackCard}>
              <h3>{track.title}</h3>
              <p>{track.description}</p>
            </article>
          ))}
        </div>

        <div className={styles.loopPanel}>
          <div className={styles.sectionIntro}>
            <p className="eyebrow">How It Works</p>
            <h2>Read the week. Rebuild the week. Test the week.</h2>
          </div>

          <div className={styles.loopGrid}>
            {orbitLoop.map((item) => (
              <article key={item.step} className={styles.loopCard}>
                <h3>{item.step}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.labSection}>
        <OrbitLab />
      </section>

      <section className={styles.testimonialSection}>
        <div className={styles.sectionIntro}>
          <p className="eyebrow">Why It Sticks</p>
          <h2>A strange startup idea, but one with immediate operational gravity.</h2>
        </div>

        <div className={styles.testimonialGrid}>
          {testimonials.map((item) => (
            <article key={item.name} className={styles.testimonialCard}>
              <p>{item.quote}</p>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.founderSection}>
        <div className={styles.founderVisual}>
          <div className={styles.founderImageFrame}>
            <Image
              src={founderProfile.image}
              alt={`${founderProfile.name}, ${founderProfile.role}`}
              width={800}
              height={800}
              className={styles.founderImage}
            />
          </div>
          <div className={styles.founderBadge}>
            <span>Founder Spotlight</span>
            <strong>{founderProfile.role}</strong>
          </div>
        </div>

        <div className={styles.founderCopy}>
          <p className="eyebrow">Founder</p>
          <h2>{founderProfile.name}</h2>
          <div className={styles.founderMeta}>
            <strong>{founderProfile.name}</strong>
            <span>{founderProfile.role}</span>
          </div>
          <p>{founderProfile.summary}</p>
          <p>{founderProfile.detail}</p>

          <div className={styles.founderTags}>
            {founderProfile.focusAreas.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.cta}>
        <div>
          <p className="eyebrow">Try The MVP</p>
          <h2>Generate a weekly operating redesign, save it, and share the brief with your team.</h2>
        </div>
        <Link href="/demo" className="solidButton">
          Launch Orbit Studio
        </Link>
      </section>
    </main>
  );
}
