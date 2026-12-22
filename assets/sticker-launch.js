(() => {
  'use strict';
  // Never send preview traffic; obey the existing consent state.
  if (location.origin !== 'https://biibamaru.github.io') return;
  document.querySelectorAll('a[data-line-store="vol1"], a[data-line-store="vol2"], a[data-line-store="vol3"]').forEach(link => {
    link.addEventListener('click', () => {
      try {
        const id = window.BIIBAMARU_GA4_ID;
        if (localStorage.getItem('biibamaru:analytics:v1') !== 'allow'
          || !id || window['ga-disable-' + id] !== false
          || typeof window.gtag !== 'function') return;
        window.gtag('event', 'line_store_click', {sticker_pack: link.dataset.lineStore, destination: 'line_store'});
      } catch (_) { /* Link navigation must not depend on analytics. */ }
    });
  });
})();
