import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "./CareerCTA.css";

const TEAM = "https://nuixtech.com/assets/career-team.jpg";
const stock = (id) => `https://images.unsplash.com/${id}?w=700`;
// add your own clip at public/videos/life-at-nuix.mp4
const VIDEO = `${process.env.PUBLIC_URL}/videos/life-at-nuix.mp4`;

const SERVICES = [
  "Sales Force Automation",
  "Enterprise Resource Planning",
  "Customisable Software Development",
  "AI Implementation",
  "Mobile App Development",
  "Blockchain Solutions",
  "e-Marketing"
];

// opens the #contact section if it is on this page, otherwise the /contact page
const openContact = () => {
  const section = document.getElementById("contact");
  if (section) section.scrollIntoView({ behavior: "smooth" });
  else window.location.assign(`${process.env.PUBLIC_URL}/contact`);
};

const delay = (ms) => ({ "--d": `${ms}ms` });

export default function CareerCTA() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // smooth scrolling + anchor links; skipped if Lenis is already running
  useEffect(() => {
    if (document.documentElement.classList.contains("lenis")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.2, wheelMultiplier: 0.9, anchors: true, autoRaf: true });
    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={`career-cta-section ${seen ? "is-in" : ""}`} ref={ref}>
      <div className="career-cta-wrap">
        <div className="career-cta-hero">
          <div className="career-cta-media reveal" style={delay(500)}>
            <div className="career-cta-video">
              {playing ? (
                <video src={VIDEO} poster={TEAM} autoPlay controls playsInline
                  onError={() => { setPlaying(false); setVideoError(true); }} />
              ) : (
                <button type="button" onClick={() => { setVideoError(false); setPlaying(true); }}
                  aria-label="Play video about life at Nuix">
                  <img src={TEAM} alt="" />
                  <span className="career-cta-play">▶</span>
                </button>
              )}
            </div>
            <span className="career-cta-caption" role="status">
              {videoError ? "VIDEO COMING SOON" : "WATCH OUR STORY"}
            </span>
          </div>

          <h2 className="career-cta-heading">
            <span className="line"><span style={delay(100)}>Elevating Softwares</span></span>
            <span className="line">
              <span style={delay(250)}>to thrive</span>
              <span className="career-cta-pill wipe" style={delay(700)}>
                <img src={stock("photo-1522071820081-009f0129c71c")} alt="" />
              </span>
              <a href="#about" className="career-cta-who wipe" style={delay(850)}>Who We Are</a>
              <span style={delay(300)}>in a </span>
            </span>
            <span className="line">
              <span className="career-cta-note wipe" style={delay(1000)}>
                Bring your curiosity, ideas and ambition, and create something remarkable with our team.
              </span>
              <span style={delay(400)}>digital world.</span>
            </span>
          </h2>
        </div>

        <div className="career-cta-content">
          <ul className="career-cta-list">
            {SERVICES.map((service, i) => (
              <li className="reveal" style={delay(700 + i * 70)} key={service}>
                <a href="#services">{service}</a>
              </li>
            ))}
          </ul>

          <div className="career-cta-tiles">
            <div className="career-cta-image reveal" style={delay(1100)}>
              <img src={TEAM} alt="Nuix Technologies team" />
            </div>
            <div className="career-cta-image reveal" style={delay(1250)}>
              <img src={stock("photo-1556761175-b413da4baf72")} alt="Team working together" />
            </div>
            <button type="button" className="career-cta-action reveal" style={delay(1400)}
              onClick={openContact}>
              <span className="career-cta-arrow" aria-hidden="true">↗</span>
              <span>LET’S GROW<br />TOGETHER</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}