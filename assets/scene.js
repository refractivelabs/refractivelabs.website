// The logo's dance on hover, and the front page drawing: a lighthouse beam that bends as it enters the water.
(function () {
  'use strict';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const logo = document.querySelector('.logo');
  if (logo) {
    let over = false;
    const start = () => { over = true; logo.classList.add('dance'); }, stop = () => { over = false; };
    logo.addEventListener('pointerenter', start); logo.addEventListener('pointerleave', stop);
    logo.addEventListener('focus', () => { if (logo.matches(':focus-visible')) start(); }); logo.addEventListener('blur', stop);
    logo.addEventListener('animationiteration', () => { if (!over) logo.classList.remove('dance'); }); // finish the turn first
  }

  // Little ships carry chips past the lighthouse. The beam follows the pointer, or on its own picks a ship and follows it.
  // The chip it lands on does its job. Between ships the beam reaches the sea and bends.
  const scene = document.getElementById('scene');
  if (!scene) return;
  const LX = 330, LY = 142.5, DECK = 393, SEA = 452, DEEP = 540, N = 1.33;   // lantern, heights of the decks, the sea and the depths, refractive index of water
  const WIDE = 21, STERN = -152, BOW = 130, SPEED = 24, GAP = 340;
  const $ = (id) => document.getElementById(id), p = (v) => v.toFixed(1);
  const atSea = (x) => LX + (x - LX) * (SEA - LY) / (DECK - LY);
  const below = (x) => atSea(x) + (DEEP - SEA) * Math.tan(Math.asin(Math.sin(Math.atan2(x - LX, DECK - LY)) / N));   // Snell's law

  const group = $('chips'), first = [...group.children]; first.forEach((c) => group.append(c.cloneNode(true)));   // twice round, for wide screens
  const ships = [...group.children], LOOP = ships.length * GAP;
  let sail = 0, time = 0, x = null, pointer = null, lit = null, chosen = null, behind = false;
  const where = (i) => ((i * GAP + sail + 1500) % LOOP + LOOP) % LOOP - 1500;

  function draw() {
    ships.forEach((c, i) => c.setAttribute('transform', `translate(${where(i).toFixed(2)} ${(374 + 2.2 * Math.sin(time * 1.5 + i * 2)).toFixed(2)}) rotate(${(1.1 * Math.sin(time * 1.1 + i * 1.7)).toFixed(2)}) scale(.78)`));
    $('wave').setAttribute('transform', `translate(${(-(time * 9) % 40).toFixed(2)} 0)`);
    const i = ships.findIndex((_, i) => x - where(i) > STERN && x - where(i) < BOW), hit = i < 0 ? null : ships[i];
    const a = Math.atan2(x - LX, DECK - LY), ux = Math.sin(a), uy = Math.cos(a), out = 1 / Math.hypot(ux / 45, uy / 31), bx = LX + ux * out, by = LY + uy * out, sx = uy * 11, sy = ux * 11;
    const l = x - WIDE, r = x + WIDE, foot = hit ? `L${p(r)} ${DECK}A${WIDE} 7 0 0 1 ${p(l)} ${DECK}Z` : `L${p(atSea(r))} ${SEA}H${p(atSea(l))}Z`;
    ['air', 'air2'].forEach((id) => $(id).setAttribute('d', `M${p(bx - sx)} ${p(by + sy)}L${p(bx + sx)} ${p(by - sy)}${foot}`));
    $('water').setAttribute('d', hit ? '' : `M${p(atSea(l))} ${SEA}H${p(atSea(r))}L${p(below(r))} ${DEEP}H${p(below(l))}Z`);
    if (!hit !== behind) { behind = !hit; if (behind) group.before($('air')); else $('wave').nextSibling.after($('air')); }   // a beam that misses passes behind the ships
    if (hit !== lit) { if (lit) lit.classList.remove('on'); if (hit) { hit.classList.add('on'); $('name').textContent = hit.dataset.name; } lit = hit; $('name').style.opacity = hit ? 1 : 0; }
    if (hit) $('name').setAttribute('x', p(where(i)));
  }
  function target() {
    if (pointer !== null) { const m = scene.getScreenCTM(); return (pointer - m.e) / m.a; }
    if (chosen === null || where(chosen) > 900 || where(chosen) < 540) { chosen = null; ships.forEach((_, i) => { const w = where(i); if (w >= 545 && w <= 890 && (chosen === null || w < where(chosen))) chosen = i; }); }
    return chosen === null ? 600 : where(chosen);
  }
  x = target(); draw();
  if (still) return;
  let last = 0, seen = true, queued = false;
  function frame(t) {
    queued = false; if (!seen) return;
    const dt = Math.min(50, t - last) / 1000; last = t; time += dt;
    sail = (sail + SPEED * dt) % LOOP; x += (target() - x) * (1 - Math.exp(-dt * 5)); draw(); next();
  }
  function next() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) next(); }).observe(scene);   // rests when out of sight
  const box = scene.parentElement;
  box.addEventListener('pointermove', (e) => { pointer = e.clientX; }); box.addEventListener('pointerdown', (e) => { pointer = e.clientX; });
  ['pointerleave', 'pointercancel'].forEach((k) => box.addEventListener(k, () => { pointer = null; chosen = null; }));
})();
