import './style.css';

const sections = [
  'announcement',
  'header',
  'hero',
  'trust',
  'signature',
  'menu',
  'why',
  'gallery',
  'offers',
  'reviews',
  'reservation',
  'location',
  'footer',
];

async function loadSections() {
  const app = document.querySelector('#app');
  const wrapper = document.createDocumentFragment();

  const results = await Promise.all(
    sections.map(name =>
      fetch(`/sections/${name}.html`)
        .then(r => r.text())
        .catch(() => `<!-- failed to load ${name} -->`)
    )
  );

  results.forEach(html => {
    const div = document.createElement('div');
    div.innerHTML = html;
    while (div.firstChild) wrapper.appendChild(div.firstChild);
  });

  app.appendChild(wrapper);
  initAll();
}

function initAll() {
  initHeader();
  initMenuTabs();
  initBookingForm();
  initScrollAnimations();
  setMinDate();
}

function initHeader() {
  const header = document.getElementById('site-header');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!header) return;

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  hamburger?.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    mobileMenu?.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobileMenu?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger?.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const offset = header.offsetHeight + 8;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

function initMenuTabs() {
  const tabs = document.querySelectorAll('.menu-tab');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.menu-category').forEach(cat => {
        cat.classList.remove('active');
      });
      const active = document.getElementById(`menu-${target}`);
      if (active) active.classList.add('active');
    });
  });
}

function initBookingForm() {
  const form = document.getElementById('booking-form');
  const success = document.getElementById('form-success');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.querySelector('#f-name').value.trim();
    const phone = form.querySelector('#f-phone').value.trim();
    const date = form.querySelector('#f-date').value;
    const time = form.querySelector('#f-time').value;
    const guests = form.querySelector('#f-guests').value;

    if (!name || !phone || !date || !time || !guests) {
      highlightEmpty(form);
      return;
    }

    form.style.display = 'none';
    if (success) {
      success.classList.add('show');
    }
  });
}

function highlightEmpty(form) {
  const required = form.querySelectorAll('[required]');
  required.forEach(el => {
    if (!el.value.trim()) {
      el.style.borderColor = 'var(--error)';
      el.addEventListener('input', () => { el.style.borderColor = ''; }, { once: true });
    }
  });
}

function setMinDate() {
  const dateInput = document.getElementById('f-date');
  if (!dateInput) return;
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
}

function initScrollAnimations() {
  const selectors = [
    '.dish-card',
    '.why-card',
    '.gallery-item',
    '.offer-card',
    '.review-card',
  ];

  const allEls = selectors.flatMap(sel => [...document.querySelectorAll(sel)]);

  allEls.forEach((el, i) => {
    const delay = (i % 6) * 0.07;
    el.style.cssText += `opacity:0;transform:translateY(20px);transition:opacity 0.5s ease ${delay}s,transform 0.5s ease ${delay}s;`;
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  allEls.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', loadSections);
