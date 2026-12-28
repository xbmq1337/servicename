'use strict';

(() => {
  const header = document.getElementById('site-header');
  if (!header) return;

  const burger = header.querySelector('.gh-burger');
  const sheet = header.querySelector('.gh-sheet');

  /* --- Стеклянная шапка: обновляем класс не чаще одного раза за кадр. --- */
  let scrollQueued = false;
  let wasScrolled = false;
  const updateScrollState = () => {
    const nextState = window.scrollY > 8;
    if (nextState !== wasScrolled) {
      wasScrolled = nextState;
      header.classList.toggle('is-scrolled', nextState);
    }
    scrollQueued = false;
  };
  const onScroll = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateScrollState);
  };
  updateScrollState();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* --- мобильное меню --- */
  let closeTimer = null;

  function setMenu(open) {
    clearTimeout(closeTimer);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (open) {
      sheet.hidden = false;
      requestAnimationFrame(() => sheet.classList.add('is-open'));
    } else {
      sheet.classList.remove('is-open');
      closeTimer = setTimeout(() => { sheet.hidden = true; }, 260);
    }
  }

  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  sheet.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (event) => {
    if (burger.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', (event) => {
    if (event.matches) setMenu(false);
  });
})();
