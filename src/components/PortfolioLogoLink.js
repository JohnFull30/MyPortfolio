import ThemeLogo from "./ThemeLogo.js";

function PortfolioLogoLink({
  href = "/",
  ariaLabel = "Pierre Fuller Labs home",
  logoAlt = "Pierre Fuller Labs logo",
  className = "",
  logoClassName = "",
  logoMode = "auto",
}) {
  const classes = ["portfolio-logo-link", className].filter(Boolean).join(" ");

  return (
    <a href={href} className={classes} aria-label={ariaLabel}>
      <ThemeLogo alt={logoAlt} className={logoClassName} mode={logoMode} />
    </a>
  );
}

export default PortfolioLogoLink;
