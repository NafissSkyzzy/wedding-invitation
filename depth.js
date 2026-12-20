/* ==========================================================================
   DEPTH LAYER — ringan, gradien volumetrik SVG, dan tilt kartu 3D
   ========================================================================== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. Upgrade warna datar SVG menjadi gradien halus (tanpa filter berat) ---------- */
  function upgradeSprites() {
    const PETAL = new Set(['#FFFFFF', '#FCFBF7']);
    const LEAF = new Set(['#4A9670', '#367E5B', '#6FB58E']);

    document.querySelectorAll('.svg-sprite-bank symbol').forEach((sym) => {
      sym.querySelectorAll('[fill]').forEach((node) => {
        const f = (node.getAttribute('fill') || '').toUpperCase();
        if (PETAL.has(f)) node.setAttribute('fill', 'url(#grad-petal)');
        else if (LEAF.has(f)) node.setAttribute('fill', 'url(#grad-leaf)');
      });
    });
  }

  /* ---------- 2. Tilt kartu 3D ringan saat hover (khusus kartu kompak desktop) ---------- */
  function initTilt() {
    if (!finePointer || reduceMotion) return;

    const SELECTOR = '.person-card, .gallery-card, .event-card, .bank-card';
    const MAX = 6; // derajat halus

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

  document.addEventListener('DOMContentLoaded', () => {
    upgradeSprites();
    initTilt();
  });
})();
