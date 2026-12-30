import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "./NuixSectors.css";
import erxlifeLogo from "../assets/eRxLife_HD.png";
import elearnLogo from "../assets/eLearn_HD.png";
import nexledgerLogo from "../assets/NEXLEDGER_HD.png";
import gauaiLogo from "../assets/gau.jpeg";
import erouteitLogo from "../assets/eRouteIT_HD.png";

gsap.registerPlugin(ScrollTrigger);

const industries = [
  {
    title: "Healthcare Solutions",
    product: "erxlife",
    model: "/models/healthcare.glb",
    text: "Digital healthcare platforms, hospital management systems, laboratory information systems, workflow automation, and integrated healthcare technology.",
  },
  {
    title: "Education Solutions",
    product: "elearn",
    model: "/models/education.glb",
    text: "Smart education platforms, academic management systems, digital learning solutions, and institutional process automation.",
  },
  {
    title: "Manufacturing Solutions",
    product: "nexledger",
    model: "/models/manufacturing.glb",
    text: "Production management, industrial automation, process monitoring, operational analytics, and integrated enterprise systems.",
  },
  {
    title: "Enterprise Solutions",
    product: "erouteit",
    model: "/models/enterprise.glb",
    text: "Enterprise applications, business process automation, management dashboards, data integration, and customized business software.",
  },
];

const products = {
  erxlife: { logo: erxlifeLogo, name: "eRxLife", text: "Hospital Management Information Software" },
  elearn: { logo: elearnLogo, name: "eLearn", text: "Management of College and University" },
  nexledger: { logo: nexledgerLogo, name: "NexLedger", text: "ERP Software" },
  gauai: { logo: gauaiLogo, name: "Gau.AI", text: "Cattle Farm Management" },
  erouteit: { logo: erouteitLogo, name: "eRouteIT", text: "Sales Force Automation" },
};

// Opening view: the four buildings float in two rows (x, y)
const grid = [
  [-5.1, 3.8],
  [5.1, 3.8],
  [-5.1, -3.8],
  [5.1, -3.8],
];
const radius = 13; // size of the carousel the buildings move onto

function Product({ id }) {
  return (
    <div className="industries-product">
      <img className={"logo-" + id} src={products[id].logo} alt={products[id].name} />
      <span>{products[id].text}</span>
    </div>
  );
}

export default function Industries() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const section = sectionRef.current;
    const holder = canvasRef.current;

    // Smooth scrolling. This is the only smoothing, so nothing lags behind the scroll.
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    function runLenis(time) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(runLenis);
    gsap.ticker.lagSmoothing(0);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#005ca8");
    scene.fog = new THREE.Fog("#005ca8", 30, 70);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 400);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    holder.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight("#ffffff", "#2a6fa8", 2));
    const sun = new THREE.DirectionalLight("#ffffff", 1.6);
    sun.position.set(8, 18, 30);
    scene.add(sun);

    // One group per building
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const buildings = industries.map((item) => {
      const group = new THREE.Group();
      scene.add(group);
      loader.load(
        item.model,
        (gltf) => {
          gltf.scene.position.y = 0.56; // the base of each model sits below zero
          group.add(gltf.scene);
          renderer.compile(scene, camera); // prepare early to avoid a stutter later
        },
        undefined,
        (error) => console.error("Could not load " + item.model, error)
      );
      return group;
    });

    let width = 1;
    let height = 1;
    function resize() {
      width = holder.clientWidth;
      height = holder.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
    }
    resize();
    window.addEventListener("resize", resize);

    const journey = { value: 0 };
    const context = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 60%",
        onEnter: () => setActive(-1),
        onLeaveBack: () => setActive(null),
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=" + industries.length * 130 + "%",
          pin: true,
          anticipatePin: 1,
          scrub: true,
        },
        onUpdate: () => {
          const nearest = Math.round(journey.value);
          const close = Math.abs(journey.value - nearest) < 0.3;
          setActive(close ? nearest - 1 : null);
        },
      });

      industries.forEach((item, index) => {
        timeline.to(journey, { value: index + 1, duration: 1, ease: "sine.inOut" });
        timeline.to({}, { duration: 0.35 });
      });
    }, section);

    let onScreen = true;
    const observer = new IntersectionObserver((entries) => {
      onScreen = entries[0].isIntersecting;
    });
    observer.observe(holder);

    const lerp = THREE.MathUtils.lerp;
    const clamp = THREE.MathUtils.clamp;
    const target = new THREE.Vector3(0, 2.5, radius);

    function draw(time) {
      if (!onScreen) return;

      const value = journey.value;
      const zoom = clamp(value, 0, 1); // 0 = opening view, 1 = first building close up
      const turn = Math.max(value - 1, 0); // which building is at the front
      const small = width < 800;
      const aspect = camera.aspect;
      const view = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

      buildings.forEach((building, index) => {
        const angle = (index - turn) * (Math.PI / 2);
        const away = Math.min(Math.abs(index - turn), 1); // 0 = the building in focus
        const float = Math.sin(time * 0.8 + index * 1.7) * 0.15;

        building.position.set(
          lerp(grid[index][0], Math.sin(angle) * radius, zoom),
          lerp(grid[index][1], 0, zoom) + float,
          lerp(radius, Math.cos(angle) * radius, zoom)
        );
        building.rotation.y = lerp(0, angle, zoom) + Math.sin(value * Math.PI) * 0.25;
        building.scale.setScalar(lerp(1, 1 - away * 0.65, zoom));
      });

      // Camera distance is worked out from the screen shape, so the models stay large
      const openingDistance = small
        ? 20 / (0.95 * view * aspect)
        : Math.max(30, 19.4 / (0.5 * view * aspect));
      const closeDistance = small
        ? 10 / (0.95 * view * aspect)
        : Math.max(16, 9.5 / (0.56 * view * aspect));
      const distance = lerp(openingDistance, closeDistance, zoom);
      const tilt = lerp(0.3, 0.42, zoom);
      const orbit = Math.sin(value * Math.PI) * 0.18;

      camera.position.set(
        target.x + Math.sin(orbit) * Math.cos(tilt) * distance,
        target.y + Math.sin(tilt) * distance,
        target.z + Math.cos(orbit) * Math.cos(tilt) * distance
      );
      camera.lookAt(target);

      // move the picture right (desktop) or up (mobile) to leave room for the text
      const shiftX = small ? 0 : -width * lerp(0.22, 0.19, zoom);
      const shiftY = small ? height * 0.18 : height * lerp(0.09, 0, zoom);
      camera.setViewOffset(width, height, shiftX, shiftY, width, height);

      scene.fog.near = distance + 6;
      scene.fog.far = distance + 40;
      renderer.render(scene, camera);
    }
    gsap.ticker.add(draw);

    return () => {
      gsap.ticker.remove(draw);
      gsap.ticker.remove(runLenis);
      context.revert();
      lenis.destroy();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      scene.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="industries-wrapper">
      <section className="industries" ref={sectionRef}>
        <div className="industries-canvas" ref={canvasRef} aria-hidden="true" />

        <div className={active === -1 ? "industries-intro is-active" : "industries-intro"}>
          <h2>Industries We Serve</h2>
          <p>
            Nuix Technologies has developed significant expertise in Healthcare and Education,
            while also delivering solutions for Manufacturing and Enterprise Operations.
          </p>
        </div>

        {industries.map((item, index) => (
          <article
            key={item.title}
            className={active === index ? "industries-card is-active" : "industries-card"}
          >
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <Product id={item.product} />
          </article>
        ))}

        <div className={active === -1 ? "industries-products is-active" : "industries-products"}>
          {Object.keys(products).map((id) => (
            <Product key={id} id={id} />
          ))}
        </div>
      </section>
    </div>
  );
}