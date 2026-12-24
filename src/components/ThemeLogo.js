function ThemeLogo({ alt = "Pierre Fuller Labs logo", className = "", mode = "auto" }) {
  const PUBLIC = process.env.PUBLIC_URL;
  const classes = ["theme-logo", className, mode === "light" ? "theme-logo--light" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes}>
      <img
        src={`${PUBLIC}/PFL-Monogram-Black.svg`}
        alt={alt}
        className="theme-logo-image theme-logo-image--dark"
      />
      <img
        src={`${PUBLIC}/PFL-Monogram-White.svg`}
        alt=""
        aria-hidden="true"
        className="theme-logo-image theme-logo-image--light"
      />
    </span>
  );
}

export default ThemeLogo;
