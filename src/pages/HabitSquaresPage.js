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
            Your habit progress, right on your Home Screen.
          </p>
          <p className="product-description">
            Check your progress with a glance at your widgets, without opening
            the app. Link Apple Reminders to your habits and see completed days
            turn green.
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
          <img src={`${PUBLIC}/habitsquares-widgets.png`} alt="HabitSquares widgets on an iPhone Home Screen showing progress for Drink Water and Take A Walk." />
          <figcaption>On your iPhone · Progress without opening the app</figcaption>
        </figure>
      </section>

      <section id="demo" className="product-section">
        <div className="section-heading">
          <p className="eyebrow">Preview</p>
          <h2>A quick glance. Your progress is right there.</h2>
          <p>
            Spot your progress in the app and keep it visible on your Home Screen.
          </p>
        </div>

        <div className="screenshot-grid">
          <PreviewPanel
            image={`${PUBLIC}/habitsquares-widgets.png`}
            title="Check your widgets, keep your flow"
            description="See how your habits are going while you use your phone. Home Screen widgets keep the heatmaps visible without another trip into the app."
            alt="HabitSquares Home Screen widgets showing Drink Water and Take A Walk completion grids."
          />
          <PreviewPanel
            image={`${PUBLIC}/habitsquares-app.png`}
            title="See consistency at a glance"
            description="See completed days turn green, so you can spot steady routines and the days that need another try."
            alt="HabitSquares showing Take A Walk and Drink Water progress cards with green completed days."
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
