'use strict';
document.documentElement.classList.add('js');
const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#nav-links');
menuButton.hidden = false;
function closeMenu() {
  menu.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
});
menu.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;
  closeMenu();
  if (window.matchMedia('(max-width: 1024px)').matches) {
    const target = document.querySelector(link.getAttribute('href'));
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-nav')) closeMenu();
});
window.matchMedia('(max-width: 1024px)').addEventListener('change', closeMenu);
const links = Array.from(menu.querySelectorAll('a'));
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter(entry => entry.isIntersecting);
    if (!visible.length) return;
    const id = visible[visible.length - 1].target.id;
    links.forEach(link => {
      if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-10% 0px -65% 0px' });
  links.forEach(link => observer.observe(document.querySelector(link.getAttribute('href'))));
}

const stories = [
  {
    title: 'In 2008, lead singer Dan Reynolds met drummer Andrew Tolman at Brigham Young University where they were both students',
    body: 'Tolman recruited longtime high school friend Daniel Wayne “Wing” Sermon, who had graduated from Berklee College of Music. Tolman later recruited his wife, Brittany Tolman, to sing backup and play keys.',
    era: 'Early years (2008–10)'
  },
  {
    title: 'September 4 world heard Night Visions, the first full album',
    body: 'It reached the 2 position in the chart Billboard 200. The single “It’s Time” took 22nd place in the Billboard Hot 100, 4th in the Billboard Alternative and Billboard Rock, and went platinum.',
    era: 'Night Visions (2012)'
  },
  {
    title: 'The album was recorded during 2014 at the band’s home studio in Las Vegas, Nevada',
    body: 'Self-produced by members of the band along with English hip-hop producer Alexander Grant, known by his moniker Alex da Kid, the album was released by Interscope Records and Grant’s KIDinaKORNER label.',
    era: 'Smoke + Mirrors (2015)'
  }
];
let storyIndex = 0;
const dots = Array.from(document.querySelectorAll('.slider-dot'));
function showStory(index) {
  storyIndex = (index + stories.length) % stories.length;
  const story = stories[storyIndex];
  document.querySelector('#story-title').textContent = story.title;
  document.querySelector('#story-body').textContent = story.body;
  document.querySelector('#story-era').textContent = story.era;
  dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === storyIndex)));
}
document.querySelector('.previous').addEventListener('click', () => showStory(storyIndex - 1));
document.querySelector('.next').addEventListener('click', () => showStory(storyIndex + 1));
dots.forEach((dot, i) => dot.addEventListener('click', () => showStory(i)));
const historyDetails = [
  'In 2008, Dan Reynolds met Andrew Tolman at Brigham Young University.',
  'Tolman recruited longtime high school friend Daniel Wayne “Wing” Sermon.',
  'Tolman later recruited his wife, Brittany Tolman, to sing backup and play keys.',
  'The band recorded Hell and Silence at Battle Born Studios in Las Vegas.',
  'Night Visions became the band’s first full album.'
];
const historyButtons = Array.from(document.querySelectorAll('[data-history]'));
historyButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    historyButtons.forEach((item, i) => {
      const active = i === index;
      item.setAttribute('aria-pressed', String(active));
      const detail = document.getElementById(item.getAttribute('aria-controls'));
      detail.hidden = !active;
      if (active) detail.textContent = historyDetails[i];
    });
  });
});
const contactForm = document.querySelector('#contact-form');
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  for (const name of ['name', 'email', 'message']) {
    contactForm.elements[name].value = contactForm.elements[name].value.trim();
  }
  if (!contactForm.reportValidity()) return;
  document.querySelector('#form-status').textContent = 'Your message is ready. Sending is not connected in this preview.';
});
