// The Veyrko orb: a slow, breathing sphere of gold dots.
(() => {
  const c = document.getElementById('orb'), g = c.getContext('2d'), N = 760, P = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    P.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  function draw(t) {
    g.clearRect(0, 0, 640, 640);
    const glow = g.createRadialGradient(320, 320, 0, 320, 320, 230);
    glow.addColorStop(0, 'rgba(234,217,172,.28)'); glow.addColorStop(1, 'rgba(201,169,97,0)');
    g.fillStyle = glow; g.fillRect(0, 0, 640, 640);
    const s = Math.sin(t * .22), k = Math.cos(t * .22);
    for (const [x, y, z] of P) {
      const w = 210 * (1 + .07 * Math.sin(3 * x + t) + .06 * Math.sin(4 * y - t * 1.3) + .05 * Math.sin(3 * z + t * .8));
      const X = x * k + z * s, Z = z * k - x * s, near = (Z + 1) / 2;
      g.globalAlpha = .14 + .8 * near;
      g.fillStyle = near > .8 ? '#F4E6C0' : '#D3AE66';
      g.beginPath(); g.arc(320 + X * w, 320 + y * w, 1.1 + 1.7 * near, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }
  draw(0);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let seen = true;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(c);
  (function loop(ms) { if (seen) draw(ms / 1000); requestAnimationFrame(loop); })(0);
})();
