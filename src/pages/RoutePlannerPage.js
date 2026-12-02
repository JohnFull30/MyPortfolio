import BetaInterestForm, { scrollToBetaInterest } from "../components/BetaInterestForm";
import ProductNav from "../components/ProductNav";
import StepCard from "../components/StepCard";

const PUBLIC = process.env.PUBLIC_URL;

export default function RoutePlannerPage() {
  return (
    <main className="product-page route-planner-page beta-signup-page">
      <ProductNav
        onJoinBeta={scrollToBetaInterest}
        logoLinkProps={{ href: "#/" }}
        links={[
          { href: "#/projects/routeplanner", label: "Route Planner" },
          { href: "#/projects/routeplanner/privacy", label: "Privacy" },
          { href: "#/projects/routeplanner/support", label: "Support" },
        ]}
      />

      <section className="product-hero">
        <div className="product-hero-copy">
          <p className="eyebrow">Multi-stop route planner · In development</p>
          <img
            className="route-planner-icon"
            src={`${PUBLIC}/routeplanner-icon.svg`}
            alt="Route Planner app icon"
            width="80"
            height="80"
          />
          <h1>Route Planner</h1>
          <p className="product-subtitle">
            Turn a day of stops into a route you can follow.
          </p>
          <p className="product-description">
            Bring the day’s jobs together, arrange the stops, see the route on
            a map, and open each destination in Maps when it’s time to go.
          </p>
          <div className="product-actions">
            <button type="button" className="primary-button" onClick={scrollToBetaInterest}>Join the Beta</button>
            <button type="button" className="secondary-button" onClick={() => document.getElementById("route-planner-how")?.scrollIntoView({ behavior: "smooth" })}>How it works</button>
            <a className="secondary-button" href="#/projects/routeplanner/support">
              Get support
            </a>
            <a className="secondary-button" href="#/projects/routeplanner/privacy">
              Privacy policy
            </a>
          </div>
        </div>
        <figure className="app-screenshot">
          <img src={`${PUBLIC}/routeplanner-icon.svg`} alt="Route Planner app icon" />
        </figure>
      </section>

      <section id="route-planner-how" className="product-section split-section route-planner-how">
        <div>
          <p className="eyebrow">Built for days in motion</p>
          <h2>See the plan before you start driving.</h2>
          <p>
            Route Planner keeps the job list and the day’s route together. Check
            the full sequence, choose how stops should be arranged, and keep
            navigation close at hand.
          </p>
        </div>
        <div className="steps-list">
          <StepCard number="01" title="Choose a day and add its job stops" />
          <StepCard number="02" title="Arrange stops and set an optional start and return" />
          <StepCard number="03" title="Review the route, then open a stop in Maps" />
        </div>
      </section>


      <section className="product-section route-planner-features">
        <div className="section-heading">
          <p className="eyebrow">The route at a glance</p>
          <h2>A practical view of the whole day.</h2>
          <p>
            Keep the important route details visible while you move from one
            destination to the next.
          </p>
        </div>
        <div className="feature-grid">
          {[
            "Plan multiple destinations for a selected day",
            "Arrange stops in the order that works for you",
            "See the route and stops together on a map",
            "Open a destination directly in Maps",
          ].map((feature) => (
            <div className="feature-card" key={feature}>
              <span className="feature-dot" aria-hidden="true" />
              <p>{feature}</p>
            </div>
          ))}
        </div>
      </section>

      <BetaInterestForm appId="routeplanner" />

      <section className="product-section route-planner-callout">
        <p className="eyebrow">In development</p>
        <h2>A clearer plan for the next stop.</h2>
        <p>
          Route Planner is being shaped around real multi-stop workdays. Release
          information will be added as the app moves forward.
        </p>
        <div className="product-actions">
          <a className="primary-button" href="#/projects/routeplanner/support">
            Contact support
          </a>
          <a className="secondary-button" href="#/projects/routeplanner/privacy">
            Privacy policy
          </a>
        </div>
      </section>
    </main>
  );
}
