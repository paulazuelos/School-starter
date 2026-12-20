/* Lot 1 : exercices à choix (nombres, lettres, mots). L'enfant touche la bonne réponse parmi plusieurs. */

/* ---------- dessins de quantités ---------- */
const PIPS = {1:[[30,30]],2:[[16,16],[44,44]],3:[[16,16],[30,30],[44,44]],4:[[16,16],[44,16],[16,44],[44,44]],5:[[16,16],[44,16],[30,30],[16,44],[44,44]],6:[[16,14],[44,14],[16,30],[44,30],[16,46],[44,46]]};
const dice = (n, sz = 130) => '<svg class="dice" viewBox="0 0 60 60" width="' + sz + '" height="' + sz + '" aria-label="dé ' + n + '"><rect x="2" y="2" width="56" height="56" rx="12" fill="#fff" stroke="#1b2a41" stroke-width="3"/>' + PIPS[n].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#ff5a4e"/>').join('') + '</svg>';
/* boîte de dix : deux rangées de cinq cases */
const frame = (n, w = 190) => { let s = '<svg viewBox="0 0 104 44" width="' + w + '" aria-label="' + n + ' points"><rect x="1" y="1" width="102" height="42" rx="6" fill="#fff" stroke="#1b2a41" stroke-width="2"/>';
  for (let i = 0; i < 10; i++) { const x = 11 + (i % 5) * 20.5, y = 12 + Math.floor(i / 5) * 20; s += '<circle cx="' + x + '" cy="' + y + '" r="7.5" fill="' + (i < n ? '#2ec4b6' : 'none') + '" stroke="' + (i < n ? '#1a8f84' : '#c8d6e5') + '" stroke-width="1.8"/>' } return s + '</svg>' };
/* points en désordre */
const scatterDots = (n, sz = 150) => { const pts = place(n, 16); return '<svg viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '"><rect x="1" y="1" width="98" height="98" rx="14" fill="#fff" stroke="#1b2a41" stroke-width="2"/>' + pts.map(([x, y]) => '<circle cx="' + (8 + x * .84) + '" cy="' + (8 + y * .84) + '" r="7" fill="#9b5de5"/>').join('') + '</svg>' };
/* une main qui montre k doigts (index d'abord, le pouce en dernier) */
/* le pouce levé dépasse à gauche de la paume (jusqu'à x = -14) : le cadre du dessin commence donc à -16 */
const hand = (k, w = 64) => { const sk = 'fill="#ffcf9f" stroke="#c98250" stroke-width="2"'; let s = '<svg viewBox="-16 0 80 78" width="' + Math.round(w * 80 / 64) + '" aria-hidden="true">';
  const xs = [15, 25, 35, 45], tops = [8, 3, 8, 16];
  for (let i = 0; i < 4; i++) { const y = k > i ? tops[i] : 30; s += '<rect x="' + (xs[i] - 4.5) + '" y="' + y + '" width="9" height="' + (48 - y) + '" rx="4.5" ' + sk + '/>' }
  s += k >= 5 ? '<rect x="1" y="34" width="9" height="26" rx="4.5" transform="rotate(-38 6 58)" ' + sk + '/>' : '<rect x="6" y="44" width="9" height="15" rx="4.5" transform="rotate(-62 10 52)" ' + sk + '/>';
  return s + '<rect x="9" y="36" width="44" height="38" rx="15" ' + sk + '/></svg>' };
const hands = (n, w) => '<span style="display:inline-flex;gap:2px" aria-label="' + n + ' doigts">' + (n <= 5 ? hand(n, w) : hand(5, w) + hand(n - 5, w)) + '</span>';
const digit = n => '<span class="num">' + n + '</span>';
const group = (e, n, sz) => '<div class="grp" style="max-width:' + (Math.min(n, 5) * (sz || 38)) + 'px">' + emo(e).repeat(n) + '</div>';
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/* positions sans chevauchement, en % */
function place(n, gap) { const p = []; for (let t = 0; p.length < n && t < 3000; t++) { const x = R(8, 92), y = R(8, 92); if (p.every(([a, b]) => Math.hypot(a - x, b - y) > gap)) p.push([x, y]) } while (p.length < n) p.push([R(8, 92), R(8, 92)]); return p }
const REP = { frame: n => frame(n), hand: n => hands(n, 54), dice: n => dice(n, 88), digit: n => digit(n) };

/* ---------- A1 Combien ? ---------- */
addEx({ id: 'combien', dom: 'nb', name: 'Combien ?', icon: '🍎', levels: ['De 1 à 3', 'De 1 à 5', 'De 1 à 6', 'De 1 à 10, bien rangés', 'De 1 à 10, en désordre'],
  gen(l) { const max = [3, 5, 6, 10, 10][l - 1], n = R(1, max), it = pick(COUNT);
    const items = Array.from({ length: n }, () => '<button class="cnt emo" type="button">' + it.e + '</button>');
    const html = l < 5 ? '<div class="grid5">' + items.join('') + '</div>' : '<div class="scatter">' + place(n, 20).map(([x, y], i) => items[i].replace('<button', '<button style="left:' + x + '%;top:' + y + '%"')).join('') + '</div>';
    return { key: it.e + n, html, ans: n, opts: choices(n, range(1, Math.max(max, 4)), 3).map(v => ({ v, html: digit(v) + (l <= 2 ? '<span class="small">' + '•'.repeat(v) + '</span>' : '') })),
      say: ['Combien y a-t-il de ' + it.n + ' ?', 300, 'Touche-les pour les compter.'], okSay: [n > 1 ? 'Il y a ' + N(n) + ' ' + it.n + '.' : 'Il y a ' + it.s + '.'],
      after(st) { let c = 0; st.querySelector('.prompt').addEventListener('click', e => { const b = e.target.closest('.cnt'); if (!b || b.classList.contains('on')) return; c++; b.dataset.n = c; b.classList.add('on'); beep(SND.tap); say(N(c)) }) } } } });

/* ---------- A2 Coup d'œil ---------- */
addEx({ id: 'coupdoeil', dom: 'nb', name: 'Coup d’œil', icon: '🎲', levels: ['Dé de 1 à 3', 'Dé de 1 à 6', 'Doigts de 1 à 5', 'Doigts de 1 à 10', 'Points en désordre'],
  gen(l) { const max = [3, 6, 5, 10, 6][l - 1], n = R(1, max);
    const html = l <= 2 ? dice(n, 150) : l <= 4 ? hands(n, 90) : scatterDots(n, 170);
    return { key: l + ':' + n + ':' + R(0, 3), html, ans: n, opts: choices(n, range(1, Math.max(max, 4)), 3).map(v => ({ v, html: digit(v) })),
      say: ['Regarde bien ! Combien ?'], okSay: ['C’est ' + N(n) + '.'],
      after(st, p) { const pr = st.querySelector('.prompt'); p.then(() => setTimeout(() => { if (pr.isConnected && RUN && !RUN.lock) pr.classList.add('hid') }, l <= 2 ? 2000 : 1500)) } } } });

/* ---------- A4 Les paires ---------- */
addEx({ id: 'paires', dom: 'nb', name: 'Les paires', icon: '✋', levels: ['Points et chiffres, jusqu’à 5', 'Doigts et chiffres, jusqu’à 5', 'Points et doigts, jusqu’à 10', 'Dé et chiffres, jusqu’à 6', 'Chiffres et doigts, jusqu’à 10'],
  gen(l) { const [a, b, max] = [['frame', 'digit', 5], ['hand', 'digit', 5], ['frame', 'hand', 10], ['dice', 'digit', 6], ['digit', 'hand', 10]][l - 1], n = R(1, max);
    return { key: l + ':' + n, html: '<div class="big" style="font-size:96px">' + (a === 'digit' ? digit(n) : a === 'hand' ? hands(n, 90) : a === 'dice' ? dice(n, 140) : frame(n, 240)) + '</div>', ans: n,
      opts: choices(n, range(1, max), 3).map(v => ({ v, html: REP[b](v) })), say: ['Trouve la carte qui va avec.'], okSay: [N(n) + '.'] } } });

/* ---------- A5 Plus ou moins ---------- */
addEx({ id: 'plusmoins', dom: 'nb', name: 'Plus ou moins', icon: '⚖️', levels: ['Le plus, très différent', 'Le plus, jusqu’à 10', 'Le moins, jusqu’à 10', 'Autant', 'Le plus grand nombre'],
  gen(l) { const it = pick(COUNT);
    if (l <= 3) { let a, b; do { a = R(l === 1 ? 1 : 2, l === 1 ? 8 : 10); b = R(l === 1 ? 1 : 2, l === 1 ? 8 : 10) } while (l === 1 ? Math.abs(a - b) < 3 : (Math.abs(a - b) < 1 || Math.abs(a - b) > (l === 2 ? 2 : 3)));
      const want = l === 3 ? Math.min(a, b) : Math.max(a, b);
      return { key: a + ':' + b, html: null, ans: want, k: 2, opts: [a, b].map(v => ({ v, html: group(it.e, v) })),
        say: ['Touche le groupe où il y a le ' + (l === 3 ? 'moins' : 'plus') + ' de ' + it.n + '.'], okSay: ['Il y en a ' + N(want) + '.'] } }
    if (l === 4) { const n = R(2, 8), o = choices(n, range(Math.max(1, n - 2), n + 2), 3);
      return { key: 'a' + n, html: '<span class="emo" style="font-size:40px">🧺</span>' + group(it.e, n), ans: n, opts: o.map(v => ({ v, html: group(it.e, v, 32) })),
        say: ['Dans le panier, il y a des ' + it.n + '.', 200, 'Touche le groupe où il y en a autant.'], okSay: ['Autant : ' + N(n) + '.'] } }
    let a, b; do { a = R(1, 10); b = R(1, 10) } while (a === b);
    return { key: 'n' + a + b, html: null, ans: Math.max(a, b), k: 2, opts: [a, b].map(v => ({ v, html: digit(v) })), say: ['Touche le nombre le plus grand.'], okSay: [N(Math.max(a, b)) + ' est plus grand que ' + N(Math.min(a, b)) + '.'] } } });

/* ---------- A6 Le chemin des nombres ---------- */
addEx({ id: 'chemin', dom: 'nb', name: 'Le chemin des nombres', icon: '🐾', levels: ['De 1 à 5', 'De 1 à 10', 'Juste avant, juste après', 'Jusqu’à 20', 'Jusqu’à 30'],
  gen(l) {
    if (l === 3) { const after = Math.random() < .55, n = after ? R(1, 9) : R(2, 10), ans = after ? n + 1 : n - 1;
      return { key: (after ? '+' : '-') + n, html: '<div class="track">' + (after ? '<span>' + n + '</span><span class="q">?</span>' : '<span class="q">?</span><span>' + n + '</span>') + '</div>', ans,
        opts: choices(ans, range(Math.max(1, ans - 3), ans + 3), 3).map(v => ({ v, html: digit(v) })), say: ['Quel nombre vient juste ' + (after ? 'après ' : 'avant ') + N(n) + ' ?'], okSay: [after ? N(n) + ', ' + N(ans) : N(ans) + ', ' + N(n)] } }
    const [lo, hi] = [[1, 1], [1, 6], 0, [6, 16], [11, 26]][l - 1], s = R(lo, hi), seq = range(s, s + 4), h = l === 1 ? R(1, 4) : R(0, 4), ans = seq[h];
    const spoken = l <= 2 ? ['Écoute : ', ...seq.flatMap((v, i) => i === h ? [700] : [N(v), 150]), 'Quel nombre est caché ?'] : ['Quel nombre est caché dans le chemin ?'];
    return { key: 'c' + s + h, html: '<div class="track">' + seq.map((v, i) => i === h ? '<span class="q">?</span>' : '<span>' + v + '</span>').join('') + '</div>', ans,
      opts: choices(ans, range(Math.max(1, ans - 3), ans + 3), 3).map(v => ({ v, html: digit(v) })), say: spoken, okSay: [N(ans) + '.'] } } });

/* ---------- B1 Trouve la lettre ---------- */
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
const letterOpt = c => ({ v: c, html: '<span class="let">' + c + '</span>' });
function lookGroup(t) { return LOOKALIKE.find(g => g.includes(t)) || [] }
addEx({ id: 'trouve', dom: 'le', name: 'Trouve la lettre', ic: 'A', levels: ['Les lettres de mon prénom', 'Les voyelles', 'Toutes les lettres, 3 choix', 'Toutes les lettres, 4 choix', 'Lettres qui se ressemblent'],
  gen(l) { let pool, k = l >= 4 ? 4 : 3, t, opts;
    if (l === 5) { const g = pick(LOOKALIKE); t = pick(g); opts = shuffle([t, ...shuffle(g.filter(x => x !== t)), ...shuffle(ABC.filter(x => !g.includes(x)))].slice(0, 4)) }
    else { pool = l === 1 ? [...new Set(plain(S.name || 'PAPA MAMAN'))] : l === 2 ? ['A', 'E', 'I', 'O', 'U', 'Y'] : ABC; if (pool.length < 3) pool = [...new Set([...pool, 'A', 'O', 'I'])];
      t = pick(pool); opts = choices(t, l === 1 ? [...pool, ...ABC.filter(x => !pool.includes(x)).slice(0, 3)] : pool.length >= k ? pool : ABC, k) }
    return { key: t, html: null, ans: t, k: k === 4 ? 2 : 3, opts: opts.map(letterOpt), say: ['Touche la lettre', L(t)], okSay: ['C’est la lettre', L(t)] } } });

/* ---------- B2 Lettres jumelles ---------- */
addEx({ id: 'jumelles', dom: 'le', name: 'Lettres jumelles', icon: '👯', levels: ['3 lettres très différentes', '4 lettres', 'Lettres qui se ressemblent', '6 lettres qui se ressemblent'],
  gen(l) { const k = [3, 4, 4, 6][l - 1]; let t, o;
    if (l <= 2) { t = pick(ABC); o = choices(t, ABC.filter(x => !lookGroup(t).includes(x) || x === t), k) }
    else { const g = pick(LOOKALIKE.filter(g => g.length >= 2)); t = pick(g); o = shuffle([t, ...shuffle(g.filter(x => x !== t)), ...shuffle([...new Set(LOOKALIKE.flat())].filter(x => !g.includes(x)))].slice(0, k)) }
    return { key: t, html: '<div class="word">' + t + '</div>', ans: t, k: k === 4 ? 2 : 3, opts: o.map(letterOpt), say: ['Trouve la même lettre.'], okSay: ['C’est la lettre', L(t)] } } });

/* ---------- B4 Le train des lettres ---------- */
addEx({ id: 'train', dom: 'le', name: 'Le train des lettres', icon: '🚂', levels: ['De A à F', 'De A à J', 'Tout l’alphabet', 'Tout l’alphabet, sans aide'],
  gen(l) { const top = [6, 10, 26, 26][l - 1], s = R(0, top - 5), seq = ABC.slice(s, s + 5), h = R(1, 4), t = seq[h];
    const spoken = l <= 3 ? ['Écoute le train :', ...seq.flatMap((c, i) => i === h ? [700] : [L(c), 120]), 'Quelle lettre manque ?'] : ['Quelle lettre manque dans le train ?'];
    return { key: s + ':' + h, html: '<div class="track">' + emo('🚂', 'big" style="font-size:44px') + seq.map((c, i) => i === h ? '<span class="q wagon">?</span>' : '<span class="wagon">' + c + '</span>').join('') + '</div>', ans: t,
      opts: choices(t, ABC.slice(Math.max(0, s - 2), Math.min(26, s + 8)), 3).map(letterOpt), say: spoken, okSay: ['C’est', L(t)] } } });

/* ---------- B6 Grande et petite lettre ---------- */
addEx({ id: 'majmin', dom: 'le', name: 'Grande et petite lettre', ic: 'Aa', levels: ['Les voyelles', 'Lettres faciles', 'Toutes les lettres', 'b, d, p, q'],
  gen(l) { let t, o;
    if (l === 4) { t = pick(['B', 'D', 'P', 'Q']); o = shuffle(['b', 'd', 'p', 'q']) }
    else { const pool = l === 1 ? ['A', 'E', 'I', 'O', 'U'] : l === 2 ? 'CKOPSUVWXZ'.split('') : ABC; t = pick(pool); o = choices(t.toLowerCase(), (l === 1 ? 'aeiouy' : 'abcdefghijklmnopqrstuvwxyz').split(''), 3) }
    return { key: t, html: '<div class="word">' + t + '</div>', ans: t.toLowerCase(), k: o.length === 4 ? 2 : 3, opts: o.map(c => ({ v: c, html: '<span class="let">' + c + '</span>' })),
      say: ['Trouve la petite lettre qui va avec la grande lettre', L(t)], okSay: [] } } });

/* ---------- D1 Le mot et l'image ---------- */
const W10 = ['PAPA', 'MAMAN', 'BÉBÉ', 'CHAT', 'CHIEN', 'VÉLO', 'MOTO', 'MAISON', 'LUNE', 'SOLEIL'];
const W30 = LEX.filter(x => x.lv === 1).map(x => x.w);
const wordOpt = w => ({ v: w, html: '<span class="let wd">' + w + '</span>' });
addEx({ id: 'motimage', dom: 'mo', name: 'Le mot et l’image', icon: '🖼️', levels: ['10 mots, 2 images', '10 mots, 3 images', '30 mots', 'Tous les mots', 'Trouve le mot écrit'],
  gen(l) { const pool = l <= 2 ? W10 : l === 3 ? W30 : LEX.map(x => x.w), w = pick(pool), k = l === 1 ? 2 : 3, o = choices(w, pool, k);
    if (l === 5) return { key: w, html: emo(byW[w].e, 'big'), ans: w, k: 1, opts: o.map(wordOpt), say: ['Trouve le mot qui va avec l’image.'], okSay: [W(w)] };
    return { key: w, html: '<div class="word">' + w + '</div>', ans: w, k, opts: o.map(x => ({ v: x, html: emo(byW[x].e) })), say: ['Quelle image va avec ce mot ?'], okSay: [W(w)] } } });

/* ---------- D2 Les mots jumeaux ---------- */
function nearWord(w) { const a = [...w], i = R(0, a.length - 1), r = Math.random();
  if (r < .4 && a.length > 2) { const j = Math.min(a.length - 1, i + 1); [a[i], a[j]] = [a[j], a[i]] }
  else if (r < .8) { const g = lookGroup(plain(a[i])); a[i] = g.length > 1 ? pick(g.filter(x => x !== plain(a[i]))) : pick(ABC) }
  else if (a.length > 3) a.splice(i, 1); else a.push(pick(ABC));
  return a.join('') }
addEx({ id: 'jumeaux', dom: 'mo', name: 'Les mots jumeaux', icon: '🔍', levels: ['Mots courts, 3 choix', 'Mots qui se ressemblent', '4 choix', 'Sans l’image'],
  gen(l) { const pool = LEX.filter(x => l === 1 ? x.w.length <= 5 : true), it = pick(pool), w = it.w, k = l >= 3 ? 4 : 3, o = new Set([w]);
    if (l === 1) for (const x of shuffle(pool)) { if (o.size >= k) break; if (x.w[0] !== w[0]) o.add(x.w) }
    for (let t = 0; o.size < k && t < 100; t++) { const f = nearWord(w); if (f !== w) o.add(f) }
    return { key: w, html: (l < 4 ? emo(it.e, 'big" style="font-size:64px') : '') + '<div class="word">' + w + '</div>', ans: w, k: 1, opts: shuffle([...o]).map(wordOpt), say: ['Trouve le même mot.'], okSay: [W(w)] } } });
