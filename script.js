// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');

toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

links.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  })
);

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

// ===== Hero slides =====
// Change the big titles and texts here. "show" is which projects appear in the row:
// 'all', or a data-category used on the cards in index.html.
const SLIDES = [
  { title: 'Commissions', show: 'all', scene: 'dusk',
    text: "I'm ATL. I take on commissioned projects from first sketch to final file, built around what you actually need." },
  { title: 'Illustration', show: 'illustration', scene: 'dawn',
    text: 'Characters, covers and artwork drawn for your story. You approve a rough sketch before anything is finished.' },
  { title: 'Branding', show: 'branding', scene: 'forest',
    text: 'Logos, colours and merch that belong together, for small businesses and creators.' },
  { title: 'Digital', show: 'digital', scene: 'night',
    text: 'Stream overlays, templates and post graphics, delivered as files that are ready to use.' }
];

const $ = sel => document.querySelector(sel);
const pad = n => String(n).padStart(2, '0');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const cards = [...document.querySelectorAll('.card')];
const track = $('.track');
const heroText = $('.hero-text');
const nextTitle = $('.next-title');
const rail = $('.rail-line');
const scenes = { dusk: $('.scene') };
let slide = 0;
let active = 0;

SLIDES.forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = i + 1;
  b.setAttribute('aria-label', s.title);
  b.addEventListener('click', () => showSlide(i));
  rail.append(b);
});

function showScene(name) {
  if (!scenes[name]) {
    const el = document.createElement('div');
    el.className = 'scene';
    el.style.backgroundImage = `url(images/scene-${name}.webp)`;
    $('.scenes').append(el);
    scenes[name] = el;
    el.offsetWidth; // lets the first fade run
  }
  Object.entries(scenes).forEach(([key, el]) => el.classList.toggle('on', key === name));
}

const shownCards = () => cards.filter(c => !c.hidden);

function showSlide(i) {
  slide = i;
  const s = SLIDES[i];
  $('#slide-title').textContent = s.title;
  $('#slide-text').textContent = s.text;
  nextTitle.textContent = SLIDES[(i + 1) % SLIDES.length].title;
  $('.rail-count').textContent = `${pad(i + 1)}/${pad(SLIDES.length)}`;
  [...rail.children].forEach((b, n) => b.setAttribute('aria-current', n === i));
  showScene(s.scene);

  cards.forEach(c => { c.hidden = s.show !== 'all' && c.dataset.category !== s.show; });
  const shown = shownCards();
  shown.forEach((c, n) => {
    c.querySelector('.dots').innerHTML = shown.map((_, k) => `<i${k <= n ? ' class="on"' : ''}></i>`).join('');
  });
  $('.counter .total').textContent = pad(shown.length);
  track.scrollTo({ left: 0, behavior: 'instant' });
  setActive(0);

  // Replay the entrance animation
  [heroText, track].forEach(el => {
    el.classList.remove('enter');
    el.offsetWidth;
    el.classList.add('enter');
  });
}

nextTitle.addEventListener('click', () => showSlide((slide + 1) % SLIDES.length));

// ===== Project row =====
function setActive(n) {
  const shown = shownCards();
  active = Math.max(0, Math.min(n, shown.length - 1));
  shown.forEach((c, i) => c.classList.toggle('active', i === active));
  $('.counter .now').textContent = pad(active + 1);
  $('[data-step="-1"]').disabled = active === 0;
  $('[data-step="1"]').disabled = active === shown.length - 1;
}

const cardStep = () => {
  const [a, b] = shownCards();
  return b ? b.offsetLeft - a.offsetLeft : a.offsetWidth;
};

function goTo(n) {
  const i = Math.max(0, Math.min(n, shownCards().length - 1));
  track.scrollTo({ left: i * cardStep(), behavior: calm.matches ? 'instant' : 'smooth' });
}

track.addEventListener('scroll', () => {
  const n = Math.round(track.scrollLeft / cardStep());
  if (n !== active) setActive(n);
}, { passive: true });

track.addEventListener('keydown', e => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!step) return;
  e.preventDefault();
  goTo(active + step);
});

document.querySelectorAll('.arrow').forEach(b =>
  b.addEventListener('click', () => goTo(active + Number(b.dataset.step)))
);

// ===== Saved references: added to the commission request =====
const saved = new Set();

function updateSaved() {
  const el = $('.saved');
  el.hidden = !saved.size;
  el.textContent = `References you saved: ${[...saved].join(', ')}`;
}

// ===== Project viewer =====
const viewer = $('.viewer');

cards.forEach(card => {
  const title = card.querySelector('h3').textContent;
  const save = card.querySelector('.save');

  save.addEventListener('click', () => {
    const on = !saved.has(title);
    on ? saved.add(title) : saved.delete(title);
    save.setAttribute('aria-pressed', on);
    updateSaved();
  });

  card.querySelector('.card-open').addEventListener('click', () => {
    const img = card.querySelector('img');
    const big = viewer.querySelector('img');
    big.src = img.src;
    big.alt = img.alt;
    viewer.querySelector('h2').textContent = title;
    viewer.querySelector('p').textContent = card.querySelector('.card-text').textContent;
    viewer.querySelector('.btn').onclick = () => {
      saved.add(title);
      save.setAttribute('aria-pressed', 'true');
      updateSaved();
      viewer.close();
    };
    viewer.showModal();
  });
});

viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });

// Solid menu bar once the page is scrolled
const nav = $('.nav');
const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

showSlide(0);

// Contact form: validates, then opens the visitor's email app with the details filled in.
// To receive messages without email apps, point the form at a service like Formspree instead.
const form = document.querySelector('.contact-form');
const status = form.querySelector('.form-status');
const CONTACT_EMAIL = 'hello@example.com';

form.addEventListener('submit', e => {
  e.preventDefault();
  let valid = true;

  form.querySelectorAll('[required]').forEach(input => {
    const ok = input.type === 'email'
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())
      : input.value.trim() !== '';
    input.closest('.field').classList.toggle('error', !ok);
    if (!ok) valid = false;
  });

  if (!valid) {
    status.textContent = 'Please fill in your name, a valid email and a message.';
    status.className = 'form-status bad';
    return;
  }

  const data = new FormData(form);
  const subject = `Commission request: ${data.get('type')}`;
  const refs = saved.size ? `\n\nReferences I liked: ${[...saved].join(', ')}` : '';
  const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nType: ${data.get('type')}\n\n${data.get('message')}${refs}`;
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  status.textContent = 'Thanks! Your email app should open with your request ready to send.';
  status.className = 'form-status ok';
  form.reset();
});
