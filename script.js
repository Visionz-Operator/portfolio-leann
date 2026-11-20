// ---------- Barre de navigation : ombre au défilement + bouton actif ----------
const nav = document.querySelector('.nav');
// seuls les boutons qui pointent vers une section de la page courante changent d'état au défilement
const links = document.querySelectorAll('.nav__links a[data-section]');

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 10);
}, { passive: true });

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((a) => a.classList.toggle('is-active', a.dataset.section === entry.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('section[id]').forEach((s) => observer.observe(s));

// ---------- Filtres des productions ----------
const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.card:not(a)'); // cartes cliquables (il n'y en a plus sur l'accueil)

filters.forEach((btn) => {
  btn.addEventListener('click', () => {
    filters.forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    document.querySelectorAll('.project[data-cat]').forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f));
  });
});

// ---------- Fenêtre d'agrandissement d'un projet ----------
// (n'existe que sur la page d'accueil)
const box = document.querySelector('.lightbox') || document.createElement('dialog');
const media = box.querySelector('.lightbox__media') || document.createElement('div');
const info = box.querySelector('.lightbox__info') || document.createElement('div');

function openCard(card) {
  media.innerHTML = '';
  const video = (card.dataset.video || '').trim();
  if (video) {
    if (/\.(mp4|webm|mov)$/i.test(video)) {
      const v = document.createElement('video');
      v.src = video; v.controls = true; v.playsInline = true;
      media.appendChild(v);
    } else {
      const f = document.createElement('iframe');
      f.src = video; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
      media.appendChild(f);
    }
  }
  (card.dataset.images || '').split(',').map((s) => s.trim()).filter(Boolean).forEach((src) => {
    const img = document.createElement('img');
    img.src = src; img.alt = '';
    media.appendChild(img);
  });
  media.hidden = !media.children.length;

  // contenu détaillé (fiches) s'il existe, sinon le texte de la carte
  const body = (card.querySelector('.card__detail') || card.querySelector('.card__body')).cloneNode(true);
  info.innerHTML = body.innerHTML;
  box.showModal();
  box.scrollTop = 0;
}

cards.forEach((card) => {
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.addEventListener('click', () => openCard(card));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(card); }
  });
});

box.querySelector('.lightbox__close')?.addEventListener('click', () => box.close());
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
box.addEventListener('close', () => { media.innerHTML = ''; });

// ---------- Effet de défilement animé au clic sur les boutons / liens internes ----------
const easeInOutCubic = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function smoothScrollTo(targetY, duration = 900) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    window.scrollTo(0, startY + distance * easeInOutCubic(t));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    const target = id === '#' ? null : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const navH = nav.offsetHeight;
    const y = id === '#accueil' ? 0 : target.getBoundingClientRect().top + window.scrollY - navH;
    smoothScrollTo(y);
    history.replaceState(null, '', id);
  });
});

// ---------- Fondu quand on change de page ----------
const FADE_MS = 350;
document.querySelectorAll('a[href]').forEach((link) => {
  const href = link.getAttribute('href');
  if (href.startsWith('#') || link.target === '_blank' || /^(https?:|mailto:|tel:)/.test(href)) return;
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // ouverture dans un nouvel onglet : pas de fondu
    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(() => { window.location.href = link.href; }, FADE_MS);
  });
});
// retour avec le bouton « Précédent » : on réaffiche la page
window.addEventListener('pageshow', (e) => { if (e.persisted) document.body.classList.remove('is-leaving'); });
