/* ==========================================================================
   WEDDING INVITATION SCRIPT — MUHAMMAD RIZKI VAUZI & EUIS RASMANAH
   ========================================================================== */

const RECEPTION_TARGET = new Date('2027-01-16T12:00:00+07:00');
const STORAGE_KEY = 'mrv_er_wedding_wishes_v1';

/* Tempel URL Web App dari Google Apps Script di sini (berakhiran /exec).
   Kosong = mode lokal (tersimpan di browser saja, untuk uji coba). */
const SHEETS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxxzfriFPSxCAsRXu2-G1ImBp4a7t9DFh9Mj2TjmPrvafOqLPCumoNEVjYqgDeQMOt8Ew/exec';

/* Opsional: isi dengan path MP3 lokal (contoh: 'audio/wedding.mp3') bila ingin
   memakai lagu sendiri. Kosong = memakai alunan piano & strings romantis bawaan. */
const CUSTOM_AUDIO_SRC = '';

document.addEventListener('DOMContentLoaded', () => {
  initGuestGreeting();
  initWeddingMusic();
  initEnvelopeExperience();
  initAmbientGoldParticles();
  initCountdown();
  initNavigation();
  initScrollReveal();
  initScrollWidgets();
  initGalleryLightbox();
  initCopyAccount();
  initCopyAddress();
  initRsvpAndWishes();
});

/* ===== 1. Personalized Guest Greeting (?to= / ?kepada=) ===== */
function initGuestGreeting() {
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get('to') || params.get('kepada');
  if (!rawGuest) return;

  const trimmed = rawGuest.trim();
  if (!trimmed) return;

  const envelopeKicker = document.getElementById('envelope-guest-kicker');
  if (envelopeKicker) {
    envelopeKicker.textContent = 'Kepada Yth.';
  }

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
  let openTimer = null;

  function openEnvelope() {
    if (isOpening) return;
    isOpening = true;

    stage.classList.add('is-opening');
    box.classList.add('opening');
    window.dispatchEvent(new CustomEvent('wedding:envelope-open'));

    // Choreographed reveal: unseal -> flip curved flap -> slide card up -> dissolve
    openTimer = setTimeout(() => {
      stage.classList.add('opened');
      document.documentElement.classList.remove('envelope-locked');
      document.body.classList.remove('envelope-locked');
      shell.classList.add('visible');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 1680);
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
      if (openTimer) {
        clearTimeout(openTimer);
        openTimer = null;
      }
      isOpening = false;
      box.classList.remove('opening');
      shell.classList.remove('visible');
      stage.classList.remove('opened', 'is-opening');
      document.documentElement.classList.add('envelope-locked');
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

  // Pre-render setiap warna kelopak ke kanvas kecil sekali saja (hindari alokasi gradient tiap frame)
  const petalSprites = PETAL_PALETTES.map((rgb) => {
    const off = document.createElement('canvas');
    off.width = 28;
    off.height = 28;
    const octx = off.getContext('2d');
    if (octx) {
      const cx = 14;
      const cy = 14;
      const w = 10;
      const h = 11;
      octx.translate(cx, cy);
      octx.beginPath();
      octx.moveTo(0, -h);
      octx.bezierCurveTo(w, -h * 0.5, w, h * 0.8, 0, h);
      octx.bezierCurveTo(-w, h * 0.8, -w, -h * 0.5, 0, -h);
      const g = octx.createRadialGradient(-w * 0.2, -h * 0.3, 0, 0, 0, h * 1.1);
      g.addColorStop(0, 'rgba(255, 252, 240, 1)');
      g.addColorStop(1, `rgba(${rgb}, 1)`);
      octx.fillStyle = g;
      octx.fill();
      octx.lineWidth = 0.8;
      octx.strokeStyle = 'rgba(188, 145, 61, 0.5)';
      octx.stroke();
    }
    return off;
  });

  class FlowerPetal {
    constructor(initial = true) {
      this.reset(initial);
    }

    reset(initial = false) {
      this.z = Math.random();
      const depthScale = 0.55 + this.z * 0.95;
      this.x = Math.random() * canvas.width;
      this.y = initial ? Math.random() * canvas.height : -24;
      this.w = (Math.random() * 5 + 4.5) * depthScale;
      this.h = this.w * (Math.random() * 0.3 + 0.8);
      this.vy = (Math.random() * 0.52 + 0.3) * (0.6 + this.z * 0.85);
      this.vx = (Math.random() - 0.35) * 0.32;
      this.swayAmp = Math.random() * 0.42 + 0.18;
      this.swayPhase = Math.random() * Math.PI * 2;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.025;
      this.flip = Math.random() * Math.PI * 2;
      this.flipSpeed = 0.018 + Math.random() * 0.036;
      this.alpha = (Math.random() * 0.28 + 0.22) * (0.55 + this.z * 0.55);
      this.sprite = petalSprites[Math.floor(Math.random() * petalSprites.length)];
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
      const face = Math.abs(Math.cos(this.flip));
      const a = Math.min(1, this.alpha * (0.55 + 0.45 * face));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.scale(Math.max(0.14, face), 1);
      ctx.drawImage(this.sprite, -this.w, -this.h, this.w * 2, this.h * 2);
      ctx.restore();
    }
  }

  class BurstPetal {
    constructor(cx, cy) {
      const theta = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.2 + 1.8;
      this.x = cx;
      this.y = cy;
      this.vx = Math.cos(theta) * speed;
      this.vy = Math.sin(theta) * speed - 1.5;
      this.gravity = 0.055;
      this.w = Math.random() * 5.5 + 5;
      this.h = this.w * 0.85;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.08;
      this.alpha = 0.9;
      this.sprite = petalSprites[Math.floor(Math.random() * petalSprites.length)];
    }

    update() {
      this.vy += this.gravity;
      this.vx *= 0.99;
      this.x += this.vx;
      this.y += this.vy;
      this.angle += this.spin;
      this.alpha -= 0.014;
    }

    draw() {
      if (this.alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.drawImage(this.sprite, -this.w, -this.h, this.w * 2, this.h * 2);
      ctx.restore();
    }
  }

  const moteCount = Math.min(26, Math.floor((canvas.width * canvas.height) / 42000));
  for (let i = 0; i < moteCount; i++) {
    motes.push(new GoldMote());
  }

  const petalCount = Math.min(12, Math.max(6, Math.floor(canvas.width / 120)));
  for (let i = 0; i < petalCount; i++) {
    petals.push(new FlowerPetal(true));
  }

  window.addEventListener('wedding:envelope-open', () => {
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.45;
    for (let i = 0; i < 16; i++) {
      bursts.push(new BurstPetal(cx, cy));
    }
  });

  let rafId = null;

  function loop() {
    if (document.hidden) {
      rafId = null;
      return;
    }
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
    rafId = requestAnimationFrame(loop);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && rafId === null) {
      rafId = requestAnimationFrame(loop);
    }
  });

  rafId = requestAnimationFrame(loop);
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

/* ===== 7.5. Copy Venue Address ===== */
function initCopyAddress() {
  const btn = document.getElementById('copy-address-btn');
  if (!btn) return;

  const labelEl = btn.querySelector('span');
  const defaultLabel = labelEl?.textContent || 'Salin Alamat';

  btn.addEventListener('click', async () => {
    const addr = btn.dataset.copy || 'Gedung Anton Soedjarwo, Jl. Raya Tonjong, Cimanggis, Kecamatan Bojonggede, Kabupaten Bogor, Jawa Barat 16920';
    const copied = await writeClipboard(addr);

    if (copied) {
      btn.classList.add('copied');
      if (labelEl) labelEl.textContent = 'Alamat Tersalin';
      showToast('Alamat lokasi resepsi berhasil disalin');
      setTimeout(() => {
        btn.classList.remove('copied');
        if (labelEl) labelEl.textContent = defaultLabel;
      }, 2200);
    } else {
      showToast('Silakan salin manual alamat Gedung Anton Soedjarwo');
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

/* ===== 8. Unified RSVP, Quick Prayer Chips & Wishes ===== */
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

  async function parseSheetsJson(res) {
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Respon bukan JSON (HTTP ${res.status}). Pastikan Web App Apps Script memiliki akses "Anyone / Siapa saja".`);
    }
    if (!res.ok) {
      throw new Error(data?.error || `HTTP ${res.status}`);
    }
    return data;
  }

  async function loadEntries() {
    if (!SHEETS_ENDPOINT) {
      entries = readLocal();
      renderWishes();
      return;
    }
    try {
      const res = await fetch(SHEETS_ENDPOINT, { cache: 'no-store' });
      const data = await parseSheetsJson(res);
      entries = Array.isArray(data) ? data : (Array.isArray(data?.entries) ? data.entries : []);
    } catch (err) {
      console.warn('[RSVP Sheets] Gagal memuat ucapan dari Google Sheet:', err);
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
    const data = await parseSheetsJson(res);
    if (!data?.ok) {
      throw new Error(data?.error || 'rejected');
    }
    return true;
  }

  function getInitials(name) {
    const parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter((p) => /[A-Za-z0-9]/.test(p));
    if (parts.length === 0) return 'T';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function updateStats() {
    const presentEl = document.getElementById('stat-present');
    const absentEl = document.getElementById('stat-absent');
    const guestsEl = document.getElementById('stat-guests');
    let present = 0;
    let absent = 0;
    let guestTotal = 0;

    entries.forEach((item) => {
      if (item.attendance === 'Tidak Hadir') {
        absent += 1;
      } else {
        present += 1;
        guestTotal += Math.max(1, Number(item.guests) || 1);
      }
    });

    if (presentEl) presentEl.textContent = String(present);
    if (absentEl) absentEl.textContent = String(absent);
    if (guestsEl) guestsEl.textContent = String(guestTotal);
  }

  function renderWishes() {
    listEl.innerHTML = '';
    updateStats();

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

      const avatar = document.createElement('div');
      avatar.className = 'wish-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = getInitials(item.name);

      const content = document.createElement('div');
      content.className = 'wish-content';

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

      content.appendChild(meta);
      content.appendChild(body);
      content.appendChild(time);

      card.appendChild(avatar);
      card.appendChild(content);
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
      await sendEntry(entry);
      entries.push(entry);
      renderWishes();
      form.hidden = true;
      if (feedback) feedback.hidden = false;
      showToast('Konfirmasi & doa restu Anda telah terkirim');
    } catch (err) {
      console.error('[RSVP Sheets] Gagal mengirim ucapan:', err);
      showToast('Gagal mengirim. Periksa koneksi atau akses Web App Google Sheet.');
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

/* ===== 12. Romantic Wedding Audio (Felt Piano, Velvet Strings & Harp) ===== */
function initWeddingMusic() {
  const toggleBtn = document.getElementById('music-toggle');
  if (!toggleBtn) return;

  let isPlaying = false;
  let userMuted = false;

  // Optional external MP3 mode
  let customAudio = null;
  if (CUSTOM_AUDIO_SRC) {
    customAudio = new Audio(CUSTOM_AUDIO_SRC);
    customAudio.loop = true;
    customAudio.volume = 0.45;
  }

  // Web Audio romantic synthesizer (0 KB download, stereo hall reverb)
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let masterGain = null;
  let dryBus = null;
  let reverbBus = null;
  let loopTimer = null;
  let barIndex = 0;

  // Frequency map (D Major bridal ballad)
  const N = {
    F2: 92.50, G2: 98.00, A2: 110.00, B2: 123.47, Cs3: 138.59,
    D3: 146.83, E3: 164.81, Fs3: 185.00, G3: 196.00, A3: 220.00, B3: 246.94,
    Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
    Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.00,
    D6: 1174.66, E6: 1318.51, Fs6: 1479.98,
  };

  const BEAT = 0.909; // ~66 BPM serene bridal tempo
  const BAR_MS = BEAT * 4 * 1000;

  // 16-bar serene D-Major wedding progression (verse + chorus bloom)
  const PROGRESSION = [
    // Bars 1–8: Gentle felt piano verse
    { pad: ['D3', 'A3', 'Fs4'], arp: ['D3', 'A3', 'E4', 'Fs4'], mel: [[0.0, 'Fs5', 2.0, 0.2], [2.0, 'E5', 1.0, 0.16], [3.0, 'D5', 1.5, 0.17]], bell: null },
    { pad: ['Cs3', 'A3', 'E4'], arp: ['Cs3', 'A3', 'E4', 'A4'], mel: [[0.0, 'E5', 2.5, 0.19], [2.5, 'Cs5', 1.6, 0.15]], bell: [0.0, 'A5'] },
    { pad: ['B2', 'Fs3', 'D4'], arp: ['B2', 'Fs3', 'A3', 'D4'], mel: [[0.0, 'D5', 1.5, 0.18], [1.5, 'Fs5', 1.2, 0.19], [2.75, 'A5', 1.8, 0.18]], bell: null },
    { pad: ['Fs2', 'Cs3', 'A3'], arp: ['F2', 'Cs3', 'A3', 'E4'], mel: [[0.0, 'G5', 1.5, 0.18], [1.5, 'Fs5', 1.3, 0.18], [3.0, 'E5', 1.5, 0.16]], bell: [0.0, 'Fs5'] },
    { pad: ['G2', 'D3', 'B3'], arp: ['G2', 'D3', 'Fs3', 'B3'], mel: [[0.0, 'D5', 1.2, 0.18], [1.25, 'B4', 1.1, 0.15], [2.25, 'D5', 1.0, 0.17], [3.2, 'Fs5', 1.2, 0.18]], bell: null },
    { pad: ['Fs2', 'D3', 'A3'], arp: ['F2', 'D3', 'A3', 'D4'], mel: [[0.0, 'E5', 2.2, 0.19], [2.25, 'D5', 2.0, 0.17]], bell: [2.25, 'A5'] },
    { pad: ['E2', 'B2', 'G3'], arp: ['E3', 'B3', 'Fs4', 'G4'], mel: [[0.0, 'B4', 1.2, 0.15], [1.25, 'E5', 1.4, 0.18], [2.75, 'G5', 1.8, 0.18]], bell: null },
    { pad: ['A2', 'E3', 'A3'], arp: ['A2', 'E3', 'G3', 'D4'], mel: [[0.0, 'Fs5', 2.0, 0.18], [2.0, 'E5', 2.2, 0.16]], bell: [2.0, 'Cs5'], resolve: { beat: 2.0, note: 'Cs4' } },

    // Bars 9–16: Warm romantic chorus bloom
    { pad: ['D3', 'A3', 'Fs4'], arp: ['D3', 'A3', 'D4', 'Fs4'], mel: [[0.0, 'A5', 2.0, 0.22], [2.0, 'Fs5', 1.1, 0.19], [3.0, 'D5', 1.4, 0.18]], bell: [0.0, 'D6'] },
    { pad: ['Cs3', 'A3', 'E4'], arp: ['Cs3', 'A3', 'E4', 'A4'], mel: [[0.0, 'E5', 1.3, 0.18], [1.25, 'A5', 1.5, 0.21], [2.8, 'G5', 1.5, 0.18]], bell: null },
    { pad: ['B2', 'Fs3', 'D4'], arp: ['B2', 'Fs3', 'Cs4', 'D4'], mel: [[0.0, 'Fs5', 1.8, 0.2], [2.0, 'D5', 1.2, 0.18], [3.1, 'B4', 1.4, 0.16]], bell: [0.0, 'Fs6'] },
    { pad: ['G2', 'D3', 'B3'], arp: ['G2', 'D3', 'B3', 'Fs4'], mel: [[0.0, 'D5', 1.3, 0.18], [1.3, 'E5', 1.3, 0.19], [2.6, 'Fs5', 1.9, 0.2]], bell: null },
    { pad: ['E2', 'B2', 'G3'], arp: ['E3', 'B3', 'G4', 'D4'], mel: [[0.0, 'G5', 1.1, 0.2], [1.0, 'Fs5', 1.1, 0.19], [2.0, 'E5', 1.1, 0.18], [3.0, 'D5', 1.5, 0.17]], bell: [0.0, 'E6'] },
    { pad: ['Fs2', 'D3', 'A3'], arp: ['F2', 'D3', 'A3', 'Fs4'], mel: [[0.0, 'A4', 1.2, 0.16], [1.2, 'D5', 1.3, 0.19], [2.5, 'Fs5', 2.0, 0.21]], bell: null },
    { pad: ['G2', 'D3', 'B3'], arp: ['G2', 'D3', 'A3', 'B3'], mel: [[0.0, 'E5', 1.6, 0.2], [1.75, 'D5', 1.2, 0.18], [3.0, 'B4', 1.5, 0.16]], bell: [0.0, 'D6'] },
    { pad: ['A2', 'E3', 'A3'], arp: ['A2', 'E3', 'D4', 'A3'], mel: [[0.0, 'D5', 1.4, 0.18], [1.5, 'Cs5', 1.4, 0.16], [3.0, 'E5', 1.4, 0.17]], bell: [2.0, 'E6'], resolve: { beat: 2.0, note: 'Cs4' } },
  ];

  // Fallback low notes for pad warmth (Fs2 mapped softly)
  N.Fs2 = 92.50;
  N.E2 = 82.41;

  function ensureAudioGraph() {
    if (ctx) return true;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 3.2;
      compressor.attack.value = 0.015;
      compressor.release.value = 0.25;

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      dryBus = ctx.createGain();
      dryBus.gain.value = 0.72;

      reverbBus = ctx.createGain();
      reverbBus.gain.value = 0.42;

      // Procedural velvet stereo concert-hall impulse response (2.8s tail)
      const rate = ctx.sampleRate;
      const len = Math.floor(rate * 2.8);
      const ir = ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          const env = Math.pow(1 - t, 2.7) * Math.min(1, i / (rate * 0.018));
          const white = (Math.random() * 2 - 1) * env;
          lp += 0.22 * (white - lp); // warm velvet damping (no metallic hiss)
          data[i] = lp;
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = ir;

      dryBus.connect(compressor);
      reverbBus.connect(convolver);
      convolver.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);
      return true;
    } catch (err) {
      return false;
    }
  }

  function route(node) {
    node.connect(dryBus);
    node.connect(reverbBus);
  }

  function playPiano(freq, when, dur, gainAmt) {
    if (!ctx || !freq) return;
    const vGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2600, freq * 6.5), when);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.9), when + Math.min(0.45, dur * 0.5));
    filter.Q.value = 0.55;

    // Slight dual-string unison detune like a real grand piano
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq * 0.999, when);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 1.001, when);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 2, when);
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = 0.16;

    const jitter = 0.94 + Math.random() * 0.12;
    const peak = gainAmt * jitter;
    vGain.gain.setValueAtTime(0.0001, when);
    vGain.gain.linearRampToValueAtTime(peak, when + 0.018);
    vGain.gain.exponentialRampToValueAtTime(peak * 0.42, when + 0.28);
    vGain.gain.exponentialRampToValueAtTime(0.0001, when + dur + 1.15);

    osc1.connect(filter);
    osc2.connect(filter);
    osc3.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(vGain);
    route(vGain);

    const stopAt = when + dur + 1.25;
    osc1.start(when); osc2.start(when); osc3.start(when);
    osc1.stop(stopAt); osc2.stop(stopAt); osc3.stop(stopAt);
  }

  function playPad(freqs, when, dur, gainAmt) {
    if (!ctx) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;
    filter.Q.value = 0.4;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(gainAmt, when + 1.45);
    env.gain.setValueAtTime(gainAmt * 0.92, when + dur - 0.5);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur + 2.0);

    filter.connect(env);
    route(env);

    freqs.forEach((f, idx) => {
      if (!f) return;
      const o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.setValueAtTime(f, when);
      o1.detune.value = idx % 2 === 0 ? -4 : 4;

      const o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(f, when);
      o2.detune.value = idx % 2 === 0 ? 5 : -5;
      const g2 = ctx.createGain();
      g2.gain.value = 0.22;

      o1.connect(filter);
      o2.connect(g2);
      g2.connect(filter);

      const stopAt = when + dur + 2.1;
      o1.start(when); o2.start(when);
      o1.stop(stopAt); o2.stop(stopAt);
    });
  }

  function playCelesta(freq, when, gainAmt) {
    if (!ctx || !freq) return;
    const g = ctx.createGain();
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, when);

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, when);
    const g2 = ctx.createGain();
    g2.gain.value = 0.14;

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(gainAmt, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 2.6);

    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    route(g);

    o1.start(when); o2.start(when);
    o1.stop(when + 2.7); o2.stop(when + 2.7);
  }

  function scheduleBar() {
    if (!isPlaying || !ctx) return;
    const bar = PROGRESSION[barIndex % PROGRESSION.length];
    const t0 = ctx.currentTime + 0.06;
    const barDur = BEAT * 4;

    playPad(bar.pad.map((k) => N[k]), t0, barDur, 0.055);

    bar.arp.forEach((k, i) => {
      const human = (Math.random() - 0.5) * 0.018;
      const vel = i === 0 ? 0.135 : 0.085;
      playPiano(N[k], t0 + i * BEAT * 0.5 + human, 2.5, vel);
      if (i < 2) {
        playPiano(N[k], t0 + (2 + i * 0.5) * BEAT + human, 1.9, 0.07);
      }
    });

    if (bar.resolve) {
      playPiano(N[bar.resolve.note], t0 + bar.resolve.beat * BEAT, 1.8, 0.09);
    }

    bar.mel.forEach(([b, k, d, v]) => {
      const human = (Math.random() - 0.5) * 0.016;
      playPiano(N[k], t0 + b * BEAT + human, d * BEAT + 0.5, v);
    });

    if (bar.bell) {
      playCelesta(N[bar.bell[1]], t0 + bar.bell[0] * BEAT, 0.042);
    }

    barIndex = (barIndex + 1) % PROGRESSION.length;
  }

  function playOpenChime() {
    if (customAudio || !ensureAudioGraph()) return;
    const now = ctx.currentTime + 0.02;
    ['D5', 'Fs5', 'A5', 'D6', 'E6', 'Fs6'].forEach((k, i) => {
      playCelesta(N[k], now + i * 0.095, 0.055 - i * 0.005);
    });
  }

  function updateButton() {
    toggleBtn.classList.toggle('is-playing', isPlaying);
    toggleBtn.setAttribute('aria-pressed', String(isPlaying));
    toggleBtn.setAttribute('aria-label', isPlaying ? 'Matikan musik pernikahan' : 'Putar musik pernikahan');
    toggleBtn.title = isPlaying ? 'Matikan Musik' : 'Putar Musik';
  }

  function startMusic(withChime = false) {
    if (userMuted) return;
    if (customAudio) {
      customAudio.play().then(() => {
        isPlaying = true;
        updateButton();
      }).catch(() => {});
      return;
    }

    if (!ensureAudioGraph()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    isPlaying = true;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.62, now + 1.15);

    if (withChime) playOpenChime();

    clearInterval(loopTimer);
    scheduleBar();
    loopTimer = setInterval(scheduleBar, BAR_MS);
    updateButton();
  }

  function stopMusic() {
    isPlaying = false;
    clearInterval(loopTimer);
    loopTimer = null;

    if (customAudio) {
      customAudio.pause();
      updateButton();
      return;
    }

    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    }
    updateButton();
  }

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isPlaying) {
      userMuted = true;
      stopMusic();
    } else {
      userMuted = false;
      startMusic(false);
    }
  });

  // Start softly with a sparkling harp chime when the guest opens the envelope
  window.addEventListener('wedding:envelope-open', () => {
    if (!userMuted && !isPlaying) {
      startMusic(true);
    } else if (!userMuted && isPlaying) {
      playOpenChime();
    }
  });

  // Pause gently when tab is hidden, resume when visible (unless muted manually)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (isPlaying) stopMusic();
    } else if (!userMuted && document.getElementById('envelope-stage')?.classList.contains('opened')) {
      startMusic(false);
    }
  });
}
