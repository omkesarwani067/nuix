import React, { useEffect, useState } from "react";
import "./ScrollTop.css";

export default function ScrollTop() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
      setVisible(window.scrollY > 300);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const toTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      className={`scroll-top ${visible ? "show" : ""}`}
      onClick={toTop}
      aria-label="Scroll to top"
    >
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <circle className="scroll-top-track" cx="28" cy="28" r="25" />
        <circle
          className="scroll-top-progress"
          cx="28"
          cy="28"
          r="25"
          pathLength="1"
          style={{ strokeDashoffset: 1 - progress }}
        />
      </svg>
      <span aria-hidden="true">↑</span>
    </button>
  );
}