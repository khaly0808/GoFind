import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./scroll-top.css";

// Shows while the visitor scrolls back up, and hides while they read down.
export default function ScrollTop() {
  const [show, setShow] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setShow(false);
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 400) setShow(false);
      else if (Math.abs(y - last) > 6) setShow(y < last);
      else return;
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const toTop = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  };

  // The chat screen scrolls inside its own panel.
  if (pathname.startsWith("/messages")) return null;
  return (
    <button type="button" className={"st" + (show ? " is-on" : "")} onClick={toTop} aria-label="Back to top">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  );
}
