(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Smooth scroll for the main button
  const openBtn = $('#openSurprise');
  const letterSection = $('#letter');
  if (openBtn && letterSection) {
    openBtn.addEventListener('click', () => {
      letterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Scroll reveal
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('reveal-in');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  // Reveal more of the page (stronger "full site" animation):
  // - If elements already have [data-reveal], use them
  // - Otherwise, opt-in common containers/headers/cards for reveal-in
  const alreadyRevealEls = $$('[data-reveal]');
  const extraRevealEls = [
    '.section-header',
    '.cards',
    '.quote-grid',
    '.final-wrap',
    '#celebrate .container',
    '#celebrateAgain',
    '#final .final-quote'
  ]
    .flatMap((sel) => $$(sel))
    .filter((el) => !el.hasAttribute('data-reveal'));

  extraRevealEls.forEach((el) => el.setAttribute('data-reveal', 'fade-in'));
  [...alreadyRevealEls, ...extraRevealEls].forEach((el) => io.observe(el));

  // Typing animation
  const typedEl = $('#typed');
  const typingLines = [
    'Happy Birthday! 🎉\n\n',
    "Today is all about celebrating you and the incredible person you are. From the very beginning, I've always admired your determination, your kindness, and the way you never stop chasing your goals.\n\n",
    'I know you have a dream of becoming a Vice President in a company one day, and I truly believe you can achieve it. Your hard work, dedication, and confidence will take you further than you can imagine. Every challenge you overcome is another step toward that dream.\n\n',
    "No matter how difficult the journey becomes, always remember that you don't have to face it alone. I'll always be there to encourage you, support you, remind you of your strength, and celebrate every milestone you achieve. Whether it's your biggest success or your toughest day, you'll always have someone cheering for you.\n\n",
    "Never doubt yourself. Keep learning, keep growing, keep leading, and never stop believing in your abilities. One day, when I see \"Vice President\" written before your name, I won't be surprised—I’ll simply smile because I always knew you were capable of reaching that height.\n\n",
    "May this birthday mark the beginning of another year filled with success, happiness, confidence, good health, and countless opportunities. Keep chasing your dreams with the same passion, and never let anything stop you.\n\n",
    'Happy Birthday once again! Wishing you a future that\'s even brighter than your dreams. You\'ve got this, and I\'ll always be rooting for you. 🎂✨'
  ];

  const fullText = typingLines.join('');
  let typingIndex = 0;
  let typingTimer = null;

  const startTyping = () => {
    if (!typedEl) return;
    typedEl.textContent = '';
    typingIndex = 0;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speed = prefersReduced ? 0 : 22;

    const tick = () => {
      if (!typedEl) return;
      if (typingIndex >= fullText.length) {
        if (typingTimer) clearInterval(typingTimer);
        return;
      }
      typingIndex += prefersReduced ? fullText.length : 1;
      typedEl.textContent = fullText.slice(0, typingIndex);

      // add slight pause around paragraphs
      if (!prefersReduced && fullText[typingIndex - 1] === '\n' && Math.random() < 0.3) {
        typedEl.textContent = fullText.slice(0, typingIndex);
      }
    };

    if (prefersReduced) {
      tick();
      return;
    }

    typingTimer = setInterval(tick, speed);
  };

  // Start typing when letter section is revealed (best UX)
  const letterObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        startTyping();
        letterObserver.disconnect();
      }
    },
    { threshold: 0.2 }
  );
  if (letterSection) letterObserver.observe(letterSection);

  // Celebrate effects
  const celebrateBtn = $('#celebrateBtn');
  const confetti = $('#confetti');
  const fireworksCanvas = $('#fireworks');
  const balloonsWrap = $('#balloons');
  const floatStarsWrap = $('.float-stars');

  const neonBanner = $('.neon-banner');
  const balloonGarlandWrap = $('.balloon-garland');
  const confettiStreamWrap = $('.confetti-stream');

  const soundToggleBtn = $('#soundToggle');
  const celebrateAgainWrap = $('#celebrateAgain');
  const celebrateAgainBtn = celebrateAgainWrap ? celebrateAgainWrap.querySelector('button') : null;

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Optional sound (very short chime). ON default? -> OFF.
  let soundEnabled = false;
  const SOUND_KEY = 'birthdaySoundEnabled';
  try {
    soundEnabled = localStorage.getItem(SOUND_KEY) === '1';
  } catch (_) {
    soundEnabled = false;
  }

  const updateSoundToggleLabel = () => {
    if (!soundToggleBtn) return;
    soundToggleBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    soundToggleBtn.textContent = soundEnabled ? '🔔 Sound: On' : '🔔 Sound: Off';
  };
  updateSoundToggleLabel();

  const toggleSound = () => {
    soundEnabled = !soundEnabled;
    try {
      localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0');
    } catch (_) {}
    updateSoundToggleLabel();
  };

  if (soundToggleBtn) soundToggleBtn.addEventListener('click', toggleSound);

  // Parallax: subtle site-wide background movement via CSS transforms
  // (keeps hero parallax, but also gently moves other celebratory layers)
  if (!prefersReducedMotion) {
    const heroContent = $('.hero-content');
    const bg = $('.bg');
    const floating = $('.floating');
    const sparkles = $('.sparkles');

    const bunting = $('.bunting');
    const streamers = $('.streamers');
    const neonBanner = $('.neon-banner');
    const cakeTopper = $('.cake-topper');

    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    let rafId = null;

    window.addEventListener('mousemove', (ev) => {
      if (!bg) return;
      const x = ev.clientX / window.innerWidth - 0.5;
      const y = ev.clientY / window.innerHeight - 0.5;

      const nx = clamp(x, -0.5, 0.5);
      const ny = clamp(y, -0.5, 0.5);

      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;

        bg.style.transform = `translate(${nx * 14}px, ${ny * 10}px)`;
        if (floating) floating.style.transform = `translate(${nx * 10}px, ${ny * 8}px)`;
        if (sparkles) sparkles.style.transform = `translate(${nx * 8}px, ${ny * 6}px)`;
        if (heroContent) heroContent.style.transform = `translate(${nx * 4}px, ${ny * 3}px)`;

        // extra layers (only if they exist)
        if (bunting) bunting.style.transform = `translate(${nx * 8}px, ${ny * 6}px)`;
        if (streamers) streamers.style.transform = `translate(${nx * 6}px, ${ny * 4}px)`;
        if (neonBanner) neonBanner.style.transform = `translate(${nx * 3}px, ${ny * 2}px) translateX(-50%)`;
        if (cakeTopper) cakeTopper.style.transform = `translateX(-50%) translate(${nx * 3}px, ${ny * 2}px)`;
      });
    });
  }

  let celebrationRunning = false;

  const celebrationState = {
    confettiShown: false,
    balloonsShown: false,
    starsShown: false,
    fireworksRunning: false
  };

  let fireworksCtx = null;
  let fireworksDpr = 1;

  // Track logical canvas size (CSS pixels) for consistent drawing/clearing
  let canvasW = 0;
  let canvasH = 0;

  const resizeCanvas = () => {
    if (!fireworksCanvas) return;

    fireworksDpr = Math.min(window.devicePixelRatio || 1, 2);

    canvasW = Math.floor(window.innerWidth);
    canvasH = Math.floor(window.innerHeight);

    const w = Math.floor(canvasW * fireworksDpr);
    const h = Math.floor(canvasH * fireworksDpr);

    fireworksCanvas.width = w;
    fireworksCanvas.height = h;

    // canvas CSS size (logical pixels)
    fireworksCanvas.style.width = canvasW + 'px';
    fireworksCanvas.style.height = canvasH + 'px';

    fireworksCtx = fireworksCanvas.getContext('2d');
    if (fireworksCtx) {
      // Draw in logical (CSS) pixels
      fireworksCtx.setTransform(fireworksDpr, 0, 0, fireworksDpr, 0, 0);
    }
  };

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function randomBetween(a, b) {
    return a + Math.random() * (b - a);
  }

  function showConfetti() {
    if (!confetti) return;
    if (celebrationState.confettiShown) return;
    celebrationState.confettiShown = true;

    confetti.style.display = 'block';
    confetti.innerHTML = '';

    const count = Math.min(340, Math.floor(window.innerWidth / 4.5));
    const colors = ['#ffd166', '#ff4d8d', '#4cc9f0', '#ffb703', '#ffffff', '#caffbf'];

    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const el = document.createElement('i');
      const left = Math.random() * 100;
      const tx = randomBetween(-70, 70);
      const color = colors[Math.floor(Math.random() * colors.length)];
      el.style.left = left + 'vw';
      el.style.setProperty('--tx', tx + 'px');
      el.style.background = color;
      el.style.animationDelay = randomBetween(0, 0.6) + 's';
      // Make individual confetti pieces bigger for a stronger "gift" look
      el.style.transform = 'scale(1.15)';
      frag.appendChild(el);
    }
    confetti.appendChild(frag);

    setTimeout(() => {
      confetti.style.display = 'none';
      confetti.innerHTML = '';
    }, 6500);
  }

  function showBalloons() {
    if (!balloonsWrap) return;
    if (celebrationState.balloonsShown) return;
    celebrationState.balloonsShown = true;

    balloonsWrap.style.display = 'block';
    balloonsWrap.innerHTML = '';

    const count = Math.min(26, Math.max(14, Math.floor(window.innerWidth / 55)));
    const colors = [
      '#ff77b7', '#6bdcff', '#7a5cff', '#f6c453', '#b9ffea', '#ffffff'
    ];

    for (let i = 0; i < count; i++) {
      const ball = document.createElement('div');
      ball.className = 'ball';
      const c = colors[Math.floor(Math.random() * colors.length)];
      const left = randomBetween(5, 95);
      const drift1 = randomBetween(-45, 45);
      const drift2 = randomBetween(-90, 90);
      const scale = randomBetween(0.95, 1.35);
      const hue = c;

      ball.style.left = left + 'vw';
      ball.style.setProperty('--drift', drift1 + 'px');
      ball.style.setProperty('--drift2', drift2 + 'px');
      ball.style.animationDelay = randomBetween(0, 0.35) + 's';
      ball.style.transform = `scale(${scale})`;

      ball.style.background = `radial-gradient(circle at 35% 25%, rgba(255,255,255,.9), rgba(255,255,255,.15) 28%), linear-gradient(180deg, ${hue}, rgba(0,0,0,.05))`;
      ball.innerHTML = `<div class="shine"></div>`;
      balloonsWrap.appendChild(ball);
    }

    setTimeout(() => {
      balloonsWrap.style.display = 'none';
      balloonsWrap.innerHTML = '';
    }, 7600);
  }

  function showFloatingStars() {
    if (!floatStarsWrap) return;
    if (celebrationState.starsShown) return;
    celebrationState.starsShown = true;

    floatStarsWrap.style.display = 'block';
    floatStarsWrap.innerHTML = '';

    const count = Math.min(40, Math.max(18, Math.floor(window.innerWidth / 30)));
    for (let i = 0; i < count; i++) {
      const s = document.createElement('div');
      s.className = 'fstar';
      const left = randomBetween(5, 95);
      s.style.left = left + 'vw';
      s.style.top = randomBetween(40, 70) + 'vh';
      s.style.setProperty('--sx', randomBetween(-120, 120) + 'px');
      const size = randomBetween(14, 26);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.animationDelay = randomBetween(0, 0.25) + 's';
      floatStarsWrap.appendChild(s);
    }

    setTimeout(() => {
      floatStarsWrap.style.display = 'none';
      floatStarsWrap.innerHTML = '';
    }, 6200);
  }

  // Fireworks (canvas)
  let fireworksRafId = null;

  function stopFireworksLoop() {
    if (fireworksRafId != null) {
      cancelAnimationFrame(fireworksRafId);
      fireworksRafId = null;
    }
  }

  function startFireworks() {
    if (!fireworksCanvas) return;
    if (celebrationState.fireworksRunning) return;
    celebrationState.fireworksRunning = true;

    // Ensure no previous RAF is still active (prevents overlap/glitch)
    stopFireworksLoop();


    const ctx = fireworksCtx || fireworksCanvas.getContext('2d');
    if (!ctx) return;

    // Ensure DPR transform is applied before any drawing
    ctx.setTransform(fireworksDpr, 0, 0, fireworksDpr, 0, 0);

    fireworksCanvas.style.display = 'block';
    // Clear using logical canvas size (NOT window innerWidth/innerHeight when DPR-scaled)
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Draw “Happy Birthday” text so it shows during fireworks
    const drawHappyBirthday = () => {
      if (!fireworksCanvas || !canvasW || !canvasH) return;

      const text = 'HAPPY BIRTHDAY';
      const x = canvasW / 2;
      const y = Math.floor(canvasH * 0.18);

      ctx.save();
      // Slight glow + outline for readability on dark background
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.max(26, Math.floor(Math.min(canvasW, canvasH) * 0.06))}px Poppins, system-ui, sans-serif`;

      // Glow
      ctx.shadowColor = 'rgba(255,209,102,0.55)';
      ctx.shadowBlur = 18;

      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(255,77,141,0.55)';

      ctx.strokeText(text, x, y);

      // Fill gradient-ish (approx via alpha layers)
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(text, x, y);

      ctx.restore();
    };

    drawHappyBirthday();

    const rockets = [];
    const particles = [];

    const rocket = () => {
      const x = randomBetween(0.15, 0.85) * window.innerWidth;
      const y = window.innerHeight + 5;
      const targetY = randomBetween(0.15, 0.45) * window.innerHeight;
      const speed = randomBetween(7, 11);
      const vx = randomBetween(-1.2, 1.2);
      return { x, y, targetY, vx, vy: -speed, hue: randomBetween(0, 360), life: 0 };
    };

    const explode = (x, y, hue) => {
      const count = Math.floor(randomBetween(85, 130));
      for (let i = 0; i < count; i++) {
        const angle = randomBetween(0, Math.PI * 2);
        const speed = randomBetween(2, 6.2);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          g: randomBetween(0.05, 0.12),
          drag: randomBetween(0.985, 0.992),
          hue: hue + randomBetween(-18, 18),
          alpha: 1,
          life: 0,
          maxLife: randomBetween(40, 70)
        });
      }
    };

    let running = true;
    const start = performance.now();

    function loop(now) {
      if (!running) return;
      const elapsed = now - start;

      // fade overlay to make it smooth (logical pixels)
      ctx.fillStyle = 'rgba(18,10,42,0.10)';
      ctx.fillRect(0, 0, canvasW, canvasH);

      // spawn rockets
      if (elapsed < 2600) {
        if (rockets.length < 10 && Math.random() < 0.14) {
          rockets.push(rocket());
        }
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.life += 1;
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.04; // slight gravity

        // trail
        ctx.beginPath();
        ctx.strokeStyle = `hsla(${r.hue}, 100%, 70%, 0.9)`;
        ctx.lineWidth = 2;
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.vx * 6, r.y + 6);
        ctx.stroke();

        // explode
        if (r.y <= r.targetY || r.life > 140) {
          explode(r.x, r.y, r.hue);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);

        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${p.alpha})`;
        ctx.arc(p.x, p.y, 2.1 * (p.alpha + 0.1), 0, Math.PI * 2);
        ctx.fill();

        if (p.life >= p.maxLife || p.alpha <= 0.01) {
          particles.splice(i, 1);
        }
      }

      if (elapsed < 1500) {
        drawHappyBirthday();
      }

      if (elapsed > 5200) {
        running = false;
        stopFireworksLoop();
        fireworksCanvas.style.display = 'none';
        celebrationState.fireworksRunning = false;
        return;
      }

      fireworksRafId = requestAnimationFrame(loop);

    }

    requestAnimationFrame(loop);
  }

  // Celebrate button UX: change label + lock while running
  const celebrateBtnOriginalText = celebrateBtn ? celebrateBtn.textContent : '';
  const lockCelebrateButton = (locked) => {
    if (!celebrateBtn) return;
    celebrateBtn.disabled = locked;
    celebrateBtn.setAttribute('aria-disabled', locked ? 'true' : 'false');
    if (locked) celebrateBtn.dataset.locked = '1';
    else delete celebrateBtn.dataset.locked;
  };

  const playChime = () => {
    if (!soundEnabled) return;
    if (prefersReducedMotion) return;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.value = 523.25; // C5
      osc2.frequency.value = 659.25; // E5

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(master);

      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.34);
      osc2.stop(now + 0.34);

      setTimeout(() => {
        try {
          ctx.close();
        } catch (_) {}
      }, 450);
    } catch (_) {
      // ignore
    }
  };

  function resetCelebrationStateForReplay() {
    // Allow re-triggering all effects for "Celebrate Again".
    celebrationState.confettiShown = false;
    celebrationState.balloonsShown = false;
    celebrationState.starsShown = false;
    // Fireworks has its own running guard; reset it here so startFireworks can be invoked again.
    celebrationState.fireworksRunning = false;
  }

  function celebrate() {
    if (celebrationRunning) return;
    celebrationRunning = true;

    // Make effects replayable (stars/confetti/balloons were single-shot due to guards).
    resetCelebrationStateForReplay();

    if (celebrateBtn && !celebrateBtn.dataset.locked) {
      lockCelebrateButton(true);
      celebrateBtn.textContent = 'Enjoying the surprise… ✨';
    }

    document.body.classList.add('celebrate-bg');

    // Activate extra pink decoration layers (CSS shows them via body.celebrate-bg,
    // but we also add quick JS toggling to trigger animations / ensure display)
    if (neonBanner) neonBanner.classList.add('active');
    if (balloonGarlandWrap) balloonGarlandWrap.classList.add('active');
    if (confettiStreamWrap) confettiStreamWrap.classList.add('active');

    playChime();

    showConfetti();
    showFloatingStars();
    showBalloons();
    startFireworks();

    setTimeout(() => {
      document.body.classList.remove('celebrate-bg');
      celebrationRunning = false;

      if (neonBanner) neonBanner.classList.remove('active');
      if (balloonGarlandWrap) balloonGarlandWrap.classList.remove('active');
      if (confettiStreamWrap) confettiStreamWrap.classList.remove('active');

      if (celebrateBtn) {
        lockCelebrateButton(false);
        celebrateBtn.textContent = celebrateBtnOriginalText || '🎊 Celebrate! 🎊';
      }
    }, 7600);
  }


  if (celebrateBtn) celebrateBtn.addEventListener('click', celebrate);

  // Floating CTA visibility + behavior
  const celebrateSection = $('#celebrate');
  const showCelebrateAgain = () => {
    if (!celebrateAgainWrap) return;
    celebrateAgainWrap.classList.add('active');
    celebrateAgainWrap.setAttribute('aria-hidden', 'false');
  };

  const hideCelebrateAgain = () => {
    if (!celebrateAgainWrap) return;
    celebrateAgainWrap.classList.remove('active');
    celebrateAgainWrap.setAttribute('aria-hidden', 'true');
  };

  if (celebrateAgainBtn) {
    celebrateAgainBtn.addEventListener('click', () => {
      if (celebrateSection) {
        celebrateSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      // Trigger celebration directly to avoid click-race/double-trigger issues.
      celebrate();
    });
  }


  if (celebrateSection && celebrateAgainWrap) {
    const scObserver = new IntersectionObserver(
      (entries) => {
        const anyLeaving = entries.some((e) => !e.isIntersecting);
        // If user scrolled past the hero a bit, show it.
        // Simpler UX: show when celebrate section is not currently visible.
        const isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) hideCelebrateAgain();
        else showCelebrateAgain();
      },
      { threshold: 0.15 }
    );
    scObserver.observe(celebrateSection);
  }

  // Add celebrate background glow via class (CSS only existing base, so we do it here with inline style)

  const styleElId = 'celebrate-glow-style';
  if (!document.getElementById(styleElId)) {
    const st = document.createElement('style');
    st.id = styleElId;
    st.textContent = `
      body.celebrate-bg .bg{
        filter: saturate(1.35) brightness(1.08);
      }
      body.celebrate-bg{
        animation: bgPulse 1.2s ease both;
      }
      @keyframes bgPulse{
        0%{filter: none}
        45%{filter: drop-shadow(0 0 28px rgba(246,196,83,.55))}
        100%{filter: none}
      }
    `;
    document.head.appendChild(st);
  }
})();

