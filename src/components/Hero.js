import React, { useEffect, useRef, useState } from "react";
import heroBg from "../assets/hero_bg.png";
import "./Hero.css";

const DOT_SIZE = 2.4; // particle size
const GAP = 5; // lower value = more particles (heavier)
const MIN_LIGHT = 55; // skips the dark parts of the image
const MOUSE_RADIUS = 90; // scatter area around the cursor
const PUSH_STRENGTH = 5; // how hard particles are pushed
const RETURN_SPEED = 0.02; // how strongly they return
const FRICTION = 0.88; // lower value = less bouncing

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
                style={{ animationDelay: `${1.8 + index * 0.18}s` }}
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

function Hero() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const solutionsRef = useRef(null);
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
      { threshold: 0.35 },
    );
    observer.observe(solutionsRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const image = new Image();

    let particles = [];
    let width = 0;
    let height = 0;
    let animationId = null;
    let time = 0;
    const mouse = { x: 0, y: 0, active: false };

    // Home spot with a soft floating movement
    function getHome(particle) {
      return {
        x: particle.baseX + Math.sin(time * 0.02 + particle.baseY * 0.03) * 1.2,
        y: particle.baseY + Math.cos(time * 0.02 + particle.baseX * 0.03) * 1.2,
      };
    }

    function draw() {
      context.clearRect(0, 0, width, height);
      let currentColor = "";
      particles.forEach((particle) => {
        if (time < particle.start) return;
        if (particle.color !== currentColor) {
          currentColor = particle.color;
          context.fillStyle = currentColor;
        }
        context.fillRect(particle.x, particle.y, DOT_SIZE, DOT_SIZE);
      });
    }

    // Reads the image pixels and makes one particle for every bright spot
    function createParticles() {
      width = section.clientWidth;
      height = section.clientHeight;
      if (!image.naturalWidth || !width) return;

      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      // Desktop: image covers the hero. Smaller screens: top band above the text
      const areaHeight = width > 1100 ? height : 420;
      const scale = Math.max(width / image.naturalWidth, areaHeight / image.naturalHeight);
      const sampler = document.createElement("canvas");
      sampler.width = width;
      sampler.height = areaHeight;
      const samplerContext = sampler.getContext("2d", { willReadFrequently: true });
      samplerContext.drawImage(
        image,
        (width - image.naturalWidth * scale) / 2,
        (areaHeight - image.naturalHeight * scale) / 2,
        image.naturalWidth * scale,
        image.naturalHeight * scale,
      );
      const pixels = samplerContext.getImageData(0, 0, sampler.width, sampler.height).data;

      // Intro plays only while the page is loading
      const intro = !reduceMotion && time < 180;

      particles = [];
      for (let y = 0; y < sampler.height; y += GAP) {
        for (let x = 0; x < sampler.width; x += GAP) {
          const index = (y * sampler.width + x) * 4;
          const red = pixels[index];
          const green = pixels[index + 1];
          const blue = pixels[index + 2];
          if (Math.max(red, green, blue) > MIN_LIGHT) {
            // Rounded colors keep drawing fast
            const color = `rgb(${red & 224}, ${green | 31}, ${blue | 31})`;
            const fromCenter = Math.hypot(x - width / 2, y - areaHeight / 2);
            particles.push({
              baseX: x,
              baseY: y,
              x: x,
              y: intro ? y + 40 : y,
              speedX: 0,
              speedY: 0,
              color: color,
              start: intro ? time + fromCenter * 0.12 : 0,
            });
          }
        }
      }
      particles.sort((first, second) => first.color.localeCompare(second.color));
      draw();
    }

    function animate() {
      time += 1;
      particles.forEach((particle) => {
        if (time < particle.start) return;
        if (mouse.active) {
          const distanceX = particle.x - mouse.x;
          const distanceY = particle.y - mouse.y;
          const distance = Math.hypot(distanceX, distanceY);

          if (distance > 0 && distance < MOUSE_RADIUS) {
            const force = (MOUSE_RADIUS - distance) / MOUSE_RADIUS;
            particle.speedX += (distanceX / distance) * force * PUSH_STRENGTH;
            particle.speedY += (distanceY / distance) * force * PUSH_STRENGTH;
          }
        }

        const home = getHome(particle);
        particle.speedX += (home.x - particle.x) * RETURN_SPEED;
        particle.speedY += (home.y - particle.y) * RETURN_SPEED;
        particle.speedX *= FRICTION;
        particle.speedY *= FRICTION;
        particle.x += particle.speedX;
        particle.y += particle.speedY;
      });

      draw();
      animationId = window.requestAnimationFrame(animate);
    }

    function handlePointerMove(event) {
      const box = section.getBoundingClientRect();
      mouse.x = event.clientX - box.left;
      mouse.y = event.clientY - box.top;
      mouse.active = true;
    }

    function handlePointerLeave() {
      mouse.active = false;
    }

    const resizeObserver = new ResizeObserver(createParticles);
    resizeObserver.observe(section);
    image.onload = createParticles;
    image.src = heroBg;

    if (!reduceMotion) {
      section.addEventListener("pointermove", handlePointerMove);
      section.addEventListener("pointerleave", handlePointerLeave);
      section.addEventListener("pointercancel", handlePointerLeave);
      animationId = window.requestAnimationFrame(animate);
    }

    return () => {
      window.cancelAnimationFrame(animationId);
      image.onload = null;
      resizeObserver.disconnect();
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
      section.removeEventListener("pointercancel", handlePointerLeave);
    };
  }, []);

  return (
    <section className="hero">
      <section className="hero-stage" ref={sectionRef}>
        <section className="hero-bg-section hero-enter" style={{ animationDelay: "0s" }}>
          <img className="hero-bg" src={heroBg} alt="" />
        </section>

        <section className="hero-canvas-section">
          <canvas className="hero-canvas" ref={canvasRef} aria-hidden="true"></canvas>
        </section>

        <section className="hero-shade"></section>

        <section className="hero-copy">
          <section className="hero-title-section">
            <h1 className="hero-title">
              <span className="hero-title-line hero-enter" style={{ animationDelay: "0.3s" }}>
                Beyond Technology
              </span>
              <span className="hero-title-line hero-enter" style={{ animationDelay: "0.55s" }}>
                Towards Transformation.
              </span>
            </h1>
          </section>
          <section className="hero-text-section hero-enter" style={{ animationDelay: "0.8s" }}>
            <p className="hero-text">
              Building smarter digital experiences through intelligent automation, enterprise
              solutions, and innovative software engineered for business growth.
            </p>
          </section>
        </section>

        <section className="hero-side">
          <section className="hero-stats">
            <section className="hero-stat hero-enter" style={{ animationDelay: "1.05s" }}>
              <p className="hero-stat-number">6,500 Cr+</p>
              <p className="hero-stat-label">Parent organization turnover</p>
            </section>
            <section className="hero-stat hero-enter" style={{ animationDelay: "1.25s" }}>
              <p className="hero-stat-number">4</p>
              <p className="hero-stat-label">Industries</p>
            </section>
          </section>
          <section className="hero-actions">
            <section className="hero-action hero-enter" style={{ animationDelay: "1.45s" }}>
              <a className="hero-button" href="#solutions">
                Explore Solutions
              </a>
            </section>
            <section className="hero-action hero-enter" style={{ animationDelay: "1.65s" }}>
              <a className="hero-button-outline" href="#contact">
                Contact
              </a>
            </section>
          </section>
        </section>
      </section>

      <section
        className={visible ? "solutions solutions-visible" : "solutions"}
        id="solutions"
        ref={solutionsRef}
      >
        <Row items={SERVICES} repeat={2} speedClass="solutions-track-services" />
        <Row items={TECHNOLOGIES} repeat={3} speedClass="solutions-track-technologies" />
        <section className="solutions-blur solutions-blur-left"></section>
        <section className="solutions-blur solutions-blur-right"></section>
      </section>
    </section>
  );
}

export default Hero;