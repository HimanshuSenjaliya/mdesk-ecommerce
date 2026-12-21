import { useEffect } from "react";

/**
 * Full-screen image viewer. Close with the X, the Esc key or a click outside the picture.
 * With several images: the arrow buttons or the left/right arrow keys move between them.
 */
export default function Lightbox({ images, index, onIndex, onClose, alt }) {
  const count = images.length;
  const prev = () => onIndex((index - 1 + count) % count);
  const next = () => onIndex((index + 1) % count);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && count > 1) prev();
      if (e.key === "ArrowRight" && count > 1) next();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // stop the page scrolling behind the viewer
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }); // re-attached every render so prev/next always use the current index

  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${alt} pictures`}
      onClick={onClose}
    >
      <button
        className="lb-btn lb-close"
        aria-label="Close"
        autoFocus
        onClick={stop(onClose)}
      >
        ✕
      </button>
      {count > 1 && (
        <button
          className="lb-btn lb-prev"
          aria-label="Previous picture"
          onClick={stop(prev)}
        >
          ‹
        </button>
      )}
      <img
        src={images[index]}
        alt={`${alt}, picture ${index + 1} of ${count}`}
        onClick={(e) => e.stopPropagation()}
      />
      {count > 1 && (
        <button
          className="lb-btn lb-next"
          aria-label="Next picture"
          onClick={stop(next)}
        >
          ›
        </button>
      )}
      {count > 1 && (
        <span className="lb-count">
          {index + 1} / {count}
        </span>
      )}
    </div>
  );
}
