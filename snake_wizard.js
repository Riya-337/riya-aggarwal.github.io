// 🧙‍♂️ SNAKE WIZARD INTERACTIVE SYSTEM
// Features: Autonomous slithering + Oversized Glasses 👓 Mode (when clicked or inspecting project modal)

(function() {
  const pageSequence = {
    'index.html': { next: 'projects.html', name: 'Projects' },
    'projects.html': { next: 'research.html', name: 'Research & Honors' },
    'research.html': { next: 'skills.html', name: 'Skills' },
    'skills.html': { next: 'education.html', name: 'Education' },
    'education.html': { next: 'contact.html', name: 'Contact' },
    'contact.html': { next: 'index.html', name: 'Home' }
  };

  const currentFilename = window.location.pathname.split('/').pop() || 'index.html';
  const pageInfo = pageSequence[currentFilename] || pageSequence['index.html'];

  // Container with Z-INDEX 10001 to float over project modals (modal z-index is 3000)
  const container = document.createElement('div');
  container.id = 'snake-wizard-container';
  container.style.cssText = 'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 10001;';
  document.body.appendChild(container);

  // Floating Status HUD Badge
  const hud = document.createElement('div');
  hud.id = 'snake-wizard-hud';
  
  function setHudDefault() {
    hud.innerHTML = `🧙‍♂️ <strong>Snake Wizard</strong> &nbsp;|&nbsp; Slithering to <span>${pageInfo.name}</span> <i class="fa-solid fa-wand-magic-sparkles"></i>`;
    hud.style.background = 'rgba(15, 23, 42, 0.92)';
    hud.style.borderColor = '#0099ff';
  }

  hud.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 20px;
    background: rgba(15, 23, 42, 0.92);
    border: 1.5px solid #0099ff;
    color: #ffffff;
    padding: 10px 20px;
    border-radius: 30px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 0.84rem;
    box-shadow: 0 10px 25px rgba(0, 153, 255, 0.35);
    z-index: 10002;
    pointer-events: all;
    cursor: pointer;
    backdrop-filter: blur(10px);
    transition: transform 0.2s, background 0.2s;
  `;
  setHudDefault();

  hud.addEventListener('mouseenter', () => hud.style.transform = 'scale(1.05)');
  hud.addEventListener('mouseleave', () => hud.style.transform = 'scale(1)');
  hud.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleGlassesPause();
  });
  document.body.appendChild(hud);

  // Canvas setup
  const canvas = document.createElement('canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.cssText = 'position: absolute; top:0; left:0; width:100%; height:100%; pointer-events: none;';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  // State Flags
  let isGlassesActive = false;
  let glassesTimeout = null;
  let isModalOpen = false;
  let isTeleporting = false;

  // Snake Segments
  const numSegments = 16;
  const segments = [];
  const startX = window.innerWidth * 0.8;
  const startY = 80;
  for (let i = 0; i < numSegments; i++) {
    segments.push({ x: startX, y: startY - i * 10 });
  }

  let progressY = 0;
  let magicParticles = [];
  const moveSpeed = 0.0012;

  // -------------------------------------------------------------
  // TOGGLE GLASSES & PAUSE / RESUME ON CLICK
  // -------------------------------------------------------------
  function toggleGlassesPause() {
    if (isTeleporting || isModalOpen) return;

    if (isGlassesActive) {
      // RESUME MOVING (WIZARD HAT)
      isGlassesActive = false;
      if (glassesTimeout) clearTimeout(glassesTimeout);
      setHudDefault();
    } else {
      // PAUSE & WEAR OVERSIZED GLASSES 👓
      isGlassesActive = true;
      hud.innerHTML = `👓 <strong>Glasses Snake Paused!</strong> (Click screen to resume)`;
      hud.style.background = '#312e81';
      hud.style.borderColor = '#fbbf24';

      if (glassesTimeout) clearTimeout(glassesTimeout);
      glassesTimeout = setTimeout(() => {
        if (!isModalOpen) {
          isGlassesActive = false;
          setHudDefault();
        }
      }, 10000);
    }
  }

  // Click on screen toggles pause/resume (unless clicking inside modal or project card)
  document.addEventListener('click', (e) => {
    if (e.target.closest('.project-card') || e.target.closest('.modal-container') || e.target.closest('nav') || e.target.closest('.window-header') || e.target.closest('.modal-close-btn')) {
      return;
    }
    toggleGlassesPause();
  });

  // -------------------------------------------------------------
  // MODAL OBSERVER: ALWAYS SHOW OVERSIZED GLASSES SNAKE OVER MODAL!
  // -------------------------------------------------------------
  window.pauseSnakeWizardForModal = function() {
    isModalOpen = true;
    isGlassesActive = true; // FORCE OVERSIZED GLASSES MODE (NO WIZARD HAT)!
    hud.innerHTML = `👓 <strong>Glasses Snake Inspecting Frontend UI</strong> (Paused till modal closes)`;
    hud.style.background = 'rgba(0, 153, 255, 0.95)';
    hud.style.borderColor = '#ffffff';
  };

  window.resumeSnakeWizardFromModal = function() {
    isModalOpen = false;
    isGlassesActive = false;
    if (!isTeleporting) {
      setHudDefault();
    }
  };

  const observer = new MutationObserver(() => {
    const modal = document.getElementById('project-modal');
    if (modal && modal.classList.contains('active')) {
      window.pauseSnakeWizardForModal();
    } else {
      if (isModalOpen) window.resumeSnakeWizardFromModal();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('project-modal');
    if (modal) {
      observer.observe(modal, { attributes: true, attributeFilter: ['class'] });
    }
  });

  // Teleport Trigger
  function triggerTeleport() {
    if (isTeleporting) return;
    isTeleporting = true;

    for (let i = 0; i < 90; i++) {
      magicParticles.push({
        x: segments[0].x,
        y: segments[0].y,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 18,
        size: Math.random() * 6 + 2,
        color: Math.random() > 0.5 ? '#0099ff' : '#10b981',
        life: 1
      });
    }

    hud.innerHTML = `✨ 🧙‍♂️ <strong>Snake Wizard Teleporting to ${pageInfo.name}...</strong> ✨`;
    hud.style.background = '#0099ff';
    hud.style.borderColor = '#ffffff';

    setTimeout(() => {
      window.location.href = pageInfo.next;
    }, 1200);
  }

  // Animation Loop
  function drawSnakeWizard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Only progress position if NOT in glasses mode, NOT in modal, and NOT teleporting
    if (!isGlassesActive && !isModalOpen && !isTeleporting) {
      progressY += moveSpeed;

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0) {
        window.scrollTo({ top: progressY * maxScroll, behavior: 'smooth' });
      }

      if (progressY >= 0.98) {
        triggerTeleport();
      }
    }

    // Target positions
    let headTargetY, headTargetX;
    if (isModalOpen) {
      // Sit prominently at the top header of the active frontend UI modal!
      headTargetX = window.innerWidth * 0.5;
      headTargetY = Math.max(75, window.innerHeight * 0.12);
    } else {
      headTargetY = 80 + progressY * (window.innerHeight - 160);
      headTargetX = (window.innerWidth * 0.5) + Math.sin(progressY * Math.PI * 6) * (window.innerWidth * 0.38);
    }

    const head = segments[0];
    head.x += (headTargetX - head.x) * 0.1;
    head.y += (headTargetY - head.y) * 0.1;

    // Follower Segments
    for (let i = 1; i < numSegments; i++) {
      const prev = segments[i - 1];
      const curr = segments[i];
      const dx = prev.x - curr.x;
      const dy = prev.y - curr.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const targetDist = 12;
      if (dist > targetDist) {
        const angle = Math.atan2(dy, dx);
        curr.x = prev.x - Math.cos(angle) * targetDist;
        curr.y = prev.y - Math.sin(angle) * targetDist;
      }
    }

    // Magic Sparkles Trail
    if (Math.random() < 0.7 && !isGlassesActive && !isModalOpen) {
      magicParticles.push({
        x: segments[numSegments - 1].x + (Math.random() - 0.5) * 12,
        y: segments[numSegments - 1].y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: Math.random() * 4 + 1,
        color: Math.random() > 0.5 ? '#0099ff' : '#10b981',
        life: 1
      });
    }

    // Update Particles
    for (let i = magicParticles.length - 1; i >= 0; i--) {
      const p = magicParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.025;
      if (p.life <= 0) {
        magicParticles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Draw Body Segments
    for (let i = numSegments - 1; i >= 0; i--) {
      const seg = segments[i];
      const radius = 14 * (1 - i / (numSegments * 1.3));
      
      const grad = ctx.createRadialGradient(seg.x, seg.y, 0, seg.x, seg.y, radius);
      grad.addColorStop(0, '#10b981');
      grad.addColorStop(1, '#0099ff');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(seg.x, seg.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Draw Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(head.x - 5, head.y - 4, 3.5, 0, Math.PI * 2);
    ctx.arc(head.x + 5, head.y - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(head.x - 5, head.y - 4, 1.8, 0, Math.PI * 2);
    ctx.arc(head.x + 5, head.y - 4, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // -------------------------------------------------------------
    // DRAW ACCESSORY: OVERSIZED GLASSES 👓 VS WIZARD HAT 🧙‍♂️
    // -------------------------------------------------------------
    if (isGlassesActive || isModalOpen) {
      // 👓 DRAW OVERSIZED NERD GLASSES (BIGGER THAN SNAKE FACE!)
      ctx.save();
      ctx.translate(head.x, head.y - 4);

      const lensRadius = 10;
      const lensOffset = 11;

      // Outer Thick Black Frames
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.5;

      // Left Lens
      ctx.beginPath();
      ctx.arc(-lensOffset, 0, lensRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fill();
      ctx.stroke();

      // Right Lens
      ctx.beginPath();
      ctx.arc(lensOffset, 0, lensRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fill();
      ctx.stroke();

      // Center Bridge
      ctx.beginPath();
      ctx.moveTo(-lensOffset + lensRadius - 1, 0);
      ctx.lineTo(lensOffset - lensRadius + 1, 0);
      ctx.lineWidth = 4;
      ctx.stroke();

      // Side Arms extending OUTWARD past the snake face!
      ctx.beginPath();
      ctx.moveTo(-lensOffset - lensRadius, -2);
      ctx.lineTo(-lensOffset - lensRadius - 8, -6);
      ctx.moveTo(lensOffset + lensRadius, -2);
      ctx.lineTo(lensOffset + lensRadius + 8, -6);
      ctx.lineWidth = 3;
      ctx.stroke();

      // Reflection Highlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-lensOffset - 3, -3, 3, 0, Math.PI * 2);
      ctx.arc(lensOffset - 3, -3, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    } else {
      // 🧙‍♂️ DRAW WIZARD HAT
      ctx.save();
      ctx.translate(head.x, head.y - 10);
      
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0099ff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-10, 2);
      ctx.lineTo(0, -26);
      ctx.lineTo(10, 2);
      ctx.closePath();
      ctx.fillStyle = '#4338ca';
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.font = '10px sans-serif';
      ctx.fillText('✨', -4, -10);

      ctx.restore();
    }

    requestAnimationFrame(drawSnakeWizard);
  }

  drawSnakeWizard();
})();
