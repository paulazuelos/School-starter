/* Lot 2 : conscience phonologique (syllabes, rimes, attaques, sons, lettres et sons, fusion) et premières syllabes écrites.
   Tout repose sur le lexique de data.js, où chaque mot est découpé en syllabes orales et en phonèmes. */

/* Écrit une syllabe orale avec l'orthographe française la plus courante, pour que la voix du téléphone la lise
   comme un mot (ex. ['k','a'] -> « ca », ['m','è'] -> « mai », ['p','w','a'] -> « poi ») et ne l'épelle pas. */
const SOFT = new Set(['i', 'é', 'è', 'e', 'eu', 'in']);
const ALONE = { a: 'ah', o: 'oh', é: 'et', è: 'ai', i: 'i', u: 'u', ou: 'où', on: 'on', an: 'an', in: 'hein', eu: 'euh' };
function sylText(s) {
  if (s.length === 1 && ALONE[s[0]]) return ALONE[s[0]];
  let t = '';
  s.forEach((p, i) => { const nx = s[i + 1], last = i === s.length - 1;
    if (p === 'k') t += last ? 'que' : nx && SOFT.has(nx) ? 'qu' : 'c';
    else if (p === 'g') t += last ? 'gue' : nx && SOFT.has(nx) ? 'gu' : 'g';
    else if (p === 'w') t += nx === 'a' ? 'o' : 'ou';
    else if (p === 'a' && s[i - 1] === 'w') t += 'i';
    else if (p === 'è') t += nx === 'y' && i + 1 === s.length - 1 ? 'ei' : 'ai';
    else if (p === 'y') t += last ? (s[i - 1] === 'è' ? 'l' : 'ille') : i > 0 && !VOW.has(s[i - 1]) ? 'i' : 'y';
    else if (p === 's') t += last && i > 0 ? (VOW.has(s[i - 1]) ? 'sse' : 'se') : 's';
    else if (p === 'j') t += last ? 'ge' : 'j';
    else if (p === 'e') t += 'e';
    else if (last && !VOW.has(p) && !['r', 'l'].includes(p)) t += p + 'e';
    else t += p; });
  return t;
}
/* la voix dit le mot syllabe par syllabe (un mot d'une syllabe est dit en entier) */
const sylSay = x => x.syl.length === 1 ? [W(x.w)] : x.syl.flatMap((s, i) => i ? [450, sylText(s)] : [sylText(s)]);
const imgOpt = x => ({ v: x.w, html: emo(x.e) });
const clap = n => '<span class="emo" style="font-size:' + (n > 3 ? 26 : 32) + 'px">' + '👏'.repeat(n) + '</span><span class="num" style="font-size:34px;width:100%">' + n + '</span>';
/* tire des mots qui vérifient un test, différents entre eux */
const drawWords = (pool, k, test) => shuffle(pool.filter(test)).slice(0, k);

/* ---------- C1 Frappe les syllabes ---------- */
addEx({ id: 'syllabes', dom: 'so', name: 'Frappe les syllabes', icon: '👏', levels: ['Mots de 1 ou 2 syllabes', 'Jusqu’à 3 syllabes', 'Jusqu’à 4 syllabes'],
  gen(l) { const maxS = l + 1, pool = LEX.filter(x => !x.amb && x.syl.length <= maxS);
    const want = R(1, maxS), cand = pool.filter(x => x.syl.length === want), x = pick(cand.length ? cand : pool), n = x.syl.length;
    return { key: x.w, html: emo(x.e, 'big'), ans: n, k: maxS === 4 ? 2 : maxS, opts: range(1, maxS).map(v => ({ v, html: clap(v) })),
      say: ['Écoute :', W(x.w), 500, 'Combien de syllabes ?', 200, 'Tape dans tes mains !'], okSay: [...sylSay(x), 300, n > 1 ? N(n) + ' syllabes.' : 'Une syllabe.'] } } });

/* ---------- C2 Les rimes ---------- */
const RHYMING = LEX.filter(x => LEX.some(y => y !== x && rimeOf(y) === rimeOf(x)));
addEx({ id: 'rimes', dom: 'so', name: 'Les rimes', icon: '🎵', levels: ['2 images', '3 images', '4 images'],
  gen(l) { const k = l + 1, t = pick(RHYMING), r = rimeOf(t), mate = pick(LEX.filter(y => y !== t && rimeOf(y) === r));
    const lastV = x => x.ph.filter(p => VOW.has(p)).pop();
    const others = drawWords(LEX, k - 1, y => y !== t && rimeOf(y) !== r && lastV(y) !== lastV(t));
    const o = shuffle([mate, ...others]);
    return { key: t.w + mate.w, html: emo(t.e, 'big'), ans: mate.w, k: k === 4 ? 2 : k, opts: o.map(imgOpt), optSay: o.map(y => [W(y.w)]),
      say: ['Quel mot finit comme', W(t.w), '?'], okSay: [W(t.w), 300, W(mate.w), 300, 'Ça rime !'] } } });

/* ---------- C3 Ça commence pareil ---------- */
const first = x => sylKey(x.syl[0]);
const STARTERS = LEX.filter(x => LEX.some(y => y !== x && first(y) === first(x)));
addEx({ id: 'attaque', dom: 'so', name: 'Ça commence pareil', icon: '🚦', levels: ['2 images', '3 images', '4 images'],
  gen(l) { const k = l + 1, t = pick(STARTERS), mate = pick(LEX.filter(y => y !== t && first(y) === first(t)));
    const others = drawWords(LEX, k - 1, y => y !== t && first(y) !== first(t) && y.ph[0] !== t.ph[0]);
    const o = shuffle([mate, ...others]);
    return { key: t.w + mate.w, html: emo(t.e, 'big'), ans: mate.w, k: k === 4 ? 2 : k, opts: o.map(imgOpt), optSay: o.map(y => [W(y.w)]),
      say: ['Quel mot commence comme', W(t.w), '?'], okSay: [W(t.w), 300, W(mate.w), 300, 'Les deux commencent par', sylText(t.syl[0])] } } });

/* ---------- C4 J'entends le son ---------- */
const GROUPS = [['a', 'i', 'o', 'u'], ['é', 'ou', 'on', 'an', 'in'], ['f', 'v', 's', 'z', 'ch', 'j'], ['l', 'r'], ['m', 'n'], ['p', 'b', 't', 'd', 'k', 'g']];
const hasPh = (x, p) => x.ph.includes(p);
addEx({ id: 'entends', dom: 'so', name: 'J’entends le son', icon: '👂', levels: ['a, i, o, u', 'é, ou, on, an, in', 'f, v, s, z, ch, j', 'l, r', 'm, n', 'p, b, t, d, k, g'],
  gen(l) { let p, yes, no;
    for (let t = 0; t < 50; t++) { p = pick(GROUPS[l - 1]); yes = LEX.filter(x => hasPh(x, p) && x.w !== PH[p].ex); no = LEX.filter(x => !hasPh(x, p)); if (yes.length && no.length >= 2) break }
    const w = pick(yes), o = shuffle([w, ...shuffle(no).slice(0, 2)]);
    return { key: p + w.w, html: emo(byW[PH[p].ex].e, 'big" style="font-size:64px') + '<span class="emo" style="font-size:40px">👂</span>', ans: w.w, k: 3, opts: o.map(imgOpt), optSay: o.map(y => [W(y.w)]),
      say: ['Touche l’image où tu entends', ph(p), 'comme dans', W(PH[p].ex)], okSay: ['On entend', ph(p), 'dans', W(w.w)] } } });

/* ---------- C5 Où est le son ? ---------- */
const POS = { debut: 'au début', milieu: 'au milieu', fin: 'à la fin' };
const posBox = (k, on) => '<svg viewBox="0 0 96 34" width="120" aria-label="' + POS[on] + '">' + ['debut', 'milieu', 'fin'].slice(0, 3).map((id, i) => k.includes(id) ? '<rect x="' + (2 + i * 32) + '" y="2" width="28" height="30" rx="7" fill="' + (id === on ? '#9b5de5' : '#fff') + '" stroke="#1b2a41" stroke-width="2.5"/>' : '').join('') + '</svg>';
addEx({ id: 'ousont', dom: 'so', name: 'Où est le son ?', icon: '📍', levels: ['Au début ou à la fin', 'Au début, au milieu ou à la fin'],
  gen(l) { const keys = l === 1 ? ['debut', 'fin'] : ['debut', 'milieu', 'fin'], snd = PHON.filter(p => p.g <= 5);
    let p, w, at;
    for (let t = 0; t < 200; t++) { p = pick(snd); const c = LEX.filter(x => x.ph.filter(q => q === p.id).length === 1); if (!c.length) continue;
      w = pick(c); const i = w.ph.indexOf(p.id); at = i === 0 ? 'debut' : i === w.ph.length - 1 ? 'fin' : 'milieu'; if (keys.includes(at) && w.ph.length >= 3) break }
    return { key: p.id + w.w, html: emo(w.e, 'big'), ans: at, k: keys.length, opts: keys.map(k => ({ v: k, html: posBox(keys.length === 2 ? ['debut', 'fin'] : keys, k) + '<span style="width:100%;font-size:18px">' + POS[k] + '</span>' })),
      say: ['Où entends-tu', ph(p.id), 'dans', W(w.w), '?', 300, l === 1 ? 'Au début, ou à la fin ?' : 'Au début, au milieu, ou à la fin ?'], okSay: ['Dans', W(w.w), 'on entend', ph(p.id), POS[at] + '.'] } } });

/* ---------- C6 La lettre qui chante ---------- */
const LET_GROUPS = [['a', 'i', 'o', 'u', 'é'], ['f', 'v', 's', 'z', 'j'], ['l', 'r', 'm', 'n'], PHON.filter(p => p.lettre).map(p => p.id)];
addEx({ id: 'chante', dom: 'so', name: 'La lettre qui chante', icon: '🎶', levels: ['Les voyelles', 'f, v, s, z, j', 'l, r, m, n', 'Toutes les lettres'],
  gen(l) { const p = PH[pick(LET_GROUPS[l - 1])], pool = [...new Set([...LET_GROUPS[l - 1], ...LET_GROUPS[3]])].map(id => PH[id].lettre);
    const o = choices(p.lettre, pool, 3);
    return { key: p.id, html: emo(byW[p.ex].e, 'big" style="font-size:64px') + '<span class="emo" style="font-size:40px">🎶</span>', ans: p.lettre, k: 3, opts: o.map(c => ({ v: c, html: '<span class="let">' + c + '</span>' })),
      say: ['Quelle lettre fait', ph(p.id), '?', 300, 'Comme dans', W(p.ex)], okSay: ['La lettre', L(p.lettre), 'fait', ph(p.id)] } } });

/* ---------- C7 Colle les sons ---------- */
const CONT = new Set(['f', 'v', 's', 'z', 'ch', 'j', 'l', 'r', 'm', 'n']);
addEx({ id: 'fusion', dom: 'so', name: 'Colle les sons', icon: '🧩', levels: ['Deux syllabes', 'Trois syllabes', 'Des sons'],
  gen(l) { let x, parts;
    if (l < 3) { x = pick(LEX.filter(y => !y.amb && y.syl.length === l + 1)); parts = sylSay(x) }
    else { x = pick(LEX.filter(y => y.ph.length === 2 && CONT.has(y.ph[0]) && VOW.has(y.ph[1]))); parts = [ph(x.ph[0]), 500, ph(x.ph[1])] }
    const o = shuffle([x, ...drawWords(LEX, 2, y => y !== x && y.ph[0] !== x.ph[0])]);
    return { key: x.w, html: '<span class="emo" style="font-size:64px">🧩</span>', ans: x.w, k: 3, opts: o.map(imgOpt),
      say: ['Écoute bien :', 300, ...parts, 600, 'Quel mot as-tu entendu ?'], okSay: [...parts, 300, W(x.w)] } } });

/* ---------- D5 Lis la syllabe ---------- */
const SC = ['M', 'L', 'R', 'S', 'F', 'V', 'N', 'P', 'T'], SV = ['A', 'I', 'O', 'U', 'É'];
addEx({ id: 'lis', dom: 'mo', name: 'Lis la syllabe', ic: 'MA', levels: ['Deux syllabes', 'Trois syllabes', 'Syllabes qui se ressemblent'],
  gen(l) { const c = pick(SC), v = pick(SV), t = c + v; let o;
    if (l === 3) o = shuffle([t, pick(SC.filter(x => x !== c)) + v, c + pick(SV.filter(x => x !== v))]);
    else { o = new Set([t]); while (o.size < l + 1) o.add(pick(SC) + pick(SV)); o = shuffle([...o]) }
    return { key: t, html: '<span class="emo" style="font-size:56px">👂</span>', ans: t, k: o.length, opts: o.map(s => ({ v: s, html: '<span class="let">' + s + '</span>' })),
      say: ['Touche la syllabe', t.toLowerCase()], okSay: [t.toLowerCase()] } } });
