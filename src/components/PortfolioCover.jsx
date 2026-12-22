import "./portfolio-cover.css";

// Preview tile for portfolio items that were saved without an image.
export default function PortfolioCover({ title, link, file }) {
  const href = link || file;
  let label = file ? "PDF document" : "Portfolio project";
  if (link) {
    try {
      label = new URL(link).hostname.replace(/^www\./, "");
    } catch {
      label = "Project link";
    }
  }
  const body = (
    <>
      <strong>{(title || "P").trim().charAt(0).toUpperCase()}</strong>
      <span>{label}</span>
    </>
  );
  return href ? (
    <a className="pcover" href={href} target="_blank" rel="noopener noreferrer nofollow" aria-label={`Open ${title}`}>
      {body}
    </a>
  ) : (
    <div className="pcover">{body}</div>
  );
}
