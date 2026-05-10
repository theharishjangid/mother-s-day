/* ================================================
   Happy Mother's Day — Interactivity
   ================================================ */

(function () {
  'use strict';

  // ---- Floating hearts ----
  const heartsLayer = document.querySelector('.hearts');
  const HEART_GLYPHS = ['💕', '💖', '💗', '💝', '🌸', '✨'];

  function spawnHeart(x, y) {
    const h = document.createElement('span');
    h.className = 'heart-float';
    h.textContent = HEART_GLYPHS[Math.floor(Math.random() * HEART_GLYPHS.length)];
    const startX = x ?? (Math.random() * window.innerWidth);
    const startY = y ?? window.innerHeight + 20;
    const drift = (Math.random() - 0.5) * 200;
    const duration = 4 + Math.random() * 3;
    const size = 16 + Math.random() * 22;

    h.style.left = startX + 'px';
    h.style.top = startY + 'px';
    h.style.fontSize = size + 'px';
    h.style.setProperty('--drift', drift + 'px');
    h.style.animationDuration = duration + 's';

    heartsLayer.appendChild(h);
    setTimeout(() => h.remove(), duration * 1000 + 200);
  }

  // Steady ambient hearts
  setInterval(() => spawnHeart(), 1800);
  // Initial burst
  for (let i = 0; i < 4; i++) {
    setTimeout(() => spawnHeart(), i * 350);
  }

  // ---- Confetti ----
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  let confettiPieces = [];
  let confettiActive = false;
  const COLORS = ['#FFB6CE', '#FFD9C0', '#E4D4FF', '#C8F0DA', '#C9E4FF', '#F18FB0', '#FFE7A0'];

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width  = window.innerWidth  * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width  = window.innerWidth  + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function makeConfetti(count = 140) {
    const pieces = [];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2.4;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      pieces.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: Math.random() < 0.4 ? 'circle' : 'rect',
        gravity: 0.18 + Math.random() * 0.08,
        life: 0,
        ttl: 180 + Math.random() * 80
      });
    }
    return pieces;
  }

  function drawConfetti() {
    if (!confettiActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confettiPieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rot += p.vr;
      p.life++;

      const alpha = Math.max(0, 1 - p.life / p.ttl);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size / 1.5);
      }
      ctx.restore();
    });

    confettiPieces = confettiPieces.filter(p => p.life < p.ttl && p.y < window.innerHeight + 50);

    if (confettiPieces.length === 0) {
      confettiActive = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    requestAnimationFrame(drawConfetti);
  }

  function celebrate() {
    confettiPieces = confettiPieces.concat(makeConfetti(160));
    if (!confettiActive) {
      confettiActive = true;
      requestAnimationFrame(drawConfetti);
    }
    // burst of hearts from button area
    const btnRect = document.getElementById('surpriseBtn').getBoundingClientRect();
    for (let i = 0; i < 14; i++) {
      setTimeout(() => {
        spawnHeart(
          btnRect.left + btnRect.width / 2 + (Math.random() - 0.5) * 80,
          btnRect.top  + btnRect.height / 2
        );
      }, i * 80);
    }
  }

  // ---- Surprise button ----
  const surpriseBtn = document.getElementById('surpriseBtn');
  const messages = [
    'Tap for a surprise',
    'You are loved 💕',
    'You are amazing ✨',
    'Best Mumma ever 🌸',
    'Tap again? 💖',
    'I love you Mumma ♥',
  ];
  let msgIndex = 0;
  surpriseBtn.addEventListener('click', () => {
    celebrate();
    msgIndex = (msgIndex + 1) % messages.length;
    surpriseBtn.lastChild.textContent = ' ' + messages[msgIndex];
  });

  // ---- Reason card flips ----
  document.querySelectorAll('.reason-card').forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
      // small heart burst on flip
      const r = card.getBoundingClientRect();
      for (let i = 0; i < 4; i++) {
        setTimeout(() => spawnHeart(r.left + r.width / 2 + (Math.random() - 0.5) * 60, r.top + r.height / 2), i * 100);
      }
    });
  });

  // ---- Gentle reveal on scroll ----
  const revealEls = document.querySelectorAll('.letter-card, .photo, .reason-card, .finale-inner');
  revealEls.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => io.observe(el));

  // ---- Auto-celebrate on load (gentle delay) ----
  window.addEventListener('load', () => {
    setTimeout(celebrate, 700);
  });

  // ---- Tap anywhere on hero to spawn hearts ----
  const hero = document.querySelector('.hero');
  hero.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    spawnHeart(e.clientX, e.clientY);
    spawnHeart(e.clientX + 20, e.clientY + 10);
  });
})();
