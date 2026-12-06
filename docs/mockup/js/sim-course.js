function sampleRoute(d, step = 0.5) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.style.cssText = 'position:absolute;width:0;height:0';
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d); svg.append(path); document.body.append(svg);
  const len = path.getTotalLength(); const pts = [];
  for (let s = 0; s <= len; s += step) { const q = path.getPointAtLength(s); pts.push([q.x, q.y]); }
  const end = path.getPointAtLength(len); pts.push([end.x, end.y]);
  svg.remove();
  return pts;
}
function routeSamples(step, straights = true, path = ROUTE) {
  const out = []; let cur = null; let chunk = '';
  const flush = () => { if (!chunk) return; const pts = sampleRoute(`M${cur[0]} ${cur[1]} ${chunk}`, step); out.push(...pts.slice(1)); cur = pts.at(-1); chunk = ''; };
  for (const c of path.match(/[MHVACSQ][^MHVACSQ]*/g)) {
    const n = c.slice(1).trim().split(/[\s,]+/).map(Number);
    if (c[0] === 'M') { cur = n; out.push([...n]); continue; }
    if (c[0] !== 'H' && c[0] !== 'V') { chunk += `${c} `; continue; }
    flush();
    const to = c[0] === 'H' ? [n[0], cur[1]] : [cur[0], n[0]]; const k = straights ? Math.max(1, Math.ceil(Math.hypot(to[0] - cur[0], to[1] - cur[1]) / step)) : 1;
    for (let i = 1; i <= k; i++) out.push([cur[0] + ((to[0] - cur[0]) * i) / k, cur[1] + ((to[1] - cur[1]) * i) / k]);
    cur = to;
  }
  flush();
  return out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 0.01);
}
function laneExtra(pts, path) {
  if (path === BYPASS) return pts.map(() => LANE);
  const along = [0]; pts.forEach((p, i) => { if (i) along.push(along[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])); });
  const near = (q) => along[pts.reduce((b, p, i) => ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < (pts[b][0] - q[0]) ** 2 + (pts[b][1] - q[1]) ** 2 ? i : b), 0)];
  const spans = LANES.map(([a, b, tin, tout]) => [near(a), near(b), tin, tout]);
  return along.map((s) => Math.max(0, ...spans.map(([a, b, tin, tout]) => (s < a || s > b ? 0 : LANE * Math.min(1, tin ? (s - a) / tin : 1, tout ? (b - s) / tout : 1)))));
}
function roadPaths(step) { return [ROUTE, BYPASS].map((path) => { const pts = routeSamples(step, true, path); return { path, pts, ext: laneExtra(pts, path) }; }); }
