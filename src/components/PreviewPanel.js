function PreviewPanel({ image, title, description, alt = `${title} screenshot`, format = "portrait", edited = false }) {
  const imageType = edited ? "preview" : "screenshot";
  return (
    <article className={`preview-panel preview-panel--${format}${edited ? " preview-panel--edited" : ""}`}>
      <a className="screenshot-frame" href={image} target="_blank" rel="noreferrer" aria-label={`View full ${imageType}: ${title}`}>
        <img src={image} alt={alt} loading="lazy" />
      </a>
      {edited && <p className="preview-panel-note">Edited preview · Sample data</p>}
      <h3>{title}</h3>
      <p>{description}</p>
      <a className="screenshot-open" href={image} target="_blank" rel="noreferrer" aria-label={`Open full ${imageType}: ${title}`}>View full {imageType} ↗</a>
    </article>
  );
}

export default PreviewPanel;
