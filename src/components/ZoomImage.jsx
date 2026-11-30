import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function ZoomImage({ src, alt = "", className = "thumb" }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="zoom-btn"
        onClick={() => setOpen(true)}
        aria-label="View larger image"
      >
        <img className={className} src={src} alt={alt} />
      </button>

      {open &&
        createPortal(
          <div
            className="lb"
            role="dialog"
            aria-modal="true"
            aria-label={alt || "Image preview"}
            onClick={() => setOpen(false)}
          >
            <button
              type="button"
              className="lb-close"
              onClick={() => setOpen(false)}
              aria-label="Close"
              autoFocus
            >
              ×
            </button>
            <img
              className="lb-img"
              src={src}
              alt={alt}
              onClick={(e) => e.stopPropagation()}
            />
            {alt && <p className="lb-caption">{alt}</p>}
            <p className="lb-hint">Tap anywhere or press Esc to close</p>
          </div>,
          document.body,
        )}
    </>
  );
}