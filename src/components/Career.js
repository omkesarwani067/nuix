import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "./Career.css";

// Download the clip to public/videos/hand.mp4 for production
const HAND_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_215831_c6a8989c-d716-4d8d-8745-e972a2eec711.mp4";

const POINTS = [
  ["Innovative Mavericks", "Join our tribe of tech enthusiasts driven by curiosity and a passion for groundbreaking ideas.", "photo-1522071820081-009f0129c71c"],
  ["Collaborative Rockstars", "We thrive on teamwork and seek individuals who bring energy, fresh perspectives and a collaborative spirit.", "photo-1521737711867-e3b97375f902"],
  ["Relationship Builders", "People who value meaningful connections, communication and supporting others.", "photo-1556761175-b413da4baf72"],
  ["Fearless Trailblazers", "Responsible go-getters who embrace challenges, take ownership and strive for exceptional results.", "photo-1522542550221-31fd19575a2d"],
  ["Results-Driven Trailblazers", "We're on the lookout for responsible go-getters who seize opportunities, deliver exceptional outcomes, and own their triumphs.", "photo-1522071820081-009f0129c71c"]
];

function Hand() {
  const areaRef = useRef(null);
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [failed, setFailed] = useState(false);

  // hand comes in (and the clip restarts) each time the block is scrolled into view
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      const video = videoRef.current;
      if (!video) return;
      video.muted = true;
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.15 });
    observer.observe(areaRef.current);
    return () => observer.disconnect();
  }, []);

  // hand follows the cursor slightly
  const tilt = (x, y) => {
    areaRef.current.style.setProperty("--x", x);
    areaRef.current.style.setProperty("--y", y);
  };
  const handleMove = (event) => {
    const r = event.currentTarget.getBoundingClientRect();
    tilt((event.clientX - r.left) / r.width - 0.5, (event.clientY - r.top) / r.height - 0.5);
  };

  return (
    <div
      className={`career-hand-area ${inView ? "is-in" : ""}`}
      ref={areaRef}
      onPointerMove={handleMove}
      onPointerLeave={() => tilt(0, 0)}
    >
      <div className="career-hand-rings" aria-hidden="true"><i></i><i></i></div>
      <div className="career-hand-media">
        {failed ? (
          <span className="career-hand-fallback" role="img" aria-label="Waving hand">✋</span>
        ) : (
          <video
            ref={videoRef}
            src={HAND_VIDEO}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            onError={() => setFailed(true)}
          />
        )}
      </div>

      <div className="career-hand-caption">
        <span></span>
        Driven by curiosity
      </div>
      <div className="career-hand-decoration">+</div>
    </div>
  );
}

function CtaBanner() {
  return (
    <section className="career-cta">
      <div className="career-cta-main">
        <span className="career-cta-label">
          <span aria-hidden="true">✦</span> LET'S CREATE SOMETHING
        </span>
        <h2>
          Have a challenge?
          <span>Let’s make it happen.</span>
        </h2>
      </div>

      <div className="career-cta-side">
        <p>Tell us what you’re working on. We’d love to hear about it.</p>
        <a className="career-cta-button" href="/contact">
          Start a conversation <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

export default function Career() {
  const [active, setActive] = useState(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // smooth scrolling; skipped if another component already started Lenis
  useEffect(() => {
    if (document.documentElement.classList.contains("lenis")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, wheelMultiplier: 0.9, autoRaf: true });
    return () => lenis.destroy();
  }, []);

  const handleMouseMove = (event) => {
    const b = event.currentTarget.getBoundingClientRect();
    setPosition({
      x: Math.min(event.clientX - b.left + 20, b.width - 190),
      y: Math.max(0, Math.min(event.clientY - b.top - 65, b.height - 125))
    });
  };

  return (
    <>
      <section className="career-section">
        <div className="career-header">
          <div className="career-heading">
            <span className="career-label">CAREER</span>
            <h2>
              Join the Nuix
              <br />
              Technologies Family
            </h2>
          </div>
          <div className="career-description">
            <p>
              Join us if you're driven by curiosity and fueled by innovation.
              At Nuix Technologies, we're on a mission to revolutionize the
              digital landscape. We believe in people who bring fresh ideas,
              energy and a passion for creating something meaningful.
            </p>
          </div>
        </div>

        <div className="career-content">
          <Hand />

          <div
            className="career-points-area"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setActive(null)}
          >
            <div className="career-points-heading">
              <span>0{(active ?? 0) + 1} / 0{POINTS.length}</span>
              <h3>Who We're Looking <span>For.</span></h3>
            </div>

            <div className="career-points-list">
              {POINTS.map(([title, text], i) => (
                <div
                  key={title}
                  className={`career-point ${active === i ? "active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  tabIndex="0"
                >
                  <div className="career-point-number">0{i + 1}</div>
                  <div className="career-point-content">
                    <h4>{title}</h4>
                    <p>{text}</p>
                  </div>
                  <span className="career-point-arrow">↗</span>
                </div>
              ))}
            </div>

            {active !== null && (
              <div className="career-image-preview" style={{ left: position.x, top: position.y }}>
                <img src={`https://images.unsplash.com/${POINTS[active][2]}?w=500`} alt="Nuix career culture" />
                <div className="career-preview-label">
                  <span>NUiX TECHNOLOGIES</span>
                  <span>0{active + 1}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}