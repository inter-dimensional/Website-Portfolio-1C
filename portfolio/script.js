/* =========================================================
   PORTFOLIO INTERACTIVE FEATURES (Vanilla JavaScript)
   1. Animated particle background
   2. Smooth scrolling & header scroll state
   3. Mobile navigation menu toggle
   4. Active navigation section detection
   5. Scroll reveal animations
   6. Automatic footer copyright year
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  initParticles(prefersReducedMotion);
  initNavigation();
  initScrollReveal(prefersReducedMotion);
  initFooterYear();
});

/* ---------------------------------------------------------
   1. ANIMATED PARTICLE BACKGROUND
   Creates lightweight neon blue nodes connected by lines.
   --------------------------------------------------------- */
function initParticles(prefersReducedMotion) {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let animationFrameId = null;

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    createParticles();
  }

  function createParticles() {
    // Adjust particle count based on screen width so mobile stays fast
    const count = Math.min(60, Math.max(24, Math.floor((width * height) / 24000)));
    particles = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.6 + 1,
      });
    }
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    const maxDistance = 135;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce gently off screen edges
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      // Draw particle dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 212, 255, 0.55)";
      ctx.fill();

      // Connect nearby particles with subtle neon lines
      for (let j = i + 1; j < particles.length; j++) {
        const other = particles[j];
        const dx = p.x - other.x;
        const dy = p.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < maxDistance) {
          const opacity = (1 - distance / maxDistance) * 0.18;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(other.x, other.y);
          ctx.strokeStyle = `rgba(0, 212, 255, ${opacity.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!prefersReducedMotion) {
      animationFrameId = window.requestAnimationFrame(drawFrame);
    }
  }

  resizeCanvas();
  drawFrame();

  window.addEventListener("resize", () => {
    if (animationFrameId) {
      window.cancelAnimationFrame(animationFrameId);
    }
    resizeCanvas();
    drawFrame();
  });
}

/* ---------------------------------------------------------
   2, 3 & 4. NAVIGATION: SMOOTH SCROLLING, MOBILE TOGGLE &
   ACTIVE SECTION DETECTION
   --------------------------------------------------------- */
function initNavigation() {
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  function setMenuOpen(isOpen) {
    if (!navToggle || !navMenu) return;
    navToggle.classList.toggle("is-open", isOpen);
    navMenu.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  }

  // Mobile menu toggle button
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isCurrentlyOpen = navMenu.classList.contains("is-open");
      setMenuOpen(!isCurrentlyOpen);
    });

    // Close menu with Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  // Smooth scrolling for all in-page anchor links
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      event.preventDefault();
      setMenuOpen(false);

      const headerOffset = header ? header.offsetHeight : 72;
      const targetTop =
        targetElement.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });
    });
  });

  // Update header shadow & active navigation link while scrolling
  function updateActiveSection() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 20);
    }

    const scrollMarker = window.scrollY + (header ? header.offsetHeight : 72) + 120;
    let currentSectionId = "home";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollMarker >= sectionTop && scrollMarker < sectionTop + sectionHeight) {
        currentSectionId = section.id;
      }
    });

    // Ensure last section is highlighted when scrolled to the bottom
    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 24
    ) {
      const lastSection = sections[sections.length - 1];
      if (lastSection) {
        currentSectionId = lastSection.id;
      }
    }

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("data-section") === currentSectionId;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  window.addEventListener("scroll", updateActiveSection, { passive: true });
  updateActiveSection();
}

/* ---------------------------------------------------------
   5. SCROLL REVEAL ANIMATIONS
   Fades and slides elements in gently when scrolled into view.
   --------------------------------------------------------- */
function initScrollReveal(prefersReducedMotion) {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
}

/* ---------------------------------------------------------
   6. AUTOMATIC COPYRIGHT YEAR
   Updates the footer year automatically.
   --------------------------------------------------------- */
function initFooterYear() {
  const yearElement = document.getElementById("current-year");
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
}
