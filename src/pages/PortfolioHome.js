import PortfolioLogoLink from "../components/PortfolioLogoLink.js";

const apps = [
  {
    id: "routeplanner-card",
    name: "Route Planner",
    category: "For workdays on the road",
    status: "In development",
    description:
      "Bring the day’s jobs together, see your stops on a map, and open each destination in your navigation app.",
    image: "/routeplanner-icon.svg",
    imageAlt: "Route Planner app icon",
    href: "#/projects/routeplanner",
  },
  {
    id: "countdown-card",
    name: "Gender Reveal Countdown",
    category: "For sharing the big moment",
    status: "Available now",
    description:
      "Create a countdown for your celebration and give family and friends a fun way to follow along. Premium features are coming soon.",
    image: "/countdown.jpg",
    imageAlt: "Gender Reveal Countdown web app preview",
    href: "https://johnfull30.github.io/countdown/",
    linkLabel: "Open Countdown",
    external: true,
  },
  {
    id: "leaveontime-card",
    name: "Leave On Time",
    category: "For getting out the door",
    status: "In development",
    description:
      "Plan when to leave for Calendar appointments with driving estimates and a little room for the trip.",
    image: "/leaveontime-icon.png",
    imageAlt: "Leave On Time app icon",
    href: "#/projects/leaveontime",
  },
  {
    id: "habitsquares-card",
    name: "HabitSquares",
    category: "For everyday routines",
    status: "In development",
    description:
      "Connect Apple Reminders to visual habit tracking and see your progress build one day at a time.",
    image: "/habitsquares-icon.png",
    imageAlt: "HabitSquares app icon with a green progress grid",
    href: "#/projects/habitsquares",
  },
];

const moreProjects = [
  { name: "Holistic Herbs", href: "https://johnfull30.github.io/holistic-herbs/" },
  { name: "GoTobago Tours", href: "https://johnfull30.github.io/gt/" },
  { name: "Farm2Table", href: "https://johnfull30.github.io/f2t/" },
];

function PortfolioHome() {
  const PUBLIC = process.env.PUBLIC_URL;

  return (
    <div className="portfolio-page studio-home">
      <nav className="nav" id="navbar" aria-label="Main navigation">
        <div className="studio-wordmark">
          <PortfolioLogoLink
            href="#welcome-section"
            ariaLabel="Pierre Fuller Labs home"
            logoAlt="Pierre Fuller Labs mark"
            className="nav-logo-link"
            logoMode="auto"
          />
          <span>Pierre Fuller Labs</span>
        </div>
        <ul className="nav-list">
          <li><a href="#apps">Apps</a></li>
          <li><a href="#/beta">Join the Beta</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </nav>

      <main>
        <section id="welcome-section" className="studio-hero">
          <div className="studio-hero-copy">
            <p className="section-kicker">Independent app studio</p>
            <h1>Useful apps for the way you live and work.</h1>
            <p className="studio-hero-description">
              Pierre Fuller Labs makes thoughtful mobile apps for everyday
              routines, plans, and workdays on the move.
            </p>
            <div className="studio-hero-actions">
              <a className="studio-button studio-button-primary" href="#/beta">Join the Beta</a>
              <a className="studio-button studio-button-explore" href="#apps">Explore the apps</a>
              <p>See what each app does and find its latest updates.</p>
            </div>
          </div>

          <div className="studio-hero-art" aria-label="Apps from Pierre Fuller Labs">
            <a className="hero-app hero-app-route" href="#/projects/routeplanner" aria-label="Explore Route Planner">
              <img src={`${PUBLIC}/routeplanner-icon.svg`} alt="" />
              <span>Route Planner</span>
            </a>
            <a className="hero-app hero-app-leave" href="#/projects/leaveontime" aria-label="Explore Leave On Time">
              <img src={`${PUBLIC}/leaveontime-icon.png`} alt="" />
              <span>Leave On Time</span>
            </a>
            <a className="hero-app hero-app-habits" href="#/projects/habitsquares" aria-label="Explore HabitSquares">
              <img src={`${PUBLIC}/habitsquares-icon.png`} alt="" />
              <span>HabitSquares</span>
            </a>
            <div className="hero-art-glow" aria-hidden="true" />
          </div>
        </section>

        <section id="apps" className="studio-apps-section">
          <div className="studio-section-heading">
            <p className="section-kicker">Apps and products</p>
            <h2>Apps and products for everyday life and work.</h2>
            <p>
              Explore what’s available and what’s in development. Product pages
              include features, support, privacy information, and beta updates.
            </p>
          </div>

          <div className="studio-app-grid">
            {apps.map((app) => (
              <article className="studio-app-card" id={app.id} key={app.name}>
                <a className="studio-app-image" href={app.href} aria-label={`${app.external ? "Open" : "Explore"} ${app.name}`} target={app.external ? "_blank" : undefined} rel="noreferrer">
                  <img src={`${PUBLIC}${app.image}`} alt={app.imageAlt} />
                </a>
                <div className="studio-app-copy">
                  <p className="studio-app-category">{app.category}</p>
                  <div className="studio-app-title-row">
                    <h3>{app.name}</h3>
                    <span className={`studio-app-status${app.external ? " studio-app-status-live" : ""}`}>{app.status}</span>
                  </div>
                  <p className="studio-app-description">{app.description}</p>
                  <a className="studio-app-link" href={app.href} target={app.external ? "_blank" : undefined} rel="noreferrer">
                    {app.linkLabel || `Explore ${app.name}`} <span aria-hidden="true">{app.external ? "↗" : "→"}</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="studio-about-section">
          <div>
            <p className="section-kicker">About the studio</p>
            <h2>Small studio. Useful ideas. Carefully made apps.</h2>
          </div>
          <div className="studio-about-copy">
            <p>
              Pierre Fuller Labs is an independent studio founded by John
              Fuller. I design and build apps around practical problems, with
              clear interfaces and privacy-conscious choices.
            </p>
            <a href="https://github.com/JohnFull30" target="_blank" rel="noreferrer">
              Follow the work on GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <section className="studio-more-projects" aria-labelledby="more-projects-title">
          <div>
            <p className="section-kicker">More from the studio</p>
            <h2 id="more-projects-title">Other web projects</h2>
          </div>
          <div className="more-project-links">
            {moreProjects.map((project) => (
              <a key={project.name} href={project.href} target="_blank" rel="noreferrer">
                {project.name} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>

        <footer id="contact" className="studio-footer">
          <div>
            <p className="section-kicker">Stay in touch</p>
            <h2>Questions or ideas?</h2>
            <p>Get in touch about an app, beta testing, or working together.</p>
          </div>
          <div className="studio-footer-links">
            <a className="studio-button studio-button-primary" href="mailto:support@pierrefullerlabs.com">
              Email Pierre Fuller Labs
            </a>
            <a href="https://www.linkedin.com/in/john-fuller-03044322a/" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={`${PUBLIC}/John-Fuller-Resume.pdf`} target="_blank" rel="noreferrer">John Fuller’s resume</a>
          </div>
          <p className="studio-copyright">© {new Date().getFullYear()} Pierre Fuller Labs</p>
        </footer>
      </main>
    </div>
  );
}

export default PortfolioHome;
