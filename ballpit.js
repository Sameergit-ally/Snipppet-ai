/**
 * BallpitCanvas — vanilla JS port of Ballpit.tsx (Three.js) physics simulation.
 * Renders colorful physics-based balls on a full-screen canvas background.
 */
(function () {
  'use strict';

  const COLORS = [
    '#00f0e0', '#ff00ff', '#7c3aed', '#3b82f6',
    '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'
  ];

  const BALL_COUNT   = 70;
  const MIN_RADIUS   = 15;
  const MAX_RADIUS   = 45;
  const GRAVITY      = 0.05;
  const FRICTION     = 0.995;
  const WALL_BOUNCE  = 0.75;
  const MAX_VELOCITY = 8;
  const CURSOR_RANGE = 120;
  const CURSOR_FORCE = 0.6;
  const BALL_ALPHA   = 0.7;

  class Ball {
    constructor(w, h) {
      this.r  = MIN_RADIUS + Math.random() * (MAX_RADIUS - MIN_RADIUS);
      this.x  = this.r + Math.random() * (w - 2 * this.r);
      this.y  = this.r + Math.random() * (h - 2 * this.r);
      this.vx = (Math.random() - 0.5) * 4;
      this.vy = (Math.random() - 0.5) * 4;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    }

    update(w, h, mx, my) {
      // Gravity
      this.vy += GRAVITY;

      // Cursor repulsion
      const dx = this.x - mx;
      const dy = this.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CURSOR_RANGE && dist > 0.001) {
        const force = (CURSOR_RANGE - dist) / CURSOR_RANGE * CURSOR_FORCE;
        this.vx += (dx / dist) * force;
        this.vy += (dy / dist) * force;
      }

      // Friction & velocity cap
      this.vx *= FRICTION;
      this.vy *= FRICTION;
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (speed > MAX_VELOCITY) {
        const scale = MAX_VELOCITY / speed;
        this.vx *= scale;
        this.vy *= scale;
      }

      this.x += this.vx;
      this.y += this.vy;

      // Wall collisions
      if (this.x - this.r < 0) {
        this.x = this.r;
        this.vx = Math.abs(this.vx) * WALL_BOUNCE;
      } else if (this.x + this.r > w) {
        this.x = w - this.r;
        this.vx = -Math.abs(this.vx) * WALL_BOUNCE;
      }
      if (this.y - this.r < 0) {
        this.y = this.r;
        this.vy = Math.abs(this.vy) * WALL_BOUNCE;
      } else if (this.y + this.r > h) {
        this.y = h - this.r;
        this.vy = -Math.abs(this.vy) * WALL_BOUNCE;
      }
    }

    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = BALL_ALPHA;

      // Radial gradient for a shiny sphere look
      const grd = ctx.createRadialGradient(
        this.x - this.r * 0.3, this.y - this.r * 0.3, this.r * 0.05,
        this.x, this.y, this.r
      );
      grd.addColorStop(0, lighten(this.color, 0.6));
      grd.addColorStop(0.5, this.color);
      grd.addColorStop(1, darken(this.color, 0.5));

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      // Subtle specular highlight
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(
        this.x - this.r * 0.28,
        this.y - this.r * 0.28,
        this.r * 0.38, 0, Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();

      ctx.restore();
    }
  }

  // Resolve ball–ball collisions (position correction + velocity exchange)
  function resolveBallCollisions(balls) {
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = a.r + b.r;
        if (dist < minDist && dist > 0.001) {
          const overlap = (minDist - dist) / 2;
          const nx = dx / dist;
          const ny = dy / dist;

          // Push apart
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          // Swap velocity components along collision normal
          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const dot = dvx * nx + dvy * ny;
          if (dot > 0) {
            const restitution = 0.7;
            a.vx -= restitution * dot * nx;
            a.vy -= restitution * dot * ny;
            b.vx += restitution * dot * nx;
            b.vy += restitution * dot * ny;
          }
        }
      }
    }
  }

  // Color helpers
  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
  }

  function lighten(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const lr = Math.min(255, Math.round(r + (255 - r) * amount));
    const lg = Math.min(255, Math.round(g + (255 - g) * amount));
    const lb = Math.min(255, Math.round(b + (255 - b) * amount));
    return `rgb(${lr},${lg},${lb})`;
  }

  function darken(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const dr = Math.max(0, Math.round(r * (1 - amount)));
    const dg = Math.max(0, Math.round(g * (1 - amount)));
    const db = Math.max(0, Math.round(b * (1 - amount)));
    return `rgb(${dr},${dg},${db})`;
  }

  // Main class
  class BallpitCanvas {
    constructor() {
      this.canvas = document.getElementById('ballpit-canvas');
      if (!this.canvas) return;

      this.ctx    = this.canvas.getContext('2d');
      this.balls  = [];
      this.mouse  = { x: -9999, y: -9999 };
      this.raf    = null;

      this._applyStyles();
      this._resize();
      this._spawnBalls();
      this._bindEvents();
      this._loop();
    }

    _applyStyles() {
      const s = this.canvas.style;
      s.position   = 'fixed';
      s.inset      = '0';
      s.zIndex     = '0';
      s.display    = 'block';
      s.background = 'linear-gradient(180deg,#020214 0%,#06102a 60%)';
    }

    _resize() {
      this.W = this.canvas.width  = window.innerWidth;
      this.H = this.canvas.height = window.innerHeight;
    }

    _spawnBalls() {
      this.balls = [];
      for (let i = 0; i < BALL_COUNT; i++) {
        this.balls.push(new Ball(this.W, this.H));
      }
    }

    _bindEvents() {
      window.addEventListener('resize', () => {
        this._resize();
        // Keep balls in bounds after resize
        this.balls.forEach(b => {
          b.x = Math.min(Math.max(b.x, b.r), this.W - b.r);
          b.y = Math.min(Math.max(b.y, b.r), this.H - b.r);
        });
      });

      window.addEventListener('mousemove', e => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
      });

      window.addEventListener('mouseleave', () => {
        this.mouse.x = -9999;
        this.mouse.y = -9999;
      });

      // Touch support
      window.addEventListener('touchmove', e => {
        if (e.touches.length > 0) {
          this.mouse.x = e.touches[0].clientX;
          this.mouse.y = e.touches[0].clientY;
        }
      }, { passive: true });

      window.addEventListener('touchend', () => {
        this.mouse.x = -9999;
        this.mouse.y = -9999;
      }, { passive: true });
    }

    _loop() {
      const { ctx, canvas } = this;
      const W = this.W, H = this.H;

      // Clear
      ctx.clearRect(0, 0, W, H);

      // Update positions
      this.balls.forEach(b => b.update(this.W, this.H, this.mouse.x, this.mouse.y));

      // Resolve collisions (skip on very small screens for perf)
      if (this.W > 400) resolveBallCollisions(this.balls);

      // Draw
      this.balls.forEach(b => b.draw(ctx));

      this.raf = requestAnimationFrame(() => this._loop());
    }

    destroy() {
      if (this.raf) cancelAnimationFrame(this.raf);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window._ballpit = new BallpitCanvas();
  });
})();
