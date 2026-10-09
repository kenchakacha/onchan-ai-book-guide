(() => {
  'use strict';
  document.body.classList.add('js-ready');
  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('nav-links');
  const closeNav = () => { nav.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); };
  navToggle.addEventListener('click', () => {
    const opened = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(opened));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) { closeNav(); navToggle.focus(); }
  });
  function revealTarget() {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = document.getElementById(id);
    if (target?.classList.contains('method')) {
      target.open = true;
      target.querySelector('summary').setAttribute('aria-expanded', 'true');
    }
  }
  document.querySelectorAll('a[href^="#"]').forEach(anchor => anchor.addEventListener('click', () => {
    const target = document.getElementById(anchor.hash.slice(1));
    if (target?.classList.contains('method')) {
      target.open = true;
      target.querySelector('summary').setAttribute('aria-expanded', 'true');
    }
    closeNav();
  }));
  window.addEventListener('hashchange', revealTarget);
  revealTarget();
  document.querySelectorAll('details').forEach(detail => {
    const summary = detail.querySelector('summary');
    summary.setAttribute('aria-expanded', String(detail.open));
    detail.addEventListener('toggle', () => summary.setAttribute('aria-expanded', String(detail.open)));
  });

  function legacyCopy(text) {
    const active = document.activeElement;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.readOnly = true;
    textarea.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
    document.body.append(textarea);
    textarea.focus();
    textarea.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) { /* Manual selection remains available. */ }
    textarea.remove();
    active?.focus({ preventScroll: true });
    return copied;
  }
  document.querySelectorAll('[data-copy]').forEach(button => {
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      const code = document.getElementById(button.dataset.copy);
      const status = button.closest('.prompt').querySelector('.copy-status');
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(code.textContent);
          copied = true;
        }
      } catch (_) { /* Use the fallback below when permissions are unavailable. */ }
      if (!copied) copied = legacyCopy(code.textContent);
      if (copied) {
        button.textContent = 'コピーしました';
        status.textContent = 'コピーしました';
      } else {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = '本文を選択しました';
        status.textContent = 'コピーできなかったため本文を選択しました。選択した本文をコピーしてください。';
      }
      timer = setTimeout(() => { button.textContent = 'コピー'; status.textContent = ''; }, 2000);
    });
  });

  const inputs = [...document.querySelectorAll('.check-row input')];
  const storageKey = 'onchan-bonus-checklist-v1';
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved) && saved.length === inputs.length) inputs.forEach((input, i) => { input.checked = saved[i] === true; });
  } catch (_) { /* Checking works even when storage is blocked. */ }
  const updateChecks = () => {
    const count = inputs.filter(input => input.checked).length;
    document.getElementById('check-count').textContent = `${count} / 10`;
    document.getElementById('check-progress').value = count;
    const status = document.getElementById('check-status');
    status.textContent = count === 10 ? '✓ 公開準備OKです' : `${count} / 10`;
    status.classList.toggle('complete', count === 10);
    try { localStorage.setItem(storageKey, JSON.stringify(inputs.map(input => input.checked))); } catch (_) { /* No network or server storage is used. */ }
  };
  inputs.forEach(input => input.addEventListener('change', updateChecks));
  document.getElementById('reset-checks').addEventListener('click', () => { inputs.forEach(input => { input.checked = false; }); updateChecks(); });
  updateChecks();

  const sections = [...nav.querySelectorAll('[data-section]')].map(anchor => ({ anchor, section: document.getElementById(anchor.dataset.section) }));
  const backTop = document.querySelector('.back-top');
  let ticking = false;
  const updateLocation = () => {
    backTop.classList.toggle('is-visible', window.scrollY > 400);
    const boundary = document.querySelector('.site-header').offsetHeight + 160;
    let current = null;
    sections.forEach(item => { if (item.section.getBoundingClientRect().top <= boundary) current = item; });
    sections.forEach(item => {
      if (item === current) item.anchor.setAttribute('aria-current', 'location');
      else item.anchor.removeAttribute('aria-current');
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateLocation); } }, { passive: true });
  window.addEventListener('resize', updateLocation);
  window.addEventListener('pageshow', updateLocation);
  updateLocation();
})();
