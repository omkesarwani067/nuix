import React, { useEffect, useRef, useState } from "react";
import why1 from "../assets/why1.png";
import why2 from "../assets/why2.png";
import why3 from "../assets/why3.png";
import why4 from "../assets/why4.png";
import "./Why.css";

const REASONS = [
  { image: why1, title: "Ideas that work", text: "Fresh thinking turned into practical software your team can use every day." },
  { image: why2, title: "Strategy first", text: "We study your goals and plan each move before we write a line of code." },
  { image: why3, title: "Long-term partner", text: "We stay with you after launch and keep improving as your business grows." },
  { image: why4, title: "Complexity, simplified", text: "Scattered tools and data brought together in one clear system." },
];

function WhyUs() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(0);

  // Starts the entrance animation when the section scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={visible ? "why why-visible" : "why"} ref={sectionRef} id="why-us">
      <section className="why-header">
        <section className="why-heading">
          <h2 className="why-title">Why Choose Us</h2>
        </section>
        <section className="why-lead">
          <p className="why-lead-text">
            Technology should make business easier. Here is how we make sure yours does.
          </p>
        </section>
      </section>

      <section className="why-panels">
        {REASONS.map((reason, index) => (
          <section
            className={active === index ? "why-panel why-panel-active" : "why-panel"}
            key={reason.title}
            tabIndex={0}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            onClick={() => setActive(index)}
            style={{ transitionDelay: `0s, ${index * 150}ms, ${index * 150}ms` }}
          >
            <section className="why-media">
              <img className="why-image" src={reason.image} alt="" loading="lazy" />
            </section>
            <section className="why-content">
              <section className="why-name">
                <h3 className="why-name-text">{reason.title}</h3>
              </section>
              <section className="why-detail">
                <p className="why-detail-text">{reason.text}</p>
              </section>
            </section>
          </section>
        ))}
      </section>
    </section>
  );
}

export default WhyUs;