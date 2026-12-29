import React, { useEffect, useRef, useState } from "react";
import "./Solutions.css";

const SERVICES = [
  "Sales Force Automation (SFA)",
  "Enterprise Resource Planning (ERP)",
  "Customisable Software Development",
  "AI Implementation",
  "Mobile App Development",
  "Blockchain Solutions",
  "e-Marketing",
];

const TECHNOLOGIES = [
  "AI & ML",
  "Blockchain",
  "Cloud Computing",
  "Data Science & Analytics",
  "IoT",
];

function Row({ items, repeat, speedClass }) {
  const list = Array.from({ length: repeat }, () => items).flat();

  return (
    <section className="solutions-row">
      <section className={`solutions-track ${speedClass}`}>
        {/* two identical groups make the loop seamless */}
        {[0, 1].map((group) => (
          <section className="solutions-group" key={group} aria-hidden={group === 1}>
            {list.map((label, index) => (
              <section
                className="solutions-pill"
                key={`${label}-${index}`}
                style={{ animationDelay: `${index * 0.18}s` }}
              >
                <section className="solutions-icon">
                  <section className="solutions-hexagon"></section>
                </section>
                <span className="solutions-label">{label}</span>
              </section>
            ))}
          </section>
        ))}
      </section>
    </section>
  );
}

function Solutions() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  // Start the animation only when the section is on screen
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={visible ? "solutions solutions-visible" : "solutions"}
      id="solutions"
      ref={sectionRef}
    >
      <Row items={SERVICES} repeat={2} speedClass="solutions-track-services" />
      <Row items={TECHNOLOGIES} repeat={3} speedClass="solutions-track-technologies" />
    </section>
  );
}

export default Solutions;