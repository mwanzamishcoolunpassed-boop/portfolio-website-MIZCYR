/* MIZCYR navigation and lightweight motion enhancements. */
const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const navLinks = document.querySelectorAll(".nav-link");
const pageSections = document.querySelectorAll(".page-section");

function closeMenu() {
  if (!menuBtn || !mobileMenu) return;
  menuBtn.classList.remove("active");
  mobileMenu.classList.remove("active");
  menuBtn.setAttribute("aria-expanded", "false");
}

if (menuBtn && mobileMenu) {
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("active");
    menuBtn.classList.toggle("active", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

function showSection(targetId, clickedLink) {
  const targetSection = document.getElementById(targetId);
  if (!targetSection || !targetSection.classList.contains("page-section")) return false;

  pageSections.forEach(section => {
    section.style.display = section === targetSection ? "block" : "none";
  });

  navLinks.forEach(link => {
    const active = link.getAttribute("href") === `#${targetId}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  closeMenu();
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  refreshReveals();
  return true;
}

navLinks.forEach(link => {
  link.addEventListener("click", event => {
    const href = link.getAttribute("href") || "";
    if (!href.startsWith("#")) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;

    const targetSection = target.classList.contains("page-section") ? target : target.closest(".page-section");
    if (!targetSection) return;
    event.preventDefault();

    if (target.classList.contains("page-section")) {
      showSection(target.id, link);
      return;
    }

    if (getComputedStyle(targetSection).display === "none") {
      showSection(targetSection.id, link);
    } else {
      closeMenu();
    }
    requestAnimationFrame(() => target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center"
    }));
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});

let revealObserver;
function refreshReveals() {
  const revealItems = document.querySelectorAll(".page-section[style*='display: block'] .reveal-card, #home .reveal-card");
  if (revealObserver) revealObserver.disconnect();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(item => item.classList.add("is-visible"));
    return;
  }
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 75}ms`;
    revealObserver.observe(item);
  });
}

refreshReveals();
