/* Cœur de Petite école : sauvegarde, voix, sons, écrans, moteur de séries, récompenses, espace parents. */

/* ---------- utilitaires ---------- */
const $ = id => document.getElementById(id);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const emo = (e, cls = '') => '<span class="emo ' + cls + '">' + e + '</span>';
/* tire k valeurs distinctes dont « ans », mélangées */
const choices = (ans, pool, k) => { const o = shuffle(pool.filter(v => v !== ans)).slice(0, k - 1); return shuffle([ans, ...o]) };

/* ---------- sauvegarde ---------- */
const KEY = 'petite-ecole-v1';
const def = () => ({ v: 1, name: '', stars: 0, series: 0, stickers: [], lv: {}, st: {}, off: {}, updated: 0,
  set: { n: 5, max: 0, voice: '', rate: 0.9, cheers: false, rot: 3, rotMode: 'suggest' }, run: { id: '', n: 0 }, lastp: {}, gold: [], defisDays: {} });
let S = def();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) S = { ...def(), ...o, set: { ...def().set, ...(o.set || {}) } } } catch (e) {}
const save = () => { S.updated = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} };
const sessionStart = Date.now();

/* ---------- voix ----------
   say([...]) enchaîne des morceaux : texte lu par la voix du téléphone, {p:'f'} pour un son
   (voix enregistrée du parent si elle existe, sinon approximation), un nombre = pause en ms. */
const TTS = 'speechSynthesis' in window ? window.speechSynthesis : null;
const REC = {};            // id de son -> URL d'un enregistrement (rempli par la voix du parent)
let VOICE = null, sayTok = 0, curAudio = null;
/* Sur Android, Chrome donne souvent une liste de voix vide ou incomplète au chargement (elle arrive plus tard,
   parfois seulement après une première phrase), alors que la synthèse marche : on n'en dépend pas.
   Sans voix française listée, on parle quand même en demandant la langue fr-FR : le téléphone
   utilise alors sa voix française par défaut. Les langues Android s'écrivent parfois « fr_FR » ou « fra ». */
const isFr = v => /^fr/i.test(String(v.lang || '').replace('_', '-'));
function allVoices() { try { return TTS ? TTS.getVoices() || [] : [] } catch (e) { return [] } }
function frVoices() { return allVoices().filter(isFr) }
function pickVoice() { const vs = frVoices(), fr = v => /fr[-_]fr/i.test(v.lang);
  VOICE = vs.find(v => v.name === S.set.voice) || (S.set.voice ? null : vs.find(v => fr(v) && v.localService) || vs.find(fr) || vs[0]) || null }
function voicesChanged() { pickVoice(); if (!$('parents').hidden) fillVoices() }
if (TTS) {
  pickVoice();
  try { TTS.addEventListener('voiceschanged', voicesChanged) } catch (e) { TTS.onvoiceschanged = voicesChanged }
  let n = 0; const poll = setInterval(() => { if (allVoices().length || ++n > 20) { clearInterval(poll); voicesChanged() } }, 250);
}
const LIVE = new Set();   // garde les phrases en cours : Chrome peut sinon les oublier et ne jamais signaler leur fin
function tts(text, watch) {
  return new Promise(res => {
    if (!TTS || !text) return res();
    let done = false; const fin = () => { if (!done) { done = true; LIVE.delete(u); res() } };
    let u;
    try {
      u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; if (VOICE) u.voice = VOICE; u.rate = S.set.rate || 0.9; u.pitch = 1.05;
      u.onend = fin; u.onerror = e => { if (watch) watch('error', e.error); fin() }; if (watch) u.onstart = () => watch('start');
      LIVE.add(u); if (TTS.paused) TTS.resume(); TTS.speak(u);
      setTimeout(fin, 1500 + text.length * 110 / (S.set.rate || 0.9));
    } catch (e) { if (watch) watch('error', e.message); fin() }
  });
}
function playUrl(url) {
  return new Promise(res => {
    let done = false; const fin = () => { if (!done) { done = true; res() } };
    try { const a = new Audio(url); curAudio = a; a.onended = fin; a.onerror = fin; a.play().catch(fin); setTimeout(fin, 5000) } catch (e) { fin() }
  });
}
const sound = id => REC[id] ? playUrl(REC[id]) : tts((PH[id] && PH[id].fb) || id);
/* on n'annule que si quelque chose parle vraiment : sur Android, annuler juste avant de parler fait parfois sauter la phrase suivante */
function stopSay() { sayTok++; try { if (TTS && (TTS.speaking || TTS.pending)) TTS.cancel() } catch (e) {} if (curAudio) { try { curAudio.pause() } catch (e) {} curAudio = null } }
async function say(parts) { const busy = TTS && (TTS.speaking || TTS.pending); stopSay(); const tok = sayTok; if (busy) await wait(80); return speak(parts, tok) }
async function speak(parts, tok) {
  for (const p of [].concat(parts || [])) {
    if (tok !== sayTok) return;
    if (typeof p === 'number') await wait(p);
    else if (typeof p === 'string') await tts(p);
    else if (p && p.p) await sound(p.p);
    else if (p && p.rec) await (REC[p.rec] ? playUrl(REC[p.rec]) : tts(p.fb));
  }
}
/* consigne d'une question ; si la question a optSay, la voix nomme ensuite chaque image en l'éclairant */
async function sayQ(q) {
  if (!q.optSay) return say(q.say);
  const busy = TTS && (TTS.speaking || TTS.pending); stopSay(); const tok = sayTok; if (busy) await wait(80); await speak(q.say, tok);
  for (let i = 0; i < q.optSay.length; i++) {
    if (tok !== sayTok || !RUN || RUN.q !== q) return;
    const b = document.querySelector('#stage .opt[data-i="' + i + '"]'); if (b) b.classList.add('lit');
    await speak(q.optSay[i], tok); if (b) b.classList.remove('lit'); await wait(180);
  }
}
/* aides pour écrire les consignes */
const N = n => NUMW[n] || String(n);
const L = l => LNAME[l] || l;
const W = w => w.toLowerCase();
const ph = id => ({ p: id });

/* ---------- petits bruits ---------- */
let AC = null;
function beep(notes) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); let t = AC.currentTime;
  for (const [f, d] of notes) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); t += d * .7 } } catch (e) {} }
const SND = { ok: [[660, .12], [990, .22]], ko: [[260, .22]], tap: [[540, .05]], win: [[523, .14], [659, .14], [784, .14], [1047, .4]] };

/* ---------- mascotte et confettis ---------- */
const bug = () => $('bugTpl').innerHTML;
function happy() { for (const b of document.querySelectorAll('section:not([hidden]) .bug')) { b.classList.remove('happy'); void b.getBoundingClientRect(); b.classList.add('happy') } }
function confetti() { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const c = $('conf'), cols = ['#ff5a4e', '#ff9f1c', '#2ec4b6', '#9b5de5', '#f15bb5', '#19b37d'];
  c.innerHTML = Array.from({ length: 50 }, () => '<i style="left:' + R(0, 100) + '%;background:' + pick(cols) + ';animation-duration:' + (1.6 + Math.random() * 1.6).toFixed(2) + 's;animation-delay:' + (Math.random() * .5).toFixed(2) + 's"></i>').join(''); setTimeout(() => c.innerHTML = '', 3800) }

/* ---------- domaines et exercices ---------- */
const DOMAINS = [
  { id: 'nb', name: 'Nombres', e: '🔢', c: 'var(--nb)', say: 'Les nombres' },
  { id: 'le', name: 'Lettres', e: '🔤', c: 'var(--le)', say: 'Les lettres' },
  { id: 'so', name: 'Sons', e: '👂', c: 'var(--so)', say: 'Les sons' },
  { id: 'mo', name: 'Mots', e: '📖', c: 'var(--mo)', say: 'Les mots' }
];
const EX = {};
const addEx = d => { EX[d.id] = d };
/* exercices laissés actifs par les parents */
const isOn = id => !(S.off || {})[id];
const exOn = () => Object.values(EX).filter(x => isOn(x.id));
/* changer d'exercice : séries d'affilée sur le même exercice */
const dayKey = (x = new Date()) => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
function noteRun(id) { S.run = S.run && S.run.id === id ? { id, n: S.run.n + 1 } : { id, n: 1 } }
const needChange = id => S.set.rot > 0 && !!S.run && S.run.id === id && S.run.n >= S.set.rot;
const resting = id => S.set.rotMode === 'strict' && needChange(id);
const ask = n => /\?\s*$/.test(n) ? n : n + ' ?';   // « Combien ? » a déjà son point d'interrogation
const SUGGEST = [];   // d'autres règles de choix peuvent s'ajouter ici (défis du jour)
function suggestNext(ex) { const pool = exOn().filter(x => x.id !== ex && !resting(x.id)); if (!pool.length) return null;
  for (const f of SUGGEST) { const id = f(ex); if (id && pool.some(x => x.id === id)) return id }
  const sr = id => (S.st[id] || {}).series || 0, lp = id => (S.lastp || {})[id] || '';
  return pool.slice().sort((a, b) => (sr(a.id) - sr(b.id)) || (lp(a.id) < lp(b.id) ? -1 : lp(a.id) > lp(b.id) ? 1 : 0))[0].id }
/* ---------- mes défis du jour : le moins réussi, le moins joué, un exercice nouveau ----------
   Choisis une fois par jour parmi les exercices actifs. Une série terminée relève le défi : étoiles doublées ;
   les 3 défis relevés donnent un autocollant doré. */
const rngOf = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); let a = h >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
function defisToday() {
  const d = dayKey(), prev = S.defis && S.defis.d === d ? S.defis : null;
  if (prev && prev.ids.length && prev.ids.every(isOn)) return prev;
  const on = exOn(), rnd = rngOf(d + 'defis'), st = id => S.st[id] || { ok: 0, tot: 0, series: 0 }, lp = id => (S.lastp || {})[id] || '', ids = [], why = [];
  const add = (id, w) => { if (id && !ids.includes(id) && ids.length < 3) { ids.push(id); why.push(w) } };
  const played = on.filter(x => st(x.id).tot > 0);
  if (played.length) add(played.slice().sort((a, b) => st(a.id).ok / st(a.id).tot - st(b.id).ok / st(b.id).tot)[0].id, 'À retravailler');
  const lw = played.filter(x => !ids.includes(x.id)).sort((a, b) => ((st(a.id).series || 0) - (st(b.id).series || 0)) || (lp(a.id) < lp(b.id) ? -1 : lp(a.id) > lp(b.id) ? 1 : 0))[0]; if (lw) add(lw.id, 'Peu joué');
  const never = on.filter(x => !st(x.id).tot && !ids.includes(x.id)); if (never.length) add(never[Math.floor(rnd() * never.length)].id, 'Nouveau');
  /* compléter en variant les domaines */
  for (const x of on.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(p => p[1]).sort((a, b) => ids.filter(i => EX[i].dom === a.dom).length - ids.filter(i => EX[i].dom === b.dom).length)) add(x.id, 'Pour varier');
  S.defis = { d, ids, why, done: prev ? prev.done.filter(x => ids.includes(x)) : [], said: prev ? prev.said : false }; save(); return S.defis;
}
function defisStreak() { let n = 0; const x = new Date(); if (!S.defisDays[dayKey(x)]) x.setDate(x.getDate() - 1); while (S.defisDays[dayKey(x)]) { n++; x.setDate(x.getDate() - 1) } return n }
const defisSay = df => ['Tes défis du jour :', ...df.ids.filter(id => !df.done.includes(id)).flatMap((id, i, a) => [EX[id].name + (i < a.length - 1 ? ',' : '.'), 150]), 'Chaque défi double tes étoiles !'];
function drawDefis() {
  const df = defisToday(), n = df.done.length, k = defisStreak(), all = n === df.ids.length;
  $('defis').innerHTML = '<div class="dfh"><b>Mes défis du jour' + (k > 1 ? ' <span class="emo">🔥</span>' + k : '') + '</b><button class="round" id="dfSay" aria-label="Écouter mes défis"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 8v8a4.5 4.5 0 002.5-4zM14 3.2v2.1a7 7 0 010 13.4v2.1a9 9 0 000-17.6z"/></svg></button></div>' +
    '<div class="dfl">' + df.ids.map(id => { const x = EX[id], ok = df.done.includes(id);
      return '<button class="df' + (ok ? ' ok' : '') + (resting(id) ? ' rest' : '') + '" data-ex="' + id + '"><span class="x2">' + (ok ? '✓' : '×2') + '</span>' + (x.icon ? emo(x.icon) : '<span class="ic">' + esc(x.ic) + '</span>') + '<b>' + esc(x.name) + '</b></button>' }).join('') + '</div>';
  /* annonce une fois par jour, quand l'enfant a déjà touché l'écran (la voix ne peut pas parler avant) */
  if (!df.said && !all && navigator.userActivation && navigator.userActivation.hasBeenActive) { df.said = true; save(); say(defisSay(df)) }
}
SUGGEST.push(ex => { const df = defisToday(); return df.ids.find(id => id !== ex && !df.done.includes(id) && !resting(id)) });
const lvOf = id => Math.min(EX[id].levels.length, Math.max(1, S.lv[id] || 1));

/* ---------- écrans ---------- */
let scr = 'home', curDom = 'nb';
function show(id) {
  scr = id; if (id !== 'play') stopSay();
  for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id;
  ({ home: drawHome, dom: drawDom, album: drawAlbum, parents: drawParents, gate: drawGate }[id] || (() => {}))();
  window.scrollTo(0, 0);
}
function drawHome() {
  $('homeBug').innerHTML = bug();
  $('hi').textContent = S.name ? 'Bonjour ' + S.name + ' !' : 'Bonjour !';
  $('nStars').textContent = S.stars; $('nStick').textContent = S.stickers.length + (S.gold || []).length; drawDefis();
  $('doms').innerHTML = DOMAINS.filter(d => exOn().some(x => x.dom === d.id)).map(d => '<button class="dom" data-dom="' + d.id + '" style="background:' + d.c + '">' + emo(d.e) + '<b>' + d.name + '</b></button>').join('');
}
function drawDom() {
  const d = DOMAINS.find(x => x.id === curDom);
  $('domTitle').textContent = d.name;
  $('tiles').innerHTML = exOn().filter(x => x.dom === curDom).map(x => { const l = lvOf(x.id), m = x.levels.length;
    return '<button class="tile' + (resting(x.id) ? ' rest' : '') + '" data-ex="' + x.id + '" style="--c:' + d.c + '">' + (resting(x.id) ? '<span class="zz emo">😴</span>' : '') + (x.icon ? emo(x.icon) : '<span class="ic">' + esc(x.ic) + '</span>') + '<b>' + esc(x.name) + '</b><span class="dots">' + Array.from({ length: m }, (_, i) => '<i class="' + (i < l ? 'on' : '') + '"></i>').join('') + '</span></button>' }).join('');
}
function drawAlbum() {
  $('albN').textContent = (S.stickers.length + S.gold.length) + ' / ' + (STICKERS.length + GOLD.length);
  $('goldGrid').innerHTML = GOLD.map((s, i) => S.gold.includes(i) ? '<button class="emo goldy" data-gold="' + i + '" aria-label="' + esc(s[1]) + '">' + s[0] + '</button>' : '<button class="off" disabled>?</button>').join('');
  $('albumGrid').innerHTML = STICKERS.map((s, i) => S.stickers.includes(i) ? '<button class="emo" data-st="' + i + '" aria-label="' + esc(s[1]) + '">' + s[0] + '</button>' : '<button class="off" disabled>?</button>').join('');
}

/* ---------- moteur de séries ---------- */
let RUN = null;
const BRAVO = ['Bravo !', 'Super !', 'Génial !', 'Très bien !', 'Excellent !', 'Tu as trouvé !'];
const ENCORE = ['Essaie encore.', 'Presque ! Essaie encore.', 'Regarde bien, et essaie encore.'];
const bravo = () => ({ rec: 'bravo' + R(1, 3), fb: Math.random() < .25 && S.name ? 'Bravo ' + S.name + ' !' : pick(BRAVO) });
const encore = () => ({ rec: 'encore' + R(1, 2), fb: pick(ENCORE) });

function startEx(id) {
  RUN = { id, ex: EX[id], l: lvOf(id), n: S.set.n || 5, i: 0, good: 0, res: [], seen: [] };
  show('play'); nextQ();
}
function nextQ() {
  if (!RUN) return;
  if (RUN.i >= RUN.n) return finishRun();
  let q; for (let k = 0; k < 25; k++) { q = RUN.ex.gen(RUN.l); if (!RUN.seen.includes(q.key)) break }
  RUN.seen.push(q.key); RUN.q = q; RUN.miss = 0; RUN.lock = false;
  /* une zone neuve par question : les gestes d'une question précédente ne restent pas actifs */
  drawProg(); $('stage').innerHTML = '<div class="qbox"></div>'; const st = $('stage').firstChild;
  if (q.mount) { q.mount(st, API); RUN.sayP = q.selfSay ? Promise.resolve() : sayQ(q) }
  else renderPick(q, st);
}
function drawProg() { $('prog').innerHTML = Array.from({ length: RUN.n }, (_, i) => '<i class="' + (i < RUN.res.length ? (RUN.res[i] ? 'ok' : 'mid') : i === RUN.i ? 'cur' : '') + '"></i>').join('') }
function renderPick(q, st) {
  st.innerHTML = (q.html != null ? '<div class="prompt ' + (q.pcls || '') + '" id="prompt">' + q.html + '</div>' : '') +
    '<div class="opts" style="--k:' + (q.k || Math.min(3, q.opts.length)) + '">' + q.opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + o.html + '</button>').join('') + '</div>';
  RUN.sayP = sayQ(q);
  if (q.after) q.after(st, RUN.sayP);
}
/* bonne réponse : félicite, puis question suivante */
async function good(extra) {
  if (RUN.lock) return; RUN.lock = true;
  RUN.res.push(RUN.miss === 0); if (RUN.miss === 0) RUN.good++;
  RUN.i++; drawProg(); beep(SND.ok); happy(); const pr = $('prompt'); if (pr) pr.classList.remove('hid'); if (RUN.q.onOk) RUN.q.onOk();
  const tok = RUN;
  await say([bravo(), ...(extra || [])]);
  await wait(250);
  if (RUN === tok && scr === 'play') nextQ();
}
/* mauvaise réponse : on encourage à réessayer, et on aide après deux erreurs */
function miss(parts) { RUN.miss++; beep(SND.ko); say(parts || [encore()]); return RUN.miss }
const API = { ok: extra => good(extra), no: parts => miss(parts), say: p => say(p) };

$('stage').addEventListener('click', e => {
  if (!RUN || RUN.lock || RUN.q.mount) return;
  const b = e.target.closest('.opt'); if (!b || b.classList.contains('bad')) return;
  const q = RUN.q, o = q.opts[+b.dataset.i];
  if (o.v === q.ans) { b.classList.add('good'); good(q.okSay) }
  else { b.classList.add('bad'); if (miss() >= 2) { const i = q.opts.findIndex(x => x.v === q.ans); const g = $('stage').querySelector('.opt[data-i="' + i + '"]'); g && g.classList.add('hint') } }
});

function finishRun() {
  const r = RUN, max = r.ex.levels.length, st = S.st[r.id] || (S.st[r.id] = { ok: 0, tot: 0, series: 0 });
  st.ok += r.good; st.tot += r.n; st.series++;
  S.series++; const gained = r.good + (r.good === r.n ? 2 : 0); S.stars += gained;
  const up = r.good >= Math.ceil(r.n * .8) && r.l < max && lvOf(r.id) === r.l; if (up) S.lv[r.id] = r.l + 1;
  const free = STICKERS.map((_, i) => i).filter(i => !S.stickers.includes(i)); const sk = free.length ? pick(free) : pick(STICKERS.map((_, i) => i));
  const isNew = !S.stickers.includes(sk); if (isNew) S.stickers.push(sk);
  noteRun(r.id); S.lastp = S.lastp || {}; S.lastp[r.id] = dayKey();
  const df = defisToday(); let defi = false, gk = null;
  if (df.ids.includes(r.id) && !df.done.includes(r.id)) { df.done.push(r.id); defi = true; S.stars += gained;
    if (df.done.length === df.ids.length) { S.defisDays[dayKey()] = 1; const fg = GOLD.map((_, i) => i).filter(i => !S.gold.includes(i)); gk = fg.length ? pick(fg) : pick(GOLD.map((_, i) => i)); if (!S.gold.includes(gk)) S.gold.push(gk) } }
  const sug = needChange(r.id) ? suggestNext(r.id) : null, tired = resting(r.id);
  save();
  show('done'); $('doneBug').innerHTML = bug();
  $('doneTitle').textContent = S.name ? 'Bravo ' + S.name + ' !' : 'Bravo !';
  $('doneStars').innerHTML = r.res.map(ok => emo('⭐', ok ? '' : 'off')).join('');
  $('doneLv').hidden = !up; $('doneDefi').hidden = !defi; $('doneGoldBox').hidden = gk === null;
  if (gk !== null) { $('doneGold').textContent = GOLD[gk][0]; $('doneGoldName').textContent = 'Autocollant doré : ' + GOLD[gk][1] + ' !' }
  const sb = $('doneSug'); sb.hidden = !sug; if (sug) { const x = EX[sug]; sb.dataset.ex = sug; sb.innerHTML = (x.icon ? emo(x.icon) : '<span class="let" style="font-size:40px">' + esc(x.ic) + '</span>') + 'On essaie : ' + esc(ask(x.name)) }
  $('doneAgain').hidden = !!(sug && tired); $('doneAgain').classList.toggle('small', !!sug);
  $('doneSticker').textContent = STICKERS[sk][0]; $('doneStickName').textContent = (isNew ? 'Nouvel autocollant : ' : 'Encore ') + STICKERS[sk][1];
  beep(SND.win); confetti(); happy();
  say([S.name ? 'Bravo ' + S.name + ' !' : 'Bravo !', ...(up ? ['Tu passes au niveau suivant !'] : []), ...(defi ? ['Défi relevé ! Tes étoiles sont doublées.'] : []), (isNew ? 'Tu gagnes un nouvel autocollant : ' : 'Tu gagnes encore ') + STICKERS[sk][1] + ' !', ...(gk !== null ? [300, 'Tu as relevé tes trois défis du jour ! Tu gagnes un autocollant doré :', GOLD[gk][1] + ' !'] : []), ...(sug ? [400, 'Tu as beaucoup joué à : ' + r.ex.name + '.', ...(tired ? ['Il va faire dodo un peu.'] : []), 'Et si on essayait : ' + ask(EX[sug].name)] : [])]);
  if (S.set.max && Date.now() - sessionStart > S.set.max * 60000) setTimeout(() => { if (scr === 'done') { show('pause'); $('pauseBug').innerHTML = bug(); say(['C’est l’heure de la pause ! On rejoue plus tard ?']) } }, 4500);
}

/* ---------- navigation ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-home]')) { RUN = null; show('home'); return }
  const d = t.closest('[data-dom]'); if (d) { curDom = d.dataset.dom; beep(SND.tap); show('dom'); say(DOMAINS.find(x => x.id === curDom).say); return }
  const x = t.closest('[data-ex]'); if (x) { const id = x.dataset.ex; if (resting(id)) { beep(SND.ko); x.classList.remove('nope'); void x.offsetWidth; x.classList.add('nope'); say(['Cet exercice fait dodo. Choisis-en un autre !']); return } beep(SND.tap); startEx(id); return }
  const s = t.closest('[data-st]'); if (s) { say(STICKERS[+s.dataset.st][1]); return }
  const gg = t.closest('[data-gold]'); if (gg) { say(GOLD[+gg.dataset.gold][1]); return }
  if (t.closest('#dfSay')) { say(defisSay(defisToday())); return }
});
$('quit').addEventListener('click', () => { RUN = null; show('dom') });
$('again').addEventListener('click', () => { if (RUN && RUN.q) sayQ(RUN.q) });
$('doneAgain').addEventListener('click', () => { if (RUN && !resting(RUN.id)) startEx(RUN.id) });
$('albumBtn').addEventListener('click', () => { show('album'); say('Mon album') });
$('parentBtn').addEventListener('click', () => show('gate'));
$('pauseParent').addEventListener('click', () => show('gate'));

/* ---------- porte des parents : un calcul d'adulte ---------- */
let GATE = null;
function drawGate() { const a = R(6, 9), b = R(6, 9); GATE = { r: a + b, v: '' }; $('gateQ').textContent = a + ' + ' + b + ' = ?'; $('gateA').textContent = '';
  $('gatePad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => '<button data-g="' + n + '">' + n + '</button>').join('') + '<button data-g="del">⌫</button><button data-g="0">0</button><button data-g="ok" class="okk">OK</button>' }
$('gatePad').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || !GATE) return; const g = b.dataset.g;
  if (g === 'del') GATE.v = GATE.v.slice(0, -1); else if (g === 'ok') { if (+GATE.v === GATE.r) show('parents'); else drawGate(); return } else if (GATE.v.length < 3) GATE.v += g;
  $('gateA').textContent = GATE.v });

/* ---------- espace parents ---------- */
let resetArm = false;
let voiceTest = '';
function fillVoices() { const vs = frVoices(), all = allVoices(), sel = $('pVoice');
  sel.innerHTML = '<option value="">Voix française par défaut du téléphone</option>' + vs.map(v => '<option value="' + esc(v.name) + '">' + esc(v.name + ' (' + v.lang + ')' + (v.localService ? '' : ' · en ligne')) + '</option>').join('');
  sel.value = vs.some(v => v.name === S.set.voice) ? S.set.voice : '';
  $('pVoiceNote').textContent = !TTS ? 'Ce navigateur ne sait pas lire à voix haute : ouvre l’appli dans Chrome.'
    : (vs.length ? vs.length + ' voix française' + (vs.length > 1 ? 's' : '') + ' proposée' + (vs.length > 1 ? 's' : '') + ' par le navigateur. Sans connexion, préfère une voix sans « en ligne ».'
      : 'Le navigateur ne donne pas la liste des voix (' + (all.length ? all.length + ' voix, aucune en français' : 'liste vide') + '), ce qui est fréquent sur Android : l’appli utilise alors la voix française par défaut du téléphone.')
    + (voiceTest ? ' ' + voiceTest : ' Touche « Tester la voix » pour vérifier.') }
/* test réel : on écoute ce que fait la voix (début, erreur ou rien) et on l'affiche */
function testVoice() {
  if (!TTS) { voiceTest = ''; return fillVoices() }
  stopSay(); let started = false, err = '';
  voiceTest = 'Test en cours…'; fillVoices();
  const watch = (ev, code) => { if (ev === 'start') { started = true; voiceTest = '✓ La voix fonctionne.'; fillVoices() } else { err = code || 'inconnue'; } };
  const txt = 'Bonjour' + (S.name ? ' ' + S.name : '') + ' ! Touche la lettre ' + L('B') + '. Combien de pommes ? ' + N(7) + '.';
  tts(txt, watch);
  setTimeout(() => { if (started) return; voiceTest = err
      ? '✗ Le téléphone a refusé de parler (erreur : ' + err + '). Vérifie dans Réglages › Synthèse vocale que la langue française est installée, puis réessaie.'
      : '✗ Aucun son détecté. Monte le volume « Multimédia » (la synthèse vocale l’utilise), vérifie que le téléphone n’est pas en mode silencieux, puis réessaie. Si ça ne marche toujours pas, ouvre l’appli dans Chrome plutôt que dans un autre navigateur.';
    fillVoices() }, 5000);
  setTimeout(voicesChanged, 1500);   // la liste arrive parfois après une première phrase
}
function drawParents() {
  $('pName').value = S.name; $('pN').value = String(S.set.n); $('pMax').value = String(S.set.max); $('pRot').value = String(S.set.rot); $('pRotMode').value = S.set.rotMode; $('pRate').value = String(S.set.rate);
  fillVoices(); resetArm = false; $('pReset').className = 'btn danger'; $('pReset').textContent = 'Effacer la progression';
  $('pLevels').innerHTML = DOMAINS.map(d => Object.values(EX).filter(x => x.dom === d.id).map(x => { const s = S.st[x.id] || { ok: 0, tot: 0 };
    return '<div class="lvrow' + (isOn(x.id) ? '' : ' off') + '"><input type="checkbox" data-on="' + x.id + '"' + (isOn(x.id) ? ' checked' : '') + ' aria-label="' + esc(x.name) + ' actif"><div><b>' + esc(x.name) + '</b><small>' + esc(x.levels[lvOf(x.id) - 1]) + (s.tot ? ' · ' + s.ok + ' réussies sur ' + s.tot : '') + '</small></div><button data-lv="' + x.id + '" data-d="-1" aria-label="Baisser">−</button><output>' + lvOf(x.id) + '</output><button data-lv="' + x.id + '" data-d="1" aria-label="Monter">+</button></div>' }).join('')).join('');
  for (const f of PARENT_HOOKS) f();
}
const PARENT_HOOKS = [];
$('pName').addEventListener('input', e => { S.name = e.target.value.trim().slice(0, 16); save() });
$('pN').addEventListener('change', e => { S.set.n = +e.target.value; save() });
$('pMax').addEventListener('change', e => { S.set.max = +e.target.value; save() });
$('pRot').addEventListener('change', e => { S.set.rot = +e.target.value; save() });
$('pRotMode').addEventListener('change', e => { S.set.rotMode = e.target.value; save() });
$('pRate').addEventListener('change', e => { S.set.rate = +e.target.value; save() });
$('pVoice').addEventListener('change', e => { S.set.voice = e.target.value; pickVoice(); save() });
$('pTest').addEventListener('click', testVoice);
$('pLevels').addEventListener('change', e => { const id = e.target.dataset && e.target.dataset.on; if (!id) return; S.off = S.off || {};
  if (!e.target.checked && exOn().length <= 1) { e.target.checked = true; $('pLevelsNote').textContent = 'Il faut garder au moins un exercice actif.'; return }
  if (e.target.checked) delete S.off[id]; else S.off[id] = 1; if (S.defis) S.defis.d = ''; save(); drawParents() });
$('pLevels').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (!b) return; const id = b.dataset.lv; S.lv[id] = Math.min(EX[id].levels.length, Math.max(1, lvOf(id) + +b.dataset.d)); save(); drawParents() });
$('pReset').addEventListener('click', () => { if (!resetArm) { resetArm = true; $('pReset').className = 'btn danger sure'; $('pReset').textContent = 'Confirmer : tout effacer ?'; return }
  const keep = { name: S.name, set: S.set }; S = { ...def(), ...keep }; save(); drawParents() });
