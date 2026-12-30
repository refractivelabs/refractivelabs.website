// The lighthouse in the logo. Scrolling through the hero turns its beam once around the tower.
// The beam is a cone of light in 3D: x right, y down, z toward the viewer, origin at the lantern.
// Pointing right, its outline is exactly the beam drawn in the logo, so the turn starts and ends on the logo.
(function () {
  'use strict';
  const hero = document.getElementById('hero'), cue = document.getElementById('cue');
  const $ = (id) => document.getElementById(id);
  const cast = $('cast'), behind = $('behind'), front = $('front'), flare = $('flare'), lattice = $('lattice'), fade = $('fade');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LX = 186, LY = 187;          // lantern centre in the logo (viewBox 512)
  const NEAR = 98, FAR = 820;        // where the beam leaves the lantern, and where it has faded out
  const VIEW = 1500;                 // viewer's distance: smaller means stronger perspective
  const TURN = 0.94;                 // share of the scroll distance used for the turn
  const drop = (d) => (d - NEAR) * 116 / 228;           // the logo's beam dips as it travels...
  const radius = (d) => 51 + (d - NEAR) * 84 / 228;     // ...and widens

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join() + ')';
  const DARK = [5, 5, 7], GOLD = [255, 194, 51], SHADE = [205, 138, 30], HOT = [255, 236, 180];   // DARK is the stage, --bg

  function project(x, y, z) {
    const s = VIEW / (VIEW - z);
    return [LX + x * s, LY + y * s];
  }
  // Edge of the beam at distance d: a circle facing along the beam.
  function ring(d, cos, sin, out) {
    for (let i = 0; i < 36; i++) {
      const a = i * Math.PI / 18, u = radius(d) * Math.sin(a), v = radius(d) * Math.cos(a);
      out.push(project(d * cos - u * sin, drop(d) + v, d * sin + u * cos));
    }
  }
  function hull(pts) {
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = (list) => {
      const h = [];
      for (const p of list) {
        while (h.length > 1) {
          const [a, b] = [h[h.length - 2], h[h.length - 1]];
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
          h.pop();
        }
        h.push(p);
      }
      h.pop();
      return h;
    };
    return half(pts).concat(half(pts.reverse()));
  }

  function render(p) {
    const turn = clamp(p / TURN, 0, 1), th = 2 * Math.PI * turn;
    const cos = Math.cos(th), sin = Math.sin(th);    // sin > 0: toward the viewer
    const pts = [];
    ring(NEAR, cos, sin, pts); ring(FAR, cos, sin, pts);
    const d = 'M' + hull(pts).map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
    [cast, behind, front].forEach((el) => el.setAttribute('d', d));

    // In front of the tower for the first half of the turn, behind it for the second.
    const toward = smooth(sin * 4), facing = Math.pow(Math.max(0, sin), 3);
    front.setAttribute('opacity', (toward * (0.92 - 0.3 * facing)).toFixed(3));
    // The logo is unlit at rest. The lamp comes on as the turn starts, shining through the lattice, and goes out at the end.
    const lit = smooth(Math.min(turn, 1 - turn) / 0.1), away = Math.max(0, -sin), beam = GOLD.map((v, i) => v + (SHADE[i] - v) * away);
    behind.style.fill = mix(DARK, beam, lit);
    lattice.style.fill = mix(DARK, HOT.map((v, i) => v + (GOLD[i] - v) * away), lit);

    // Beyond the logo the beam shows only while turning, dimmer when it points away.
    const end = FAR * (0.95 - 0.12 * Math.abs(sin)), [fx, fy] = project(end * cos, drop(end), end * sin), [nx, ny] = project(NEAR * cos, 0, NEAR * sin);
    fade.setAttribute('x1', nx); fade.setAttribute('y1', ny); fade.setAttribute('x2', fx); fade.setAttribute('y2', fy);
    cast.setAttribute('opacity', (lit * (0.8 + 0.2 * sin)).toFixed(3));

    // The flash as it sweeps past the viewer.
    const [gx, gy] = project(NEAR * cos, 0, NEAR * sin);
    flare.setAttribute('cx', gx); flare.setAttribute('cy', gy);
    flare.setAttribute('opacity', Math.pow(Math.max(0, sin), 5).toFixed(3));

    if (cue) cue.style.opacity = (1 - smooth(p / 0.15)).toFixed(3);
  }

  // Reveal text chapters once they rise into the lower part of the viewport.
  let pending = Array.from(document.querySelectorAll('.reveal'));
  function reveal() {
    if (!pending.length) return;
    const limit = window.innerHeight * 0.85;
    pending = pending.filter((el) => {
      if (el.getBoundingClientRect().top < limit) { el.classList.add('in'); return false; }
      return true;
    });
  }

  // The beam eases after the scroll position, so wheel clicks don't make it jump.
  let shown = null, last = 0, running = false;
  function frame(now) {
    const range = hero.offsetHeight - window.innerHeight;
    const p = !still && range > 0 ? clamp(window.scrollY / range, 0, 1) : 0;
    const dt = Math.min(50, now - last); last = now;
    shown = shown === null || Math.abs(p - shown) < 0.0005 ? p : shown + (p - shown) * (1 - Math.exp(-dt / 110));
    render(shown);
    reveal();
    running = shown !== p;
    if (running) requestAnimationFrame(frame);
  }
  function wake() {
    if (running) return;
    running = true; last = performance.now();
    requestAnimationFrame(frame);
  }
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', wake);
  wake();

  document.getElementById('year').textContent = new Date().getFullYear();
})();
