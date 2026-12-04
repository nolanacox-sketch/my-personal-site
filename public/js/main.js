// Belt-and-suspenders: some mobile browsers jump to a restored scroll
// position or a stale #hash after fonts/images finish loading and reflow
// the page, sometimes *after* the load event fires. Keep pinning the page
// to the top for a short window after load, until the user actually
// interacts (so we never fight a real scroll).
(function keepAtTopOnLoad() {
  let userInteracted = false;
  const markInteracted = () => {
    userInteracted = true;
  };
  ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach((evt) => {
    window.addEventListener(evt, markInteracted, { once: true, passive: true });
  });

  let frames = 0;
  function tick() {
    if (userInteracted || frames > 90) return;
    if (window.scrollY !== 0) window.scrollTo(0, 0);
    frames++;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Nav shadow once the page scrolls
const navbar = document.getElementById('navbar');
function onScroll() {
  navbar.classList.toggle('is-scrolled', window.scrollY > 10);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Highlight the nav link for the section currently in view
const navLinks = Array.from(document.querySelectorAll('.navbar-links a[href^="#"]:not(.nav-cta)'));
const spyTargets = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

const spyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
      });
    });
  },
  { rootMargin: '-45% 0px -50% 0px' }
);
spyTargets.forEach((target) => spyObserver.observe(target));

// Count-up for the stat numbers
function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion || !target) return;
  const duration = 1100;
  const start = performance.now();
  el.textContent = '0';
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Reveal elements as they scroll into view
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      entry.target.querySelectorAll('[data-count]').forEach(countUp);
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll('.reveal').forEach((target) => revealObserver.observe(target));

// Lightbox for photo gallery
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.querySelector('.lightbox-close');
const photoButtons = document.querySelectorAll('.photo-item');

function openLightbox(src, alt) {
  lightboxImg.src = src;
  lightboxImg.alt = alt;
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = '';
  document.body.style.overflow = '';
}

photoButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const img = button.querySelector('img');
    openLightbox(button.dataset.full, img.alt);
  });
});

lightboxClose.addEventListener('click', closeLightbox);

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
});
