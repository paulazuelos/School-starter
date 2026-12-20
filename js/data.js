/* Données de Petite école : lexique illustré, lettres, nombres, autocollants.

   Lexique : [MOT, emoji, phonèmes, niveau de fréquence (1 très courant, 3 rare), options]
   Phonèmes : syllabes orales séparées par « | », phonèmes par « . »
     voyelles : a i o u é è e(e muet prononcé) eu ou on an in
     consonnes : p b t d k g f v s z ch j l r m n gn y(ill) w(oi)
   Option « ~ » : nombre de syllabes discutable à l'oral (ex. « pomme », « vache »),
   ces mots ne servent pas pour compter les syllabes. Option « r » : mot régulier
   (une lettre par son), utilisable pour écrire seul. */
const LEX_RAW = [
 ['PAPA','👨','p.a|p.a',1,'r'],['MAMAN','👩','m.a|m.an',1],['PAPI','👴','p.a|p.i',1,'r'],['MAMIE','👵','m.a|m.i',1],
 ['BÉBÉ','👶','b.é|b.é',1,'r'],['CHAT','🐱','ch.a',1],['CHIEN','🐶','ch.y.in',1],['LUNE','🌙','l.u.n',1,'~'],
 ['VÉLO','🚲','v.é|l.o',1,'r'],['MOTO','🏍️','m.o|t.o',1,'r'],['MAISON','🏠','m.è|z.on',1],['SOLEIL','☀️','s.o|l.è.y',1],
 ['LAPIN','🐰','l.a|p.in',1],['SOURIS','🐭','s.ou|r.i',2],['VACHE','🐮','v.a.ch',2,'~'],['COCHON','🐷','k.o|ch.on',2],
 ['POULE','🐔','p.ou.l',2,'~'],['CANARD','🦆','k.a|n.a.r',2],['MOUTON','🐑','m.ou|t.on',2],['CHEVAL','🐴','ch.e|v.a.l',2,'~'],
 ['OURS','🐻','ou.r.s',2],['ÉLÉPHANT','🐘','é|l.é|f.an',2],['ZÈBRE','🦓','z.è.b.r',3,'~'],['POISSON','🐟','p.w.a|s.on',1],
 ['BALEINE','🐳','b.a|l.è.n',2,'~'],['TORTUE','🐢','t.o.r|t.u',2],['ESCARGOT','🐌','è.s|k.a.r|g.o',2],['PAPILLON','🦋','p.a|p.i|y.on',2],
 ['ABEILLE','🐝','a|b.è.y',2,'~'],['SERPENT','🐍','s.è.r|p.an',2],['DAUPHIN','🐬','d.o|f.in',2],['PINGOUIN','🐧','p.in|g.w.in',3],
 ['HIBOU','🦉','i|b.ou',2],['RENARD','🦊','r.e|n.a.r',2],['LOUP','🐺','l.ou',2],['PANDA','🐼','p.an|d.a',2],
 ['KANGOUROU','🦘','k.an|g.ou|r.ou',3],['CHAMEAU','🐫','ch.a|m.o',3],['LAMA','🦙','l.a|m.a',3,'r'],['RAT','🐀','r.a',3],
 ['FOURMI','🐜','f.ou.r|m.i',3],['POMME','🍎','p.o.m',1,'~'],['BANANE','🍌','b.a|n.a.n',1,'~'],['CERISE','🍒','s.e|r.i.z',2,'~'],
 ['FRAISE','🍓','f.r.è.z',2,'~'],['RAISIN','🍇','r.è|z.in',2],['CITRON','🍋','s.i|t.r.on',2],['ORANGE','🍊','o|r.an.j',2,'~'],
 ['POIRE','🍐','p.w.a.r',2,'~'],['ANANAS','🍍','a|n.a|n.a.s',3,'r'],['KIWI','🥝','k.i|w.i',3,'r'],['TOMATE','🍅','t.o|m.a.t',2,'~'],
 ['CAROTTE','🥕','k.a|r.o.t',2,'~'],['PAIN','🍞','p.in',1],['GÂTEAU','🎂','g.a|t.o',1],['BONBON','🍬','b.on|b.on',1],
 ['FROMAGE','🧀','f.r.o|m.a.j',2,'~'],['LAIT','🥛','l.è',2],['ŒUF','🥚','eu.f',2],['GLACE','🍦','g.l.a.s',1,'~'],
 ['CHOCOLAT','🍫','ch.o|k.o|l.a',2],['CAFÉ','☕','k.a|f.é',3,'r'],['JUS','🧃','j.u',3],['RIZ','🍚','r.i',3],
 ['MIEL','🍯','m.y.è.l',3],['AUTO','🚗','o|t.o',2],['BUS','🚌','b.u.s',2,'r'],['BATEAU','⛵','b.a|t.o',1],
 ['TRAIN','🚂','t.r.in',1],['FUSÉE','🚀','f.u|z.é',2],['BALLON','⚽','b.a|l.on',1],['LIVRE','📖','l.i.v.r',1,'~'],
 ['CRAYON','✏️','k.r.è|y.on',2],['CADEAU','🎁','k.a|d.o',1],['ÉTOILE','⭐','é|t.w.a.l',1,'~'],['NUAGE','☁️','n.u|a.j',2,'~'],
 ['ARBRE','🌳','a.r.b.r',1,'~'],['FLEUR','🌸','f.l.eu.r',1],['SAPIN','🎄','s.a|p.in',2],['FEU','🔥','f.eu',2],
 ['ROBOT','🤖','r.o|b.o',2],['CLÉ','🔑','k.l.é',2],['LIT','🛏️','l.i',2],['CHAPEAU','🎩','ch.a|p.o',2],
 ['PIED','🦶','p.y.é',2],['MAIN','✋','m.in',1],['NEZ','👃','n.é',2],['DENT','🦷','d.an',2],
 ['CŒUR','❤️','k.eu.r',1],['TAMBOUR','🥁','t.an|b.ou.r',3],['MARTEAU','🔨','m.a.r|t.o',3],['PARAPLUIE','☂️','p.a|r.a|p.l.u.i',3],
 ['BOUGIE','🕯️','b.ou|j.i',3],['ROBE','👗','r.o.b',2,'~'],['SAC','👜','s.a.k',2,'r'],['SKI','🎿','s.k.i',3,'r'],
 ['ROI','🤴','r.w.a',2],['JUDO','🥋','j.u|d.o',3,'r'],['VOLCAN','🌋','v.o.l|k.an',3],['PANTALON','👖','p.an|t.a|l.on',2],
 ['DÉ','🎲','d.é',3,'r'],['OS','🦴','o.s',3,'r'],['FÉE','🧚','f.é',3],['NOUNOURS','🧸','n.ou|n.ou.r.s',2],
 ['RADIO','📻','r.a|d.i|o',3,'r'],['TÉLÉ','📺','t.é|l.é',2,'r'],
 ['HÉLICOPTÈRE','🚁','é|l.i|k.o.p|t.è.r',3],['ALLIGATOR','🐊','a|l.i|g.a|t.o.r',3],['ORDINATEUR','💻','o.r|d.i|n.a|t.eu.r',3],
 ['LÉZARD','🦎','l.é|z.a.r',3],['DINOSAURE','🦕','d.i|n.o|z.o.r',3,'~']
];
const LEX = LEX_RAW.map(([w, e, p, lv, o]) => {
  const syl = p.split('|').map(s => s.split('.'));
  return { w, e, syl, ph: syl.flat(), lv, amb: (o || '').includes('~'), reg: (o || '').includes('r') };
});
const VOW = new Set(['a','i','o','u','é','è','e','eu','ou','on','an','in']);
const rimeOf = x => { const s = x.syl[x.syl.length - 1]; let k = s.length - 1; while (k > 0 && !VOW.has(s[k])) k--; return s.slice(k).join('.') };
const sylKey = s => s.join('');
const byW = Object.fromEntries(LEX.map(x => [x.w, x]));

/* Les sons : ordre recommandé (voyelles, puis consonnes qui se prolongent, puis les autres).
   ex = mot exemple ; fb = ce que dit la voix du téléphone tant que la voix du parent n'est pas enregistrée ;
   lettre = lettre qui « chante » ce son (pour « La lettre qui chante »). */
const PHON = [
 {id:'a',fb:'ah',ex:'CHAT',lettre:'A',g:1},{id:'i',fb:'i',ex:'LIT',lettre:'I',g:1},{id:'o',fb:'oh',ex:'VÉLO',lettre:'O',g:1},
 {id:'u',fb:'u',ex:'JUS',lettre:'U',g:1},{id:'é',fb:'et',ex:'BÉBÉ',lettre:'É',g:2},{id:'ou',fb:'où',ex:'LOUP',g:2},
 {id:'on',fb:'on',ex:'BALLON',g:2},{id:'an',fb:'an',ex:'DENT',g:2},{id:'in',fb:'in',ex:'LAPIN',g:2},
 {id:'f',fb:'fe',ex:'FEU',lettre:'F',g:3},{id:'v',fb:'ve',ex:'VÉLO',lettre:'V',g:3},{id:'s',fb:'se',ex:'SAC',lettre:'S',g:3},
 {id:'z',fb:'ze',ex:'ZÈBRE',lettre:'Z',g:3},{id:'ch',fb:'che',ex:'CHAT',g:3},{id:'j',fb:'je',ex:'JUS',lettre:'J',g:3},
 {id:'l',fb:'le',ex:'LUNE',lettre:'L',g:4},{id:'r',fb:'re',ex:'RAT',lettre:'R',g:4},
 {id:'m',fb:'me',ex:'MAMAN',lettre:'M',g:5},{id:'n',fb:'ne',ex:'NEZ',lettre:'N',g:5},
 {id:'p',fb:'pe',ex:'PAPA',lettre:'P',g:6},{id:'b',fb:'be',ex:'BÉBÉ',lettre:'B',g:6},{id:'t',fb:'te',ex:'TÉLÉ',lettre:'T',g:6},
 {id:'d',fb:'de',ex:'DÉ',lettre:'D',g:6},{id:'k',fb:'que',ex:'CAFÉ',lettre:'K',g:6},{id:'g',fb:'gue',ex:'GÂTEAU',g:6},
 {id:'w',fb:'ou',ex:'KIWI'},{id:'y',fb:'ye',ex:'CRAYON'},{id:'è',fb:'ai',ex:'LAIT'},{id:'eu',fb:'eux',ex:'FEU'}
];
const PH = Object.fromEntries(PHON.map(p => [p.id, p]));

/* Noms des lettres, écrits comme dans le dictionnaire (« elle », « emme », « effe »…) ; E s'écrit « eux » (pronom, toujours lu « eu »),
   car « eu » (participe de avoir) se lit « u » et « euh » est mal rendu ;
   Q reste la lettre seule : aucun mot ne s'écrit avec ce son, et la voix sait nommer une lettre isolée.
   la voix du téléphone lit ces mots d'un trait, alors qu'elle épelle des graphies inventées comme « èle ». */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LNAME = {A:'a',B:'bé',C:'cé',D:'dé',E:'eux',F:'effe',G:'gé',H:'hache',I:'i',J:'ji',K:'ka',L:'elle',M:'emme',N:'enne',O:'oh',P:'pé',Q:'Q',R:'erre',S:'esse',T:'té',U:'u',V:'vé',W:'double vé',X:'ixe',Y:'i grec',Z:'zède',
  'É':'e accent aigu','È':'e accent grave','Ê':'e accent circonflexe','-':'tiret'};
const LOOKALIKE = [['E','F'],['M','N'],['O','Q','C','G'],['P','R','B'],['V','W','Y'],['I','L','T'],['K','X'],['U','V'],['H','N']];
const LOW_LOOK = [['b','d','p','q'],['n','u','h'],['m','w','n'],['i','l','j'],['a','o','e']];

/* Objets à compter (pluriel pour les consignes) */
const COUNT = [
 {e:'🍎',n:'pommes',s:'une pomme'},{e:'⭐',n:'étoiles',s:'une étoile'},{e:'🎈',n:'ballons',s:'un ballon'},{e:'🐟',n:'poissons',s:'un poisson'},
 {e:'🌸',n:'fleurs',s:'une fleur'},{e:'🚗',n:'voitures',s:'une voiture'},{e:'❤️',n:'cœurs',s:'un cœur'},{e:'🦋',n:'papillons',s:'un papillon'},
 {e:'🦆',n:'canards',s:'un canard'},{e:'🍓',n:'fraises',s:'une fraise'},{e:'🐞',n:'coccinelles',s:'une coccinelle'},{e:'🧁',n:'gâteaux',s:'un gâteau'}
];

/* Album d'autocollants : un nouvel autocollant à chaque série terminée */
const STICKERS = [
 ['🦁','un lion'],['🐯','un tigre'],['🐼','un panda'],['🦊','un renard'],['🐸','une grenouille'],['🐙','une pieuvre'],
 ['🦄','une licorne'],['🐬','un dauphin'],['🦋','un papillon'],['🐢','une tortue'],['🦒','une girafe'],['🐘','un éléphant'],
 ['🦉','un hibou'],['🐧','un pingouin'],['🐨','un koala'],['🐰','un lapin'],['🐱','un chat'],['🐶','un chien'],
 ['🐻','un ours'],['🐷','un cochon'],['🦓','un zèbre'],['🦜','un perroquet'],['🐳','une baleine'],['🦀','un crabe'],
 ['🐝','une abeille'],['🐞','une coccinelle'],['🦔','un hérisson'],['🐿️','un écureuil'],['🦩','un flamant rose'],['🦕','un dinosaure'],
 ['🚀','une fusée'],['🌈','un arc-en-ciel'],['🎈','un ballon'],['🍦','une glace'],['🌻','un tournesol'],['🍓','une fraise'],
 ['🚂','un train'],['⭐','une étoile'],['🎠','un manège'],['🏰','un château']
];

/* Autocollants dorés : un par journée où les 3 défis du jour sont relevés */
const GOLD = [
 ['🏆','une coupe'],['🥇','une médaille d’or'],['👑','une couronne'],['💎','un diamant'],['🌟','une étoile brillante'],['🎖️','une décoration'],
 ['🐉','un dragon'],['🦚','un paon'],['🐠','un poisson tropical'],['🌞','un soleil'],['🍯','un pot de miel'],['🎺','une trompette']
];

const NUMW = ['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf','vingt','vingt et un','vingt-deux','vingt-trois','vingt-quatre','vingt-cinq','vingt-six','vingt-sept','vingt-huit','vingt-neuf','trente'];
