'use strict';
(() => {
  const key = 'bline_html_demo_cookie_choice';
  const storage = {
    get() { try { return localStorage.getItem(key); } catch (_) { return null; } },
    set(value) { try { localStorage.setItem(key, value); } catch (_) {} }
  };
  let bar;
  const show = () => {
    if (bar || storage.get()) return;
    bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Демонстрационные настройки cookie');
    bar.innerHTML = '<p><strong>Демо-режим.</strong> Это пример cookie-баннера. Выбор хранится только в браузере; Яндекс Метрика и сбор аналитики в этой версии не подключены. <a href="privacy.html">Политика конфиденциальности</a></p>'
      + '<div><button type="button" data-choice="yes">Согласен</button><button type="button" data-choice="no">Только необходимые</button></div>';
    bar.addEventListener('click', (event) => {
      const choice = event.target.closest('[data-choice]');
      if (!choice) return;
      storage.set(choice.dataset.choice);
      bar.remove();
      bar = null;
    });
    document.body.appendChild(bar);
  };
  document.addEventListener('click', (event) => {
    if (event.target.closest('#open-cookie-settings')) {
      storage.set('');
      if (bar) { bar.remove(); bar = null; }
      show();
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show, { once: true });
  else show();
})();
