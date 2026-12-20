/* Lot 3 : manipulation (panier, cache-cache, boîte magique, suites de motifs, lettres mobiles). */

/* ---------- A3 Remplis le panier ---------- */
addEx({ id: 'panier', dom: 'nb', name: 'Remplis le panier', icon: '🧺', levels: ['Jusqu’à 3', 'Jusqu’à 5', 'Jusqu’à 10', 'Autant que le dé', 'Autant que les doigts'],
  gen(l) { const n = R(1, [3, 5, 10, 6, 10][l - 1]), it = pick(COUNT), pool = Math.min(12, Math.max(6, n + 3));
    const model = l === 4 ? dice(n, 110) : l === 5 ? hands(n, 70) : digit(n);
    const sayT = l === 4 ? ['Mets autant de ' + it.n + ' que de points sur le dé.'] : l === 5 ? ['Mets autant de ' + it.n + ' que de doigts levés.'] : ['Mets', n > 1 ? N(n) + ' ' + it.n : it.s, 'dans le panier.'];
    return { key: l + ':' + n, say: [...sayT, 300, 'Puis touche le bouton vert.'],
      mount(st, api) {
        st.innerHTML = '<div class="prompt" style="min-height:90px"><span class="big" style="font-size:72px">' + model + '</span></div>' +
          '<div class="basket"><span class="emo bk">🧺</span><div class="inb" id="inb"></div></div>' +
          '<div class="pool" id="pool">' + Array.from({ length: pool }, (_, i) => '<button class="emo pi" data-p="' + i + '">' + it.e + '</button>').join('') + '</div>' +
          '<button class="btnbig go" id="fin"><span class="emo">✅</span>C’est fini</button>';
        let inb = [];
        const draw = () => { $('inb').innerHTML = inb.map(i => '<button class="emo pi" data-b="' + i + '">' + it.e + '</button>').join('');
          for (const b of st.querySelectorAll('#pool .pi')) b.style.visibility = inb.includes(+b.dataset.p) ? 'hidden' : 'visible' };
        st.addEventListener('click', e => { if (RUN.lock) return; const p = e.target.closest('[data-p]'), b = e.target.closest('[data-b]');
          if (p && !inb.includes(+p.dataset.p)) { inb.push(+p.dataset.p); beep(SND.tap); if (l <= 2) say(N(inb.length)) }
          else if (b) { inb = inb.filter(x => x !== +b.dataset.b); beep(SND.tap); if (l <= 2) say(N(inb.length)) }
          else if (e.target.closest('#fin')) { if (inb.length === n) api.ok([n > 1 ? N(n) + ' ' + it.n + ' dans le panier.' : it.s + ' dans le panier.']);
            else api.no([inb.length < n ? 'Il en manque. Essaie encore.' : 'Il y en a trop. Essaie encore.']); return }
          draw() });
        draw();
      } } } });

/* ---------- A7 Cache-cache ---------- */
addEx({ id: 'cache', dom: 'nb', name: 'Cache-cache', icon: '🍃', levels: ['Jusqu’à 5', 'Jusqu’à 7', 'Jusqu’à 10'],
  gen(l) { const T = R([3, 5, 6][l - 1], [5, 7, 10][l - 1]), h = R(1, T - 1), v = T - h;
    const html = '<div style="width:100%;text-align:center">' + (l === 1 ? frame(T, 150) : '<span class="num" style="font-size:44px">' + T + '</span>') + '<span style="font-size:20px"> en tout</span></div>' +
      '<div class="hide">' + group('🐞', v, 40) + '<div class="leafwrap"><div class="under">' + group('🐞', h, 36) + '</div><span class="emo leaf">🍃</span></div></div>';
    return { key: T + ':' + h, html, ans: h, opts: choices(h, range(1, T), 3).map(x => ({ v: x, html: digit(x) })),
      say: ['Il y a ' + N(T) + ' coccinelles en tout.', 300, 'Combien sont cachées sous la feuille ?'], okSay: [N(h) + ' coccinelle' + (h > 1 ? 's cachées' : ' cachée') + ' !'],
      onOk() { const lf = document.querySelector('#stage .leaf'), u = document.querySelector('#stage .under'); if (lf) lf.classList.add('away'); if (u) u.classList.add('seen') } } } });

/* ---------- A8 La boîte magique ---------- */
const BOX = open => '<svg viewBox="0 0 120 100" width="170" aria-hidden="true"><path d="M14 40h92v52a6 6 0 01-6 6H20a6 6 0 01-6-6z" fill="#c98a4b" stroke="#7a4a1e" stroke-width="3"/><path d="M14 40l14-14h64l14 14z" fill="#e0a868" stroke="#7a4a1e" stroke-width="3"/>' +
  (open ? '<path d="M28 26L8 6h64l20 20z" fill="#e0a868" stroke="#7a4a1e" stroke-width="3"/>' : '<path d="M10 40h100v-8H10z" fill="#b5773a" stroke="#7a4a1e" stroke-width="3"/>') + '</svg>';
addEx({ id: 'boite', dom: 'nb', name: 'La boîte magique', icon: '📦', levels: ['On ajoute, jusqu’à 5', 'On enlève, jusqu’à 5', 'On ajoute, jusqu’à 10', 'On ajoute ou on enlève, jusqu’à 10'],
  gen(l) { const add = l === 1 || l === 3 || (l === 4 && Math.random() < .5), max = l <= 2 ? 5 : 10;
    let a, b; if (add) { a = R(1, max - 1); b = R(1, max - a) } else { a = R(2, max); b = R(1, a - 1) }
    const ans = add ? a + b : a - b, e = '🍬', s1 = 'Je mets ' + N(a) + (a > 1 ? ' bonbons' : ' bonbon') + ' dans la boîte.', s2 = (add ? 'J’en ajoute ' : 'J’en enlève ') + N(b) + '.', s3 = 'Combien y a-t-il de bonbons dans la boîte maintenant ?';
    return { key: (add ? '+' : '-') + a + b, say: [s1, s2, s3], selfSay: true,
      mount(st, api) {
        st.innerHTML = '<div class="prompt scene"><div class="outside" id="outside"></div><div class="boxw" id="boxw">' + BOX(false) + '</div><div class="inside" id="inside" hidden></div></div><div class="opts" id="bopts" style="--k:3"></div>';
        const q = RUN.q, alive = () => RUN && RUN.q === q && scr === 'play';
        const drop = (n, into) => Promise.all(Array.from({ length: n }, (_, i) => new Promise(res => setTimeout(() => {
          if (!alive()) return res(); const sp = document.createElement('span'); sp.className = 'emo flyc'; sp.textContent = e; st.querySelector('.scene').appendChild(sp);
          const k = into ? [{ transform: 'translate(-50%,-140px)', opacity: 1 }, { transform: 'translate(-50%,10px)', opacity: .2 }] : [{ transform: 'translate(-50%,10px)', opacity: .2 }, { transform: 'translate(' + (40 + i * 26) + 'px,-120px)', opacity: 1 }];
          const an = sp.animate ? sp.animate(k, { duration: 650, easing: 'ease-in-out' }) : null;
          const end = () => { sp.remove(); if (!into && alive()) $('outside').insertAdjacentHTML('beforeend', emo(e)); beep(SND.tap); res() };
          an ? an.finished.then(end, end) : setTimeout(end, 650) }, i * 520))));
        (async () => {
          say([s1]); await drop(a, true); if (!alive()) return; await wait(900);
          if (!alive()) return; say([s2]); await drop(b, add); if (!alive()) return; await wait(700);
          if (!alive()) return; say([s3]);
          $('bopts').innerHTML = choices(ans, range(Math.max(0, ans - 2), ans + 3), 3).map(v => '<button class="opt" data-v="' + v + '">' + digit(v) + '</button>').join('');
        })();
        st.addEventListener('click', ev => { const o = ev.target.closest('[data-v]'); if (!o || RUN.lock || o.classList.contains('bad')) return;
          if (+o.dataset.v === ans) { o.classList.add('good'); $('boxw').innerHTML = BOX(true); const ins = $('inside'); ins.hidden = false; ins.innerHTML = emo(e).repeat(ans) || '<span>0</span>'; api.ok([N(ans) + (ans > 1 ? ' bonbons' : ' bonbon') + ' dans la boîte.']) }
          else { o.classList.add('bad'); api.no() } });
      } } } });

/* ---------- A10 Les suites de motifs ---------- */
const MOTIF_SETS = [['🔴', '🔵', '🟡', '🟢'], ['🍎', '🍌', '🍇', '🍓'], ['🐱', '🐶', '🐰', '🐻'], ['⭐', '❤️', '🌙', '☀️']];
addEx({ id: 'motifs', dom: 'nb', name: 'Les suites de motifs', icon: '🔴', levels: ['Deux images qui alternent', 'Une image en double', 'Trois images', 'Motifs plus longs', 'L’image qui manque au milieu'],
  gen(l) { const P = l === 1 ? [0, 1] : l === 2 ? pick([[0, 0, 1], [0, 1, 1]]) : l === 3 ? [0, 1, 2] : pick([[0, 0, 1, 1], [0, 1, 2, 1], [0, 1, 1, 2], [0, 0, 1, 2]]);
    const set = pick(MOTIF_SETS), el = shuffle(set).slice(0, Math.max(...P) + 1), len = P.length * 2 + R(1, P.length), seq = Array.from({ length: len + 1 }, (_, i) => el[P[i % P.length]]);
    const h = l === 5 ? R(P.length, len - 1) : len, ans = seq[h], shown = l === 5 ? seq.slice(0, len + 1) : seq.slice(0, len + 1);
    const opts = shuffle([ans, ...shuffle(set.filter(x => x !== ans)).slice(0, 2)]);
    return { key: P.join('') + h + ans, html: '<div class="motif">' + shown.map((x, i) => i === h ? '<span class="q">?</span>' : emo(x)).join('') + '</div>', ans, opts: opts.map(x => ({ v: x, html: emo(x) })),
      say: [l === 5 ? 'Quelle image manque dans la suite ?' : 'Quelle image vient ensuite ?'] } } });

/* ---------- lettres mobiles : B3, D3, D4 ---------- */
const LN = c => ({ 'É': 'é', 'È': 'è', 'Ê': 'ê', '-': 'tiret' })[c] || L(plain(c)) || c;
const LOOK_FLAT = [...new Set(LOOKALIKE.flat())];
function builder(st, api, o) {
  const letters = [...o.word], extra = [];
  while (extra.length < (o.extra || 0)) { const c = pick(o.hard ? LOOK_FLAT : ABC); if (!letters.includes(c) && !extra.includes(c)) extra.push(c) }
  const tiles = shuffle([...letters, ...extra]);
  st.innerHTML = '<div class="prompt" style="flex-direction:column">' + (o.e ? emo(o.e, 'big" style="font-size:70px') : '') + (o.model !== 'none' ? '<div class="word model" id="model">' + esc(o.word) + '</div>' : '') + '</div>' +
    '<div class="slots">' + letters.map(() => '<span class="slot"></span>').join('') + '</div>' +
    '<div class="ltiles">' + tiles.map((c, i) => '<button class="ltile let" data-t="' + i + '">' + esc(c) + '</button>').join('') + '</div>' +
    (o.model === 'flash' ? '<button class="btnbig alt" id="peek" style="min-height:60px"><span class="emo">👀</span>Revoir le mot</button>' : '');
  let pos = 0;
  const hide = () => { const m = $('model'); if (m) m.classList.add('gone') };
  if (o.model === 'flash') Promise.resolve().then(() => RUN.sayP).then(() => setTimeout(() => { if (RUN && RUN.q && st.isConnected) hide() }, 3500));
  st.addEventListener('click', e => {
    if (RUN.lock) return;
    if (e.target.closest('#peek')) { const m = $('model'); if (m) { m.classList.remove('gone'); setTimeout(hide, 2000) } return }
    const b = e.target.closest('[data-t]'); if (!b || b.disabled) return;
    const c = tiles[+b.dataset.t];
    if (c === letters[pos]) { const sl = st.querySelectorAll('.slot')[pos]; sl.textContent = c; sl.classList.add('f'); b.disabled = true; b.classList.add('used'); pos++; beep(SND.tap);
      if (pos === letters.length) api.ok([W(o.word)]); else say(LN(c)) }
    else { b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 400); api.no(o.hint ? o.hint(pos) : null) }
  });
}
addEx({ id: 'prenom', dom: 'le', name: 'Mon prénom', icon: '🏷️', levels: ['Avec le modèle', 'Le modèle se cache', 'Sans modèle'],
  gen(l) { const name = (S.name || '').toUpperCase().replace(/[^A-ZÀ-ÖØ-Ý-]/g, '').slice(0, 12) || 'MAMAN';
    return { key: name + R(0, 99), say: S.name ? ['Écris ton prénom avec les lettres.', ...(l === 3 ? [300, 'Commence par la lettre', LN(name[0])] : [])] : ['Écris le mot maman.', 300, 'Papa ou maman peuvent écrire ton prénom dans l’espace parents.'],
      mount(st, api) { builder(st, api, { word: name, model: ['show', 'flash', 'none'][l - 1], extra: l === 3 ? 3 : 0, hint: l === 3 ? p => ['Cherche la lettre', LN(name[p])] : null }) } } } });
addEx({ id: 'ecris', dom: 'mo', name: 'Écris le mot', icon: '✏️', levels: ['Copie le mot', 'Le modèle se cache', 'De mémoire'],
  gen(l) { const x = pick(LEX.filter(y => y.lv === 1 && y.w.length <= 6));
    return { key: x.w, say: ['Écris le mot', W(x.w), ...(l === 1 ? [300, 'Regarde bien le modèle.'] : [])],
      mount(st, api) { builder(st, api, { word: x.w, e: x.e, model: ['show', 'flash', 'none'][l - 1], extra: l === 3 ? 2 : 0, hint: l === 3 ? p => ['Cherche la lettre', LN(x.w[p])] : null }) } } } });
addEx({ id: 'encode', dom: 'mo', name: 'J’écris ce que j’entends', icon: '🎧', levels: ['Mots de 2 ou 3 lettres', 'Mots de 4 lettres', 'Mots plus longs'],
  gen(l) { const pool = LEX.filter(y => y.reg && (l === 1 ? y.w.length <= 3 : l === 2 ? y.w.length === 4 : y.w.length >= 5)), x = pick(pool);
    return { key: x.w, say: ['Écris', W(x.w), 400, ...sylSay(x)],
      mount(st, api) { builder(st, api, { word: x.w, e: x.e, model: 'none', extra: l === 1 ? 2 : 3, hard: l === 3, hint: p => ['Écoute :', ph(x.ph[p]), 300, 'Cherche la lettre qui fait', ph(x.ph[p])] }) } } } });
