/* Оптимизированное Liquid Glass: одна компактная карта преломления на всю страницу. */
'use strict';
(() => {
  const elements = Array.from(document.querySelectorAll('[data-glass]'));
  if (!elements.length) return;

  const reducedTransparency = window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const memory = Number(navigator.deviceMemory || 0);
  const chromium = /Chrome\//.test(navigator.userAgent) && !/Edg\//.test(navigator.userAgent);
  const touchDevice = window.matchMedia('(pointer: coarse), (max-width: 720px)').matches;
  const canRefraction = chromium && !touchDevice && !reducedTransparency && !saveData && (!memory || memory >= 4) && 'ResizeObserver' in window;

  elements.forEach((element) => element.classList.add('is-liquid'));
  if (!canRefraction) return; // Остальные браузеры используют более лёгкий CSS-вариант стекла.

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs, parent) => {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([name, value]) => node.setAttribute(name, String(value)));
    parent.appendChild(node);
    return node;
  };

  // La imagen de desplazamiento se calcula solo una vez (96×96), no para cada tarjeta.
  function createLensMap() {
    const size = 96;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: false });
    const image = context.createImageData(size, size);
    const radius = 23;
    const bezel = 19;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const px = x + 0.5 - size / 2;
        const py = y + 0.5 - size / 2;
        const qx = Math.abs(px) - (size / 2 - radius);
        const qy = Math.abs(py) - (size / 2 - radius);
        let depth, nx = 0, ny = 0;
        if (qx > 0 && qy > 0) {
          const length = Math.hypot(qx, qy);
          depth = radius - length;
          nx = qx / length;
          ny = qy / length;
        } else if (qx > qy) {
          depth = radius - qx;
          nx = 1;
        } else {
          depth = radius - qy;
          ny = 1;
        }
        const t = Math.max(0, Math.min(1, 1 - depth / bezel));
        const bend = t * t;
        const i = (y * size + x) * 4;
        image.data[i] = Math.round(128 - Math.sign(px) * nx * bend * 112);
        image.data[i + 1] = Math.round(128 - Math.sign(py) * ny * bend * 112);
        image.data[i + 2] = 128;
        image.data[i + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL('image/png');
  }

  const root = make('svg', { width: 0, height: 0, 'aria-hidden': 'true', class: 'glass-defs' }, document.body);
  const sharedMap = createLensMap();
  const observer = new ResizeObserver((entries) => {
    entries.forEach((entry) => {
      const element = entry.target;
      const state = element.__liquidGlass;
      if (!state) return;
      const width = Math.max(1, Math.round(entry.contentRect.width));
      const height = Math.max(1, Math.round(entry.contentRect.height));
      if (state.width === width && state.height === height) return;
      state.width = width;
      state.height = height;
      state.filter.setAttribute('width', width);
      state.filter.setAttribute('height', height);
      state.image.setAttribute('width', width);
      state.image.setAttribute('height', height);
      const scale = Math.max(4, Math.min(10, Math.round(Math.min(width, height) * 0.14)));
      state.shift.setAttribute('scale', scale);
      const filterValue = `url(#${state.id}) blur(10px) saturate(178%)`;
      element.style.backdropFilter = filterValue;
      element.style.webkitBackdropFilter = filterValue;
    });
  });

  elements.forEach((element, index) => {
    const id = `liquid-glass-${index}`;
    const filter = make('filter', {
      id, x: 0, y: 0, filterUnits: 'userSpaceOnUse',
      'color-interpolation-filters': 'sRGB'
    }, root);
    const image = make('feImage', {
      x: 0, y: 0, preserveAspectRatio: 'none', result: 'map', href: sharedMap
    }, filter);
    const shift = make('feDisplacementMap', {
      in: 'SourceGraphic', in2: 'map', xChannelSelector: 'R', yChannelSelector: 'G', scale: 8
    }, filter);
    element.__liquidGlass = { id, filter, image, shift, width: 0, height: 0 };
    observer.observe(element);
  });
})();
