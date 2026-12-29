import React, { useEffect, useRef } from "react";
import { Target, ShieldCheck, Clock, CheckCircle } from "@phosphor-icons/react";
import teamPhoto from "../assets/about.jpg";
import "./About.css";

const INTRO =
  "At Nuix Technologies, we embody a profound spirit deeply rooted in software engineering, innovation, accountability, humility, and integrity. Our journey is driven by a fundamental question: How can we introduce groundbreaking solutions that surpass conventional norms? Drawing from our wealth of experience, we deliver simplicity, relevance, and a profound sense of responsibility.";

const PARAGRAPHS = [
  "We are unwaveringly committed to innovation, transparency, cost-effectiveness, and state-of-the-art solutions driven by advanced technologies and artificial intelligence (AI).",
  "Our diverse team merges the brilliance of young and innovative minds with the extensive expertise of software engineering and enterprise technology specialists. Together, we are driven by a shared dedication to bring positive change. Leveraging our unparalleled expertise, we consistently achieve remarkable breakthroughs that revolutionize organizations not only in India but also across borders.",
  "At Nuix Technologies, we hold a steadfast belief in leveraging the potential of technology to empower businesses, organizations, and individuals. Our cutting-edge solutions unlock fresh possibilities, drive growth, and navigate the dynamic landscape of emerging technologies.",
];

const VALUES = [
  { title: "Dedication", Icon: Target, text: "Committed to exceeding expectations and driving our clients' success." },
  { title: "Honesty", Icon: ShieldCheck, text: "Upholding transparency and integrity in all our interactions." },
  { title: "Timeliness", Icon: Clock, text: "Delivering prompt solutions without compromising quality." },
  { title: "Accountability", Icon: CheckCircle, text: "Taking full responsibility for our actions and delivering on our commitments." },
];

function About({ image = teamPhoto }) {
  const aboutRef = useRef(null);

  // Adds "is-visible" to each element as it scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    aboutRef.current.querySelectorAll("[data-reveal]").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="about" ref={aboutRef} id="about">
      <section className="about-heading about-reveal" data-reveal>
        <h2 className="about-title">About Nuix Technologies</h2>
      </section>

      <section className="about-intro">
        <section className="about-intro-title about-reveal" data-reveal>
          <h3 className="about-subtitle">
            Pioneering Software Engineering, Innovation, and Future Technologies
          </h3>
        </section>
        <section className="about-intro-statement">
          <p className="about-statement">
            {INTRO.split(" ").map((word, index) => (
              <React.Fragment key={index}>
                <span
                  className="about-word"
                  data-reveal
                  style={{ transitionDelay: `${(index % 12) * 45}ms` }}
                >
                  {word}
                </span>{" "}
              </React.Fragment>
            ))}
          </p>
        </section>
      </section>

      {image && (
        <section className="about-media about-reveal" data-reveal>
          <img className="about-image" src={image} alt="Nuix Technologies team at work" />
        </section>
      )}

      <section className="about-trust">
        <section className="about-trust-heading">
          <h3 className="about-trust-title about-reveal" data-reveal>
            Trusted for Unparalleled Advantages in Future Technologies
          </h3>
        </section>
        <section className="about-trust-body">
          {PARAGRAPHS.map((text) => (
            <section className="about-paragraph about-reveal" data-reveal key={text}>
              <p className="about-paragraph-text">{text}</p>
            </section>
          ))}
        </section>
      </section>

      <section className="about-values">
        <section className="about-banner about-reveal" data-reveal>
          <section className="about-values-heading">
            <h3 className="about-values-title">Core Values</h3>
          </section>
          <section className="about-closing">
            <p className="about-closing-text">
              Join us on an exhilarating journey of software engineering and innovation, where
              limitless possibilities await as we shape the future together.
            </p>
          </section>
        </section>

        <section className="about-values-list">
          {VALUES.map(({ title, text, Icon }, index) => (
            <section
              className="about-value about-reveal"
              data-reveal
              key={title}
              style={{ transitionDelay: `${index * 140}ms` }}
            >
              <section className="about-value-name">
                <h4 className="about-value-title">{title}</h4>
              </section>
              <section className="about-value-detail">
                <p className="about-value-text">{text}</p>
              </section>
              <section className="about-value-icon">
                <Icon size={26} aria-hidden="true" />
              </section>
            </section>
          ))}
        </section>
      </section>
    </section>
  );
}

export default About;