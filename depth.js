/* ==========================================================================
   DEPTH LAYER — pencahayaan SVG, parallax berlapis, tilt kartu 3D
   ========================================================================== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- 1. SVG jadi "bervolume": gradien + filter cahaya ---------- */
  function upgradeSprites() {
    const PETAL = new Set(['#FFFFFF', '#FCFBF7']);
    const LEAF = new Set(['#4A9670', '#367E5B', '#6FB58E']);

    document.querySelectorAll('.svg-sprite-bank symbol').forEach((sym) => {
      sym.querySelectorAll('[fill]').forEach((node) => {
        const f = (node.getAttribute('fill') || '').toUpperCase();
        if (PETAL.has(f)) node.setAttribute('fill', 'url(#grad-petal)');
        else if (LEAF.has(f)) node.setAttribute('fill', 'url(#grad-leaf)');
      });

      // bungkus semua isi symbol dengan filter cahaya (bevel + highlight + bayangan)
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('filter', 'url(#petal-light)');
      while (sym.firstChild) g.appendChild(sym.firstChild);
      sym.appendChild(g);
    });
  }

  /* ---------- 2. Parallax berlapis (mouse + scroll) ---------- */
  function initParallax() {
    const LAYERS = [
      ['.hero-photo-bg', 0.25],
      ['.hero-mandala', 0.35],
      ['.side-spray', 0.55],
      ['.folio-floral', 0.7],
      ['.section-floral', 0.8],
      ['.corner-garland', 1.0],
      ['.stage-floral', 1.0],
      ['.hero-card-flower', 1.45],
    ];

    const items = [];
    let idx = 0;
    LAYERS.forEach(([sel, depth]) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.dataset.depth = depth;
        el.style.setProperty('--i', String(idx++ % 5));
        items.push({ el, depth, parent: el.parentElement, x: 0, y: 0, vis: true });
      });
    });
    if (!items.length) return;

    let mx = 0;
    let my = 0;
    let running = false;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        items.forEach((it) => {
          if (it.parent === en.target) it.vis = en.isIntersecting;
        });
      });
      kick();
    }, { rootMargin: '120px' });
    new Set(items.map((i) => i.parent)).forEach((p) => io.observe(p));

    function frame() {
      let moving = false;
      const vh = window.innerHeight;
      for (const it of items) {
        if (!it.vis) continue;
        const r = it.parent.getBoundingClientRect();
        const rel = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
        const tx = reduceMotion ? 0 : mx * 10 * it.depth;
        const ty = (reduceMotion ? 0 : my * 8 * it.depth) + rel * -26 * it.depth;
        it.x += (tx - it.x) * 0.09;
        it.y += (ty - it.y) * 0.09;
        if (Math.abs(tx - it.x) > 0.05 || Math.abs(ty - it.y) > 0.05) moving = true;
        it.el.style.translate = `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px`;
      }
      if (moving) requestAnimationFrame(frame);
      else running = false;
    }

    function kick() {
      if (running) return;
      running = true;
      requestAnimationFrame(frame);
    }

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
    if (finePointer && !reduceMotion) {
      window.addEventListener('pointermove', (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
        kick();
      }, { passive: true });
    }
    kick();
  }

  /* ---------- 3. Tilt kartu 3D + glare ---------- */
  function initTilt() {
    if (!finePointer || reduceMotion) return;

    const SELECTOR = [
      '.hero-arch-card', '.person-card', '.gallery-card', '.event-card',
      '.bank-card', '.rsvp-card', '.invitees-paper',
    ].join(',');
    const MAX = 9; // derajat

    document.querySelectorAll(SELECTOR).forEach((el) => {
      el.classList.add('tilt');
      const glare = document.createElement('span');
      glare.className = 'tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      el.appendChild(glare);

      el.addEventListener('pointerenter', () => {
        el.classList.add('tilt-live', 'tilt-active');
      });

      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${((0.5 - py) * MAX).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${((px - 0.5) * MAX).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      });

      el.addEventListener('pointerleave', () => {
        el.classList.remove('tilt-active');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });

    // Amplop ikut miring mengikuti kursor
    const wrapper = document.querySelector('.envelope-wrapper');
    const stage = document.getElementById('envelope-stage');
    if (wrapper && stage) {
      stage.addEventListener('pointermove', (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        wrapper.style.setProperty('--ry', `${(nx * 7).toFixed(2)}deg`);
        wrapper.style.setProperty('--rx', `${(-ny * 5).toFixed(2)}deg`);
      });
      stage.addEventListener('pointerleave', () => {
        wrapper.style.setProperty('--ry', '0deg');
        wrapper.style.setProperty('--rx', '0deg');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    upgradeSprites();
    initParallax();
    initTilt();
  });
})();
