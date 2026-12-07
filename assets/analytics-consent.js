(() => {
  'use strict';
  const id = window.BIIBAMARU_GA4_ID;
  if (typeof id !== 'string' || !/^G-[A-Z0-9]{6,20}$/.test(id)) return;
  const key = 'biibamaru:analytics:v1';
  const disabled = 'ga-disable-' + id;
  const panel = document.getElementById('analytics-consent');
  const open = document.getElementById('analytics-settings');
  const yes = document.getElementById('analytics-allow');
  const no = document.getElementById('analytics-deny');
  const heading = document.getElementById('analytics-consent-title');
  const note = document.getElementById('analytics-note');
  if (!panel || !open || !yes || !no || !heading || !note) return;
  window[disabled] = true;
  let tag;
  let closing = false;
  let openedByUser = false;
  const denied = {analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'};
  function read() {
    try {
      const choice = window.localStorage.getItem(key);
      return choice === 'allow' || choice === 'deny' ? choice : '';
    } catch (_) { return null; }
  }
  function save(choice) {
    try {
      window.localStorage.setItem(key, choice);
      if (read() === choice) return true;
    } catch (_) { /* Storage can be blocked by the browser. */ }
    if (choice === 'deny') {
      try { window.localStorage.removeItem(key); } catch (_) { /* Already stopped in this document. */ }
    }
    return false;
  }
  function begin() {
    if (tag || closing || read() !== 'allow') return;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', denied);
    window.gtag('set', 'ads_data_redaction', true);
    window.gtag('consent', 'update', {...denied, analytics_storage: 'granted'});
    window.gtag('js', new Date());
    window.gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none',
      cookie_flags: 'SameSite=Lax;Secure',
      cookie_expires: 7776000,
      cookie_update: false,
      page_location: window.location.origin + window.location.pathname,
      page_referrer: referrerOrigin()
    });
    tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(tag);
  }
  function referrerOrigin() {
    try {
      const referrer = new URL(document.referrer);
      return /^(https?):$/.test(referrer.protocol) ? referrer.origin + '/' : '';
    } catch (_) { return ''; }
  }
  function eraseCookies() {
    try {
      const names = document.cookie.split(';').map(c => c.trim().split('=')[0]);
      for (const name of names) {
        if (!/^_ga(?:_[A-Z0-9]+)?$/.test(name)) continue;
        const expiry = name + '=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; SameSite=Lax; Secure';
        document.cookie = expiry;
        document.cookie = expiry + '; Domain=' + window.location.hostname;
      }
    } catch (_) { /* The browser can block cookie access. */ }
  }
  function stop(reload) {
    window[disabled] = true;
    if (!tag) return;
    closing = true;
    tag.remove();
    eraseCookies();
    // Unload the third-party script after revocation; no more events after reloading.
    if (reload) window.location.reload();
  }
  function hide() {
    panel.hidden = true;
    open.setAttribute('aria-expanded', 'false');
    if (openedByUser || panel.contains(document.activeElement)) open.focus();
    openedByUser = false;
  }
  function show(focus) {
    panel.hidden = false;
    open.setAttribute('aria-expanded', 'true');
    if (focus) heading.focus();
  }
  function reconcile() {
    if (tag && read() !== 'allow') {
      stop(true);
    } else if (!tag && read() === 'deny') {
      hide();
    }
  }
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) reconcile();
  });
  window.addEventListener('pageshow', reconcile);
  open.hidden = false;
  open.addEventListener('click', () => {
    openedByUser = true;
    show(true);
  });
  yes.addEventListener('click', () => {
    if (save('allow')) {
      begin();
      hide();
    } else {
      stop(false);
      note.textContent = '設定を保存できなかったため、アクセス解析は行いません。';
    }
  });
  no.addEventListener('click', () => {
    const active = Boolean(tag);
    if (active) window[disabled] = true;
    const saved = save('deny');
    stop(saved);
    if (saved) hide();
    else note.textContent = 'アクセス解析を停止しました。ただし、このブラウザでは選択を保存できませんでした。';
  });
  const choice = read();
  if (choice === 'allow') {
    // Verify storage is still usable, rather than relying on an earlier permission.
    if (save('allow')) begin();
    else {
      yes.disabled = true;
      note.textContent = '設定を保存できないため、アクセス解析は行いません。';
      show(false);
    }
  } else if (choice !== 'deny') {
    if (choice === null) {
      yes.disabled = true;
      note.textContent = '設定を保存できないため、アクセス解析は行いません。';
    }
    show(false);
  }
})();
