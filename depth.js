/* ==========================================================================
   DEPTH LAYER — interaksi tilt 3D ringan (tanpa filter SVG berat)
   ========================================================================== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function initTilt() {
    if (!finePointer || reduceMotion) return;

    const SELECTOR = '.couple-profile, .gallery-card, .event-card, .bank-card';
    const MAX = 5.5;

    document.querySelectorAll(SELECTOR).forEach((el) => {
      el.classList.add('tilt');
      const glare = document.createElement('span');
      glare.className = 'tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      el.appendChild(glare);

      let rect = null;

      el.addEventListener('pointerenter', () => {
        rect = el.getBoundingClientRect();
        el.classList.add('tilt-live', 'tilt-active');
      });

      el.addEventListener('pointermove', (e) => {
        if (!rect) rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        el.style.setProperty('--rx', `${((0.5 - py) * MAX).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${((px - 0.5) * MAX).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      });

      el.addEventListener('pointerleave', () => {
        rect = null;
        el.classList.remove('tilt-active');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', initTilt);
})();
