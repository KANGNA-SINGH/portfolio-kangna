const body = document.body;
const nav = document.getElementById("nav");
const navLinks = document.getElementById("navLinks");
const burger = document.getElementById("burger");
const themeBtn = document.getElementById("themeBtn");
const loader = document.getElementById("loader");
const backTop = document.getElementById("back-top");
const typingEl = document.getElementById("typing");
const photoRing = document.getElementById("photoRing");
const photoImg = document.getElementById("photoImg");
const photoPlaceholder = document.getElementById("photoPlaceholder");
const cursor = document.getElementById("cursor");
const trail = document.getElementById("trail");
const revealEls = document.querySelectorAll(".reveal");
const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
const skillBars = document.querySelectorAll(".skill-bar-fill");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const typingPhrases = [
  "Building thoughtful AI and ML projects.",
  "Creating clean, responsive web experiences.",
  "Open to internships and entry-level roles."
];

let typingIndex = 0;
let charIndex = 0;
let deleting = false;

function updateThemeButton(theme) {
  themeBtn.textContent = theme === "dark" ? "☀" : "☾";
  themeBtn.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("portfolio-theme", theme);
  updateThemeButton(theme);
}

function initTheme() {
  const savedTheme = localStorage.getItem("portfolio-theme");
  const initialTheme = savedTheme || document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(initialTheme);
}

function typeLoop() {
  if (!typingEl || prefersReducedMotion) {
    if (typingEl) typingEl.textContent = typingPhrases[0];
    return;
  }

  const currentPhrase = typingPhrases[typingIndex];

  if (!deleting) {
    typingEl.textContent = currentPhrase.slice(0, charIndex + 1);
    charIndex += 1;

    if (charIndex === currentPhrase.length) {
      deleting = true;
      setTimeout(typeLoop, 1500);
      return;
    }
  } else {
    typingEl.textContent = currentPhrase.slice(0, charIndex - 1);
    charIndex -= 1;

    if (charIndex === 0) {
      deleting = false;
      typingIndex = (typingIndex + 1) % typingPhrases.length;
    }
  }

  setTimeout(typeLoop, deleting ? 40 : 80);
}

function handleLoader() {
  window.setTimeout(() => {
    loader?.classList.add("hidden");
  }, prefersReducedMotion ? 100 : 1900);
}

function toggleMenu(forceClose = false) {
  if (!navLinks || !burger) return;

  const shouldOpen = forceClose ? false : !navLinks.classList.contains("open");
  navLinks.classList.toggle("open", shouldOpen);
  burger.classList.toggle("active", shouldOpen);
  burger.setAttribute("aria-expanded", String(shouldOpen));
}

function setActiveLink() {
  const sections = [...sectionLinks]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const scrollY = window.scrollY + 140;
  let activeId = "#home";

  sections.forEach((section) => {
    if (scrollY >= section.offsetTop) {
      activeId = `#${section.id}`;
    }
  });

  sectionLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === activeId);
  });
}

function handleScrollUI() {
  const scrolled = window.scrollY > 40;
  nav?.classList.toggle("scrolled", scrolled);
  backTop?.classList.toggle("visible", window.scrollY > 500);
  setActiveLink();
}

function initReveal() {
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("visible"));
    skillBars.forEach((bar) => {
      bar.style.width = `${bar.dataset.width || 0}%`;
    });
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("visible");

        if (entry.target.classList.contains("skill-category")) {
          entry.target.querySelectorAll(".skill-bar-fill").forEach((bar) => {
            bar.style.width = `${bar.dataset.width || 0}%`;
          });
        }

        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.18 }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

function initCustomCursor() {
  if (!cursor || !trail || window.innerWidth < 641 || prefersReducedMotion) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let trailX = mouseX;
  let trailY = mouseY;

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursor.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  const interactiveEls = document.querySelectorAll("a, button, input, textarea");
  interactiveEls.forEach((el) => {
    el.addEventListener("mouseenter", () => {
      trail.style.width = "62px";
      trail.style.height = "62px";
    });
    el.addEventListener("mouseleave", () => {
      trail.style.width = "42px";
      trail.style.height = "42px";
    });
  });

  function animateTrail() {
    trailX += (mouseX - trailX) * 0.16;
    trailY += (mouseY - trailY) * 0.16;
    trail.style.transform = `translate(${trailX}px, ${trailY}px)`;
    requestAnimationFrame(animateTrail);
  }

  animateTrail();
}

function initTiltEffect() {
  if (!photoRing || prefersReducedMotion) return;

  photoRing.addEventListener("mousemove", (event) => {
    const rect = photoRing.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 12;
    const rotateX = (0.5 - (y / rect.height)) * 12;

    photoRing.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  photoRing.addEventListener("mouseleave", () => {
    photoRing.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  });
}

function initImageFallback() {
  if (!photoImg || !photoPlaceholder) return;

  if (!photoImg.getAttribute("src")) {
    photoImg.style.display = "none";
    photoPlaceholder.style.display = "grid";
    return;
  }

  photoImg.addEventListener("error", () => {
    photoImg.style.display = "none";
    photoPlaceholder.style.display = "grid";
  });

  photoImg.addEventListener("load", () => {
    photoImg.style.display = "block";
    photoPlaceholder.style.display = "none";
  });
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

window.submitForm = function submitForm() {
  const name = document.getElementById("fname");
  const email = document.getElementById("femail");
  const message = document.getElementById("fmsg");
  const formMsg = document.getElementById("formMsg");

  if (!name || !email || !message || !formMsg) return;

  const cleanName = name.value.trim();
  const cleanEmail = email.value.trim();
  const cleanMessage = message.value.trim();

  if (!cleanName || !cleanEmail || !cleanMessage) {
    formMsg.style.color = "#fda4af";
    formMsg.textContent = "Please fill in all fields before sending your message.";
    return;
  }

  if (!validateEmail(cleanEmail)) {
    formMsg.style.color = "#fda4af";
    formMsg.textContent = "Please enter a valid email address.";
    return;
  }

  const subject = encodeURIComponent(`Portfolio inquiry from ${cleanName}`);
  const bodyText = encodeURIComponent(
    `Hi Kangna,\n\n${cleanMessage}\n\nFrom,\n${cleanName}\n${cleanEmail}`
  );

  formMsg.style.color = "var(--success)";
  formMsg.textContent = "Opening your email app so you can send the message.";
  window.location.href = `mailto:kangnasingh4321@gmail.com?subject=${subject}&body=${bodyText}`;
}

function initEvents() {
  burger?.addEventListener("click", () => toggleMenu());

  sectionLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMenu(true));
  });

  document.addEventListener("click", (event) => {
    if (!nav?.contains(event.target)) {
      toggleMenu(true);
    }
  });

  themeBtn?.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  window.addEventListener("scroll", handleScrollUI, { passive: true });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) {
      toggleMenu(true);
    }
  });
}

initTheme();
handleLoader();
handleScrollUI();
initReveal();
initCustomCursor();
initTiltEffect();
initImageFallback();
initEvents();
typeLoop();
