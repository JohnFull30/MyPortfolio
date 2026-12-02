import PortfolioLogoLink from "./PortfolioLogoLink.js";

const defaultLinks = [
  { href: "#/projects/habitsquares", label: "HabitSquares" },
  { href: "#/projects/habitsquares/privacy", label: "Privacy" },
  { href: "#/projects/habitsquares/support", label: "Support" },
];

function ProductNav({ links = defaultLinks, logoLinkProps, onJoinBeta }) {
  return (
    <nav className="product-nav">
      <div className="product-logo-row">
        <PortfolioLogoLink {...logoLinkProps} />
      </div>

      <div className={`product-nav-links${onJoinBeta ? " product-nav-with-beta" : ""}`}>
        {links.map(({ href, label }) => (
          <a href={href} key={`${href}-${label}`}>
            {label}
          </a>
        ))}
        {onJoinBeta && <button className="product-nav-beta" type="button" onClick={onJoinBeta}>Join the Beta</button>}
      </div>
    </nav>
  );
}

export default ProductNav;
