'use strict';
document.querySelectorAll('[data-share]').forEach((panel) => {
  const data = {title: panel.dataset.shareTitle, url: panel.dataset.shareUrl};
  const native = panel.querySelector('[data-share-native]');
  const copy = panel.querySelector('[data-share-copy]');
  const status = panel.querySelector('[data-share-status]');
  if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
    native.hidden = false;
    native.addEventListener('click', async () => {
      status.textContent = '';
      try { await navigator.share(data); }
      catch (err) { if (err.name !== 'AbortError') status.textContent = '共有できませんでした。X、LINE、またはリンクのコピーをご利用ください。'; }
    });
  }
  if (navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(data.url); status.textContent = 'リンクをコピーしました。'; }
      catch (_) { status.textContent = 'コピーできませんでした。アドレス欄のURLをコピーしてください。'; }
    });
  }
});
