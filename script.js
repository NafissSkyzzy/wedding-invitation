/* ========================================
   PREMIUM WEDDING INVITATION - JAVASCRIPT
   ======================================== */

// ===== Configuration =====
const CONFIG = {
  // Wedding date - format: YYYY, Month (0-indexed), Day, Hour, Minute
  weddingDate: new Date(2026, 11, 20, 10, 0, 0), // December 20, 2026 at 10:00 AM
  
  // Couple info
  groomName: 'Rizky',
  brideName: 'Anindya',
  groomFullName: 'Rizky Pratama Putra',
  brideFullName: 'Anindya Cahya Putri',
  groomParents: 'Putra Bpk. Hadi Susanto & Ibu Sri Wahyuni',
  brideParents: 'Putri Bpk. Ahmad Fauzi & Ibu Ratna Dewi',
  
  // Wedding venue
  ceremonyVenue: 'The Grand Ballroom',
  ceremonyAddress: 'Jl. Sudirman No. 88, Jakarta Selatan',
  ceremonyTime: '10:00 WIB',
  receptionVenue: 'The Grand Ballroom',
  receptionAddress: 'Jl. Sudirman No. 88, Jakarta Selatan',
  receptionTime: '12:00 - 15:00 WIB',
};

// ===== Loading Screen =====
document.addEventListener('DOMContentLoaded', () => {
  const loading = document.getElementById('loading-screen');
  
  setTimeout(() => {
    loading.classList.add('hidden');
    document.body.style.overflow = 'auto';
    initParticles();
    initScrollReveal();
  }, 2000);
});

// ===== Particles Background =====
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId;
  
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  
  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.fadeSpeed = Math.random() * 0.005 + 0.002;
      this.growing = Math.random() > 0.5;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      if (this.growing) {
        this.opacity += this.fadeSpeed;
        if (this.opacity >= 0.6) this.growing = false;
      } else {
        this.opacity -= this.fadeSpeed;
        if (this.opacity <= 0.05) this.growing = true;
      }
      
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
        this.reset();
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 168, 76, ${this.opacity})`;
      ctx.fill();
    }
  }
  
  const particleCount = Math.min(80, Math.floor(canvas.width * canvas.height / 15000));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    animationId = requestAnimationFrame(animate);
  }
  animate();
}

// ===== Countdown Timer =====
function updateCountdown() {
  const now = new Date();
  const diff = CONFIG.weddingDate - now;
  
  if (diff <= 0) {
    document.getElementById('countdown-days').textContent = '0';
    document.getElementById('countdown-hours').textContent = '0';
    document.getElementById('countdown-minutes').textContent = '0';
    document.getElementById('countdown-seconds').textContent = '0';
    return;
  }
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
  animateNumber('countdown-days', days);
  animateNumber('countdown-hours', hours);
  animateNumber('countdown-minutes', minutes);
  animateNumber('countdown-seconds', seconds);
}

function animateNumber(id, newValue) {
  const el = document.getElementById(id);
  if (!el) return;
  const currentValue = parseInt(el.textContent) || 0;
  if (currentValue !== newValue) {
    el.style.transform = 'scale(1.1)';
    el.textContent = newValue;
    setTimeout(() => {
      el.style.transform = 'scale(1)';
    }, 200);
  }
}

setInterval(updateCountdown, 1000);
updateCountdown();

// ===== Navigation Scroll Effect =====
const navWrapper = document.querySelector('.nav-wrapper');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section[id]');

window.addEventListener('scroll', () => {
  // Nav background
  if (window.scrollY > 80) {
    navWrapper.classList.add('scrolled');
  } else {
    navWrapper.classList.remove('scrolled');
  }
  
  // Active nav link
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 150;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
});

// ===== Smooth Scroll =====
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const targetId = link.getAttribute('href');
    const targetEl = document.querySelector(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===== Scroll Reveal Animation =====
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });
  
  reveals.forEach(el => observer.observe(el));
}

// ===== Music Toggle =====
const musicToggle = document.getElementById('music-toggle');
let isMusicPlaying = false;

// Create audio element
const bgMusic = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.3;

musicToggle.addEventListener('click', () => {
  if (isMusicPlaying) {
    bgMusic.pause();
    musicToggle.classList.add('paused');
    isMusicPlaying = false;
  } else {
    bgMusic.play().catch(() => {});
    musicToggle.classList.remove('paused');
    isMusicPlaying = true;
  }
});

// ===== RSVP Form =====
const rsvpForm = document.getElementById('rsvp-form');
const rsvpSuccess = document.getElementById('rsvp-success');

if (rsvpForm) {
  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(rsvpForm);
    const data = {
      name: formData.get('name'),
      attendance: formData.get('attendance'),
      guests: formData.get('guests'),
      message: formData.get('message'),
      timestamp: new Date().toISOString()
    };
    
    // Save to localStorage
    const rsvpList = JSON.parse(localStorage.getItem('wedding_rsvp') || '[]');
    rsvpList.push(data);
    localStorage.setItem('wedding_rsvp', JSON.stringify(rsvpList));
    
    // Show success message
    rsvpForm.style.display = 'none';
    rsvpSuccess.classList.add('show');
    
    // Also add wish if message exists
    if (data.message) {
      addWishToList(data.name, data.message);
    }
    
    // Reset after 5s
    setTimeout(() => {
      rsvpForm.style.display = 'block';
      rsvpSuccess.classList.remove('show');
      rsvpForm.reset();
    }, 5000);
  });
}

// ===== Wishes =====
const wishesForm = document.getElementById('wishes-form');
const wishesList = document.getElementById('wishes-list');

// Load saved wishes
function loadWishes() {
  const saved = JSON.parse(localStorage.getItem('wedding_wishes') || '[]');
  saved.reverse().forEach(wish => {
    createWishCard(wish.name, wish.message, wish.time);
  });
}

function addWishToList(name, message) {
  const time = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  const wishes = JSON.parse(localStorage.getItem('wedding_wishes') || '[]');
  wishes.push({ name, message, time });
  localStorage.setItem('wedding_wishes', JSON.stringify(wishes));
  createWishCard(name, message, time, true);
}

function createWishCard(name, message, time, prepend = false) {
  const card = document.createElement('div');
  card.className = 'wish-card';
  card.innerHTML = `
    <div class="wish-header">
      <span class="wish-name">${escapeHtml(name)}</span>
      <span class="wish-time">${time}</span>
    </div>
    <p class="wish-text">"${escapeHtml(message)}"</p>
  `;
  
  if (prepend && wishesList.firstChild) {
    wishesList.insertBefore(card, wishesList.firstChild);
  } else {
    wishesList.appendChild(card);
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

if (wishesForm) {
  wishesForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(wishesForm);
    const name = formData.get('wish-name');
    const message = formData.get('wish-message');
    
    if (name && message) {
      addWishToList(name, message);
      wishesForm.reset();
    }
  });
}

loadWishes();

// ===== Copy to Clipboard =====
function copyToClipboard(text, btnElement) {
  navigator.clipboard.writeText(text).then(() => {
    const originalText = btnElement.innerHTML;
    btnElement.classList.add('copied');
    btnElement.innerHTML = '✓ Tersalin';
    
    setTimeout(() => {
      btnElement.classList.remove('copied');
      btnElement.innerHTML = originalText;
    }, 2000);
  }).catch(() => {
    // Fallback
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    
    btnElement.classList.add('copied');
    btnElement.innerHTML = '✓ Tersalin';
    setTimeout(() => {
      btnElement.classList.remove('copied');
      btnElement.innerHTML = '📋 Salin';
    }, 2000);
  });
}

// ===== Gallery Lightbox =====
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const galleryItems = document.querySelectorAll('.gallery-item');

galleryItems.forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    if (img) {
      lightboxImg.src = img.src;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  });
});

if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
      lightbox.classList.remove('active');
      document.body.style.overflow = 'auto';
    }
  });
}

// ===== Preload Default Wishes =====
function preloadDefaultWishes() {
  const existingWishes = JSON.parse(localStorage.getItem('wedding_wishes') || '[]');
  if (existingWishes.length === 0) {
    const defaults = [
      { name: 'Budi & Keluarga', message: 'Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, wa rahmah. Bahagia selalu! 💕', time: '28 Jul 2026, 14.30' },
      { name: 'Dina Rahmawati', message: 'Happy wedding day! Semoga cinta kalian abadi selamanya. Kalian pasangan yang serasi! ✨', time: '27 Jul 2026, 09.15' },
      { name: 'Andi Wijaya', message: 'Congratulations! Semoga pernikahan ini membawa keberkahan dan kebahagiaan yang tiada henti. Aamiin 🤲', time: '26 Jul 2026, 20.00' },
    ];
    localStorage.setItem('wedding_wishes', JSON.stringify(defaults));
    defaults.forEach(w => createWishCard(w.name, w.message, w.time));
  }
}
preloadDefaultWishes();

// ===== Keyboard escape for lightbox =====
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.classList.contains('active')) {
    lightbox.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
});
