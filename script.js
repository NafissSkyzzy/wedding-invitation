/* ==========================================================================
   WEDDING INVITATION SCRIPT — MUHAMMAD RIZKI VAUZI & EUIS RASMANAH
   ========================================================================== */

const RECEPTION_TARGET = new Date('2027-01-16T12:00:00+07:00');
const STORAGE_KEY = 'mrv_er_wedding_wishes_v1';

/* Tempel URL Web App dari Google Apps Script di sini (berakhiran /exec).
   Kosong = mode lokal (tersimpan di browser saja, untuk uji coba). */
const SHEETS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxxzfriFPSxCAsRXu2-G1ImBp4a7t9DFh9Mj2TjmPrvafOqLPCumoNEVjYqgDeQMOt8Ew/exec';

document.addEventListener('DOMContentLoaded', () => {
  initGuestGreeting();
  initEnvelopeExperience();
  initAmbientGoldParticles();
  initCountdown();
  initNavigation();
  initScrollReveal();
  initScrollWidgets();
  initGalleryLightbox();
  initCopyAccount();
  initCalendarDownload();
  initRsvpAndWishes();
});

/* ===== 1. Personalized Guest Greeting (?to= / ?kepada=) ===== */
function initGuestGreeting() {
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get('to') || params.get('kepada');
  if (!rawGuest) return;

  const trimmed = rawGuest.trim();
  if (!trimmed) return;

  const envelopeGuest = document.getElementById('envelope-guest-name');
  if (envelopeGuest) {
    envelopeGuest.textContent = trimmed;
  }

  const badge = document.getElementById('guest-badge');
  const display = document.getElementById('guest-name-display');
  if (badge && display) {
    display.textContent = trimmed;
    badge.hidden = false;
  }
}

/* ===== 2. Interactive 3D Envelope Opening Experience ===== */
function initEnvelopeExperience() {
  const stage = document.getElementById('envelope-stage');
  const box = document.getElementById('envelope-box');
  const openBtn = document.getElementById('open-envelope-btn');
  const openCta = document.getElementById('open-envelope-cta');
  const shell = document.getElementById('invitation-shell');
  const replayBtn = document.getElementById('replay-envelope-btn');

  if (!stage || !box || !openBtn || !shell) return;

  let isOpening = false;

  function openEnvelope() {
    if (isOpening) return;
    isOpening = true;

    box.classList.add('opening');
    window.dispatchEvent(new CustomEvent('wedding:envelope-open'));

    // After flap opens & letter slides up, reveal the full invitation
    setTimeout(() => {
      stage.classList.add('opened');
      document.body.classList.remove('envelope-locked');
      shell.classList.add('visible');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 1050);
  }

  openBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openEnvelope();
  });

  if (openCta) {
    openCta.addEventListener('click', (e) => {
      e.stopPropagation();
      openEnvelope();
    });
  }

  // Allow clicking anywhere on the envelope box to open smoothly
  box.addEventListener('click', () => {
    openEnvelope();
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      isOpening = false;
      box.classList.remove('opening');
      shell.classList.remove('visible');
      stage.classList.remove('opened');
      document.body.classList.add('envelope-locked');
    });
  }
}

/* ===== 3. Ambient Golden Shimmer & Drifting Wedding Petals ===== */
function initAmbientGoldParticles() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const motes = [];
  const petals = [];
  const bursts = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  class GoldMote {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * canvas.width;
      this.y = initial ? Math.random() * canvas.height : canvas.height + 12;
      this.size = Math.random() * 2.4 + 0.9;
      this.vy = -(Math.random() * 0.36 + 0.14);
      this.vx = (Math.random() - 0.5) * 0.24;
      this.alpha = Math.random() * 0.48 + 0.16;
      this.isDiamond = Math.random() > 0.68;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -14 || this.x < -14 || this.x > canvas.width + 14) {
        this.reset(false);
      }
    }

    draw() {
      ctx.save();
      ctx.fillStyle = `rgba(250, 240, 202, ${this.alpha})`;
      if (this.isDiamond) {
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-this.size, -this.size, this.size * 2, this.size * 2);
      } else {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  const PETAL_PALETTES = [
    '255, 253, 246', // Jasmine ivory
    '250, 240, 202', // Sunlit champagne
    '245, 224, 179', // Warm gold petal
    '221, 240, 227', // Soft sage leaf
  ];

  class FlowerPetal {
    constructor(initial = true) {
      this.reset(initial);
    }

    reset(initial = false) {
      // z: 0 = far (small, slow, faint)  ->  1 = near (big, fast, vivid)
      this.z = Math.random();
      const depthScale = 0.55 + this.z * 1.1;
      this.x = Math.random() * canvas.width;
      this.y = initial ? Math.random() * canvas.height : -24;
      this.w = (Math.random() * 5.5 + 4.5) * depthScale;
      this.h = this.w * (Math.random() * 0.35 + 0.55);
      this.vy = (Math.random() * 0.55 + 0.32) * (0.6 + this.z * 0.9);
      this.vx = (Math.random() - 0.35) * 0.35;
      this.swayAmp = Math.random() * 0.45 + 0.2;
      this.swayPhase = Math.random() * Math.PI * 2;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.025;
      // 3D tumble: petal flips around its own axis
      this.flip = Math.random() * Math.PI * 2;
      this.flipSpeed = 0.018 + Math.random() * 0.04;
      this.alpha = (Math.random() * 0.3 + 0.22) * (0.55 + this.z * 0.6);
      this.rgb = PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
    }

    update() {
      this.swayPhase += 0.02;
      this.flip += this.flipSpeed;
      this.x += this.vx + Math.sin(this.swayPhase) * this.swayAmp;
      this.y += this.vy;
      this.angle += this.spin;
      if (this.y > canvas.height + 26 || this.x < -34 || this.x > canvas.width + 34) {
        this.reset(false);
      }
    }

    draw() {
      const f = Math.cos(this.flip);            // -1..1, width squash = fake 3D rotation
      const face = Math.abs(f);
      const a = Math.min(1, this.alpha * (0.55 + 0.45 * face)); // edge-on petals fade
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.scale(Math.max(0.12, face), 1);
      ctx.beginPath();
      ctx.moveTo(0, -this.h);
      ctx.bezierCurveTo(this.w, -this.h * 0.5, this.w, this.h * 0.8, 0, this.h);
      ctx.bezierCurveTo(-this.w, this.h * 0.8, -this.w, -this.h * 0.5, 0, -this.h);
      // soft volume: bright centre, warm shaded rim; back side (f<0) is slightly darker
      const g = ctx.createRadialGradient(-this.w * 0.2, -this.h * 0.3, 0, 0, 0, this.h * 1.1);
      const shade = f < 0 ? 0.82 : 1;
      g.addColorStop(0, `rgba(255, 252, 240, ${a})`);
      g.addColorStop(1, `rgba(${this.rgb.split(',').map((n) => Math.round(Number(n) * shade)).join(',')}, ${a})`);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = `rgba(188, 145, 61, ${a * 0.5})`;
      ctx.stroke();
      ctx.restore();
    }
  }

  class BurstPetal {
    constructor(cx, cy) {
      const theta = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.5 + 1.8;
      this.x = cx;
      this.y = cy;
      this.vx = Math.cos(theta) * speed;
      this.vy = Math.sin(theta) * speed - 1.6;
      this.gravity = 0.055;
      this.w = Math.random() * 6 + 5;
      this.h = this.w * 0.65;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.08;
      this.alpha = 0.9;
      this.rgb = PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
    }

    update() {
      this.vy += this.gravity;
      this.vx *= 0.99;
      this.x += this.vx;
      this.y += this.vy;
      this.angle += this.spin;
      this.alpha -= 0.011;
    }

    draw() {
      if (this.alpha <= 0) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.fillStyle = `rgba(${this.rgb}, ${this.alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, -this.h);
      ctx.bezierCurveTo(this.w, -this.h * 0.5, this.w, this.h * 0.8, 0, this.h);
      ctx.bezierCurveTo(-this.w, this.h * 0.8, -this.w, -this.h * 0.5, 0, -this.h);
      ctx.fill();
      ctx.restore();
    }
  }

  const moteCount = Math.min(42, Math.floor((canvas.width * canvas.height) / 28000));
  for (let i = 0; i < moteCount; i++) {
    motes.push(new GoldMote());
  }

  const petalCount = Math.min(18, Math.max(8, Math.floor(canvas.width / 85)));
  for (let i = 0; i < petalCount; i++) {
    petals.push(new FlowerPetal(true));
  }

  window.addEventListener('wedding:envelope-open', () => {
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.45;
    for (let i = 0; i < 28; i++) {
      bursts.push(new BurstPetal(cx, cy));
    }
  });

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const mote of motes) {
      mote.update();
      mote.draw();
    }
    for (const petal of petals) {
      petal.update();
      petal.draw();
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      bursts[i].update();
      bursts[i].draw();
      if (bursts[i].alpha <= 0) {
        bursts.splice(i, 1);
      }
    }
    requestAnimationFrame(loop);
  }

  loop();
}

/* ===== 4. Countdown to Resepsi (Sabtu, 16 Januari 2027 · 12:00 WIB) ===== */
function initCountdown() {
  const daysEl = document.getElementById('countdown-days');
  const hoursEl = document.getElementById('countdown-hours');
  const minutesEl = document.getElementById('countdown-minutes');
  const secondsEl = document.getElementById('countdown-seconds');
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const pad = (val) => String(val).padStart(2, '0');

  function update() {
    const diff = RECEPTION_TARGET.getTime() - Date.now();
    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  update();
  setInterval(update, 1000);
}

/* ===== 5. Floating Navigation & Scrollspy ===== */
function initNavigation() {
  const navItems = Array.from(document.querySelectorAll('.nav-item'));
  const sections = navItems
    .map((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  navItems.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  function onScroll() {
    const scrollPos = window.scrollY + 180;
    let activeId = sections[0]?.target.id || '';

    for (const item of sections) {
      if (item.target.offsetTop <= scrollPos) {
        activeId = item.target.id;
      }
    }

    navItems.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', isMatch);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ===== 6. Scroll Reveal ===== */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
}

/* ===== 6.5. Scroll Progress Bar & Floating Back-to-Top ===== */
function initScrollWidgets() {
  const progressBar = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');

  function updateWidgets() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollTop > 460);
    }
  }

  window.addEventListener('scroll', updateWidgets, { passive: true });
  window.addEventListener('resize', updateWidgets, { passive: true });
  updateWidgets();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ===== 7. Copy Bank BRI Account Number ===== */
function initCopyAccount() {
  const copyBtn = document.getElementById('copy-bri-btn');
  if (!copyBtn) return;

  const defaultLabel = copyBtn.querySelector('span')?.textContent || 'Salin Nomor Rekening';

  copyBtn.addEventListener('click', async () => {
    const accountNum = copyBtn.dataset.copy || '067101014305506';
    const copied = await writeClipboard(accountNum);

    if (copied) {
      copyBtn.classList.add('copied');
      const labelEl = copyBtn.querySelector('span');
      if (labelEl) labelEl.textContent = 'Nomor Tersalin';
      showToast('Nomor rekening BRI (067101014305506) disalin');

      setTimeout(() => {
        copyBtn.classList.remove('copied');
        if (labelEl) labelEl.textContent = defaultLabel;
      }, 2200);
    } else {
      showToast('Silakan salin manual: 067101014305506');
    }
  });
}

async function writeClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/* ===== 8. Save Resepsi to Calendar (.ics) ===== */
function initCalendarDownload() {
  const btn = document.getElementById('save-calendar-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Undangan Pernikahan//Rizki & Euis//ID',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:resepsi-rizki-euis-20270116@invitation',
      'DTSTAMP:20261216T000000Z',
      'DTSTART:20270116T050000Z',
      'DTEND:20270116T140000Z',
      'SUMMARY:Resepsi Pernikahan Muhammad Rizki Vauzi & Euis Rasmanah',
      'LOCATION:Gedung Anton Soedjarwo',
      'DESCRIPTION:Resepsi Pernikahan Muhammad Rizki Vauzi & Euis Rasmanah (Sabtu, 16 Januari 2027 / 8 Syakban 1448 H, pukul 12:00 - 21:00 WIB) di Gedung Anton Soedjarwo.',
      'END:VEVENT',
      'END:VCALENDAR',
    ];

    const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Resepsi-Rizki-Euis-16Jan2027.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Agenda Resepsi diunduh (.ics)');
  });
}

/* ===== 9. Unified RSVP, Quick Prayer Chips & Wishes ===== */
function initRsvpAndWishes() {
  const form = document.getElementById('rsvp-form');
  const feedback = document.getElementById('rsvp-feedback');
  const resetBtn = document.getElementById('rsvp-reset-btn');
  const guestsGroup = document.getElementById('guests-group');
  const listEl = document.getElementById('wishes-list');
  const countEl = document.getElementById('wishes-count');
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');
  const prayerChips = document.querySelectorAll('.prayer-chip');
  const messageInput = document.getElementById('rsvp-message');

  if (!form || !listEl) return;

  prayerChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!messageInput) return;
      messageInput.value = chip.dataset.prayer || '';
      messageInput.focus();
    });
  });

  attendanceRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!guestsGroup) return;
      guestsGroup.hidden = radio.value === 'Tidak Hadir' && radio.checked;
    });
  });

  let entries = [];

  function readLocal() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLocal(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      /* penyimpanan penuh / diblokir: abaikan */
    }
  }

  function formatTime(item) {
    const src = item.ts || item.time;
    const d = new Date(src);
    if (item.ts && !Number.isNaN(d.getTime())) {
      return d.toLocaleString('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    }
    return item.time || '';
  }

  async function loadEntries() {
    if (!SHEETS_ENDPOINT) {
      entries = readLocal();
      renderWishes();
      return;
    }
    try {
      const res = await fetch(SHEETS_ENDPOINT, { cache: 'no-store' });
      const data = await res.json();
      entries = Array.isArray(data.entries) ? data.entries : [];
    } catch {
      entries = readLocal();
    }
    renderWishes();
  }

  async function sendEntry(entry) {
    if (!SHEETS_ENDPOINT) {
      const list = readLocal();
      list.push(entry);
      saveLocal(list);
      return true;
    }
    // text/plain = "simple request", menghindari preflight CORS yang tidak didukung Apps Script
    const res = await fetch(SHEETS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(entry),
    });
    const data = await res.json();
    return Boolean(data && data.ok);
  }

  function renderWishes() {
    listEl.innerHTML = '';

    if (countEl) {
      countEl.textContent = `${entries.length} Ucapan`;
    }

    if (entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'wishes-empty';
      empty.textContent = 'Belum ada ucapan yang masuk. Jadilah yang pertama menuliskan doa restu untuk kedua mempelai.';
      listEl.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    [...entries].reverse().forEach((item) => {
      const card = document.createElement('article');
      card.className = 'wish-card';

      const meta = document.createElement('div');
      meta.className = 'wish-meta';

      const author = document.createElement('span');
      author.className = 'wish-author';
      author.textContent = item.name;

      const badge = document.createElement('span');
      badge.className = item.attendance === 'Tidak Hadir' ? 'wish-badge absent' : 'wish-badge';
      badge.textContent =
        item.attendance === 'Tidak Hadir'
          ? 'Berhalangan'
          : `Hadir (${item.guests || 1} orang)`;

      meta.appendChild(author);
      meta.appendChild(badge);

      const body = document.createElement('p');
      body.className = 'wish-body';
      body.textContent = item.message;

      const time = document.createElement('p');
      time.className = 'wish-time';
      time.textContent = formatTime(item);

      card.appendChild(meta);
      card.appendChild(body);
      card.appendChild(time);
      fragment.appendChild(card);
    });

    listEl.appendChild(fragment);
  }

  let sending = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;

    const nameInput = document.getElementById('rsvp-name');
    const guestsInput = document.getElementById('rsvp-guests');
    const honeypot = form.querySelector('input[name="website"]');
    const checkedAttendance = document.querySelector('input[name="attendance"]:checked');

    const name = nameInput?.value.trim().slice(0, 80) || '';
    const message = messageInput?.value.trim().slice(0, 500) || '';
    const attendance = checkedAttendance?.value || 'Hadir';
    const guests = attendance === 'Tidak Hadir' ? 0 : Number(guestsInput?.value || 1);

    if (!name || !message) {
      showToast('Mohon lengkapi nama dan ucapan doa Anda.');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const label = submitBtn?.querySelector('span');
    const labelDefault = label?.textContent || '';
    sending = true;
    if (submitBtn) submitBtn.disabled = true;
    if (label) label.textContent = 'Mengirim...';

    const entry = { name, attendance, guests, message, ts: new Date().toISOString(), website: honeypot?.value || '' };

    try {
      const ok = await sendEntry(entry);
      if (!ok) throw new Error('rejected');
      entries.push(entry);
      renderWishes();
      form.hidden = true;
      if (feedback) feedback.hidden = false;
      showToast('Konfirmasi & doa restu Anda telah terkirim');
    } catch {
      showToast('Gagal mengirim. Periksa koneksi lalu coba lagi.');
    } finally {
      sending = false;
      if (submitBtn) submitBtn.disabled = false;
      if (label) label.textContent = labelDefault;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      if (guestsGroup) guestsGroup.hidden = false;
      form.hidden = false;
      if (feedback) feedback.hidden = true;
    });
  }

  loadEntries();
}

/* ===== 10. Galeri Prewedding Lightbox ===== */
function initGalleryLightbox() {
  const lightbox = document.getElementById('gallery-lightbox');
  const imgEl = document.getElementById('lightbox-img');
  const tagEl = document.getElementById('lightbox-tag');
  const titleEl = document.getElementById('lightbox-title');
  const counterEl = document.getElementById('lightbox-counter');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const cards = Array.from(document.querySelectorAll('.gallery-card[data-lightbox-index]'));

  if (!lightbox || !imgEl || cards.length === 0) return;

  const items = cards
    .sort((a, b) => Number(a.dataset.lightboxIndex) - Number(b.dataset.lightboxIndex))
    .map((card) => {
      const img = card.querySelector('img');
      return {
        card,
        src: img?.getAttribute('src') || '',
        alt: img?.getAttribute('alt') || '',
        tag: card.querySelector('.gallery-tag')?.textContent?.trim() || '',
        title: card.querySelector('.gallery-title')?.textContent?.trim() || '',
      };
    });

  let activeIndex = 0;
  let lastTrigger = null;

  function render(index) {
    activeIndex = (index + items.length) % items.length;
    const item = items[activeIndex];
    imgEl.src = item.src;
    imgEl.alt = item.alt;
    if (tagEl) tagEl.textContent = item.tag;
    if (titleEl) titleEl.textContent = item.title;
    if (counterEl) counterEl.textContent = `${activeIndex + 1} / ${items.length}`;
  }

  function open(index, trigger) {
    lastTrigger = trigger || null;
    render(index);
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    closeBtn?.focus();
  }

  function close() {
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  cards.forEach((card) => {
    const idx = Number(card.dataset.lightboxIndex || 0);
    card.addEventListener('click', () => open(idx, card.querySelector('.gallery-zoom-btn') || card));
  });

  closeBtn?.addEventListener('click', close);
  prevBtn?.addEventListener('click', () => render(activeIndex - 1));
  nextBtn?.addEventListener('click', () => render(activeIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') render(activeIndex - 1);
    if (e.key === 'ArrowRight') render(activeIndex + 1);
  });
}

/* ===== 11. Toast Helper ===== */
let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}
