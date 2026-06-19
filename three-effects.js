/**
 * ============================================
 * Reliable Metals India — 3D Particle Canvas
 * Lightweight constellation background effect
 * ============================================
 */

(() => {
  'use strict';

  /* -------------------------------------------------------
   * CONFIG
   * ------------------------------------------------------- */
  const PARTICLE_COUNT_DESKTOP = 80;
  const PARTICLE_COUNT_MOBILE  = 40;
  const MOBILE_BREAKPOINT      = 768;
  const CONNECTION_DISTANCE    = 140;       // px — max distance to draw lines between particles
  const PARTICLE_COLOR         = '0, 212, 255';  // cyan RGB
  const MOUSE_RADIUS           = 160;       // px — radius of mouse interaction
  const MOUSE_FORCE            = 0.02;      // attraction/repulsion strength

  /* -------------------------------------------------------
   * STATE
   * ------------------------------------------------------- */
  let canvas       = null;
  let ctx          = null;
  let particles    = [];
  let animId       = null;
  let mouse        = { x: null, y: null };
  let canvasWidth  = 0;
  let canvasHeight = 0;
  let destroyed    = false;

  /* -------------------------------------------------------
   * PARTICLE CLASS
   * ------------------------------------------------------- */
  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x       = Math.random() * canvasWidth;
      this.y       = Math.random() * canvasHeight;
      this.vx      = (Math.random() - 0.5) * 0.6;
      this.vy      = (Math.random() - 0.5) * 0.6;
      this.size    = Math.random() * 2.2 + 0.8;
      this.opacity = Math.random() * 0.5 + 0.2;
      // Slight opacity pulsation
      this.pulseSpeed  = Math.random() * 0.01 + 0.005;
      this.pulseOffset = Math.random() * Math.PI * 2;
    }

    update(time) {
      // Move
      this.x += this.vx;
      this.y += this.vy;

      // Wrap around edges
      if (this.x < -10) this.x = canvasWidth + 10;
      if (this.x > canvasWidth + 10) this.x = -10;
      if (this.y < -10) this.y = canvasHeight + 10;
      if (this.y > canvasHeight + 10) this.y = -10;

      // Mouse interaction — gentle attraction
      if (mouse.x !== null && mouse.y !== null) {
        const dx   = mouse.x - this.x;
        const dy   = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MOUSE_RADIUS && dist > 0) {
          const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS * MOUSE_FORCE;
          this.vx += dx / dist * force;
          this.vy += dy / dist * force;
        }
      }

      // Speed damping to prevent runaway velocity
      this.vx *= 0.998;
      this.vy *= 0.998;

      // Pulse opacity
      this.currentOpacity = this.opacity + Math.sin(time * this.pulseSpeed + this.pulseOffset) * 0.15;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${PARTICLE_COLOR}, ${this.currentOpacity})`;
      ctx.fill();
    }
  }

  /* -------------------------------------------------------
   * INIT
   * ------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    const host = document.querySelector('.particle-bg');
    if (!host) return;
    setup(host);
  });

  function setup(host) {
    destroyed = false;

    // Create canvas
    canvas = document.createElement('canvas');
    canvas.className = 'particle-canvas';
    Object.assign(canvas.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: '0'
    });

    // Host needs relative/absolute positioning
    const hostPos = getComputedStyle(host).position;
    if (hostPos === 'static') host.style.position = 'relative';

    host.insertBefore(canvas, host.firstChild);
    ctx = canvas.getContext('2d');

    resize();
    createParticles();
    attachEvents(host);
    animate(performance.now());
  }

  /* -------------------------------------------------------
   * CREATE PARTICLES
   * ------------------------------------------------------- */
  function createParticles() {
    const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    const count    = isMobile ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP;
    particles      = [];

    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }

  /* -------------------------------------------------------
   * ANIMATION LOOP
   * ------------------------------------------------------- */
  function animate(time) {
    if (destroyed) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Update & draw particles
    for (const p of particles) {
      p.update(time);
      p.draw();
    }

    // Draw connections between nearby particles
    drawConnections();

    animId = requestAnimationFrame(animate);
  }

  /* -------------------------------------------------------
   * CONNECTIONS (constellation lines)
   * ------------------------------------------------------- */
  function drawConnections() {
    const len = particles.length;
    for (let i = 0; i < len; i++) {
      for (let j = i + 1; j < len; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONNECTION_DISTANCE) {
          const opacity = (1 - dist / CONNECTION_DISTANCE) * 0.25;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${PARTICLE_COLOR}, ${opacity})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }

    // Draw lines from mouse to nearby particles
    if (mouse.x !== null && mouse.y !== null) {
      for (const p of particles) {
        const dx   = mouse.x - p.x;
        const dy   = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MOUSE_RADIUS) {
          const opacity = (1 - dist / MOUSE_RADIUS) * 0.35;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(${PARTICLE_COLOR}, ${opacity})`;
          ctx.lineWidth   = 0.4;
          ctx.stroke();
        }
      }
    }
  }

  /* -------------------------------------------------------
   * RESIZE HANDLER
   * ------------------------------------------------------- */
  function resize() {
    if (!canvas) return;
    const parent = canvas.parentElement;
    canvasWidth  = parent.offsetWidth;
    canvasHeight = parent.offsetHeight;

    // Account for device pixel ratio for crisp rendering
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width  = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    ctx.scale(dpr, dpr);
  }

  /* -------------------------------------------------------
   * EVENT LISTENERS
   * ------------------------------------------------------- */
  function attachEvents(host) {
    // Resize (debounced)
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        // Re-create particles if switching between mobile/desktop
        createParticles();
      }, 250);
    });

    // Mouse move — track cursor relative to canvas
    host.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    // Mouse leave — clear cursor position
    host.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    // Touch support
    host.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        const rect  = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
      }
    }, { passive: true });

    host.addEventListener('touchend', () => {
      mouse.x = null;
      mouse.y = null;
    });

    // Visibility API — pause when tab is not visible
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
      } else if (!destroyed) {
        animate(performance.now());
      }
    });
  }

  /* -------------------------------------------------------
   * DESTROY — clean up for SPA / page transitions
   * ------------------------------------------------------- */
  function destroy() {
    destroyed = true;
    if (animId) cancelAnimationFrame(animId);
    if (canvas && canvas.parentElement) {
      canvas.parentElement.removeChild(canvas);
    }
    canvas    = null;
    ctx       = null;
    particles = [];
    mouse     = { x: null, y: null };
  }

  // Expose destroy for external use
  window.destroyParticles = destroy;

})();
