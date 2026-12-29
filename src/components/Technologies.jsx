import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import * as THREE from "three";
import "./Technologies.css";

gsap.registerPlugin(ScrollTrigger);

const B = "#005ca8", L = "#bcd6ea", K = "#111111", W = "#ffffff";

const ITEMS = [
  { words: ["AI", "& ML"], x: 62, mx: 48,
    text: "Building intelligent systems that learn, adapt and turn data into smarter decisions.",
    icon: <><path d="M22 8v48M32 8v48M42 8v48M8 22h48M8 32h48M8 42h48" /><rect x="15" y="15" width="34" height="34" rx="6" fill={B} /><circle cx="32" cy="32" r="8" fill={W} /></> },
  { words: ["Block", "chain"], x: 32, mx: 52,
    text: "Creating secure, transparent and decentralised digital experiences.",
    icon: <><path d="M32 6l22 12v28L32 58 10 46V18z" fill={L} /><path d="M10 18l22 12 22-12-22-12z" fill={B} /><path d="M32 30v28" /></> },
  { words: ["Cloud", "Computing"], x: 63, mx: 48,
    text: "Powering flexible, scalable infrastructure and connected applications.",
    icon: <><path d="M18 48a12 12 0 010-24 17 17 0 0132-2 13 13 0 01-2 26z" fill={L} /><path d="M32 54V32m-8 8l8-8 8 8" stroke={B} strokeWidth="6" /></> },
  { words: ["Data Science", "& Analytics"], x: 45, mx: 52,
    text: "Transforming complex information into clear insights and measurable outcomes.",
    icon: <><rect x="6" y="8" width="52" height="48" rx="7" fill={W} /><path d="M14 46V34h8v12zM28 46V18h8v28zM42 46V27h8v19z" fill={B} /></> },
  { words: ["IoT", "Systems"], x: 61, mx: 48,
    text: "Connecting devices and environments for real-time monitoring and control.",
    icon: <><path d="M12 24a29 29 0 0140 0M20 33a17 17 0 0124 0" stroke={B} strokeWidth="5" /><rect x="14" y="40" width="36" height="18" rx="6" fill={B} /><circle cx="24" cy="49" r="3" fill={W} /></> },
  { words: ["RPA", "Bots"], x: 38, mx: 52,
    text: "Automating repetitive workflows to make operations faster and more efficient.",
    icon: <><path d="M32 8v10M6 32v12M58 32v12" /><circle cx="32" cy="8" r="4" fill={B} /><rect x="12" y="18" width="40" height="38" rx="10" fill={L} /><circle cx="24" cy="34" r="5" fill={B} /><circle cx="40" cy="34" r="5" fill={B} /><path d="M24 46h16" /></> }
];

const Letters = ({ text }) => (
  <span className="technology-word" aria-hidden="true">
    {[...text].map((c, i) => <span className="technology-char" key={i}>{c === " " ? "\u00a0" : c}</span>)}
  </span>
);

// One soft curve: left edge -> through every icon -> bottom-right corner
function buildPath(points, width) {
  let d = `M ${points[0].x} ${points[0].y}`;
  const end = points.length - 2;
  points.slice(1).forEach((b, i) => {
    const a = points[i];
    const dy = b.y - a.y;
    const c1 = i === 0 ? `${a.x + width * 0.3} ${a.y}` : `${a.x} ${a.y + dy * 0.55}`;
    const c2 = i === end ? `${b.x - width * 0.3} ${b.y}` : `${b.x} ${b.y - dy * 0.55}`;
    d += ` C ${c1}, ${c2}, ${b.x} ${b.y}`;
  });
  return d;
}

export default function Technologies() {
  const sectionRef = useRef(null);
  const svgRef = useRef(null);
  const baseRef = useRef(null);
  const pathRef = useRef(null);
  const orbRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const orb = orbRef.current;
    const path = pathRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Smooth scroll (remove if your app already runs Lenis globally)
    let lenis, tick;
    if (!reduced && !document.documentElement.classList.contains("lenis")) {
      lenis = new Lenis({
        duration: 1.4,
        easing: (t) => 1 - Math.pow(1 - t, 4), // ease out: quick start, soft stop
        wheelMultiplier: 0.9
      });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
    }

    let length = 0, samples = [], trigger;
    const state = { len: 0 };

    const draw = () => {
      path.style.strokeDashoffset = length - state.len;
      const p = path.getPointAtLength(state.len);
      orb.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    };

    // Keep the line tip level with the scroll position
    const follow = (progress) => {
      const y = progress * section.offsetHeight;
      const hit = samples.find((s) => s.y >= y);
      gsap.to(state, {
        len: progress >= 0.995 || !hit ? length : hit.len,
        duration: reduced ? 0 : 1,
        ease: "power3.out",
        overwrite: true,
        onUpdate: draw
      });
    };

    const layout = () => {
      const box = section.getBoundingClientRect();
      const points = [...section.querySelectorAll(".technology-icon")].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
      const intro = section.querySelector(".technology-intro");
      points.unshift({ x: 0, y: intro.offsetTop + intro.offsetHeight + 50 });
      points.push({ x: box.width, y: box.height - 70 });
      const d = buildPath(points, box.width);
      svgRef.current.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      baseRef.current.setAttribute("d", d);
      path.setAttribute("d", d);
      length = path.getTotalLength();
      path.style.strokeDasharray = length;
      let max = 0;
      samples = Array.from({ length: 601 }, (_, i) => {
        const len = (length * i) / 600;
        max = Math.max(max, path.getPointAtLength(len).y);
        return { len, y: max };
      });
      state.len = Math.min(state.len, length);
      draw();
      if (trigger) follow(reduced ? 1 : trigger.progress);
    };

    const context = gsap.context(() => {
      trigger = ScrollTrigger.create({
        trigger: section,
        start: "top 65%",
        end: "bottom bottom",
        onUpdate: (self) => !reduced && follow(self.progress)
      });
      if (reduced) return;

      gsap.from(".technology-intro > *", {
        y: 55, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: ".technology-intro", start: "top 82%", once: true }
      });

      gsap.utils.toArray(".technology-item").forEach((item) => {
        const q = gsap.utils.selector(item);
        const column = window.innerWidth <= 768;
        const gap = q(".technology-icon")[0].offsetWidth / 2;
        const words = q(".technology-word");
        gsap.timeline({ scrollTrigger: { trigger: item, start: "top 80%", once: true } })
          .from(q(".technology-title"), { y: 50, opacity: 0, duration: 0.6, ease: "power3.out" })
          // words start joined, then the icon pushes them apart
          .from(words, { x: (i) => (column ? 0 : i ? -gap : gap), duration: 0.8, ease: "back.out(2.5)" }, 0.35)
          .from(q(".technology-art"), { scale: 0, rotate: -90, duration: 1.1, ease: "elastic.out(1, 0.45)" }, 0.35)
          // text bulge
          .to(q(".technology-char"), { scaleY: 1.45, scaleX: 1.08, duration: 0.18, stagger: { each: 0.025, from: "center" } }, 0.35)
          .to(q(".technology-char"), { scaleY: 1, scaleX: 1, duration: 0.7, ease: "elastic.out(1, 0.4)", stagger: { each: 0.025, from: "center" } }, 0.53)
          .from(q(".technology-description"), { scale: 0.4, opacity: 0, rotate: 8, duration: 0.6, ease: "back.out(2)" }, 0.6);
      });
    }, section);

    // Three.js sphere, now riding the tip of the line
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(44, 44);
    orb.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 2.6;
    const geometry = new THREE.SphereGeometry(0.72, 48, 48);
    const material = new THREE.MeshStandardMaterial({ color: 0x005ca8, roughness: 0.28, metalness: 0.12 });
    const sphere = new THREE.Mesh(geometry, material);
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(2, 3, 4);
    scene.add(sphere, light, new THREE.AmbientLight(0xffffff, 1.15));
    let frame = 0;
    const spin = () => {
      sphere.rotation.y = state.len / 60;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(spin);
    };

    const observer = new ResizeObserver(() => {
      layout();
      ScrollTrigger.refresh();
    });
    observer.observe(section);
    document.fonts.ready.then(() => section.isConnected && layout());
    spin();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      gsap.killTweensOf(state);
      context.revert();
      if (lenis) {
        gsap.ticker.remove(tick);
        lenis.destroy();
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <section className="technology-section" ref={sectionRef}>
      <div className="technology-side-label">
        <span>W.</span>
        <span>Technology / 2027</span>
      </div>

      <div className="technology-intro">
        <p className="technology-kicker">OUR TECHNOLOGY LANDSCAPE</p>
        <h2>Technologies We Cover<span>.</span></h2>
        <p className="technology-intro-copy">
          Ideas, intelligence and emerging technologies shaping what comes next.
        </p>
      </div>

      <svg className="technology-route" ref={svgRef} aria-hidden="true">
        <path ref={baseRef} className="technology-route-base" />
        <path ref={pathRef} className="technology-route-progress" />
      </svg>

      {ITEMS.map((item, i) => (
        <article
          className="technology-item"
          key={i}
          style={{ top: `${17 + i * 13.8}%`, "--x": `${item.x}%`, "--mx": `${item.mx}%` }}
        >
          <h3 className="technology-title" aria-label={item.words.join(" ")}>
            <Letters text={item.words[0]} />
            <span className="technology-icon" aria-hidden="true">
              <svg className="technology-art" viewBox="0 0 64 64" fill="none" stroke={K}
                strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                {item.icon}
              </svg>
            </span>
            <Letters text={item.words[1]} />
          </h3>
          <p className="technology-description">{item.text}</p>
        </article>
      ))}

      <div className="technology-orb" ref={orbRef} aria-hidden="true"></div>
    </section>
  );
}