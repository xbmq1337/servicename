'use strict';
(() => {
  const form = document.getElementById('booking-form');
  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());
  if (!form) return;

  const button = document.getElementById('submit-booking');
  const message = document.getElementById('form-message');
  const value = (name) => String(form.elements[name]?.value || '').trim();
  const valid = () => (
    value('name').length >= 2 &&
    value('phone').replace(/\D/g, '').length >= 7 &&
    value('problem').length >= 5 &&
    Boolean(form.elements.consent?.checked) &&
    Boolean(form.elements.adult_confirmation?.checked)
  );
  const update = () => { if (button) button.disabled = !valid(); };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  if (button) {
    button.addEventListener('click', () => {
      if (!valid()) {
        if (message) {
          message.textContent = 'Заполните обязательные поля и отметьте оба согласия.';
          message.className = 'form-message error';
        }
        return;
      }
      if (message) {
        message.textContent = 'Это демонстрационная версия: заявка не отправлена и нигде не сохранена.';
        message.className = 'form-message info';
      }
    });
  }

  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get('service');
  const serviceSelect = form.elements.service;
  if (requestedService && serviceSelect) {
    const option = Array.from(serviceSelect.options).find((item) => item.value === requestedService);
    if (option) serviceSelect.value = option.value;
  }
  update();
})();
