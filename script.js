/* ==========================================================================
   WEDDING INVITATION SCRIPT — MUHAMMAD RIZKI VAUZI & EUIS RASMANAH
   ========================================================================== */

const RECEPTION_TARGET = new Date('2027-01-16T12:00:00+07:00');
const STORAGE_KEY = 'mrv_er_wedding_wishes_v1';

document.addEventListener('DOMContentLoaded', () => {
  initGuestGreeting();
  initEnvelopeExperience();
  initAmbientGoldParticles();
  initCountdown();
  initNavigation();
  initScrollReveal();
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

/* ===== 3. Ambient Golden Shimmer Particles ===== */
function initAmbientGoldParticles() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let motes = [];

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
      this.size = Math.random() * 2.2 + 0.8;
      this.vy = -(Math.random() * 0.35 + 0.14);
      this.vx = (Math.random() - 0.5) * 0.24;
      this.alpha = Math.random() * 0.45 + 0.12;
      this.isDiamond = Math.random() > 0.72;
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
      ctx.fillStyle = `rgba(241, 220, 159, ${this.alpha})`;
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

  const count = Math.min(48, Math.floor((canvas.width * canvas.height) / 26000));
  for (let i = 0; i < count; i++) {
    motes.push(new GoldMote());
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const mote of motes) {
      mote.update();
      mote.draw();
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

  function readEntries() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  function renderWishes() {
    const entries = readEntries();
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
      time.textContent = item.time;

      card.appendChild(meta);
      card.appendChild(body);
      card.appendChild(time);
      fragment.appendChild(card);
    });

    listEl.appendChild(fragment);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('rsvp-name');
    const guestsInput = document.getElementById('rsvp-guests');
    const checkedAttendance = document.querySelector('input[name="attendance"]:checked');

    const name = nameInput?.value.trim() || '';
    const message = messageInput?.value.trim() || '';
    const attendance = checkedAttendance?.value || 'Hadir';
    const guests = attendance === 'Tidak Hadir' ? 0 : Number(guestsInput?.value || 1);

    if (!name || !message) {
      showToast('Mohon lengkapi nama dan ucapan doa Anda.');
      return;
    }

    const time = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const entries = readEntries();
    entries.push({ name, attendance, guests, message, time });
    saveEntries(entries);
    renderWishes();

    form.hidden = true;
    if (feedback) feedback.hidden = false;
    showToast('Konfirmasi & doa restu Anda telah tersimpan');
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      if (guestsGroup) guestsGroup.hidden = false;
      form.hidden = false;
      if (feedback) feedback.hidden = true;
    });
  }

  renderWishes();
}

/* ===== 10. Toast Helper ===== */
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
