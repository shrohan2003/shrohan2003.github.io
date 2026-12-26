const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Night and day. The app pictures change with the page. */
const button = document.querySelector('#mode');
const pictures = [...document.querySelectorAll('img[data-day]')].map(img => ({ img, night: img.getAttribute('src'), day: img.dataset.day }));

function showMode() {
  const mode = root.dataset.mode;
  const next = mode === 'night' ? 'day' : 'night';
  button.setAttribute('aria-label', `Switch to ${next} mode`);
  document.querySelector('#mode-word').textContent = next === 'day' ? 'Day' : 'Night';
  for (const picture of pictures) picture.img.src = picture[mode];
}

button.addEventListener('click', () => {
  const mode = root.dataset.mode === 'night' ? 'day' : 'night';
  try { localStorage.setItem('portfolio-mode', mode); } catch { /* private window: the choice lasts for this visit */ }
  const change = () => {
    root.dataset.mode = mode;
    document.querySelector('meta[name="theme-color"]').content = mode === 'night' ? '#16181a' : '#ffffff';
    showMode();
  };
  if (document.startViewTransition && !still) document.startViewTransition(change);
  else change();
});
if (root.dataset.mode === 'day') showMode();

/* The header shows the blood group until the big name has left the screen, then the name */
const header = document.querySelector('.site');
const name = document.querySelector('.hero h1');
if (name && 'IntersectionObserver' in window) {
  new IntersectionObserver(entries => header.classList.toggle('top', entries.at(-1).isIntersecting), { rootMargin: '-52px 0px 0px' }).observe(name);

  /* The section on the screen is marked in the menu */
  const places = [...header.querySelectorAll('nav a')].map(a => [document.querySelector(a.hash), a]);
  const watcher = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const [, a] = places.find(([section]) => section === target);
      if (isIntersecting) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -55% 0px' });
  for (const [section] of places) watcher.observe(section);
}

/* The line from idea to live runs once, when it comes into view */
const line = document.querySelector('.line');
if (line && 'IntersectionObserver' in window) {
  [...line.children].forEach((stop, i) => stop.style.setProperty('--i', i));
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    line.classList.add('go');
    observer.disconnect();
  }, { threshold: .5 }).observe(line);
}

/* Photos */
const gallery = document.querySelector('#gallery');
if (gallery) {
  const photo = gallery.querySelector('#photo');
  let current = 0;
  let startX = null;

  const show = index => {
    current = (index + PHOTOS.length) % PHOTOS.length;
    const [src, words] = PHOTOS[current];
    photo.src = src;
    photo.alt = words;
    gallery.querySelector('#caption').textContent = `${words}, ${current + 1} of ${PHOTOS.length}`;
  };

  document.querySelectorAll('[data-photo]').forEach(opener => opener.addEventListener('click', () => {
    show(Number(opener.dataset.photo));
    gallery.showModal();
  }));
  gallery.querySelector('#previous').addEventListener('click', () => show(current - 1));
  gallery.querySelector('#next').addEventListener('click', () => show(current + 1));
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  photo.addEventListener('pointerdown', event => { startX = event.clientX; });
  photo.addEventListener('pointerup', event => {
    const moved = event.clientX - startX;
    if (Math.abs(moved) > 40) show(current + (moved < 0 ? 1 : -1));
  });
  photo.draggable = false;
}
