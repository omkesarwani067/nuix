import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import "./Services.css";

gsap.registerPlugin(ScrollTrigger);

const MODEL_URL = `${process.env.PUBLIC_URL}/models/services.glb`;

// shown only if the 3D model cannot load
const IMAGES = ["sales-force", "erp", "custom-software", "ai-implementation", "mobile-app", "blockchain", "e-marketing"]
  .map((n) => `/images/services/${n}.webp`);

// [name, heading, description, features "Title|Text"]
const services = [
  ["Sales Force Automation", "Streamline Your Sales Operations",
    "Enhance your sales team's efficiency and drive revenue growth with intelligent sales automation. Automate tasks, gain real-time insights and optimize your entire sales process.",
    ["Lead Management|Capture, track and prioritize leads seamlessly.", "Opportunity Management|Manage your pipeline and close deals faster.", "Sales Performance Analytics|Identify growth opportunities through powerful analytics.", "Mobile Sales Enablement|Access critical sales information anywhere.", "CRM Integration|Connect seamlessly with your existing CRM platform."]],
  ["Enterprise Resource Planning", "Empower Your Business with ERP",
    "Connect your business operations through an integrated ERP ecosystem. Bring finance, HR, supply chain and business functions together in one intelligent platform.",
    ["Comprehensive Integration|Unify departments in a connected system.", "Real-time Insights|Make informed decisions with live operational data.", "Process Automation|Reduce manual errors and repetitive workloads.", "Scalability & Customization|Adapt your ERP to your business growth.", "Enhanced Reporting|Monitor performance and discover opportunities."]],
  ["Customisable Software Development", "Software Built Around Your Business",
    "We craft bespoke software solutions around your unique business requirements, combining modern technologies and innovative development methodologies.",
    ["Custom Development|Solutions designed around your requirements.", "System Integration|Connect your software with existing systems.", "User-centric Experiences|Build intuitive and engaging interfaces.", "Performance Optimization|Create reliable and efficient applications.", "Ongoing Support|Continuous improvement and technical assistance."]],
  ["AI Implementation", "Unlock the Power of Artificial Intelligence",
    "Transform your organization with intelligent AI solutions. From data analysis to machine learning, we integrate artificial intelligence into your business processes.",
    ["AI Integration|Integrate intelligent capabilities into workflows.", "Machine Learning|Build systems that learn from business data.", "Data Intelligence|Turn complex information into useful insights.", "Intelligent Automation|Automate repetitive and complex operations.", "AI Optimization|Improve performance through continuous refinement."]],
  ["Mobile App Development", "Bring Your Ideas to Mobile",
    "Create dynamic, user-centric mobile applications that bring your ideas to life. We deliver seamless development experiences across iOS, Android and cross-platform environments.",
    ["iOS Development|Powerful applications for Apple devices.", "Android Development|Flexible apps for Android users.", "Cross-platform Apps|Consistent experiences across platforms.", "UI/UX Design|Intuitive and engaging mobile experiences.", "App Maintenance|Continuous updates and performance refinement."]],
  ["Blockchain Solutions", "Build on the Blockchain Frontier",
    "Explore the transformative potential of blockchain with secure, transparent and decentralized solutions tailored to your business requirements.",
    ["Decentralized Applications|Develop applications on decentralized networks.", "Smart Contracts|Automate transactions and business agreements.", "Supply Chain Solutions|Improve transparency and traceability.", "Blockchain Security|Build secure and trusted systems.", "System Integration|Integrate blockchain into business operations."]],
  ["e-Marketing", "Unlock Your Digital Growth",
    "Strengthen your digital presence with strategic marketing solutions. Connect with your target audience, increase engagement and turn digital opportunities into measurable growth.",
    ["Search Engine Optimization|Improve visibility across search engines.", "Social Media Marketing|Build engagement across social platforms.", "Paid Advertising|Reach targeted audiences with paid campaigns.", "Email Marketing|Create meaningful customer connections.", "Digital Analytics|Measure results and optimize performance."]]
];

const last = services.length - 1;
const pad = (n) => String(n).padStart(2, "0");

export default function Services() {
  const sectionRef = useRef(null);
  const sceneRef = useRef(null);
  const trackRef = useRef(null);
  const triggerRef = useRef(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState("Loading 3D scene…");

  useEffect(() => {
    const host = sceneRef.current;
    const track = trackRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let progress = 0, smooth = 0, frame = 0, mixer, disposed = false;
    const props = [];
    const pointer = { x: 0, y: 0 };

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progress = self.progress;
        const index = Math.round(progress * last);
        activeRef.current = index;
        setActive(index);
      }
    });
    triggerRef.current = trigger;

    // horizontal strip: "SERVICES" first, then each card centred in turn
    const moveTrack = () => {
      const cards = track.querySelectorAll(".service-card");
      const centre = (el) => el.offsetLeft + el.offsetWidth / 2 - track.parentElement.clientWidth / 2;
      const p = smooth * last;
      const i = Math.min(Math.floor(p), last - 1);
      let x = gsap.utils.interpolate(centre(cards[i]), centre(cards[i + 1]), p - i);
      x *= Math.min(1, p * 2); // ease in from the big title
      track.style.transform = `translate3d(${-x}px,0,0)`;
    };

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setStatus("3D preview is not supported on this device.");
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const clock = new THREE.Clock();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x4f94cc, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(5, 9, 4);
    scene.add(sun);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      renderer?.setSize(w, h);
      camera.aspect = w / h;
      // shift the picture up so the glass cards do not cover the models
      camera.setViewOffset(w, h, 0, w > 900 ? 45 : 25, w, h);
    };
    const observer = new ResizeObserver(resize);

    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
      sun.shadow.bias = -0.001;
      host.appendChild(renderer.domElement);
      observer.observe(host);

      new GLTFLoader().load(MODEL_URL, (gltf) => {
        if (disposed) return;
        gltf.scene.traverse((o) => {
          if (o.isMesh) o.castShadow = o.receiveShadow = true;
        });
        services.forEach((_, i) => props.push(gltf.scene.getObjectByName(`svc${i}`)));
        scene.add(gltf.scene);
        mixer = new THREE.AnimationMixer(gltf.scene);
        gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
        setStatus("");
      }, undefined, (error) => {
        console.error("services.glb failed to load:", error);
        setStatus("");
        setFailed(true);
      });
    }

    const move = (e) => {
      const r = host.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width - 0.5;
      pointer.y = (e.clientY - r.top) / r.height - 0.5;
    };
    host.addEventListener("pointermove", move);

    const render = () => {
      frame = requestAnimationFrame(render);
      const delta = clock.getDelta();
      const box = sectionRef.current.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      smooth += (progress - smooth) * (reduced ? 1 : 0.08);
      moveTrack();
      if (!renderer) return;
      if (!reduced) mixer?.update(delta);

      // camera orbits to whichever model is active
      const angle = smooth * last * ((Math.PI * 2) / services.length) + pointer.x * 0.25;
      const distance = camera.aspect < 1 ? 21 : 13;
      camera.position.set(Math.sin(angle) * distance, 6 - pointer.y, Math.cos(angle) * distance);
      camera.lookAt(Math.sin(angle) * 1.6, 1.1, Math.cos(angle) * 1.6);
      props.forEach((p, i) => {
        const s = i === activeRef.current ? 1.3 : 0.9;
        p?.scale.setScalar(THREE.MathUtils.lerp(p.scale.x, s, 0.1));
      });
      renderer.render(scene, camera);
    };
    render();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", move);
      trigger.kill();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, []);

  const goTo = (i) => {
    const t = triggerRef.current;
    window.scrollTo({ top: t.start + ((t.end - t.start) * i) / last, behavior: "smooth" });
  };

  return (
    <section className="services-section" ref={sectionRef}>
      <div className="services-pin">
        <div className="services-scene" ref={sceneRef}>
          <h2 className="services-current" key={`name${active}`}>
            {services[active][0]}
          </h2>
          {status && <p className="services-status">{status}</p>}
          {failed && (
            <img key={`img${active}`} className="services-fallback" src={IMAGES[active]}
              alt={services[active][0]} />
          )}
          <ul className="glass-row" key={active} aria-label={`${services[active][0]}: key features`}>
            {services[active][3].map((f, i) => {
              const [title, text] = f.split("|");
              return (
                <li className="glass-card" key={title} style={{ "--i": i }}>
                  <small>0{i + 1}</small>
                  <h5>{title}</h5>
                  <span>{text}</span>
                </li>
              );
            })}
          </ul>
          <div className="services-counter">
            <strong>{pad(active + 1)}</strong> / {pad(services.length)}
          </div>
        </div>

        <div className="services-window">
          <div className="services-track" ref={trackRef}>
            <div className="services-title">
              <h2>SERVICES</h2>
              <p>Intelligent solutions. Meaningful innovation. Technology that moves your business forward.</p>
            </div>
            {services.map(([name, heading, description], i) => (
              <article key={name} className={`service-card${active === i ? " active" : ""}`}
                onClick={() => goTo(i)}>
                <span className="service-number">{pad(i + 1)} / {pad(services.length)}</span>
                <h3>{name}</h3>
                <h4>{heading}</h4>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}