/* Lot 4 : tracer au doigt les capitales (B5) et les chiffres (A9).
   Chaque caractère est une liste de traits, dans l'ordre et le sens appris à l'école,
   dessinés dans une boîte de 100 × 120. L'enfant part du point vert et suit le trait ;
   une bille lui montre le chemin. */
const GLYPHS = {
  I: ['M50 10V110'], L: ['M30 10V110', 'M30 110H76'], T: ['M20 10H80', 'M50 10V110'],
  E: ['M30 10V110', 'M30 10H76', 'M30 60H68', 'M30 110H76'], F: ['M30 10V110', 'M30 10H76', 'M30 60H68'],
  H: ['M25 10V110', 'M75 10V110', 'M25 60H75'],
  A: ['M50 10L18 110', 'M50 10L82 110', 'M31 74H69'], V: ['M18 10L50 110L82 10'], N: ['M25 110V10L75 110V10'],
  M: ['M16 110V10L50 72L84 10V110'], K: ['M28 10V110', 'M76 10L28 66', 'M44 50L80 110'], X: ['M20 10L80 110', 'M80 10L20 110'],
  Z: ['M22 10H78L22 110H78'], Y: ['M20 10L50 60', 'M80 10L50 60V110'], W: ['M8 10L29 110L50 42L71 110L92 10'],
  O: ['M50 10C14 10 14 110 50 110C86 110 86 10 50 10'], C: ['M80 26C66 4 20 6 20 60C20 114 66 116 80 94'],
  D: ['M28 10V110', 'M28 10C96 10 96 110 28 110'], P: ['M28 10V110', 'M28 10C86 10 86 62 28 62'],
  B: ['M28 10V110', 'M28 10C80 10 80 58 28 58C88 58 88 110 28 110'], R: ['M28 10V110', 'M28 10C86 10 86 62 28 62L78 110'],
  G: ['M80 26C66 4 20 6 20 60C20 114 76 116 80 72H56'], J: ['M70 10V84C70 116 24 116 24 88'],
  Q: ['M50 10C14 10 14 110 50 110C86 110 86 10 50 10', 'M58 86L84 116'],
  S: ['M78 24C66 4 22 6 22 32C22 58 78 54 78 84C78 116 30 116 20 96'], U: ['M22 10V74C22 116 78 116 78 74V10'],
  1: ['M34 36L58 10V110'], 2: ['M22 36C22 4 78 4 78 36C78 62 22 84 22 110H80'],
  3: ['M24 24C40 2 80 8 76 34C73 54 46 58 46 58C86 58 86 110 50 110C34 110 26 102 22 94'],
  4: ['M58 10L20 76H84', 'M64 44V110'], 5: ['M32 10L28 52C50 40 80 50 80 78C80 112 38 116 22 98', 'M32 10H78'],
  6: ['M72 14C50 4 22 24 22 70C22 104 46 112 52 112C80 112 80 68 52 66C34 64 24 76 22 84'],
  7: ['M22 10H78L40 110'], 8: ['M50 10C22 10 22 56 50 60C82 64 80 110 50 110C20 110 20 64 50 60C78 56 78 10 50 10'],
  9: ['M76 40C76 8 24 8 24 40C24 72 76 72 76 40', 'M76 40V110'], 0: ['M50 10C14 10 14 110 50 110C86 110 86 10 50 10']
};
const SVGNS = 'http://www.w3.org/2000/svg';
/* points régulièrement espacés le long d'un trait */
function samplePath(d, step = 4) { const p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', d); const L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / step)), pts = [];
  for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); pts.push([q.x, q.y]) } return { pts, len: L } }

function tracer(st, api, ch, tol, okParts) {
  const strokes = GLYPHS[ch].map(d => ({ d, ...samplePath(d) }));
  st.innerHTML = '<div class="prompt tracebox"><svg viewBox="0 0 100 120" class="tsv" id="tsv">' +
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + strokes.map(s => '<path d="' + s.d + '" stroke="var(--line)" stroke-width="15" opacity=".55"/>').join('') + '</g>' +
    '<g id="tdone" fill="none" stroke="#2ec4b6" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"></g>' +
    '<path id="tprog" fill="none" stroke="#2ec4b6" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<polyline id="tink" fill="none" stroke="#ff5a4e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>' +
    '<circle id="tstart" r="7.5" fill="#19b37d" stroke="#fff" stroke-width="2.5"/><text id="tnum" font-family="Fredoka,sans-serif" font-size="9" font-weight="700" fill="#fff" text-anchor="middle"></text>' +
    '<circle id="tball" r="4.5" fill="#ff9f1c" stroke="#fff" stroke-width="1.5"/></svg></div>';
  const svg = $('tsv'), prog = $('tprog'), ink = $('tink'), ball = $('tball');
  let si = 0, k = 0, drawing = false, inkPts = [], anim = 0, idle = 0, finished = false;
  const cur = () => strokes[si];
  const setStroke = () => { const s = cur(); prog.setAttribute('d', s.d); prog.style.strokeDasharray = s.len; prog.style.strokeDashoffset = s.len;
    $('tstart').setAttribute('cx', s.pts[0][0]); $('tstart').setAttribute('cy', s.pts[0][1]); $('tnum').setAttribute('x', s.pts[0][0]); $('tnum').setAttribute('y', s.pts[0][1] + 3); $('tnum').textContent = strokes.length > 1 ? si + 1 : '';
    k = 0; demo() };
  /* la bille parcourt le trait pour montrer le sens */
  function demo() { cancelAnimationFrame(anim); clearTimeout(idle); if (finished || !cur()) return; const pts = cur().pts, t0 = performance.now(), dur = 600 + pts.length * 18;
    ball.style.display = '';
    const tick = t => { if (!svg.isConnected || drawing) { ball.style.display = 'none'; return } const f = Math.max(0, Math.min(1, (t - t0) / dur)), p = pts[Math.round(f * (pts.length - 1))];
      ball.setAttribute('cx', p[0]); ball.setAttribute('cy', p[1]); if (f < 1) anim = requestAnimationFrame(tick); else idle = setTimeout(demo, 1800) };
    anim = requestAnimationFrame(tick) }
  const toSvg = e => { const m = svg.getScreenCTM().inverse(), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(m); return [q.x, q.y] };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  svg.addEventListener('pointerdown', e => { if (finished || RUN.lock) return; const p = toSvg(e);
    if (dist(p, cur().pts[0]) > tol * 1.4) { say(['Commence sur le point vert.']); return }
    drawing = true; try { svg.setPointerCapture(e.pointerId) } catch (x) {} inkPts = [p]; k = 0; ball.style.display = 'none'; clearTimeout(idle); e.preventDefault() });
  svg.addEventListener('pointermove', e => { if (!drawing) return; const p = toSvg(e), pts = cur().pts; inkPts.push(p); ink.setAttribute('points', inkPts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' '));
    for (let j = Math.min(pts.length - 1, k + 8); j >= k; j--) if (dist(p, pts[j]) < tol) { k = j; break }
    prog.style.strokeDashoffset = cur().len * (1 - k / (pts.length - 1)); e.preventDefault() });
  const up = () => { if (!drawing) return; drawing = false; ink.setAttribute('points', '');
    if (k >= cur().pts.length - 2) { $('tdone').insertAdjacentHTML('beforeend', '<path d="' + cur().d + '"/>'); prog.style.strokeDashoffset = cur().len; beep(SND.tap); si++;
      if (si >= strokes.length) { finished = true; $('tstart').style.display = 'none'; $('tnum').textContent = ''; cancelAnimationFrame(anim); clearTimeout(idle); api.ok(okParts) }
      else { setStroke(); say(['Bien ! Maintenant le trait suivant.']) } }
    else { prog.style.strokeDashoffset = cur().len; api.no(['Recommence depuis le point vert, et va jusqu’au bout.']); setTimeout(demo, 1200) } };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  setStroke();
}

addEx({ id: 'trace', dom: 'le', name: 'Trace les lettres', icon: '✍️', levels: ['Lignes droites : I L T E F H', 'Lignes obliques : A V N M K X Z Y W', 'Courbes : O C D P B R G J Q S U', 'Toutes les lettres'],
  gen(l) { const pool = ['ILTEFH', 'AVNMKXZYW', 'OCDPBRGJQSU', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'][l - 1].split(''), c = pick(pool);
    return { key: c, say: ['Trace la lettre', L(c), 300, 'Pars du point vert, et suis la bille.'], mount(st, api) { tracer(st, api, c, l === 1 ? 16 : 14, ['C’est la lettre', L(c)]) } } } });
addEx({ id: 'chiffres', dom: 'nb', name: 'Trace les chiffres', icon: '✍️', levels: ['1 à 5', '6 à 9 et 0', 'Tous les chiffres'],
  gen(l) { const d = pick(['12345', '67890', '0123456789'][l - 1].split(''));
    return { key: d, say: ['Trace le chiffre', N(+d), 300, 'Pars du point vert, et suis la bille.'], mount(st, api) { tracer(st, api, d, 15, ['C’est le chiffre', N(+d)]) } } } });
