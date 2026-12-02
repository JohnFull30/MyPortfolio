import BetaInterestForm, { scrollToBetaInterest } from "../components/BetaInterestForm";
import ProductNav from "../components/ProductNav";
import PreviewPanel from "../components/PreviewPanel";
import StepCard from "../components/StepCard";

import {
  habitSquaresFeatures,
} from "../constants/habitsquares";

function HabitSquaresPage() {
  const PUBLIC = process.env.PUBLIC_URL;

  return (
    <main className="product-page beta-signup-page">
      <ProductNav onJoinBeta={scrollToBetaInterest} />

      <section className="product-hero">
        <div className="product-hero-copy">
          <p className="eyebrow">iOS habit tracker</p>
          <h1>HabitSquares</h1>
          <p className="product-subtitle">
            A visual habit tracker powered by Apple Reminders.
          </p>
          <p className="product-description">
            Track habits with GitHub-style heatmaps. Link multiple reminders to
            each habit and see your day turn green only when the required
            reminders are complete.
          </p>

          <div className="product-actions">
            <button type="button" className="primary-button" onClick={scrollToBetaInterest}>Join the Beta</button>
            <button type="button" className="secondary-button" onClick={() => document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" })}>
              Explore the app
            </button>
            <a href="#/projects/habitsquares/privacy" className="text-button">
              Privacy Policy
            </a>
          </div>
        </div>

        <figure className="app-screenshot">
          <img src={`${PUBLIC}/habitsquares-app.png`} alt="HabitSquares showing habit heatmaps and the Add Habit button." />
          <figcaption>In the app · Your habits at a glance</figcaption>
        </figure>
      </section>

      <section id="demo" className="product-section">
        <div className="section-heading">
          <p className="eyebrow">Preview</p>
          <h2>See your habits take shape.</h2>
          <p>
            Your habits and the reminders behind them.
          </p>
        </div>

        <div className="screenshot-grid">
          <PreviewPanel
            image={`${PUBLIC}/habitsquares-app.png`}
            title="Habit heatmap"
            description="See each habit as a simple progress card with clear daily completion."
          />
          <PreviewPanel
            image={`${PUBLIC}/habitsquares-widgets.png`}
            title="Home Screen widgets"
            description="Keep habit progress visible from the Home Screen."
          />
        </div>
      </section>

      <section className="product-section split-section">
        <div>
          <p className="eyebrow">How it works</p>
          <h2>Progress turns green when the required reminders are done.</h2>
          <p>
            HabitSquares connects your habits to the reminder system already
            built into iOS, then translates completion into an easy-to-read
            heatmap.
          </p>
        </div>

        <div className="steps-list">
          <StepCard number="01" title="Create a habit" />
          <StepCard number="02" title="Link Apple Reminders" />
          <StepCard number="03" title="Complete the required reminders" />
          <StepCard number="04" title="Watch the day turn green" />
        </div>
      </section>


      <section className="product-section">
        <div className="section-heading">
          <p className="eyebrow">Features</p>
          <h2>Small details for everyday progress.</h2>
        </div>

        <div className="feature-grid">
          {habitSquaresFeatures.map((feature) => (
            <div className="feature-card" key={feature}>
              <span className="feature-dot" />
              <p>{feature}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="product-section privacy-band">
        <div>
          <p className="eyebrow">Privacy-first</p>
          <h2>No accounts. No ads. No tracking.</h2>
        </div>

        <div className="privacy-points">
          <p>
            HabitSquares is local-first. Habit and reminder data stays on the
            device unless future iCloud sync is added.
          </p>
          <p>
            Apple Reminders access is permission-based and only used to
            calculate habit completion.
          </p>
          <p>
            Widgets use a small local App Group snapshot to show habit status.
            Future sync would use Apple CloudKit, not a custom backend.
          </p>
        </div>
      </section>

      <BetaInterestForm appId="habitsquares" />

      <section className="product-cta">
        <p className="eyebrow">Help &amp; privacy</p>
        <h2>Questions about HabitSquares?</h2>
        <p>
          Find help or read how HabitSquares handles your data.
        </p>

        <div className="product-actions centered">
          <a
            href="#/projects/habitsquares/support"
            className="secondary-button"
          >
            Support
          </a>
          <a href="#/projects/habitsquares/privacy" className="text-button">
            Privacy Policy
          </a>
        </div>
      </section>
    </main>
  );
}

export default HabitSquaresPage;
