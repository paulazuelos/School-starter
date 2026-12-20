/* Lot 5 : la voix du parent.
   - Studio d'enregistrement dans l'espace parents : chaque son est enregistré au micro du téléphone
     et gardé sur le téléphone (IndexedDB) ; l'appli l'utilise aussitôt à la place de la voix de synthèse.
   - Export en un fichier .zip (audio + index.json) à déposer dans le dossier audio/ du dépôt.
   - Au démarrage, l'appli charge aussi les enregistrements livrés dans audio/ (liste dans audio/index.json).
   Priorité : enregistrement fait sur ce téléphone, puis enregistrement livré avec l'appli, puis voix de synthèse. */

const LONG = 'Tiens le son une seconde, sans ajouter de voyelle.', SHORT = 'Très court, sans voyelle derrière.';
const VOICE_ITEMS = [
  ...[['a', 'aaa', 'chat'], ['i', 'iii', 'lit'], ['o', 'ooo', 'vélo'], ['u', 'uuu', 'jus'], ['é', 'ééé', 'bébé', 'e-aigu'], ['ou', 'ououou', 'loup'],
      ['on', 'onnn', 'ballon'], ['an', 'annn', 'dent'], ['in', 'innn', 'lapin']].map(([id, s, ex, f]) => ({ id, file: f || id, grp: 'Voyelles', say: s, tip: 'Comme dans « ' + ex + ' ». Tiens le son une seconde.', max: 2200 })),
  ...[['f', 'fffff', 'feu'], ['v', 'vvvvv', 'vélo'], ['s', 'sssss', 'serpent'], ['z', 'zzzzz', 'zèbre'], ['ch', 'chhhhh', 'chat'], ['j', 'jjjjj', 'jus'],
      ['l', 'lllll', 'lune'], ['r', 'rrrrr', 'rat'], ['m', 'mmmmm', 'maman'], ['n', 'nnnnn', 'nez']].map(([id, s, ex]) => ({ id, file: id, grp: 'Consonnes qui se prolongent', say: s, tip: 'Comme au début de « ' + ex + ' ». ' + LONG, max: 2200 })),
  ...[['p', 'papa'], ['b', 'bébé'], ['t', 'télé'], ['d', 'dé'], ['k', 'café'], ['g', 'gâteau']].map(([id, ex]) => ({ id, file: id, grp: 'Consonnes courtes', say: id === 'k' ? 'k' : id, tip: 'Comme au début de « ' + ex + ' ». ' + SHORT, max: 1600 })),
  ...[['bravo1', 'Bravo !'], ['bravo2', 'Super, tu as trouvé !'], ['bravo3', 'Génial !'], ['encore1', 'Essaie encore.'], ['encore2', 'Presque ! Essaie encore.']]
    .map(([id, s]) => ({ id, file: id, grp: 'Encouragements (facultatif)', opt: true, say: s, tip: 'Facultatif : sinon, la voix du téléphone félicite avec des phrases variées.', max: 3000 }))
];
const VITEM = Object.fromEntries(VOICE_ITEMS.map(x => [x.id, x]));
const ALIAS = { w: 'ou' };   // le son de W dans KIWI se joue avec « ou »

/* ---------- stockage sur le téléphone ---------- */
const VDB = {
  db: null,
  open() { return this.db ? Promise.resolve(this.db) : new Promise((res, rej) => { try { const r = indexedDB.open('petite-ecole-voix', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('rec'); r.onsuccess = () => { this.db = r.result; res(this.db) }; r.onerror = () => rej(r.error) } catch (e) { rej(e) } }) },
  store(mode) { return this.db.transaction('rec', mode).objectStore('rec') },
  all() { return this.open().then(() => new Promise(res => { const out = {}, c = this.store('readonly').openCursor();
    c.onsuccess = () => { const k = c.result; if (k) { out[k.key] = k.value; k.continue() } else res(out) }; c.onerror = () => res(out) })) },
  put(k, v) { return this.open().then(() => new Promise((res, rej) => { const r = this.store('readwrite').put(v, k); r.onsuccess = () => res(); r.onerror = () => rej(r.error) })) },
  del(k) { return this.open().then(() => new Promise(res => { const r = this.store('readwrite').delete(k); r.onsuccess = r.onerror = () => res() })) }
};
let LOCAL = {}, SHIPPED = {}, URLS = {};
/* Les encouragements enregistrés (facultatifs) ne servent que si le parent l'a choisi dans le studio :
   par défaut, c'est la voix du téléphone qui félicite, même si d'anciens encouragements restent sur le téléphone. */
const urlOf = id => (LOCAL[id] && URLS[id] && URLS[id].url) || (SHIPPED[id] ? 'audio/' + SHIPPED[id] : '');
function refreshREC() {
  for (const id of Object.keys(REC)) delete REC[id];
  for (const it of VOICE_ITEMS) {
    if (LOCAL[it.id] && (!URLS[it.id] || URLS[it.id].blob !== LOCAL[it.id].blob)) { if (URLS[it.id]) URL.revokeObjectURL(URLS[it.id].url); URLS[it.id] = { blob: LOCAL[it.id].blob, url: URL.createObjectURL(LOCAL[it.id].blob) } }
    if (it.opt && !S.set.cheers) continue;
    const u = urlOf(it.id); if (u) REC[it.id] = u;
  }
  for (const [a, b] of Object.entries(ALIAS)) if (REC[b]) REC[a] = REC[b];
}
async function loadVoices() {
  try { LOCAL = await VDB.all() } catch (e) { LOCAL = {} }
  try { const r = await fetch('audio/index.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); SHIPPED = Object.fromEntries(Object.entries(j).filter(([k, v]) => VITEM[k] && /^[\w.-]+$/.test(v))) } } catch (e) {}
  refreshREC(); if (!$('parents').hidden) drawStudio();
}
loadVoices();

/* ---------- enregistrement ---------- */
let RECST = null;
const extOf = t => /mp4|m4a|aac/.test(t) ? 'm4a' : /ogg/.test(t) ? 'ogg' : /mpeg|mp3/.test(t) ? 'mp3' : /wav/.test(t) ? 'wav' : 'webm';
async function record(id) {
  if (RECST) { if (RECST.mr.state !== 'inactive') RECST.mr.stop(); return }
  if (!navigator.mediaDevices || !window.MediaRecorder) { studioNote('Ce navigateur ne permet pas d’enregistrer. Ouvre l’appli dans Chrome.'); return }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) }
  catch (e) { studioNote('Le micro est refusé. Autorise-le dans les réglages du site (cadenas dans la barre d’adresse), puis réessaie.'); return }
  stopSay();
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : {}), chunks = [];
  mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data) };
  mr.onstop = async () => { stream.getTracks().forEach(t => t.stop()); clearTimeout(RECST && RECST.to); RECST = null;
    const blob = new Blob(chunks, { type: (mr.mimeType || mime || 'audio/webm').split(';')[0] });
    if (blob.size > 800) { LOCAL[id] = { blob, type: blob.type, date: Date.now() }; if (VITEM[id].opt && !S.set.cheers) { S.set.cheers = true; save() } try { await VDB.put(id, LOCAL[id]) } catch (e) { studioNote('Impossible de garder cet enregistrement sur le téléphone.') } refreshREC(); drawStudio(); playUrl(urlOf(id)) }
    else { drawStudio(); studioNote('Je n’ai rien entendu. Réessaie un peu plus près du téléphone.') } };
  RECST = { id, mr, to: setTimeout(() => { if (mr.state !== 'inactive') mr.stop() }, VITEM[id].max) };
  mr.start(); drawStudio();
}

/* ---------- export ---------- */
const loadScript = src => new Promise((res, rej) => { if (window.JSZip) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s) });
const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 2000) };
async function buildZip() {
  await loadScript('js/vendor/jszip.min.js'); const z = new JSZip(), idx = {};
  for (const it of VOICE_ITEMS) { const r = LOCAL[it.id]; if (!r) continue; const fn = it.file + '.' + extOf(r.type); z.file(fn, r.blob); idx[it.id] = fn }
  z.file('index.json', JSON.stringify(idx, null, 1));
  return z.generateAsync({ type: 'blob' });
}
async function exportZip(share) {
  if (!Object.keys(LOCAL).length) return studioNote('Aucun enregistrement à exporter pour l’instant.');
  let blob; try { blob = await buildZip() } catch (e) { return studioNote('L’export a échoué : ' + e.message) }
  const name = 'petite-ecole-voix.zip';
  if (share) { try { const f = new File([blob], name, { type: 'application/zip' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Voix pour Petite école' }); return } } catch (e) { if (e.name === 'AbortError') return } }
  download(blob, name); studioNote('Le fichier ' + name + ' est dans tes téléchargements.');
}

/* ---------- studio dans l'espace parents ---------- */
let noteTxt = '', clearArm = false;
const studioNote = t => { noteTxt = t; const n = $('vNote'); if (n) n.textContent = t };
function drawStudio() {
  const box = $('parExtra'); if (!box) return;
  const SND_ITEMS = VOICE_ITEMS.filter(x => !x.opt), nLocal = VOICE_ITEMS.filter(x => LOCAL[x.id]).length, nAny = SND_ITEMS.filter(x => REC[x.id]).length, nOpt = S.set.cheers ? VOICE_ITEMS.filter(x => x.opt && REC[x.id]).length : 0, groups = [...new Set(VOICE_ITEMS.map(x => x.grp))];
  box.innerHTML = '<div class="card studio"><h3>Ma voix</h3><p class="note" style="margin-top:0">Enregistre les sons que la voix du téléphone prononce mal. Ils remplacent aussitôt la voix de synthèse sur ce téléphone. ' +
    nAny + ' sur ' + SND_ITEMS.length + ' sons ont ta voix' + (nOpt ? ', et ' + nOpt + ' encouragement' + (nOpt > 1 ? 's' : '') : '') + ' (' + nLocal + ' enregistrés sur ce téléphone). Les encouragements sont facultatifs : sans eux, c’est la voix du téléphone qui félicite.</p>' +
    groups.map(g => '<h4>' + esc(g) + '</h4>' + (g.includes('facultatif') ? '<label class="vtog"><input type="checkbox" id="vCheers"' + (S.set.cheers ? ' checked' : '') + '> Utiliser mes encouragements enregistrés à la place de la voix du téléphone</label>' : '') + VOICE_ITEMS.filter(x => x.grp === g).map(x => { const on = RECST && RECST.id === x.id, has = !!urlOf(x.id), here = !!LOCAL[x.id];
      return '<div class="vrow"><div><b>' + esc(x.say) + '</b><small>' + esc(x.tip) + (has ? ' · ' + (here ? 'enregistré sur ce téléphone' : 'livré avec l’appli') : '') + '</small></div>' +
        '<button class="vb rec' + (on ? ' on' : '') + '" data-rec="' + esc(x.id) + '" aria-label="' + (on ? 'Arrêter' : 'Enregistrer') + '">' + (on ? '■' : '●') + '</button>' +
        '<button class="vb" data-play="' + esc(x.id) + '"' + (has ? '' : ' disabled') + ' aria-label="Écouter">▶</button>' +
        '<button class="vb" data-del="' + esc(x.id) + '"' + (here ? '' : ' disabled') + ' aria-label="Supprimer">✕</button></div>' }).join('')).join('') +
    '<p class="note" id="vNote">' + esc(noteTxt) + '</p>' +
    '<div class="vexp"><button class="btn" id="vShare">Envoyer les enregistrements</button><button class="btn" id="vZip">Télécharger le .zip</button></div>' +
    (nLocal ? '<p style="margin:10px 0 0"><button class="btn danger' + (clearArm ? ' sure' : '') + '" id="vClear">' + (clearArm ? 'Confirmer : effacer les ' + nLocal + ' enregistrements de ce téléphone ?' : 'Utiliser les sons livrés avec l’appli (effacer ceux de ce téléphone)') + '</button></p>' : '') +
    '<p class="note">Le fichier .zip contient un fichier audio par son et un index.json. Ajouté au dossier <code>audio/</code> du dépôt, il fait parler l’appli avec ta voix sur tous les téléphones.</p></div>';
}
PARENT_HOOKS.push(drawStudio);
$('parExtra').addEventListener('change', e => { if (e.target.id === 'vCheers') { S.set.cheers = e.target.checked; save(); refreshREC(); drawStudio() } });
$('parExtra').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.rec) record(b.dataset.rec);
  else if (b.dataset.play) { stopSay(); playUrl(urlOf(b.dataset.play)) }
  else if (b.dataset.del) { const id = b.dataset.del; delete LOCAL[id]; VDB.del(id).then(() => { refreshREC(); drawStudio() }) }
  else if (b.id === 'vZip') exportZip(false);
  else if (b.id === 'vShare') exportZip(true);
  else if (b.id === 'vClear') { if (!clearArm) { clearArm = true; return drawStudio() } clearArm = false;
    Promise.all(Object.keys(LOCAL).map(id => VDB.del(id))).then(() => { LOCAL = {}; refreshREC(); studioNote('Les enregistrements de ce téléphone sont effacés : l’appli utilise ceux livrés avec elle.'); drawStudio() }) }
});
