
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./Navbar.css";
import logo from "../assets/nuix_logo.png";

const menus = [
  {
    label: "Company",
    items: [
      {
        title: "About Us",
        text: "Who we are.",
        href: "/about-us",
        icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 8h.01"
      },
      {
        title: "Why Us",
        text: "What sets us apart.",
        href: "/why-us",
        icon: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12M9 14l-1 7 4-2 4 2-1-7"
      },
      {
        title: "Projects",
        text: "Work we have delivered.",
        href: "/projects",
        icon: "M3 5h6l2 2h10v12H3zM8 11v4M12 11v2M16 11v5"
      },
      {
        title: "Career",
        text: "Join our team.",
        href: "/career",
        icon: "M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M2 21a7 7 0 0 1 14 0M17 5a4 4 0 0 1 0 7M18 15a7 7 0 0 1 4 6"
      }
    ]
  },
  {
    label: "Services",
    items: [
      {
        title: "Sales Force Automation",
        text: "Manage your sales pipeline.",
        href: "/services/sfa",
        icon: "M3 17l6-6 4 4 8-8M15 7h6v6"
      },
      {
        title: "ERP",
        text: "Enterprise resource planning.",
        href: "/services/erp",
        icon: "M5 21V4h10v17M15 10h4v11M3 21h18M9 8h2M9 12h2M9 16h2"
      },
      {
        title: "Software Development",
        text: "Built around your business.",
        href: "/services/software-development",
        icon: "M8 7l-5 5 5 5M16 7l5 5-5 5"
      },
      {
        title: "AI Implementation",
        text: "Put AI to work.",
        href: "/services/ai-implementation",
        icon: "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"
      },
      {
        title: "Mobile App Development",
        text: "Apps for your users.",
        href: "/services/mobile-app-development",
        icon: "M7 3h10v18H7zM11 18h2"
      },
      {
        title: "Blockchain Solutions",
        text: "Secure, traceable records.",
        href: "/services/blockchain",
        icon: "M4 4h7v7H4zM13 4h7v7h-7zM8 13h8v7H8z"
      },
      {
        title: "e-Marketing",
        text: "Reach more customers.",
        href: "/services/e-marketing",
        icon: "M3 10v4h4l10 5V5L7 10zM7 14l2 6"
      }
    ]
  }
];

const links = [
  { label: "Solutions", href: "/solutions" },
  { label: "Technology", href: "/technology" }
];

const CLOSE_DELAY = 160;

function Icon({ path, size = 17, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const CHEVRON = "M6 9l6 6 6-6";

function Navbar() {
  const [open, setOpen] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);

  const navbarRef = useRef(null);
  const areaRef = useRef(null);
  const closeTimer = useRef(null);
  const lastScroll = useRef(0);
  const hidden = useRef(false);

  function show(index) {
    clearTimeout(closeTimer.current);
    setOpen(index);
  }

  function scheduleClose() {
    clearTimeout(closeTimer.current);

    closeTimer.current = setTimeout(() => {
      setOpen(null);
    }, CLOSE_DELAY);
  }

  useEffect(() => {
    const navbar = navbarRef.current;

    if (!navbar) return;

    lastScroll.current = window.scrollY;

    gsap.set(navbar, {
      yPercent: 0
    });

    function handleScroll() {
      const currentScroll = window.scrollY;
      const difference = currentScroll - lastScroll.current;

      if (currentScroll <= 80) {
        if (hidden.current) {
          hidden.current = false;

          gsap.to(navbar, {
            yPercent: 0,
            duration: 0.45,
            ease: "power3.out",
            overwrite: true
          });
        }

        lastScroll.current = currentScroll;
        return;
      }

      if (mobileOpen || open !== null) {
        lastScroll.current = currentScroll;
        return;
      }

      if (difference > 5 && !hidden.current) {
        hidden.current = true;

        gsap.to(navbar, {
          yPercent: -110,
          duration: 0.45,
          ease: "power3.inOut",
          overwrite: true
        });
      }

      if (difference < -5 && hidden.current) {
        hidden.current = false;

        gsap.to(navbar, {
          yPercent: 0,
          duration: 0.45,
          ease: "power3.out",
          overwrite: true
        });
      }

      lastScroll.current = currentScroll;
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(closeTimer.current);
      gsap.killTweensOf(navbar);
    };
  }, [mobileOpen, open]);

  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") {
        setOpen(null);
        setMobileOpen(false);
        setMobileSection(null);
      }
    }

    function handleOutside(event) {
      if (
        areaRef.current &&
        !areaRef.current.contains(event.target)
      ) {
        setOpen(null);
      }
    }

    window.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handleOutside);

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      hidden.current = false;

      gsap.to(navbarRef.current, {
        yPercent: 0,
        duration: 0.35,
        ease: "power3.out",
        overwrite: true
      });
    }
  }, [mobileOpen]);

  return (
    <header className="navbar" ref={navbarRef}>

      <div className="navbar-container">

        <a className="navbar-brand" href="/">
          <img
            className="navbar-logo"
            src={logo}
            alt="Nuix Technologies"
          />
        </a>

        <div ref={areaRef} className="navbar-area">

          <nav className="navbar-nav" aria-label="Main">

            {menus.map((menu, index) => (
              <div
                className="navbar-menu"
                key={menu.label}
                onPointerEnter={(event) =>
                  event.pointerType === "mouse" && show(index)
                }
                onPointerLeave={(event) =>
                  event.pointerType === "mouse" && scheduleClose()
                }
              >

                <button
                  type="button"
                  className="navbar-trigger"
                  aria-expanded={open === index}
                  onClick={() =>
                    setOpen(open === index ? null : index)
                  }
                >
                  {menu.label}

                  <Icon
                    path={CHEVRON}
                    size={14}
                    className={
                      open === index
                        ? "navbar-arrow navbar-arrow-open"
                        : "navbar-arrow"
                    }
                  />
                </button>

                {open === index && (
                  <div className="navbar-dropdown">

                    <ul
                      className={
                        menu.items.length > 4
                          ? "navbar-grid navbar-grid-wide"
                          : "navbar-grid"
                      }
                    >

                      {menu.items.map((item) => (
                        <li key={item.title}>

                          <a
                            className="navbar-item"
                            href={item.href}
                          >

                            <span className="navbar-item-icon">
                              <Icon path={item.icon} />
                            </span>

                            <span>
                              <span className="navbar-item-title">
                                {item.title}
                              </span>

                              <span className="navbar-item-text">
                                {item.text}
                              </span>
                            </span>

                          </a>

                        </li>
                      ))}

                    </ul>

                  </div>
                )}

              </div>
            ))}

            {links.map((link) => (
              <a
                className="navbar-link"
                key={link.href}
                href={link.href}
              >
                {link.label}
              </a>
            ))}

          </nav>

        </div>

        <a className="navbar-button" href="/contact">
          Contact Us
        </a>

        <button
          type="button"
          className="navbar-toggle"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
        >

          <Icon
            path={
              mobileOpen
                ? "M6 6l12 12M18 6L6 18"
                : "M4 7h16M4 12h16M4 17h16"
            }
            size={18}
          />

        </button>

      </div>

      {mobileOpen && (

        <nav className="navbar-mobile" aria-label="Mobile">

          <div className="navbar-mobile-inner">

            {menus.map((menu, index) => (

              <div
                className="navbar-mobile-group"
                key={menu.label}
              >

                <button
                  type="button"
                  className="navbar-mobile-trigger"
                  aria-expanded={mobileSection === index}
                  onClick={() =>
                    setMobileSection(
                      mobileSection === index ? null : index
                    )
                  }
                >

                  {menu.label}

                  <Icon
                    path={CHEVRON}
                    size={16}
                    className={
                      mobileSection === index
                        ? "navbar-arrow navbar-arrow-open"
                        : "navbar-arrow"
                    }
                  />

                </button>

                {mobileSection === index &&
                  menu.items.map((item) => (

                    <a
                      className="navbar-mobile-item"
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                    >
                      <Icon path={item.icon} size={16} />
                      {item.title}
                    </a>

                  ))}

              </div>

            ))}

            {links.map((link) => (

              <a
                className="navbar-mobile-link"
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>

            ))}

            <a
              className="navbar-mobile-button"
              href="/contact"
              onClick={() => setMobileOpen(false)}
            >
              Contact Us
            </a>

          </div>

        </nav>

      )}

    </header>
  );
}

export default Navbar;
