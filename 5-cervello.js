// Il company brain al centro, i second brain attorno: i nodi si scambiano impulsi.
(() => {
  const cv = document.getElementById('cervello'); if (!cv) return;
  const x = cv.getContext('2d'), fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let seme = 41; const rnd = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
  const nodi = [], archi = [], centri = [];
  const sfera = (n, cx, cy, cz, r, gr) => {
    const ids = [];
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), k = r * (0.72 + rnd() * 0.34);
      ids.push(nodi.length); nodi.push({ x: cx + Math.cos(a) * q * k, y: cy + y * k, z: cz + Math.sin(a) * q * k, gr, luce: 0, s: 0.7 + rnd() });
    }
    for (const i of ids) {
      ids.filter(j => j !== i).map(j => [j, dist(nodi[i], nodi[j])]).sort((a, b) => a[1] - b[1]).slice(0, 3)
        .forEach(([j]) => { if (!archi.some(e => (e.a === j && e.b === i))) archi.push({ a: i, b: j, gr }); });
    }
    return ids;
  };
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
  const azienda = sfera(120, 0, 0, 0, 1.02, 0);
  const NOMI = ['Commerciale', 'Produzione', 'Acquisti', 'Direzione'];
  const POS = [[-1.95, -0.85], [1.95, -0.8], [-1.9, 0.95], [1.95, 0.95]];
  const persone = POS.map(([px, py], i) => { centri.push([px, py]); return sfera(22, px, py, 0, 0.36, i + 1); });
  const ponti = persone.map(ids => {
    let m = null; for (const i of ids) for (const j of azienda) { const d = dist(nodi[i], nodi[j]); if (!m || d < m[2]) m = [i, j, d]; } return m;
  });
  let W, H, S, DP;
  function misura() { const b = cv.getBoundingClientRect(); DP = Math.min(devicePixelRatio, 2); W = b.width; H = b.height; cv.width = W * DP; cv.height = H * DP; S = Math.min(W / 5.1, H / 3.3); }
  addEventListener('resize', () => { misura(); if (fermo) disegna(6); }); misura();
  // ogni gruppo ruota attorno al proprio centro
  const proietta = (n, t) => {
    const c = n.gr ? centri[n.gr - 1] : [0, 0], a = t * (n.gr ? 0.28 : 0.14) + n.gr, dx = n.x - c[0], co = Math.cos(a), si = Math.sin(a);
    const X = dx * co - n.z * si, Z = dx * si + n.z * co, p = 4.6 / (4.6 + Z);
    return [W / 2 + (c[0] + X * p) * S, H / 2 + (c[1] + (n.y - c[1]) * p) * S, p, Z];
  };
  let tp = null;
  function disegna(t) {
    const dec = tp === null ? 1 : Math.pow(0.965, Math.min(0.1, t - tp) * 60); tp = t;
    x.setTransform(DP, 0, 0, DP, 0, 0); x.clearRect(0, 0, W, H);
    const P = nodi.map(n => proietta(n, t));
    for (const e of archi) {
      const a = P[e.a], b = P[e.b], v = Math.max(0.05, 0.3 - (a[3] + b[3]) * 0.11);
      x.strokeStyle = e.gr ? `rgba(205,220,235,${v * 0.8})` : `rgba(95,212,243,${v})`; x.lineWidth = 0.8;
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    }
    ponti.forEach(([i, j], k) => {
      const a = P[i], b = P[j], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - S * 0.22;
      x.strokeStyle = 'rgba(95,212,243,.35)'; x.lineWidth = 1.2; x.setLineDash([3, 6]);
      x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(mx, my, b[0], b[1]); x.stroke(); x.setLineDash([]);
      // un impulso va verso l'azienda, uno torna alla persona
      for (const verso of [0, 1]) {
        const q = (t * 0.34 + k * 0.27 + verso * 0.5) % 1, u = verso ? 1 - q : q, w = 1 - u;
        const px = w * w * a[0] + 2 * w * u * mx + u * u * b[0], py = w * w * a[1] + 2 * w * u * my + u * u * b[1];
        x.fillStyle = verso ? '#5fd4f3' : '#f2f7fb'; x.shadowColor = '#5fd4f3'; x.shadowBlur = 14;
        x.beginPath(); x.arc(px, py, 3.4, 0, 7); x.fill(); x.shadowBlur = 0;
        if (q > 0.97) nodi[verso ? i : j].luce = 1;
      }
    });
    nodi.forEach((n, i) => {
      const [a, b, p, z] = P[i]; n.luce *= dec;
      x.globalAlpha = Math.min(1, Math.max(0.22, 0.72 - z * 0.42) + n.luce);
      x.fillStyle = n.gr ? '#dbe7f1' : '#5fd4f3';
      x.beginPath(); x.arc(a, b, (n.gr ? 1.6 : 2) * n.s * p + n.luce * 5, 0, 7); x.fill();
    });
    x.globalAlpha = 1; x.textAlign = 'center';
    x.font = `500 ${W < 600 ? 13 : 15.5}px Geist,sans-serif`; x.fillStyle = '#c3d1de';
    centri.forEach(([cx, cy], k) => x.fillText(NOMI[k], W / 2 + cx * S, H / 2 + (cy + 0.6) * S));
  }
  if (fermo) return disegna(6);
  let vis = false; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);
  (function giro(n) { requestAnimationFrame(giro); if (vis && !document.hidden) disegna(n / 1000); })(0);
})();
