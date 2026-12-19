const inEnglish = document.documentElement.lang === 'en';
'use strict';

const bar = document.querySelector('.bar');
const menu = bar.querySelector('.menu');
function indicateScroll() { bar.classList.toggle('stuck', window.scrollY > 2); }
indicateScroll();
window.addEventListener('scroll', indicateScroll, { passive: true });

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', inEnglish ? (open ? 'Close menu' : 'Open menu') : (open ? '메뉴 닫기' : '메뉴 열기'));
}
menu.hidden = false;
menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('focusin', event => {
  if (!bar.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (menu.getAttribute('aria-expanded') !== 'true') return;
  if (event.key === 'Escape') {
    showMenu(false);
    menu.focus();
  }
});

const copy = document.querySelector('.copy');
const statusText = document.querySelector('.copy-msg');
copy.hidden = false;
let timer;
copy.addEventListener('click', async () => {
  const email = document.querySelector('.mail a').textContent.trim();
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(email);
    copy.classList.add('copied');
    statusText.textContent = inEnglish ? 'Email address copied.' : '메일 주소를 복사했습니다.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('.mail a'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusText.textContent = inEnglish ? 'Copy the selected address.' : '선택된 주소를 직접 복사해 주세요.';
  }
  timer = setTimeout(() => {
    statusText.textContent = '';
    copy.classList.remove('copied');
  }, 3000);
});

const shots = document.getElementById('shots');
if (shots) {
  const cards = [...shots.querySelectorAll('a')];
  const controls = document.querySelector('.controls');
  const prev = controls.querySelector('.prev');
  const next = controls.querySelector('.next');
  controls.hidden = false;
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  prev.onclick = () => shots.scrollBy({ left: -step() });
  next.onclick = () => shots.scrollBy({ left: step() });
  function updateControls() {
    prev.disabled = shots.scrollLeft < 2;
    next.disabled = shots.scrollWidth - shots.scrollLeft - shots.clientWidth < 2;
  }
  shots.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls);
  updateControls();

  const viewer = document.querySelector('.viewer');
  if (viewer.showModal) {
    let index = 0;
    const image = viewer.querySelector('img');
    function showShot(n) {
      index = (n + cards.length) % cards.length;
      const active = cards[index];
      image.src = active.href;
      image.alt = active.querySelector('img').alt;
      document.getElementById('viewer-label').textContent = (index + 1) + ' / ' + cards.length + '　' + active.querySelector('span').textContent;
    }
    cards.forEach((card, i) => card.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showShot(i);
      viewer.showModal();
    }));
    viewer.querySelector('.close').onclick = () => viewer.close();
    viewer.querySelector('.prev').onclick = () => showShot(index - 1);
    viewer.querySelector('.next').onclick = () => showShot(index + 1);
    let touchStart = null;
    image.addEventListener('touchstart', event => {
      touchStart = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    image.addEventListener('touchend', event => {
      if (!touchStart || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - touchStart.clientX;
      const dy = end.clientY - touchStart.clientY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) showShot(index + (dx < 0 ? 1 : -1));
      touchStart = null;
    });
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') showShot(index + 1);
      if (event.key === 'ArrowLeft') showShot(index - 1);
    });
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
  }
}

const switchApp = document.querySelector('.switch-app');
if (switchApp) {
  const choices = [...switchApp.querySelectorAll('button')];
  const zoom = document.querySelector('.guide-zoom');
  zoom.querySelector('.close').onclick = () => zoom.close();
  zoom.addEventListener('click', event => {
    if (event.target === zoom) zoom.close();
  });
  for (const choice of choices) {
    const panel = document.getElementById(choice.getAttribute('aria-controls'));
    panel.hidden = choice.getAttribute('aria-pressed') !== 'true';
    choice.addEventListener('click', () => {
      for (const button of choices) {
        button.setAttribute('aria-pressed', String(button === choice));
        document.getElementById(button.getAttribute('aria-controls')).hidden = button !== choice;
      }
    });
    const device = panel.querySelector('.device');
    const picture = device.querySelector('img');
    device.addEventListener('click', event => {
      if (!zoom.showModal || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const image = zoom.querySelector('img');
      image.src = picture.src;
      image.alt = picture.alt;
      zoom.showModal();
    });
    const steps = panel.querySelectorAll('.steps details');
    for (const step of steps) {
      step.addEventListener('toggle', () => {
        if (!step.open) return;
        for (const other of steps) if (other !== step) other.open = false;
        picture.src = device.href = step.dataset.src;
        picture.alt = step.dataset.alt;
      });
    }
  }
  switchApp.hidden = false;
}

const catalog = document.getElementById('projects');
if (catalog) {
  const filters = catalog.querySelectorAll('.status-filter a');
  const updateState = () => {
    const active = location.hash === '#development' ? '#development' : '#projects';
    for (const link of filters) {
      if (link.hash === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };
  for (const link of filters) {
    const selector = link.hash === '#development' ? '.project.in-progress' : '.project';
    const count = document.createElement('span');
    count.textContent = catalog.querySelectorAll(selector).length;
    link.append(count);
  }
  updateState();
  window.addEventListener('hashchange', updateState);
}
