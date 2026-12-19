/* RapReal - comportamento do site (revelar ao rolar + destaque do menu) */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasObserver = 'IntersectionObserver' in window;

  /* 1) Revelar elementos ao rolar */
  const revealEls = document.querySelectorAll('.reveal');

  if (!hasObserver || reduceMotion) {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  }

  /* 2) Imagem que nao carregou: troca o icone quebrado por um bloco roxo da marca */
  const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E" +
    "%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%236a1fb0'/%3E" +
    "%3Cstop offset='1' stop-color='%23050505'/%3E%3C/linearGradient%3E%3C/defs%3E" +
    "%3Crect width='400' height='400' fill='url(%23g)'/%3E%3C/svg%3E";

  document.querySelectorAll('img').forEach(img => {
    const useFallback = () => {
      if (img.dataset.fallback) return;          // evita laco infinito
      img.dataset.fallback = '1';
      img.src = PLACEHOLDER;
    };
    img.addEventListener('error', useFallback);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) useFallback();
  });

  /* 3) Destacar no menu a secao que esta na tela (so na pagina principal) */
  const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  if (!hasObserver || links.length === 0) return;

  const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const sections = [...byId.keys()].map(id => document.getElementById(id)).filter(Boolean);

  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => a.removeAttribute('aria-current'));
      const link = byId.get(entry.target.id);
      if (link) {
        link.setAttribute('aria-current', 'true');
        /* rola so o menu (na horizontal); scrollIntoView mexeria na pagina e brigaria com a rolagem */
        const box = link.closest('.nav-links');
        if (box && box.scrollWidth > box.clientWidth) {
          box.scrollTo({
            left: link.offsetLeft - (box.clientWidth - link.offsetWidth) / 2,
            behavior: reduceMotion ? 'auto' : 'smooth'
          });
        }
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => spy.observe(s));
})();
