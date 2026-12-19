// /en/ is always available as an explicit English URL. The original routes
// select the preferred language without contacting a location service.
(() => {
  const current = document.documentElement.lang;
  const other = current === 'en' ? 'ko' : 'en';
  const key = 'hb-studio-language';
  const url = new URL(location.href);
  const target = new URL(document.currentScript.dataset.other, url);
  if (url.protocol !== 'file:') target.pathname = target.pathname.replace(/index\.html$/, '');
  target.search = url.search;
  target.searchParams.delete('lang');

  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  const browser = navigator.languages?.[0] || navigator.language || 'ko';
  const preferred = choice === 'ko' || choice === 'en' ? choice :
    (/^ko(?:-|$)/i.test(browser) ? 'ko' : 'en');
  const koreanLink = url.searchParams.get('lang') === 'ko';
  if (current === 'ko' && !koreanLink && preferred === 'en') {
    target.hash = location.hash;
    location.replace(target.href);
    return;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const link = document.querySelector('.language-link');
    if (other === 'ko') target.searchParams.set('lang', 'ko');
    function updateLink() {
      target.hash = location.hash;
      link.href = target.href;
    }
    updateLink();
    window.addEventListener('hashchange', updateLink);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      try {
        localStorage.setItem(key, other);
        if (localStorage.getItem(key) === other) {
          target.searchParams.delete('lang');
          updateLink();
        }
      } catch {}
    });
    // Keep a manually selected Korean route usable even when storage is blocked.
    if (current === 'ko' && koreanLink && preferred !== 'ko') {
      for (const a of document.querySelectorAll('a[href$=".html"], a[href*=".html#"]')) {
        if (a === link || a.origin !== location.origin) continue;
        const next = new URL(a.href);
        next.searchParams.set('lang', 'ko');
        a.href = next.href;
      }
    }
  });
})();
