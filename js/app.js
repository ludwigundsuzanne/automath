// TageUp : accueil, séance du jour, chapitres, fiches et progrès.
(() => {
  'use strict';
  const G = window.AMGen;
  const F = window.AMFiches || { FICHE2: {}, recallCards: () => [] };
  const $ = id => document.getElementById(id);
  const KEY = 'automath.v2';
  const EXAM = new Date(2026, 11, 4);
  const DEFI_SEC = 80;
  const LET = 'ABCDE';

  const SVG = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    x: SVG('<path d="M6 6l12 12M18 6L6 18"/>'),
    check: SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    chev: SVG('<path d="M9 5l7 7-7 7"/>').replace('<svg ', '<svg class="chev" '),
    down: SVG('<path d="M6 9l6 6 6-6"/>'),
    back: SVG('<path d="M15 5l-7 7 7 7"/>'),
    flame: '<svg viewBox="0 0 24 24" class="flame" aria-hidden="true"><path d="M12.6 1.8c.6 3.4 4.9 5.6 4.9 11.2a5.5 5.5 0 0 1-11 0c0-2.4 1.1-4.2 2.4-5.4.1 1.9.9 3.2 2.2 3.4-.3-3.4.1-6.4 1.5-9.2z"/></svg>',
  };

  // ---------- Dates ----------
  const fmtKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayKey = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return fmtKey(d); };
  const daysUntil = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((EXAM - t) / 864e5); };
  const fmtS = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' s';
  const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;

  // ---------- État (stocké sur l'appareil) ----------
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const S = Object.assign({ stats: {}, chaps: {}, auto: {}, cards: [], streak: null, session: null, prac: null, history: {}, lastNotion: null, total: 0, errs: [] }, load(KEY) || {});
  if (!Array.isArray(S.errs)) S.errs = [];
  S.prefs = Object.assign({ len: 20, chrono: false }, S.prefs);
  for (const k of ['read', 'recall', 'valid']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
  if (!Array.isArray(S.exams)) S.exams = [];
  S.sprints = Object.assign({ best: 0, hist: [] }, S.sprints);
  if (!S.streak) {
    // reprend la série de jours de l'ancienne version (objectif de 30 réponses rapides)
    const old = (load('carres.v1') || {}).streak;
    S.streak = old && old.count ? { count: old.count, last: old.last, best: old.best || old.count } : { count: 0, last: '', best: 0 };
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  // ---------- Le TAGE MAGE : 3 aptitudes, 6 sous-épreuves, puis des chapitres et des notions ----------
  // Navigation : Épreuves (la carte des 6) → une sous-épreuve (ses chapitres) → un chapitre (fiche, notions) → l'exercice.
  // Aujourd'hui et Progrès regardent toutes les sous-épreuves à la fois ; il n'y a plus de « mode » caché.
  // Ajouter une sous-épreuve : ses chapitres et générateurs (comme rais.js, chapitres marqués ep: 'id'), ses fiches, puis compléter son entrée ici.
  //  note : '60' = note sur 60 ; 'pct' = maîtrise en % (une partie seulement du sous-test est couverte)
  //  warm : échauffement au pavé numérique ; exam : épreuve blanche ; defi : secondes par question au défi chrono
  //  weight : part de la sous-épreuve quand la séance du jour choisit entre plusieurs
  const DIMS = [
    { id: 'verbal', name: 'Aptitudes verbales', subs: ['comp', 'expr'] },
    { id: 'calcul', name: 'Aptitudes calculatoires', subs: ['calc', 'cm'] },
    { id: 'logic', name: 'Raisonnement logique', subs: ['rais', 'log'] },
  ];
  const EPREUVES = {
    comp: { num: 1, name: 'Compréhension de textes', short: 'Compréhension', desc: 'Lire vite un texte et répondre à ses questions' },
    calc: { num: 2, name: 'Calcul', short: 'Calcul', desc: 'Problèmes de calcul, sans calculatrice', note: '60', warm: true, weight: 1,
      exam: { n: 15, min: 20, lv: [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3], what: '15 questions · 20 min · comme le jour J' }, defi: DEFI_SEC,
      intro: 'Pour chaque chapitre : lis la fiche, récite les formules, puis valide-le.',
      order: ['pct', 'eq', 'moy', 'frac', 'vit', 'trav', 'conv', 'salut', 'geo', 'proba', 'int', 'pui'] },
    rais: { num: 3, name: 'Raisonnement et argumentation', short: 'Raisonnement', desc: 'Énigmes de logique, puis arguments de textes',
      scope: 'Les énigmes : 3 à 5 questions sur 15, à faire en premier. L\'argumentation arrive bientôt.', note: 'pct', warm: false, weight: 0.6,
      exam: { n: 5, min: 8, lv: [1, 2, 2, 3, 3], what: '5 énigmes · 8 min · le temps qu\'elles prennent le jour J' }, defi: 100,
      intro: 'Pour chaque chapitre : la fiche, les réflexes à réciter, puis la validation.',
      order: ['lof', 'ment', 'coup', 'ordre', 'cal', 'fam', 'plac', 'opti', 'tab', 'mots'] },
    cm: { num: 4, name: 'Conditions minimales', short: 'Conditions min.', desc: 'Savoir si les informations suffisent pour répondre' },
    expr: { num: 5, name: 'Expression', short: 'Expression', desc: 'Grammaire, vocabulaire et sens des phrases' },
    log: { num: 6, name: 'Logique', short: 'Logique', desc: 'Suites de nombres, de lettres et de figures' },
  };
  const isOpen = id => !!(EPREUVES[id] && EPREUVES[id].exam) && G.CHAPTERS.some(c => c.ep === id && c.ready);
  const OPEN = Object.keys(EPREUVES).filter(isOpen); // sous-épreuves déjà dans l'appli
  const dimOf = id => DIMS.find(d => d.subs.includes(id));
  // sous-épreuve ouverte en dernier (sa page, un de ses chapitres, son épreuve blanche)
  const EP = () => (OPEN.includes(S.prefs.ep) ? S.prefs.ep : OPEN[0]);
  const CFG = (ep = EP()) => EPREUVES[ep];
  const RAIS = (ep = EP()) => CFG(ep).note === 'pct';
  const inEp = c => c.ep === EP();
  const typeEp = t => { const c = G.TYPES[t] && G.CHAPTERS.find(x => x.id === G.TYPES[t].chap); return c ? c.ep : null; };
  // une épreuve blanche en cours par sous-épreuve
  if (!S.examBy || typeof S.examBy !== 'object') S.examBy = {};
  if (S.exam && (S.exam.ep || 'calc') !== EP()) { S.examBy[S.exam.ep || 'calc'] = S.exam; S.exam = S.examBy[EP()] || null; }
  function setEp(e) {
    if (e === EP() || !OPEN.includes(e)) return;
    S.examBy[EP()] = S.exam; S.prefs.ep = e; S.exam = S.examBy[e] || null; save();
  }
  // la séance du jour est désormais commune : on reprend celle commencée aujourd'hui, quelle que soit l'ancienne épreuve
  if (S.sessions && typeof S.sessions === 'object') {
    const live = x => x && x.date === dayKey() && !x.done;
    if (!live(S.session)) { const found = Object.values(S.sessions).find(live); if (found) S.session = found; }
    delete S.sessions;
  }
  const doneToday = () => S.streak.last === dayKey();
  // la note : sur 60 pour une sous-épreuve complète, en % de maîtrise sinon
  const estTxt = (v, ep = EP()) => (RAIS(ep) ? `${Math.round(v / 60 * 100)} %` : `${v}/60`);
  const defiSec = () => CFG().defi;

  // ---------- Le mage : la mascotte de TageUp ----------
  // 8 expressions fournies par la charte (img/mage/) et leur version animée (img/mage/anim/). La silhouette ne change jamais.
  // Une animation se joue une seule fois (la durée d'un cycle), puis le mage reprend son expression fixe : jamais de mouvement permanent.
  // Le mage n'apparaît jamais pendant une question ni pendant une épreuve blanche : seulement à l'accueil, après une réponse, dans les bilans.
  const MAGE = { // état : [expression fixe, version animée, durée d'un cycle en ms]
    attente: ['neutre', 'attente', 4000], bravo: ['content', 'bravo', 1800], concentre: ['concentre', 'concentre', 2400], oups: ['oups', 'oups', 1400],
    objectif: ['regard-haut', 'objectif', 3000], clin: ['clin-oeil', 'clin', 3200], reflexion: ['reflexion', 'reflexion', 4000], pause: ['endormi', 'pause', 3600],
    content: ['content', null, 0],
  };
  const calmMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  function mage(state, size = 56, anim = false) {
    const [still, moving, ms] = MAGE[state] || MAGE.attente, calm = `img/mage/mage-${still}.svg`;
    const play = anim && moving && !calmMotion();
    return `<img class="mage" src="${play ? `img/mage/anim/mage-${moving}.svg` : calm}" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px"${play ? ` data-calm="${calm}" data-ms="${ms}"` : ''}>`;
  }
  // chaque mage animé qui arrive à l'écran reprend son expression fixe à la fin de son cycle
  new MutationObserver(() => document.querySelectorAll('img.mage[data-ms]').forEach(img => {
    const ms = +img.dataset.ms; img.removeAttribute('data-ms');
    setTimeout(() => { img.src = img.dataset.calm; }, ms);
  })).observe(document.body, { childList: true, subtree: true });
  // une petite bulle : le mage et une phrase courte, à la façon d'un coach
  const mageSays = (state, text, anim = false, size = 44) => `<div class="mage-says">${mage(state, size, anim)}<p>${text}</p></div>`;
  // choisit une phrase dans une liste, la même toute la journée (pas de répétition agaçante à chaque écran)
  const pickDay = (list, salt = '') => { let h = 0; for (const ch of dayKey() + salt) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return list[h % list.length]; };

  // ---------- Expérience et niveaux : reliés aux vrais événements de l'appli ----------
  // +10 par bonne réponse (+5 si dans le temps visé), +2 par erreur (l'effort compte), +2 par automatisme juste,
  // +40 par notion maîtrisée, +100 par chapitre validé, +30 par séance du jour terminée, +30 par épreuve blanche.
  // Niveau n atteint à 50 × n × (n − 1) XP : 100, 300, 600, 1 000…
  const XP_RULES = [['Bonne réponse', '+10', 'dans le temps visé : +15'], ['Erreur', '+2', 'l\'effort compte aussi'], ['Automatisme juste', '+2', ''],
    ['Notion maîtrisée', '+40', ''], ['Chapitre validé', '+100', ''], ['Séance du jour terminée', '+30', ''], ['Épreuve blanche terminée', '+30', '']];
  if (!S.xp || typeof S.xp !== 'object') {
    // première ouverture : on reprend l'historique réel déjà enregistré (réponses gardées, notions maîtrisées, chapitres validés, épreuves)
    let x = 0;
    for (const h of Object.values(S.stats || {})) for (const r of h) x += r[0] ? 10 : 2;
    for (const au of Object.values(S.auto || {})) x += 2 * (au.ok || 0);
    x += 40 * Object.values(S.sr || {}).filter(s => s.mAt).length + 100 * Object.keys(S.valid || {}).length + 30 * (S.exams || []).length;
    S.xp = { total: x, day: dayKey(), today: 0, seenLv: 0 };
  }
  const lvOf = x => { let n = 1; while (50 * (n + 1) * n <= x) n++; return n; };
  const lvFloor = n => 50 * n * (n - 1);
  if (!S.xp.seenLv) S.xp.seenLv = lvOf(S.xp.total);
  function gainXP(n) {
    if (S.xp.day !== dayKey()) { S.xp.day = dayKey(); S.xp.today = 0; }
    S.xp.total += n; S.xp.today += n;
  }
  const xpToday = () => (S.xp.day === dayKey() ? S.xp.today : 0);
  function levelBar(big) {
    const x = S.xp.total, n = lvOf(x), lo = lvFloor(n), hi = lvFloor(n + 1);
    return `<div class="lv${big ? ' big' : ''}"><div class="lv-h"><b>Niveau ${n}</b><span>${(x - lo).toLocaleString('fr-FR')} / ${(hi - lo).toLocaleString('fr-FR')} XP</span></div>
      <div class="lv-bar" role="progressbar" aria-label="Progression vers le niveau ${n + 1}" aria-valuemin="0" aria-valuemax="${hi - lo}" aria-valuenow="${x - lo}"><i style="width:${Math.round(100 * (x - lo) / (hi - lo))}%"></i></div></div>`;
  }

  // ---------- Les marches : une progression en 6 marches, comme le chapeau du logo ----------
  // v sur 60 ; goal : la marche de l'objectif (36 → 4e marche)
  const marches = (v, goal, big) => `<div class="marches${big ? ' big' : ''}" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => {
    const f = Math.max(0, Math.min(1, (v - i * 10) / 10));
    return `<i class="${goal === i ? 'goal' : ''}" style="height:${40 + i * 12}%"><b style="height:${Math.round(f * 100)}%"></b></i>`;
  }).join('')}</div>`;
  const stepsDone = v => Math.floor(v / 10);
  // ---------- Maîtrise et note estimée ----------
  // une réponse vaut 1 si juste en moins de 90 s, 0,6 si juste mais lente, 0 si fausse
  const pts = r => (r[0] ? (r[1] <= 90 ? 1 : 0.6) : 0);
  const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const typeMastery = t => { const h = S.stats[t]; return h && h.length ? avg(h.slice(-6).map(pts)) : null; };
  const chapMastery = c => { const h = S.chaps[c]; return h && h.length >= 5 ? avg(h.slice(-15).map(pts)) : null; };
  const chapCount = c => (S.chaps[c] || []).length;
  // au TAGE MAGE on répond toujours : ce qu'on ne sait pas faire rapporte encore 1 chance sur 5
  function estimate(ep = EP()) {
    let s = 0;
    const cs = G.CHAPTERS.filter(c => c.ep === ep), tw = cs.reduce((x, c) => x + c.w, 0) || 1;
    for (const c of cs) { const m = chapMastery(c.id); s += c.w * (m === null ? 0.2 : m + (1 - m) * 0.2); }
    return Math.round(60 * s / (RAIS(ep) ? tw : 1));
  }
  const estAll = () => Object.fromEntries(OPEN.map(e => [e, estimate(e)]));
  const evaluated = () => G.CHAPTERS.filter(c => inEp(c) && chapMastery(c.id) !== null).length;

  function recordQ(q, ok, ms, cause) {
    const r = [ok ? 1 : 0, Math.round(ms / 1000)];
    for (const [o, k] of [[S.stats, q.type], [S.chaps, q.chap]]) { (o[k] ||= []).push(r); if (o[k].length > 40) o[k].shift(); }
    S.total++;
    if (!ok) { S.errs.push([dayKey(), q.type, cause || '?']); if (S.errs.length > 200) S.errs.shift(); }
    gainXP(ok ? (r[1] <= target(q.type) ? 15 : 10) : 2);
    const mastered = srUpdate(q.type, ok, r[1]);
    if (mastered) gainXP(40);
    return mastered;
  }

  // ---------- Répétition espacée par notion ----------
  // Chaque notion (type de question) a un niveau 0-5 et une date de prochaine révision.
  //  ratée → niveau baisse (d'un cran si elle était acquise, sinon à 0), revue demain et 3 questions plus tard ;
  //  juste mais lente → revue demain ; juste et rapide → l'écart s'allonge : 1, 3, 7, 14 puis 30 jours.
  //  Le niveau ne monte qu'une fois par jour : c'est la régularité sur plusieurs jours qui fait la maîtrise.
  const SR_DAYS = [1, 1, 3, 7, 14, 30];
  const TARGET = { 1: 45, 2: 70, 3: 90 }; // temps visé (s) selon la difficulté propre de la notion
  const target = type => TARGET[(G.TYPES[type] || {}).lvl || 2];
  function srUpdate(type, ok, sec) {
    const s = (S.sr[type] ||= { box: 0, due: dayKey(), n: 0 });
    const before = s.box;
    s.n++; s.last = dayKey();
    if (!ok) { s.box = s.box >= 3 ? s.box - 1 : 0; s.due = dayKey(1); }
    else if (sec > target(type)) { s.box = Math.max(1, s.box); s.due = dayKey(1); }
    else {
      if (s.up !== dayKey()) { s.box = Math.min(5, s.box + 1); s.up = dayKey(); }
      s.due = dayKey(SR_DAYS[s.box]);
    }
    const mastered = s.box >= 4 && before < 4 && !s.mAt;
    if (mastered) s.mAt = dayKey();
    return mastered;
  }
  const NOTION_STATUS = b => (b === undefined ? ['new', 'Nouvelle'] : b <= 1 ? ['weak', 'À revoir'] : b <= 3 ? ['mid', 'En cours'] : b === 4 ? ['good', 'Maîtrisée'] : ['top', 'Acquise']);
  const dueNotions = (o = 0, all = false) => Object.entries(S.sr).filter(([t, s]) => G.TYPES[t] && OPEN.includes(typeEp(t)) && (all || typeEp(t) === EP()) && s.due <= dayKey(o))
    .sort(([, a], [, b]) => a.box - b.box || (a.due < b.due ? -1 : 1)).map(([t]) => t);
  // difficulté proposée : on commence facile, on monte avec la maîtrise
  const diffFor = type => { const b = (S.sr[type] || { box: 0 }).box; return b <= 1 ? 1 : b <= 3 ? 2 : 3; };

  // Reprise des données des versions précédentes (statistiques et révisions), sans rien effacer
  function migrate() {
    if (S.sr) return;
    S.sr = {};
    for (const [type, h] of Object.entries(S.stats || {})) {
      if (!G.TYPES[type]) continue;
      let box = 0;
      for (const [ok, sec] of h.slice(-8)) box = !ok ? (box >= 3 ? box - 1 : 0) : sec > target(type) ? Math.max(1, box) : Math.min(3, box + 1);
      const card = (S.cards || []).find(c => c.type === type);
      S.sr[type] = { box, n: h.length, last: dayKey(), due: card ? card.due : box <= 1 ? dayKey() : dayKey(SR_DAYS[box]) };
    }
  }
  function recordAuto(cat, ok, ms) {
    const a = (S.auto[cat] ||= { box: -1, n: 0, ok: 0 });
    a.n++;
    if (ok) { a.ok++; gainXP(2); a.box = ms < G.AUTO[cat].fast ? Math.min(5, Math.max(1, a.box + 1)) : Math.max(1, a.box >= 3 ? a.box - 1 : a.box); }
    else a.box = 0;
  }

  // ---------- Choix des questions ----------
  const ready = () => G.CHAPTERS.filter(c => c.ready && inEp(c));
  const readyAll = () => G.CHAPTERS.filter(c => c.ready && OPEN.includes(c.ep));
  const epW = c => EPREUVES[c.ep].weight || 1;
  // code couleur : une couleur par famille de chapitres (couleurs dans app.css, [data-fam])
  const FAMS = { arg: ['Pourcentages et argent', ['pct', 'int']], nb: ['Nombres', ['frac', 'pui', 'ent']], pb: ['Problèmes', ['eq', 'moy', 'salut']],
    tps: ['Temps et vitesses', ['vit', 'trav', 'conv']], geo: ['Géométrie', ['geo']], alea: ['Probabilités', ['proba']],
    'r-log': ['Logique', ['lof', 'ment', 'coup']], 'r-ord': ['Ordre et placements', ['ordre', 'plac']], 'r-cal': ['Dates et dénombrement', ['cal', 'opti', 'tab']],
    'r-fam': ['Familles', ['fam']], 'r-mot': ['Mots', ['mots']] };
  const famOf = id => Object.keys(FAMS).find(k => FAMS[k][1].includes(id)) || 'pb';
  const fam = id => ` data-fam="${famOf(id)}"`;
  const famName = id => FAMS[famOf(id)][0];
  const chapOf = id => G.CHAPTERS.find(c => c.id === id);
  function wpick(items, w) { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < items.length; i++) if ((r -= w[i]) <= 0) return items[i]; return items[items.length - 1]; }
  const recentErrors = (type, n = 3) => (S.stats[type] || []).slice(-n).filter(r => !r[0]).length;
  // Poids d'une notion : faible maîtrise, erreurs récentes et révision en retard la font remonter.
  // En apprentissage, les notions difficiles n'arrivent qu'une fois le chapitre un peu maîtrisé ; le défi chrono, lui, mélange tout.
  function pickType(chap, prev, exam = false) {
    const all = G.typesOf(chap), pool = all.length > 1 ? all.filter(t => t !== prev) : all, cm = chapMastery(chap);
    return wpick(pool, pool.map(t => {
      const s = S.sr[t], m = typeMastery(t), lvl = G.TYPES[t].lvl;
      let w = m === null ? 1.2 : Math.max(0.25, 1.1 - m) + 0.3 * recentErrors(t) + (s && s.due <= dayKey() ? 0.4 : 0);
      if (!exam && lvl === 2 && cm === null && chapCount(chap) < 3) w *= 0.5;
      if (!exam && lvl === 3 && (cm === null || cm < 0.4)) w *= 0.2;
      return w;
    }));
  }
  const genFor = t => G.gen(t, diffFor(t));
  function series(chap, n) { const out = []; let prev = null; for (let i = 0; i < n; i++) { const t = pickType(chap, prev); prev = t; out.push(genFor(t)); } return out; }
  function mixed(n, cs = ready()) {
    const out = []; let prev = null;
    for (let i = 0; i < n; i++) {
      const pool = cs.length > 1 ? cs.filter(c => c.id !== prev) : cs;
      const c = wpick(pool, pool.map(c => c.w * epW(c) * (1.15 - (chapMastery(c.id) ?? 0.3))));
      prev = c.id; const t = pickType(c.id, null, true); out.push(G.gen(t, Math.max(2, diffFor(t))));
    }
    return out;
  }

  // ---------- Tes 3 priorités du moment ----------
  function priorities(cs = readyAll()) {
    const cands = [];
    for (const c of cs) for (const t of G.typesOf(c.id)) {
      const s = S.sr[t], h = S.stats[t] || [];
      if (!s || !h.length) { cands.push({ t, c, score: c.w * epW(c) * 0.45 + (G.TYPES[t].lvl === 1 ? 0.01 : 0), why: 'Jamais travaillée' }); continue; }
      const m = typeMastery(t) ?? 0, err = recentErrors(t), due = s.due <= dayKey();
      if (s.box >= 4 && !due && !err) continue;
      const late = due ? Math.round((new Date() - new Date(s.due)) / 864e5) : 0;
      const why = err ? (h.length === 1 ? 'Ratée la dernière fois' : `${plural(err, 'erreur')} sur tes ${Math.min(3, h.length)} dernières réponses`) : due ? (late > 0 ? `À réviser depuis ${plural(late, 'jour')}` : 'À réviser aujourd\'hui')
        : avg(h.slice(-3).map(r => r[1])) > target(t) ? `Trop lente : ${Math.round(avg(h.slice(-3).map(r => r[1])))} s en moyenne, objectif ${target(t)} s` : `Maîtrise ${Math.round(m * 100)} %`;
      cands.push({ t, c, score: c.w * epW(c) * ((1 - m) + 0.35 * err + (due ? 0.3 : 0)), why });
    }
    cands.sort((a, b) => b.score - a.score);
    const out = [], used = new Set();
    for (const x of cands) { if (out.length < 3 && !used.has(x.c.id)) { out.push(x); used.add(x.c.id); } }
    for (const x of cands) { if (out.length < 3 && !out.includes(x)) out.push(x); }
    return out;
  }
  // un chapitre jamais vu passe en priorité, dans cet ordre
  // un chapitre jamais vu passe en priorité : on alterne entre les sous-épreuves (1er calcul, 1er raisonnement, 2e calcul…)
  function chooseNotion() {
    const all = readyAll(), ids = all.map(c => c.id), orders = OPEN.map(e => EPREUVES[e].order), order = [];
    for (let i = 0; i < Math.max(...orders.map(o => o.length)); i++) orders.forEach(o => { if (o[i]) order.push(o[i]); });
    const unseen = order.filter(id => ids.includes(id) && chapCount(id) === 0);
    if (unseen.length) return unseen[0];
    let best = null, bs = -1;
    for (const c of all) {
      if (c.id === S.lastNotion && ids.length > 1) continue;
      const s = c.w * epW(c) * (1.1 - (chapMastery(c.id) ?? 0.3)); if (s > bs) { bs = s; best = c.id; }
    }
    return best;
  }
  function warmItems(n) {
    const cats = Object.keys(G.AUTO), out = []; let prev = '';
    while (out.length < n) {
      const cat = wpick(cats, cats.map(c => { const b = (S.auto[c] || { box: -1 }).box; return b < 0 ? 4 : 6 - b; }));
      const q = G.AUTO[cat].f(); if (q.text === prev) continue;
      prev = q.text; out.push({ cat, text: q.text, a: q.a, tip: q.tip || G.AUTO[cat].tip });
    }
    return out;
  }

  // ---------- Séances ----------
  // nombre de questions par bloc selon la durée choisie (10, 20 ou 30 minutes)
  const LENS = { 10: { warm: 8, rev: 4, notion: 5, defi: 2 }, 20: { warm: 12, rev: 8, notion: 8, defi: 4 }, 30: { warm: 16, rev: 10, notion: 12, defi: 6 } };
  const lens = () => LENS[S.prefs.len] || LENS[20];
  function planBlocks() {
    const l = lens(), due = dueNotions(0, true).length, ch = chooseNotion();
    return [...(OPEN.some(e => EPREUVES[e].warm) ? [{ id: 'warm', title: 'Échauffement', n: l.warm }] : []), ...(due ? [{ id: 'rev', title: 'Révisions', n: Math.min(due, l.rev) }] : []),
      { id: 'notion', title: chapOf(ch).name, chap: ch, n: l.notion }, { id: 'defi', title: 'Défi chrono', n: l.defi }];
  }
  function newDaily(kind) {
    const blocks = planBlocks().map(p => {
      if (p.id === 'warm') return { ...p, items: warmItems(p.n) };
      if (p.id === 'rev') return { ...p, timed: chronoOn(), items: dueNotions(0, true).slice(0, p.n).map(genFor) };
      if (p.id === 'notion') return { ...p, intro: true, timed: chronoOn(), items: series(p.chap, p.n) };
      return { ...p, timed: 'defi', items: mixed(p.n, readyAll()) };
    });
    blocks.forEach(b => { b.i = 0; b.res = []; });
    return { date: dayKey(), kind, blocks, b: 0, startEst: estAll(), xp0: S.xp.total, done: false, mastered: [] };
  }
  // chrono par question (réglage) : le temps visé de la notion, 45, 70 ou 90 s selon sa difficulté
  const chronoOn = () => (S.prefs.chrono ? true : undefined);
  // défi chrono : le temps de la sous-épreuve de chaque question (80 s en calcul, 100 s pour une énigme)
  const limitOf = (blk, q) => (blk.timed === true ? target(q.type) : blk.timed === 'defi' ? EPREUVES[typeEp(q.type)].defi : blk.timed);
  const newPractice = ch => ({ date: dayKey(), kind: 'prac', b: 0, startEst: estAll(), xp0: S.xp.total, done: false, mastered: [],
    blocks: [{ id: 'prac', title: chapOf(ch).name, chap: ch, timed: chronoOn(), items: series(ch, 10), i: 0, res: [] }] });
  // validation d'un chapitre : 5 questions de plus en plus dures, chacune dans son temps ; 4 justes dans les temps pour valider
  function newValid(ch) {
    const items = []; let prev = null;
    for (const d of [1, 2, 2, 3, 3]) { const t = pickType(ch, prev, true); prev = t; items.push(G.gen(t, d)); }
    return { date: dayKey(), kind: 'prac', valid: ch, b: 0, startEst: estAll(), xp0: S.xp.total, done: false, mastered: [],
      blocks: [{ id: 'valid', title: `Validation · ${chapOf(ch).name}`, chap: ch, timed: true, items, i: 0, res: [] }] };
  }
  // entraînement ciblé sur une notion (depuis les priorités) : 6 questions de difficulté croissante
  const newFocus = t => ({ date: dayKey(), kind: 'prac', b: 0, startEst: estAll(), xp0: S.xp.total, done: false, mastered: [],
    blocks: [{ id: 'prac', title: G.TYPES[t].label, chap: G.TYPES[t].chap, timed: chronoOn(), items: [1, 1, 2, 2, 3, 3].map(d => G.gen(t, Math.max(d, diffFor(t) - 1))), i: 0, res: [] }] });

  // entraînement d'une sous-épreuve, ou de toutes à la fois : 10 questions tirées selon tes lacunes
  const newMix = (cs, title) => ({ date: dayKey(), kind: 'prac', b: 0, startEst: estAll(), xp0: S.xp.total, done: false, mastered: [],
    blocks: [{ id: 'prac', title, timed: chronoOn(), items: mixed(10, cs), i: 0, res: [] }] });

  const blockName = b => (b.id === 'notion' ? 'Notion du jour' : b.title);
  const nOf = b => (b.items ? b.items.length : b.n);
  const blockDesc = b => ({ warm: `${nOf(b)} calculs au pavé numérique`, rev: `${plural(nOf(b), 'notion')} à revoir aujourd'hui`,
    notion: `${b.title} : fiche, puis ${nOf(b)} questions`, defi: `${nOf(b)} questions mélangées, toutes sous-épreuves, chronométrées`, prac: `${nOf(b)} questions` })[b.id];
  const blockTime = b => `${Math.max(1, Math.round(({ warm: 15, rev: 70, notion: 75, defi: 85 }[b.id] || 60) * nOf(b) / 60 + (b.id === 'notion' ? 1 : 0)))} min`;

  // ---------- Navigation ----------
  window.AM = { view: 'home' };
  const SCREENS = ['home', 'chap', 'sub', 'chapter', 'refl', 'tips', 'mental', 'prog', 'fiche', 'run'];
  let runRef = null;
  const cur = () => S[runRef];
  function go(v, navAs) {
    if (AM.view === 'mental' && v !== 'mental' && window.AMmental) window.AMmental.stop();
    if (AM.view === 'run' && runRef === 'exam' && S.exam && !S.exam.done) { examLeave(S.exam); save(); }
    stopClock();
    AM.view = v;
    SCREENS.forEach(s => { $('scr-' + s).hidden = s !== v; });
    const focus = v === 'run' || v === 'mental'; // pas de barre d'onglets pendant les exercices
    $('hdr').hidden = focus;
    document.body.classList.toggle('focus', focus);
    const tab = navAs || ({ mental: 'refl', tips: 'refl', fiche: 'chap', chapter: 'chap', sub: 'chap' }[v] || v);
    document.querySelectorAll('.tabbar [data-go]').forEach(b => { if (b.dataset.go === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (v === 'home') renderHome(); else if (v === 'chap') renderChap(); else if (v === 'sub') renderSub(); else if (v === 'chapter') renderChapter(); else if (v === 'refl') renderRefl(); else if (v === 'tips') renderTipsScreen(); else if (v === 'prog') renderProg(); else if (v === 'run') renderRun();
    window.scrollTo(0, 0);
  }
  document.querySelector('.tabbar').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  $('m-back').onclick = () => go('refl');
  $('help-close').onclick = () => $('help').close();
  $('help').addEventListener('click', e => { if (e.target === $('help')) $('help').close(); });
  // petite vibration à la réponse (Android) : courte si juste, double si faux
  const buzz = ok => { try { if (navigator.vibrate) navigator.vibrate(ok ? 12 : [30, 50, 30]); } catch {} };
  const MARK = '<img class="mark" src="img/mascotte.png" alt="" width="40" height="40">';

  // ---------- Accueil ----------
  const streakNow = () => (S.streak.last === dayKey() || S.streak.last === dayKey(-1) ? S.streak.count : 0);
  function gauge(est) {
    return `${marches(est, 3, true)}<div class="marches-l"><span>${stepsDone(est)} marche${stepsDone(est) > 1 ? 's' : ''} sur 6</span><span>Objectif : 36 à 41, la 4e marche</span></div>`;
  }
  // une ligne par sous-épreuve : sa note (ou sa maîtrise) et ses marches ; on y entre d'un geste
  function subRow(e) {
    const v = estimate(e), E = EPREUVES[e], pct = RAIS(e);
    const what = pct ? `maîtrise ${estTxt(v, e)}` : `${v}/60 · ${v >= 36 ? 'objectif atteint' : `encore ${36 - v} points pour 36`}`;
    return `<button class="row-link eprow" data-sub="${e}"><span class="rl-k">${dimOf(e).name} · sous-test ${E.num}</span><span class="rl-t">${E.name}</span><span class="rl-s">${what}</span>${marches(v, pct ? null : 3)}${ICON.chev}</button>`;
  }
  // l'humeur du mage à l'accueil : [état, message, animé ?]
  let homeSeen = false;
  function homeMood() {
    const s = S.session, running = s && s.date === dayKey() && !s.done, k = streakNow(), d = daysUntil();
    const gap = S.streak.last ? Math.round((new Date(dayKey()) - new Date(S.streak.last)) / 864e5) : null;
    const len = S.prefs.len;
    if (doneToday()) return ['bravo', k > 1 ? `Séance faite : ${k} jours d'affilée. À demain !` : 'Séance faite. Ta série commence, à demain !', true];
    if (running) { const left = s.blocks.length - s.b; return ['objectif', `Encore ${left} bloc${left > 1 ? 's' : ''} pour finir ta séance.`, true]; }
    if (d === 0) return ['concentre', 'C\'est le jour J. Fais confiance à ton entraînement.', true];
    if (d === 1) return ['concentre', 'Demain, le TAGE MAGE : une séance légère de 10 min, puis repos.', true];
    if (gap !== null && gap >= 3) return ['pause', `${gap} jours sans séance. ${len} min pour repartir ?`, true];
    if (k >= 1) return ['attente', pickDay([`${len} min pour passer à ${k + 1} jours d'affilée.`, `Ta série : ${k} jour${k > 1 ? 's' : ''}. On continue ?`, `Prêt pour la marche suivante ? ${len} min suffisent.`], 'h'), true];
    return ['attente', pickDay([`${len} min aujourd'hui, et ta série démarre.`, 'Une séance par jour, marche après marche.'], 'h0'), true];
  }
  function renderHome() {
    if (S.session && S.session.date !== dayKey()) { S.session = null; save(); }
    const d = daysUntil(), k = streakNow(), doneToday_ = doneToday(), s = S.session, running = s && !s.done;
    const when = d > 1 ? `TAGE MAGE dans ${d} jours` : d === 1 ? 'TAGE MAGE demain' : d === 0 ? 'TAGE MAGE aujourd\'hui' : 'Prochain passage en mars';
    const hr = new Date().getHours(), hello = hr >= 18 || hr < 5 ? 'Bonsoir' : 'Bonjour';
    const plan = running ? s.blocks : planBlocks(), mood = homeMood();
    const steps = plan.map((b, i) => {
      const st = running ? (i < s.b ? 'done' : i === s.b ? 'cur' : '') : doneToday_ ? 'done' : '';
      return `<li class="${st}"><span class="ic">${st === 'done' ? ICON.check : ''}</span><span>${blockName(b)}${b.id === 'notion' ? `<small>${b.title}</small>` : ''}</span><span class="d">${blockTime(b)}</span></li>`;
    }).join('');
    let card;
    if (running) {
      card = `<div class="sess-h"><b>Séance du jour</b><span class="sub">En cours · bloc ${s.b + 1} sur ${s.blocks.length}</span></div>
        <ul class="steps" aria-label="Déroulé de la séance">${steps}</ul>
        <button class="go" id="h-go">Reprendre</button>`;
    } else if (doneToday_) {
      card = `<div class="done-row">${ICON.check}<div><b>Séance du jour terminée</b><p class="sub">Reviens demain pour garder ta série.</p></div></div>
        <button class="btn2 wide-btn" id="h-go">Faire une séance bonus</button>`;
    } else {
      card = `<div class="sess-h"><b>Séance du jour</b><span class="sub">Environ ${S.prefs.len} minutes · tu peux t'arrêter à tout moment</span></div>
        <div class="len" role="group" aria-label="Durée de la séance">${[10, 20, 30].map(m => `<button data-len="${m}" aria-pressed="${S.prefs.len === m}">${m} min</button>`).join('')}</div>
        <ul class="steps" aria-label="Déroulé de la séance">${steps}</ul>
        <button class="go" id="h-go">Commencer</button>`;
    }
    const p = priorities()[0];
    $('scr-home').innerHTML = `
      <div class="today-h">${mage(mood[0], 48, mood[2] && !homeSeen)}<div><p class="hello">${hello}</p><p class="sub">${when}</p></div>
        <button class="icon-btn help-btn" id="h-help" aria-label="Comment utiliser l'appli">?</button>
        <span class="chip-streak${k ? ' on' : ''}" title="Jours d'affilée" aria-label="${plural(k, 'jour')} d'affilée">${ICON.flame}${k}</span></div>
      <p class="coach">${mood[1]}</p>
      <section class="box sess">${card}</section>
      ${p ? `<button class="row-link"${fam(p.c.id)} data-focus="${p.t}"><span class="rl-k">Ta priorité · <span class="famt">${EPREUVES[p.c.ep].short}</span></span><span class="rl-t">${G.TYPES[p.t].label}</span><span class="rl-s">${p.c.name} · ${p.why}</span>${ICON.chev}</button>` : ''}
      <div class="eplist"><p class="eyebrow">Tes sous-épreuves</p>${OPEN.map(subRow).join('')}
        <button class="linkish" id="h-all">Voir les 6 sous-épreuves du TAGE MAGE</button></div>
      <button class="row-link lvrow" id="h-lv">${levelBar()}<span class="rl-s">${xpToday() ? `+${xpToday()} XP aujourd'hui` : 'Gagne de l\'XP à chaque question, même ratée'}</span>${ICON.chev}</button>`;
    homeSeen = true; // le mage ne s'anime qu'à la première arrivée sur l'accueil
    $('h-go').onclick = startDaily;
    $('h-all').onclick = () => go('chap');
    $('h-lv').onclick = () => { progView = 'all'; go('prog'); };
    $('scr-home').querySelectorAll('[data-sub]').forEach(b => { b.onclick = () => openSub(b.dataset.sub); });
    $('h-help').onclick = () => $('help').showModal();
    $('scr-home').querySelectorAll('[data-focus]').forEach(b => { b.onclick = () => startFocus(b.dataset.focus); });
    $('scr-home').querySelectorAll('[data-len]').forEach(b => { b.onclick = () => { S.prefs.len = +b.dataset.len; save(); renderHome(); }; });
  }
  function startFocus(t) { setEp(typeEp(t)); S.prac = { ...newFocus(t), from: AM.view === 'prog' ? 'prog' : AM.view === 'chapter' ? 'chapter' : 'home' }; save(); runRef = 'prac'; go('run'); }
  function startDaily() {
    const s = S.session;
    if (!(s && s.date === dayKey() && !s.done)) { S.session = newDaily(doneToday() ? 'bonus' : 'daily'); save(); }
    runRef = 'session'; go('run');
  }

  // ---------- Séance en cours ----------
  let clock = null, t0 = 0, numBuf = '', advanceTimer = null;
  function stopClock() { if (clock) { clearInterval(clock); clock = null; } if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; } }
  function quit() {
    stopClock();
    if (runRef === 'sprint') S.sprint = null; // un sprint interrompu ne compte pas
    go(runRef === 'prac' ? (S.prac && S.prac.from) || 'chap' : runRef === 'session' ? 'home' : runRef === 'exam' ? 'sub' : runRef === 'sprint' ? 'refl' : 'home');
  }

  function topBar(s, sub) {
    const blk = s.blocks[s.b];
    const segs = s.blocks.length > 1 ? `<div class="segs" aria-hidden="true">${s.blocks.map((b, i) => `<i class="${i < s.b ? 'done' : i === s.b ? 'cur' : ''}"></i>`).join('')}</div>` : '';
    return `<div class="run-top"><button class="icon-btn" id="r-quit" aria-label="Quitter la séance">${ICON.x}</button>
      <div class="run-title">${blockName(blk)}<small>${sub}</small></div><span class="clock" id="r-clock"></span></div>${segs}`;
  }
  const pbar = blk => `<div class="pbar"><div style="width:${blk.i / blk.items.length * 100}%"></div></div>`;
  const subOf = blk => { const r = blk.items.filter(x => x.retry).length; return `${blk.id === 'notion' ? blk.title + ' · ' : ''}${Math.min(blk.i + 1, blk.items.length)} sur ${blk.items.length}${r ? ` (dont ${r} de vérification)` : ''}`; };

  function renderRun() {
    stopClock();
    const s = cur(), el = $('scr-run');
    if (!s) { go('home'); return; }
    if (runRef === 'exam') { renderExam(el); const q = $('r-quit'); if (q) q.onclick = quit; return; }
    if (runRef === 'sprint') { renderSprint(el); const q = $('r-quit'); if (q) q.onclick = quit; return; }
    if (s.done) { renderBilan(s, el); return; }
    const blk = s.blocks[s.b];
    if (blk.intro && !blk.introDone) renderIntro(s, blk, el);
    else if (blk.i >= blk.items.length) renderBlockEnd(s, blk, el);
    else if (blk.id === 'warm') renderNum(s, blk, blk.items[blk.i], el);
    else renderQcm(s, blk, blk.items[blk.i], el);
    const q = $('r-quit'); if (q) q.onclick = quit;
  }

  function renderIntro(s, blk, el) {
    const c = chapOf(blk.chap);
    el.innerHTML = topBar(s, 'Fiche méthode') + `<div class="box fiche"><p class="eyebrow">Fiches ${c.fiches} de ton manuel</p><h2 class="t">${c.name}</h2>${F.FICHE2[c.id] ? essHtml(F.FICHE2[c.id]) : G.FICHES[c.id]}</div>
      <button class="big-btn" id="r-go">C'est parti : ${blk.items.length} questions</button>`;
    $('r-go').onclick = () => { blk.introDone = true; save(); renderRun(); };
  }

  function renderBlockEnd(s, blk, el) {
    const ok = blk.res.filter(r => r.ok).length, nb = s.blocks[s.b + 1];
    el.innerHTML = topBar(s, 'Bloc terminé') + `
      <div class="box center"><span class="big-check">${ICON.check}</span><h2 class="t">${blockName(blk)} terminé</h2><p class="sub">${ok} sur ${blk.res.length} justes</p></div>
      <div class="box"><p class="eyebrow">Ensuite · ${blockTime(nb)}</p><p class="next-name">${blockName(nb)}</p><p class="sub">${blockDesc(nb)}</p></div>
      <button class="big-btn" id="r-go">Continuer</button>
      <button class="ghost-btn wide-btn" id="r-pause">Faire une pause</button>`;
    const advance = () => { s.b++; save(); };
    $('r-go').onclick = () => { advance(); renderRun(); window.scrollTo(0, 0); };
    $('r-pause').onclick = () => { advance(); go('home'); };
  }

  // --- QCM ---
  // la question en haut, les réponses ancrées en bas (zone du pouce) ; après la réponse, un panneau de correction les remplace
  function renderQcm(s, blk, q, el) {
    const a = blk.answered;
    const head = topBar(s, subOf(blk)) + (blk.timed && !a ? '<div class="pbar timer" id="r-timer"><div style="width:100%"></div></div>' : pbar(blk));
    const qbox = `<div class="box qbox"${fam(q.chap)}><span class="qchip">${EPREUVES[chapOf(q.chap).ep].short}${blk.chap === q.chap ? '' : ` · ${chapOf(q.chap).name}`}${a ? ` · ${G.TYPES[q.type].label}` : ''}</span>${q.retry ? '<span class="retry-chip">Question de vérification</span>' : ''}<div class="qtext">${q.text}</div></div>`;
    if (a) {
      el.innerHTML = `<div class="runq">${head}${qbox}${answerPills(q, a)}${sheet(q, a)}</div>`;
      foldExtras(el);
      $('r-next').onclick = next;
      requestAnimationFrame(() => { const b = $('r-next'); if (b && b.getBoundingClientRect().bottom > innerHeight) $('r-expl').scrollIntoView({ block: 'end', behavior: 'smooth' }); });
      return;
    }
    const opts = q.choices.map((c, i) => `<button class="opt" data-i="${i}"><span class="l">${LET[i]}</span><span class="v">${c.h}</span></button>`).join('');
    el.innerHTML = `<div class="runq">${head}${qbox}
      ${blk.timed ? `<p class="nudge" id="r-nudge" hidden>Temps écoulé${blk.id === 'valid' ? ' : cette réponse ne comptera pas pour la validation' : ''}. Réponds quand même, au hasard s'il le faut : au TAGE MAGE, une réponse ne coûte rien.</p>` : ''}
      <div class="opts" id="r-opts">${opts}</div><p class="kbd-note">Clavier : touches A à E (ou 1 à 5) pour répondre, Entrée pour continuer, Échap pour quitter.</p></div>`;
    $('r-opts').onclick = e => { const b = e.target.closest('.opt'); if (b) choose(+b.dataset.i); };
    startClock(blk, q);
  }
  function answerPills(q, a) {
    const r = q.choices[q.ans];
    return `<div class="apills">${a.ok ? `<span class="ap ok">${ICON.check}${LET[q.ans]} · ${r.h}</span>`
      : `<span class="ap ko">Toi : ${LET[a.c]} · ${q.choices[a.c].h}</span><span class="ap ok">Réponse : ${LET[q.ans]} · ${r.h}</span>`}</div>`;
  }
  // piège, méthode classique et astuce passent dans un dépliable : l'essentiel reste visible sans défiler
  function foldExtras(root) {
    root.querySelectorAll('.sheet .exs').forEach(exs => {
      const more = [...exs.children].filter(n => n.matches('.exb.trap, .exb.classic, .exb.tip'));
      if (!more.length) return;
      const names = more.map(n => (n.classList.contains('trap') ? 'Piège' : n.classList.contains('classic') ? 'Méthode classique' : 'Astuce'));
      const det = document.createElement('details'); det.className = 'more';
      det.innerHTML = `<summary><span>${names.join(' · ')}</span>${ICON.down}</summary>`;
      more.forEach(n => det.appendChild(n)); exs.appendChild(det);
    });
  }
  function startClock(blk, q) {
    t0 = performance.now();
    const lim = q ? limitOf(blk, q) : blk.timed;
    const tick = () => {
      const el = $('r-clock'); if (!el) return;
      const sec = (performance.now() - t0) / 1000;
      if (lim) {
        const left = Math.max(0, lim - sec);
        const l = Math.ceil(left);
        el.textContent = `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`;
        el.classList.toggle('late', left <= 10);
        const bar = $('r-timer'); if (bar) { bar.firstChild.style.width = `${left / lim * 100}%`; bar.classList.toggle('low', left <= 10); }
        if (left <= 0) { const n = $('r-nudge'); if (n) n.hidden = false; }
      } else {
        const t = Math.floor(sec); el.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
        el.classList.toggle('late', sec > DEFI_SEC);
      }
    };
    tick(); clock = setInterval(tick, 250);
  }
  function tipBox(id) {
    const t = id && G.TIP[id]; if (!t) return '';
    return `<div class="exb tip"><span class="exl">Astuce · ${t.title}</span><p>${t.rule}</p><p class="ex">${t.ex}</p></div>`;
  }
  function sheet(q, a) {
    const sec = Math.round(a.ms / 1000), tg = target(q.type);
    let headLine, body = '';
    if (a.ok) headLine = sec <= tg ? `Juste · ${sec} s` : `Juste, mais lent : ${sec} s (objectif ${tg} s)`;
    else {
      const why = (q.choices[a.c] || {}).why;
      headLine = why ? G.CAUSES[why[0]] : 'Erreur de calcul probable';
      body = `<p class="diag-t">${why ? why[1] : 'Ta réponse ne correspond à aucune erreur type : refais le calcul étape par étape avec la méthode ci-dessous.'}</p>`;
      if (!why || q.text.length % 2) body += `<p class="cheer">${pickDay(['C\'est la bonne erreur à faire maintenant : voici la méthode.', 'Une erreur ici, c\'est un point gagné le jour J.', 'Pas grave : relis la méthode, elle reviendra.'], q.type)}</p>`;
    }
    // le mage réagit : à une erreur (pour dédramatiser), à une notion maîtrisée, à une série de bonnes réponses ; sinon il reste discret
    const react = !a.ok ? mage('oups', 36, true) : a.m ? mage('bravo', 36, true) : a.row >= 3 && [3, 5, 10, 15].includes(a.row) ? mage('bravo', 36, true) : '';
    const cheer = a.ok && !a.m && [3, 5, 10, 15].includes(a.row) ? `<p class="cheer">${a.row} justes d'affilée.</p>` : '';
    return `<div class="sheet ${a.ok ? 'good' : 'bad'}" id="r-expl" aria-live="polite">
      <div class="sheet-h">${react}<span>${headLine}</span>${a.m ? '<span class="badge">Notion maîtrisée</span>' : ''}</div>${cheer}${body}
      <div class="exs">${q.exp}${tipBox(q.tip)}</div>
      ${a.ok ? '' : `<p class="again">${a.retry ? 'Une question similaire arrive dans 3 questions pour vérifier.' : 'Cette notion reviendra demain dans tes révisions.'}</p>`}
      <button class="big-btn" id="r-next">Continuer</button></div>`;
  }
  function choose(i) {
    const s = cur(), blk = s.blocks[s.b], q = blk.items[blk.i];
    if (blk.answered) return;
    const ms = performance.now() - t0, ok = i === q.ans, why = (q.choices[i] || {}).why;
    stopClock();
    buzz(ok);
    const m = recordQ(q, ok, ms, ok ? null : why ? why[0] : '?');
    if (m) (s.mastered ||= []).push(q.type);
    blk.res.push({ ok, ms, type: q.type, inTime: !blk.timed || ms <= limitOf(blk, q) * 1000 });
    // ratée : une question similaire (même notion, nouveaux nombres) revient 3 questions plus tard, une fois par bloc
    let retry = false;
    if (!ok && !(blk.timed && blk.id !== 'prac') && !(blk.retried ||= []).includes(q.type)) {
      blk.retried.push(q.type);
      blk.items.splice(Math.min(blk.i + 4, blk.items.length), 0, { ...G.gen(q.type, Math.max(1, diffFor(q.type))), retry: true });
      retry = true;
    }
    blk.row = ok ? (blk.row || 0) + 1 : 0; // série de bonnes réponses dans le bloc
    blk.answered = { c: i, ok, ms, m, retry, row: blk.row };
    save(); renderRun();
  }
  function next() {
    const s = cur(), blk = s.blocks[s.b];
    delete blk.answered; blk.i++;
    if (blk.i >= blk.items.length && s.b === s.blocks.length - 1) { finish(s); return; }
    save(); renderRun(); window.scrollTo(0, 0);
  }

  // --- Automatismes au pavé numérique ---
  function renderNum(s, blk, it, el) {
    const a = blk.answered;
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'].map(k => k === 'del'
      ? '<button class="k-del" data-k="del" aria-label="Effacer">⌫</button>' : `<button data-k="${k}">${k}</button>`).join('') + '<button class="k-ok wide" data-k="ok">OK</button>';
    el.innerHTML = '<div class="runq">' + topBar(s, subOf(blk)) + pbar(blk) + `
      <div class="card${a ? (a.ok ? ' good' : ' bad') : ''}"><div class="wq">${it.text}</div>
        <div class="ans" id="r-ans">${a ? (a.ok ? a.v : `<s>${a.v}</s><span class="reveal">${it.a}</span>`) : ''}</div></div>
      <p class="hint">${a ? (a.ok ? `Juste en <b>${fmtS(a.ms)}</b>` : G.AUTO[it.cat].label) : 'Validation automatique dès que le nombre de chiffres est atteint'}</p>
      ${a && !a.ok ? `<div class="sheet bad">${it.tip ? `<div class="exs">${tipBox(it.tip)}</div>` : ''}<button class="big-btn" id="r-next">Continuer</button></div>` : `<div class="pad pad-num" id="r-pad">${keys}</div><p class="kbd-note">Clavier : tape la réponse, Entrée pour valider.</p>`}</div>`;
    if (a) {
      if (a.ok) advanceTimer = setTimeout(next, 450); else $('r-next').onclick = next;
      return;
    }
    numBuf = '';
    $('r-pad').onclick = e => { const b = e.target.closest('[data-k]'); if (b) numKey(b.dataset.k); };
    startClock(blk);
  }
  function numKey(k) {
    const s = cur(); if (!s) return;
    const blk = s.blocks[s.b], it = blk.items[blk.i];
    if (!it || blk.answered || blk.id !== 'warm') return;
    if (k === 'del') numBuf = numBuf.slice(0, -1);
    else if (k === 'ok') { if (numBuf) submitNum(blk, it); return; }
    else if (k === ',') { if (!numBuf || numBuf.includes(',')) return; numBuf += ','; }
    else if (numBuf.length < 7) numBuf += k;
    $('r-ans').textContent = numBuf;
    if (numBuf.length === it.a.length && k !== ',') submitNum(blk, it);
  }
  function submitNum(blk, it) {
    const ms = performance.now() - t0, v = numBuf.replace(/,$/, ''), ok = v === it.a;
    buzz(ok);
    stopClock();
    recordAuto(it.cat, ok, ms);
    blk.res.push({ ok, ms });
    blk.answered = { v, ok, ms };
    numBuf = '';
    save(); renderRun();
  }

  // --- Fin de séance ---
  function completeDay() {
    const st = S.streak; if (st.last === dayKey()) return;
    st.count = st.last === dayKey(-1) ? st.count + 1 : 1;
    st.last = dayKey(); st.best = Math.max(st.best || 0, st.count);
  }
  function finish(s) {
    s.done = true; s.endEst = estAll();
    if (s.valid) {
      const res = s.blocks[0].res, good = res.filter(r => r.ok && r.inTime).length;
      s.validOk = good; s.passed = good >= 4;
      if (s.passed) { if (!S.valid[s.valid]) gainXP(100); S.valid[s.valid] = { d: dayKey(), ok: good }; }
    }
    if (s.kind === 'daily') { completeDay(); gainXP(30); const n = s.blocks.find(b => b.id === 'notion'); if (n) S.lastNotion = n.chap; }
    if (OPEN.includes('calc')) S.history[dayKey()] = s.endEst.calc;
    save(); renderRun(); window.scrollTo(0, 0);
  }
  function renderBilan(s, el) {
    const all = s.blocks.flatMap(b => b.res), ok = all.filter(r => r.ok).length;
    const qcm = s.blocks.filter(b => b.id !== 'warm').flatMap(b => b.res);
    const avgT = qcm.length ? Math.round(avg(qcm.map(r => r.ms)) / 1000) : null;
    const k = streakNow(), due = dueNotions(1, true).length, prac = s.kind === 'prac';
    const rate = all.length ? ok / all.length : 0, gained = s.xp0 !== undefined ? S.xp.total - s.xp0 : 0, lvNow = lvOf(S.xp.total), lvUp = lvNow > (S.xp.seenLv || 1);
    if (lvUp) { S.xp.seenLv = lvNow; save(); }
    const bilanMood = rate >= 0.75 ? ['bravo', `Excellent : ${ok} justes sur ${all.length}.`] : rate >= 0.5 ? ['content', `${ok} justes sur ${all.length}. La marche suivante se rapproche.`]
      : ['clin', `${ok} justes sur ${all.length}. Tes erreurs d'aujourd'hui sont tes points de demain : relis les corrections.`];
    // anciennes séances : une seule note, pour une seule épreuve
    const asMap = (v, ep) => (v && typeof v === 'object' ? v : { [ep || 'calc']: v });
    const st0 = asMap(s.startEst, s.ep), st1 = asMap(s.endEst, s.ep);
    const touched = OPEN.filter(e => (e === 'calc' && s.blocks.some(b => b.id === 'warm')) || s.blocks.some(b => b.id !== 'warm' && b.items.some(q => typeEp(q.type) === e)));
    const noteStat = e => { const v = st1[e], d0 = v - (st0[e] ?? v), dd = RAIS(e) ? Math.round(Math.abs(d0) / 60 * 100) : Math.abs(d0);
      return `<div class="stat"><small>${EPREUVES[e].short}</small><b>${estTxt(v, e)}${d0 && dd ? `<span class="delta ${d0 > 0 ? 'up' : 'down'}">${d0 > 0 ? '+' : '−'}${dd}</span>` : ''}</b></div>`; };
    const mast = [...new Set(s.mastered || [])];
    const rows = s.blocks.map(b => `<tr><td>${blockName(b)}${b.id === 'notion' ? ` · ${b.title}` : ''}</td><td class="num">${b.res.filter(r => r.ok).length}/${b.res.length}</td></tr>`).join('');
    el.innerHTML = `
      ${lvUp ? `<div class="box center lvup">${mage('bravo', 72, true)}<p class="eyebrow">Nouveau niveau</p><h2 class="t">Niveau ${lvNow} atteint</h2><p class="sub">Une marche de plus. Continue comme ça.</p></div>` : ''}
      ${s.valid ? `<div class="box center valid-${s.passed ? 'ok' : 'ko'}">${mage(s.passed ? 'bravo' : 'concentre', 64, true)}
        <h2 class="t">${s.passed ? 'Chapitre validé' : 'Pas encore validé'}</h2>
        <p class="sub">${s.validOk} sur 5 justes dans les temps${s.passed ? '. Bravo : ce chapitre est acquis, il reviendra dans tes révisions pour le rester.' : ' (il en faut 4). Retravaille les notions ratées, puis retente.'}</p></div>` : ''}
      <div class="box center"${s.valid ? ' hidden' : ''}>${mage(bilanMood[0], 72, true)}<h2 class="t">${prac ? 'Entraînement terminé' : 'Séance terminée'}</h2><p class="sub">${bilanMood[1]}</p>
        ${s.kind === 'daily' ? `<p class="sub">${ICON.flame} ${plural(k, 'jour')} d'affilée${k >= (S.streak.best || 0) && k > 1 ? ' · record' : ''}</p>` : ''}</div>
      <div class="stat-row">
        <div class="stat"><small>Justes</small><b>${ok}/${all.length}</b></div>
        ${touched.map(noteStat).join('')}
        ${gained ? `<div class="stat"><small>Expérience</small><b>+${gained} XP</b></div>` : ''}
        ${avgT !== null ? `<div class="stat"><small>Temps moyen</small><b>${avgT} s</b></div>` : ''}
        ${s.blocks.some(b => b.timed && b.id !== 'defi') ? `<div class="stat"><small>Dans les temps</small><b>${qcm.filter(r => r.ok && r.inTime).length}/${qcm.length}</b></div>` : ''}
      </div>
      ${mast.length ? `<div class="box mastered"><p class="eyebrow">Notions maîtrisées aujourd'hui</p>${mast.map(t => `<p>${ICON.check}${G.TYPES[t].label}</p>`).join('')}</div>` : ''}
      <div class="box"><table class="tbl">${rows}</table></div>
      <p class="sub center">${due ? `Demain : ${plural(due, 'notion')} à revoir.` : 'Rien à revoir demain.'}</p>
      <button class="big-btn" id="r-home">Terminer</button>`;
    const back = prac ? s.from || 'chap' : 'home';
    $('r-home').onclick = () => { if (prac) { S.prac = null; save(); } go(back); };
  }

  // ---------- Épreuve blanche : 15 questions, 20 minutes, +4 par bonne réponse, 0 sinon ----------
  const EXAM_MS = 20 * 60 * 1000;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mmss = ms => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const examMs = e => (e.min ? e.min * 60000 : EXAM_MS);
  const examLeft = e => Math.max(0, e.start + examMs(e) - Date.now());
  const lastQ = e => e.items.length - 1;
  const epExams = () => S.exams.filter(x => (x.ep || 'calc') === EP());
  // comme au TAGE MAGE : 5 faciles, 5 moyennes, 5 difficiles, mélangées ; chapitres tirés selon leur poids
  function newExam() {
    const cs = ready(), items = [], used = new Set(), X = CFG().exam;
    for (const lv of shuffle(X.lv.slice())) {
      let t, tries = 0;
      do {
        const c = wpick(cs, cs.map(x => x.w)), ts = G.typesOf(c.id), same = ts.filter(x => G.TYPES[x].lvl === lv);
        t = G.pick(same.length ? same : ts);
      } while (used.has(t) && ++tries < 40);
      used.add(t); items.push(G.gen(t, lv));
    }
    return { ep: EP(), min: X.min, xp0: S.xp.total, start: Date.now(), items, ans: items.map(() => null), times: items.map(() => 0), cur: 0, done: false };
  }
  let examEnter = 0;
  function examLeave(e) { if (examEnter) { e.times[e.cur] += Date.now() - examEnter; examEnter = 0; } }
  function examGo(e, i) { examLeave(e); e.cur = Math.max(0, Math.min(lastQ(e), i)); save(); renderRun(); window.scrollTo(0, 0); }
  function startExam() { if (!S.exam) { S.exam = newExam(); save(); } runRef = 'exam'; go('run'); }
  function renderExam(el) {
    const e = S.exam;
    if (e.done) { renderExamResult(e, el); return; }
    if (examLeft(e) <= 0) { finishExam(e); return; }
    const q = e.items[e.cur], a = e.ans[e.cur], blank = e.ans.filter(x => x === null).length, fl = (e.flag ||= e.items.map(() => false));
    el.innerHTML = `<div class="runq"><div class="run-top"><button class="icon-btn" id="r-quit" aria-label="Quitter l'épreuve (le chrono continue)">${ICON.x}</button>
      <div class="run-title">Épreuve blanche<small>Question ${e.cur + 1}/${e.items.length} · ${blank} sans réponse</small></div><span class="clock" id="r-clock"></span></div>
      <div class="xgrid" id="x-grid">${e.items.map((_, i) => `<button class="${i === e.cur ? 'cur' : ''}${e.ans[i] !== null ? ' done' : ''}${fl[i] ? ' flag' : ''}" data-q="${i}" aria-label="Question ${i + 1}${e.ans[i] !== null ? ', répondue' : ', sans réponse'}${fl[i] ? ', à revoir' : ''}">${i + 1}</button>`).join('')}</div>
      <div class="xlegend" aria-hidden="true"><span><i style="background:var(--accent-soft)"></i>répondue</span><span><i style="background:var(--paper);border:1px solid var(--line)"></i>sans réponse</span><span><i style="background:var(--mark)"></i>à revoir</span></div>
      <div class="box"><div class="qtext">${q.text}</div></div>
      <div class="opts" id="r-opts">${q.choices.map((c, i) => `<button class="opt${a === i ? ' sel' : ''}" data-i="${i}" aria-pressed="${a === i}"><span class="l">${LET[i]}</span><span class="v">${c.h}</span></button>`).join('')}</div>
      <div class="xnav">${e.cur ? '<button class="btn2" id="x-prev">Précédente</button>' : '<span></span>'}<button class="btn2 flag-btn" id="x-flag" aria-pressed="${!!fl[e.cur]}">${fl[e.cur] ? 'À revoir ✓' : 'À revoir'}</button>${e.cur < lastQ(e) ? '<button class="btn2" id="x-next">Suivante</button>' : '<span></span>'}</div>
      <div id="x-end"><button class="btn2 wide-btn" id="x-finish">Terminer l'épreuve</button></div></div>`;
    examEnter = Date.now();
    $('r-opts').onclick = ev => {
      const b = ev.target.closest('.opt'); if (!b) return;
      buzz(true);
      e.ans[e.cur] = +b.dataset.i; save();
      el.querySelectorAll('.opt').forEach(o => { o.classList.toggle('sel', o === b); o.setAttribute('aria-pressed', o === b); });
      // on passe à la question suivante sans réponse, comme on le ferait sur papier
      const nextBlank = [...e.ans.keys()].find(i => i > e.cur && e.ans[i] === null);
      advanceTimer = setTimeout(() => examGo(e, nextBlank ?? (e.cur < lastQ(e) ? e.cur + 1 : e.cur)), 280);
    };
    $('x-grid').onclick = ev => { const b = ev.target.closest('[data-q]'); if (b) examGo(e, +b.dataset.q); };
    $('x-flag').onclick = () => { fl[e.cur] = !fl[e.cur]; save(); examGo(e, e.cur); };
    if ($('x-prev')) $('x-prev').onclick = () => examGo(e, e.cur - 1);
    if ($('x-next')) $('x-next').onclick = () => examGo(e, e.cur + 1);
    $('x-finish').onclick = () => {
      const left = e.ans.filter(x => x === null).length, nf = fl.filter(Boolean).length;
      if (!left && !nf) { finishExam(e); return; }
      $('x-end').innerHTML = `<div class="box confirm"><p>${left ? `${plural(left, 'question')} sans réponse. Une réponse au hasard ne coûte rien et rapporte en moyenne 0,8 point : réponds avant de terminer.` : ''}${left && nf ? ' ' : ''}${nf ? `${plural(nf, 'question')} marquée${nf > 1 ? 's' : ''} à revoir.` : ''}</p>
        <div class="acts"><button class="btn2" id="x-back">Continuer l'épreuve</button><button class="btn1" id="x-ok">Terminer quand même</button></div></div>`;
      $('x-back').onclick = () => examGo(e, left ? e.ans.findIndex(x => x === null) : fl.findIndex(Boolean));
      $('x-ok').onclick = () => finishExam(e);
    };
    const tick = () => {
      const c = $('r-clock'); if (!c) return;
      const left = examLeft(e); c.textContent = mmss(left); c.classList.toggle('late', left <= 120000);
      if (left <= 0) finishExam(e);
    };
    tick(); clock = setInterval(tick, 500);
  }
  function finishExam(e) {
    if (e.done) return;
    stopClock(); examLeave(e);
    e.done = true; e.used = Math.min(examMs(e), Date.now() - e.start);
    let ok = 0;
    e.items.forEach((q, i) => {
      const a = e.ans[i]; if (a === null) return;
      const good = a === q.ans, why = (q.choices[a] || {}).why;
      if (good) ok++;
      recordQ(q, good, e.times[i], good ? null : why ? why[0] : '?');
    });
    e.ok = ok; gainXP(30);
    S.exams.push({ d: dayKey(), ep: e.ep || 'calc', n: e.items.length, score: 4 * ok, ok, blank: e.ans.filter(x => x === null).length, used: e.used });
    if (S.exams.length > 120) S.exams.shift();
    if ((e.ep || 'calc') === 'calc') S.history[dayKey()] = estimate('calc');
    save(); renderRun(); window.scrollTo(0, 0);
  }
  function renderExamResult(e, el) {
    const score = 4 * e.ok, blank = e.ans.filter(x => x === null).length, mine = S.exams.filter(x => (x.ep || 'calc') === (e.ep || 'calc')), best = Math.max(...mine.map(x => x.score));
    const slow = e.times.filter(t => t > 120000).length, n = e.items.length, full = n === 15;
    const advice = [
      !full ? (e.ok === n ? `Sans faute : ${n} énigmes sur ${n}. Garde ce rythme, environ 1 min 30 par énigme.` : `${e.ok} sur ${n} : relis la correction des énigmes ratées, chacune vaut 4 points le jour J.`) : score >= 36 ? 'Tu es dans ton objectif (36–41).' : `Il te manque ${36 - score} points, soit ${Math.ceil((36 - score) / 4)} bonne${Math.ceil((36 - score) / 4) > 1 ? 's' : ''} réponse${Math.ceil((36 - score) / 4) > 1 ? 's' : ''}, pour atteindre 36.`,
      blank ? `${plural(blank, 'question')} sans réponse : au hasard, tu aurais gagné en moyenne ${nfmt(blank * 0.8)} point${blank * 0.8 >= 2 ? 's' : ''}. Réponds toujours.` : '',
      slow ? `Tu as passé plus de 2 minutes sur ${plural(slow, 'question')}. Au-delà de 80 s, réponds au mieux et passe à la suite.` : '',
    ].filter(Boolean).map(t => `<p>${t}</p>`).join('');
    const rows = e.items.map((q, i) => {
      const a = e.ans[i], st = a === null ? ['blank', '–'] : a === q.ans ? ['ok', '✓'] : ['ko', '✗'], why = a !== null && a !== q.ans ? (q.choices[a] || {}).why : null;
      return `<details class="xrow ${st[0]}"><summary><span class="xn">${i + 1}</span><span class="xc">${G.TYPES[q.type].label}<small>${chapOf(q.chap).name}</small></span><span class="xt">${Math.round(e.times[i] / 1000)} s</span><span class="xs">${st[1]}</span></summary>
        <div class="xbody"><div class="qtext">${q.text}</div>
        <p class="sub">${a === null ? 'Sans réponse' : `Ta réponse : ${LET[a]} (${q.choices[a].h})`} · bonne réponse : ${LET[q.ans]} (${q.choices[q.ans].h})</p>
        ${why ? `<div class="diag"><b>${G.CAUSES[why[0]]}</b><span>${why[1]}</span></div>` : ''}<div class="exs">${q.exp}${tipBox(q.tip)}</div></div></details>`;
    }).join('');
    el.innerHTML = `
      <div class="box center">${mage(score > 0 && score >= best && mine.length > 1 ? 'bravo' : 'reflexion', 64, true)}<p class="eyebrow">Épreuve blanche terminée${full ? '' : ` · ${EPREUVES[e.ep].name}`}</p>${full ? `<div class="est big"><span class="v">${score}</span><span class="u">/60</span></div>${gauge(score)}` : `<div class="est big"><span class="v">${e.ok}</span><span class="u">/${n}</span></div><p class="sub">${score} points gagnés, à 4 points l'énigme</p>`}
        ${score > 0 && score >= best && mine.length > 1 ? '<span class="badge">Nouveau record</span>' : ''}</div>
      <div class="stat-row">
        <div class="stat"><small>Justes</small><b>${e.ok}/${n}</b></div>
        <div class="stat"><small>Sans réponse</small><b>${blank}</b></div>
        <div class="stat"><small>Temps</small><b>${mmss(e.used)}</b></div>
      </div>
      <div class="box advice">${advice}</div>
      <p class="eyebrow">Correction · touche une question pour la revoir</p>
      <div class="xlist">${rows}</div>
      <button class="big-btn" id="r-home">Retour à l'accueil</button>`;
    $('r-home').onclick = () => { S.exam = null; save(); go('home'); };
  }
  const nfmt = v => String(Math.round(v * 10) / 10).replace('.', ',');

  // ---------- Sprint automatismes : 3 minutes, un maximum de calculs justes ----------
  const SPRINT_MS = 3 * 60 * 1000;
  let sprintBuf = '', sprintLock = false;
  function startSprint() { S.sprint = { start: Date.now(), items: warmItems(25), i: 0, ok: 0, n: 0, miss: [], done: false }; save(); runRef = 'sprint'; go('run'); }
  function renderSprint(el) {
    const s = S.sprint;
    if (s.done) { renderSprintResult(s, el); return; }
    if (s.start + SPRINT_MS <= Date.now()) { finishSprint(s); return; }
    if (s.i >= s.items.length - 3) s.items.push(...warmItems(20));
    const it = s.items[s.i];
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'].map(k => k === 'del'
      ? '<button class="k-del" data-k="del" aria-label="Effacer">⌫</button>' : `<button data-k="${k}">${k}</button>`).join('') + '<button class="k-ok wide" data-k="ok">OK</button>';
    el.innerHTML = `<div class="runq"><div class="run-top"><button class="icon-btn" id="r-quit" aria-label="Arrêter le sprint">${ICON.x}</button>
      <div class="run-title">Sprint automatismes<small>${plural(s.ok, 'juste')}${S.sprints.best ? ` · record ${S.sprints.best}` : ''}</small></div><span class="clock" id="r-clock"></span></div>
      <div class="pbar timer" id="r-timer"><div></div></div>
      <div class="card" id="sp-card"><div class="wq">${it.text}</div><div class="ans" id="r-ans"></div></div>
      <div class="pad pad-num" id="r-pad">${keys}</div></div>`;
    sprintBuf = ''; sprintLock = false; t0 = performance.now();
    $('r-pad').onclick = ev => { const b = ev.target.closest('[data-k]'); if (b) sprintKey(b.dataset.k); };
    const tick = () => {
      const c = $('r-clock'); if (!c) return;
      const left = Math.max(0, s.start + SPRINT_MS - Date.now());
      c.textContent = mmss(left); c.classList.toggle('late', left <= 20000);
      const bar = $('r-timer'); if (bar) { bar.firstChild.style.width = `${left / SPRINT_MS * 100}%`; bar.classList.toggle('low', left <= 20000); }
      if (left <= 0) finishSprint(s);
    };
    tick(); clock = setInterval(tick, 250);
  }
  function sprintKey(k) {
    const s = S.sprint; if (!s || s.done || sprintLock) return;
    const it = s.items[s.i];
    if (k === 'del') sprintBuf = sprintBuf.slice(0, -1);
    else if (k === 'ok') { if (sprintBuf) sprintSubmit(s, it); return; }
    else if (k === ',') { if (!sprintBuf || sprintBuf.includes(',')) return; sprintBuf += ','; }
    else if (sprintBuf.length < 7) sprintBuf += k;
    $('r-ans').textContent = sprintBuf;
    if (sprintBuf.length === it.a.length && k !== ',') sprintSubmit(s, it);
  }
  function sprintSubmit(s, it) {
    sprintLock = true;
    const ms = performance.now() - t0, v = sprintBuf.replace(/,$/, ''), ok = v === it.a;
    buzz(ok);
    recordAuto(it.cat, ok, ms);
    s.n++; if (ok) s.ok++; else s.miss.push([it.text, it.a, v]);
    save();
    $('sp-card').classList.add(ok ? 'good' : 'bad');
    if (!ok) $('r-ans').innerHTML = `<s>${v}</s><span class="reveal">${it.a}</span>`;
    advanceTimer = setTimeout(() => { if (AM.view === 'run' && runRef === 'sprint' && !s.done) { s.i++; save(); stopClock(); renderSprint($('scr-run')); } }, ok ? 180 : 1000);
  }
  function finishSprint(s) {
    if (s.done) return;
    stopClock(); s.done = true;
    s.record = s.ok > S.sprints.best;
    if (s.record) S.sprints.best = s.ok;
    S.sprints.hist.push({ d: dayKey(), ok: s.ok, n: s.n }); if (S.sprints.hist.length > 60) S.sprints.hist.shift();
    save(); renderRun();
  }
  function renderSprintResult(s, el) {
    const miss = s.miss.slice(-12).map(([t, a, v]) => `<tr><td>${t}</td><td class="num"><b>${a}</b></td><td class="num sub">${v}</td></tr>`).join('');
    el.innerHTML = `
      <div class="box center"><p class="eyebrow">Sprint terminé</p><div class="est big"><span class="v">${s.ok}</span><span class="u">justes en 3 min</span></div>
        ${s.record && s.ok ? '<span class="badge">Nouveau record</span>' : `<p class="sub">Record : ${S.sprints.best}</p>`}</div>
      <div class="stat-row"><div class="stat"><small>Précision</small><b>${s.n ? Math.round(100 * s.ok / s.n) : 0} %</b></div><div class="stat"><small>Rythme</small><b>${s.n ? nfmt(180 / s.n) : '–'} s</b></div></div>
      ${miss ? `<div class="box"><p class="eyebrow">À retenir</p><table class="tbl"><thead><tr><th>Calcul</th><th class="num">Réponse</th><th class="num">Toi</th></tr></thead><tbody>${miss}</tbody></table></div>` : ''}
      <button class="big-btn" id="sp-again">Rejouer</button>
      <button class="ghost-btn wide-btn" id="r-home">Retour à l'accueil</button>`;
    $('sp-again').onclick = startSprint;
    $('r-home').onclick = () => { S.sprint = null; save(); go('home'); };
  }

  // ---------- Chapitres et fiches ----------
  // statut d'une astuce : maîtrisée quand les notions qui l'utilisent sont maîtrisées
  function tipStatus(t) {
    const boxes = [...t.types.filter(x => S.sr[x]).map(x => S.sr[x].box), ...t.autos.filter(x => S.auto[x] && S.auto[x].box >= 0).map(x => S.auto[x].box)];
    const total = t.types.length + t.autos.length;
    if (!total) return ['ref', 'À connaître'];
    if (!boxes.length) return ['new', 'À découvrir'];
    return boxes.length === total && Math.min(...boxes) >= 4 ? ['good', 'Maîtrisée'] : ['mid', 'En cours'];
  }
  const SHORT = { mental: 'Calcul mental', eq: 'Équations', pct: 'Pourcentages', moy: 'Moyennes', frac: 'Fractions', vit: 'Vitesses', trav: 'Travail',
    conv: 'Conversions', salut: 'Salutations', geo: 'Géométrie', proba: 'Probabilités', int: 'Intérêts', pui: 'Puissances', ent: 'Entiers' };
  const tipCard = t => {
    const [k, l] = tipStatus(t);
    return `<details class="box tipc"><summary><span class="tipc-t">${t.title}</span><span class="pill ${k}">${l}</span>${ICON.down}</summary><p>${t.rule}</p><p class="ex">${t.ex}</p></details>`;
  };
  function renderTips(el) {
    const f = S.prefs.tipf || 'all', groups = G.TIP_GROUPS.filter(g => G.TIPS.some(t => t.chap === g.id));
    const good = G.TIPS.filter(t => tipStatus(t)[0] === 'good').length;
    el.innerHTML += `<p class="sub">${good} maîtrisée${good > 1 ? 's' : ''} sur ${G.TIPS.length} : une astuce l'est quand tu réussis vite et régulièrement les questions qui l'utilisent.</p>
      <button class="big-btn" id="tr-go">Réviser les astuces</button>
      <div class="fchips" role="group" aria-label="Filtrer par chapitre"><button data-tf="all" aria-pressed="${f === 'all'}">Toutes</button>${groups.map(g => `<button data-tf="${g.id}" aria-pressed="${f === g.id}">${SHORT[g.id] || g.name}</button>`).join('')}</div>`
      + groups.filter(g => f === 'all' || g.id === f).map(g => `<p class="eyebrow tip-group">${g.name}</p>` + G.TIPS.filter(t => t.chap === g.id).map(tipCard).join('')).join('');
    $('tr-go').onclick = () => startTipReview(f);
    el.querySelectorAll('[data-tf]').forEach(b => { b.onclick = () => { S.prefs.tipf = b.dataset.tf; save(); renderTipsScreen(); const c = el.querySelector('[aria-pressed="true"]'); if (c) c.scrollIntoView({ inline: 'center', block: 'nearest' }); }; });
  }
  // révision en cartes : la règle est cachée, on la retrouve de tête puis on se note
  let tipRev = null;
  function startTipReview(f) {
    S.tipRev = S.tipRev || {};
    const pool = G.TIPS.filter(t => f === 'all' || t.chap === f), r = t => S.tipRev[t.id];
    const rank = t => (!r(t) ? 0 : !r(t).k ? 1 : 2);
    const ids = shuffle(pool.slice()).sort((a, b) => rank(a) - rank(b) || ((r(a) || {}).last || '').localeCompare((r(b) || {}).last || '')).slice(0, 10).map(t => t.id);
    tipRev = { ids, i: 0, ok: 0, shown: false };
    $('hdr').hidden = true; document.body.classList.add('focus');
    renderTipReview();
  }
  function renderTipReview() {
    const el = $('scr-tips'), v = tipRev;
    window.scrollTo(0, 0);
    if (v.i >= v.ids.length) {
      el.innerHTML = `<div class="runq"><div class="box center"><span class="big-check">${ICON.check}</span><h2 class="t">Révision terminée</h2>
        <p class="sub">${v.ok} sur ${v.ids.length} retrouvées de tête. Celles à revoir reviendront en premier la prochaine fois.</p></div>
        <button class="big-btn" id="tr-end">Terminer</button></div>`;
      $('tr-end').onclick = () => { tipRev = null; go('tips'); };
      return;
    }
    const t = G.TIP[v.ids[v.i]];
    el.innerHTML = `<div class="runq"><div class="run-top"><button class="icon-btn" id="tr-quit" aria-label="Arrêter la révision">${ICON.x}</button>
        <span class="sub">Astuce ${v.i + 1} sur ${v.ids.length}</span></div>
      <div class="box flash"><p class="rl-k">${G.TIP_GROUPS.find(g => g.id === t.chap).name}</p><h2 class="t">${t.title}</h2>
        ${v.shown ? `<p>${t.rule}</p><p class="ex">${t.ex}</p>` : '<p class="sub">Retrouve la règle de tête, puis vérifie.</p>'}</div>
      ${v.shown ? '<div class="acts flash-acts"><button class="btn2" id="tr-ko">À revoir</button><button class="btn1" id="tr-ok">Je savais</button></div>'
        : '<button class="big-btn flash-acts" id="tr-show">Voir la règle</button>'}</div>`;
    $('tr-quit').onclick = () => { tipRev = null; go('tips'); };
    if (!v.shown) { $('tr-show').onclick = () => { v.shown = true; renderTipReview(); }; return; }
    const mark = ok => {
      const r = S.tipRev[t.id] || { n: 0, ok: 0 };
      S.tipRev[t.id] = { n: r.n + 1, ok: r.ok + (ok ? 1 : 0), k: ok, last: dayKey() };
      save(); buzz(ok); v.ok += ok ? 1 : 0; v.i++; v.shown = false; renderTipReview();
    };
    $('tr-ok').onclick = () => mark(true);
    $('tr-ko').onclick = () => mark(false);
  }
  function modesHtml() {
    const ex = S.exam && !S.exam.done ? S.exam : null, exLeft = ex ? examLeft(ex) : 0, X = CFG().exam, mine = epExams(), full = X.n === 15;
    const bestExam = mine.length ? (full ? `${Math.max(...mine.map(x => x.score))}/60` : `${Math.max(...mine.map(x => x.ok))}/${X.n}`) : null;
    return `<div class="modes">
      <button class="mode exam" id="m-exam"><b>${ex ? (exLeft > 0 ? 'Reprendre l\'épreuve blanche' : 'Épreuve terminée : voir le résultat') : 'Épreuve blanche'}</b><span>${ex && exLeft > 0 ? `${mmss(exLeft)} restantes` : `${X.what}${bestExam !== null ? ` · record ${bestExam}` : ''}`}</span></button>
</div>`;
  }
  const FREQ = ['', 'Rare', 'Peu fréquent', 'Assez fréquent', 'Fréquent', 'Très fréquent'];
  const chapStatus = c => {
    const m = chapMastery(c.id), n = chapCount(c.id), ts = G.typesOf(c.id), ok = ts.filter(t => (S.sr[t] || {}).box >= 4).length;
    const base = n === 0 ? 'Pas encore travaillé' : m === null ? `Encore ${5 - n} question${5 - n > 1 ? 's' : ''} pour évaluer` : `Maîtrise ${Math.round(m * 100)} % · ${ok}/${ts.length} notions`;
    return { m, n, ok, total: ts.length, text: (S.valid[c.id] ? 'Validé · ' : '') + base };
  };
  // étapes d'un chapitre : lu, récité (si la fiche le permet), validé
  const stepsOf = c => [['Fiche', !!S.read[c.id]], ...(F.FICHE2[c.id] ? [['Récité', recallOk(c.id)]] : []), ['Validé', !!S.valid[c.id]]];
  // ---------- Épreuves : les 6 sous-épreuves du TAGE MAGE, rangées par aptitude ----------
  function renderChap() {
    const el = $('scr-chap');
    const card = e => {
      const E = EPREUVES[e];
      if (!isOpen(e)) return `<div class="subcard soon"><span class="sc-n">Sous-test ${E.num}</span><b>${E.name}</b><span class="sc-d">${E.desc}</span><span class="sc-soon">Bientôt</span></div>`;
      const v = estimate(e), cs = G.CHAPTERS.filter(c => c.ep === e && c.ready), val = cs.filter(c => S.valid[c.id]).length;
      return `<button class="subcard" data-sub="${e}"><span class="sc-n">Sous-test ${E.num}</span><b>${E.name}</b><span class="sc-d">${E.desc}</span>
        ${marches(v, RAIS(e) ? null : 3)}<span class="sc-s">${RAIS(e) ? `Maîtrise ${estTxt(v, e)}` : `${v}/60`} · ${cs.length} chapitres${val ? ` · ${val} validé${val > 1 ? 's' : ''}` : ''}</span></button>`;
    };
    el.innerHTML = `<div><h2 class="t">Épreuves</h2><p class="sub">Le TAGE MAGE compte 6 sous-épreuves, en 3 aptitudes. Choisis-en une pour voir ses chapitres.</p></div>`
      + DIMS.map(d => `<section class="dim" aria-label="${d.name}"><p class="eyebrow">${d.name}</p><div class="subgrid">${d.subs.map(card).join('')}</div></section>`).join('')
      + (OPEN.length > 1 ? `<button class="row-link" id="m-mix"><span class="rl-k">Entraînement mixte</span><span class="rl-t">Toutes les sous-épreuves</span><span class="rl-s">10 questions mélangées, tirées selon tes lacunes</span>${ICON.chev}</button>` : '')
      + '<p class="sub small center">Bientôt : le TAGE MAGE blanc complet, les 6 sous-épreuves en conditions réelles.</p>';
    el.querySelectorAll('[data-sub]').forEach(b => { b.onclick = () => openSub(b.dataset.sub); });
    if ($('m-mix')) $('m-mix').onclick = () => { S.prac = { ...newMix(readyAll(), 'Mélange · toutes épreuves'), from: 'chap' }; save(); runRef = 'prac'; go('run'); };
  }
  function openSub(e) { setEp(e); go('sub'); }
  // page d'une sous-épreuve : sa note, s'entraîner, son épreuve blanche, puis ses chapitres
  function renderSub() {
    const e = EP(), E = CFG(), el = $('scr-sub'), v = estimate(e), later = G.CHAPTERS.filter(c => !c.ready && inEp(c));
    const started = c => !!S.read[c.id] || chapCount(c.id) > 0;
    const groups = [
      ['À continuer', ready().filter(c => started(c) && !S.valid[c.id])],
      ['À découvrir', ready().filter(c => !started(c))],
      ['Validés', ready().filter(c => S.valid[c.id])],
    ].filter(([, l]) => l.length);
    const row = c => {
      const st = chapStatus(c);
      return `<button class="row-link chrow"${fam(c.id)} data-chap="${c.id}"><span class="rl-k famt">${famName(c.id)}</span><span class="rl-t">${c.name}</span>
        <span class="rl-s">${FREQ[c.freq]} au TAGE MAGE${st.m === null ? '' : ` · maîtrise ${Math.round(st.m * 100)} %`}</span>
        <span class="pips">${stepsOf(c).map(([l, on]) => `<i class="${on ? 'on' : ''}">${on ? ICON.check : ''}${l}</i>`).join('')}</span>${ICON.chev}</button>`;
    };
    el.innerHTML = `<button class="ghost-btn back-btn" id="s-back">${ICON.back}Épreuves</button>
      <div class="box subhead"><p class="rl-k">${dimOf(e).name} · sous-test ${E.num}</p><h2 class="t">${E.name}</h2>${E.scope ? `<p class="sub small">${E.scope}</p>` : ''}
        <div class="est"><span class="v">${RAIS(e) ? estTxt(v, e) : v}</span>${RAIS(e) ? '' : '<span class="u">/60</span>'}<span class="l">${RAIS(e) ? 'maîtrise estimée' : 'note estimée'}</span></div>
        ${marches(v, RAIS(e) ? null : 3)}<div class="marches-l"><span>${stepsDone(v)} marche${stepsDone(v) > 1 ? 's' : ''} sur 6</span>${RAIS(e) ? '' : '<span>Objectif : 36, la 4e marche</span>'}</div>
        <button class="go" id="s-prac">S'entraîner · 10 questions mélangées</button></div>
      ${modesHtml()}
      <div><p class="eyebrow tip-group">Chapitres</p><p class="sub small">${E.intro}</p></div>`
      + groups.map(([t, l]) => `<p class="eyebrow tip-group">${t} · ${l.length}</p><div class="chlist">${l.map(row).join('')}</div>`).join('')
      + (later.length ? `<p class="sub small later">Pour le passage de mars : ${later.map(c => c.name).join(', ')}</p>` : '');
    $('s-back').onclick = () => go('chap');
    $('s-prac').onclick = () => { S.prac = { ...newMix(ready(), `${E.short} · mélange`), from: 'sub' }; save(); runRef = 'prac'; go('run'); };
    if ($('m-exam')) $('m-exam').onclick = startExam;
    el.querySelectorAll('[data-chap]').forEach(b => { b.onclick = () => openChapter(b.dataset.chap); });
  }
  // page d'un chapitre : fiche, entraînement, notions une par une, astuces
  let curChap = null;
  function openChapter(id) { curChap = id; setEp(chapOf(id).ep); go('chapter', 'chap'); }
  // ---------- Parcours d'un chapitre : comprendre (fiche), retenir (réciter), valider (mini-test chronométré) ----------
  const recallOk = id => { const cs = F.recallCards(id), r = S.recall[id] || {}; return cs.length > 0 && cs.every(c => r[c.id] && r[c.id].k); };
  function nextStep(c) {
    const f = F.FICHE2[c.id], ts = G.typesOf(c.id);
    if (!S.read[c.id]) return { t: 'Lire la fiche', s: f ? `La méthode en ${f.time}, avec un schéma et un exemple pas à pas` : 'La méthode du chapitre, avant de t\'exercer', go: () => openFiche(c.id) };
    if (f && !recallOk(c.id)) return { t: 'Réciter les formules', s: `${F.recallCards(c.id).length} cartes à retrouver de tête`, go: () => startRecall(c.id) };
    const weak = ts.filter(t => S.sr[t] && S.sr[t].box <= 1 && (S.stats[t] || []).length).sort((a, b) => recentErrors(b, 5) - recentErrors(a, 5))[0];
    if (weak) return { t: `Retravailler : ${G.TYPES[weak].label}`, s: '6 questions ciblées, de plus en plus dures', go: () => startFocus(weak) };
    const fresh = ts.find(t => !(S.stats[t] || []).length);
    if (fresh) return { t: `Découvrir : ${G.TYPES[fresh].label}`, s: '6 questions ciblées, de plus en plus dures', go: () => startFocus(fresh) };
    if (!S.valid[c.id]) return { t: 'Valider le chapitre', s: '5 questions chronométrées · 4 justes dans les temps', go: () => startValid(c.id) };
    return { t: 'S\'entraîner', s: '10 questions du chapitre, pour garder le niveau', go: () => startPractice(c.id) };
  }
  function renderChapter() {
    const c = curChap && chapOf(curChap);
    if (!c) { go('chap'); return; }
    const st = chapStatus(c), tips = G.TIPS.filter(t => t.chap === c.id), f = F.FICHE2[c.id], nx = nextStep(c);
    const notions = G.typesOf(c.id).map(t => {
      const s = S.sr[t], [k, l] = NOTION_STATUS(s ? s.box : undefined), last = (S.stats[t] || []).slice(-10);
      const info = last.length ? `${Math.round(100 * last.filter(r => r[0]).length / last.length)} % de réussite · ${Math.round(avg(last.map(r => r[1])))} s en moyenne (objectif ${target(t)} s)` : `Jamais travaillée · objectif ${target(t)} s`;
      return `<button class="nrow" data-focus="${t}"><span class="nrow-t"><b>${G.TYPES[t].label}</b><small>${info}</small></span><span class="pill ${k}">${l}</span>${ICON.chev}</button>`;
    }).join('');
    const vd = S.valid[c.id], rc = F.recallCards(c.id).length;
    const steps = [
      ['fiche', 'Comprendre', S.read[c.id] ? 'Fiche lue · la relire' : (f ? `Lire la fiche · ${f.time}` : 'Lire la fiche'), !!S.read[c.id]],
      ...(f ? [['recall', 'Retenir', recallOk(c.id) ? 'Formules sues · réciter à nouveau' : `Réciter les ${rc} formules de tête`, recallOk(c.id)]] : []),
      ['valid', 'Valider', vd ? `Validé le ${vd.d.slice(8)}/${vd.d.slice(5, 7)} · ${vd.ok}/5 · retenter` : '5 questions chronométrées · 4 justes', !!vd],
    ];
    $('scr-chapter').innerHTML = `<button class="ghost-btn back-btn" id="c-back">${ICON.back}${EPREUVES[c.ep].short}</button>
      <div class="box chead"${fam(c.id)}><p class="rl-k"><span class="famt">${EPREUVES[c.ep].short} · ${famName(c.id)}</span> · ${FREQ[c.freq]} au TAGE MAGE · fiches ${c.fiches}</p><h2 class="t">${c.name}</h2>
        <div class="mbar"><div style="width:${Math.round((st.m ?? 0) * 100)}%"></div></div><p class="sub small">${st.text}</p>
        <button class="go" id="c-next"><small>Prochaine étape</small>${nx.t}</button><p class="sub small center">${nx.s}</p></div>
      <div class="box psteps">${steps.map(([id, t, s, done], i) => `<button class="pstep${done ? ' done' : ''}" data-step="${id}"><span class="ic">${done ? ICON.check : i + 1}</span><span><b>${t}</b><small>${s}</small></span>${ICON.chev}</button>`).join('')}
        <button class="pstep" data-step="prac"><span class="ic">${ICON.chev}</span><span><b>S'entraîner librement</b><small>10 questions mélangées du chapitre</small></span>${ICON.chev}</button>
        <label class="tgl"><input type="checkbox" id="c-chrono"${S.prefs.chrono ? ' checked' : ''}><span class="tgl-s" aria-hidden="true"></span><span><b>Chrono par question</b><small>45 à 90 s selon la difficulté</small></span></label></div>
      <div class="box"><p class="eyebrow">Notions</p><p class="sub small">Touche une notion pour 6 questions ciblées, de plus en plus dures.</p><div class="nlist">${notions}</div></div>
      ${tips.length ? `<details class="box tipsfold"><summary><span>Astuces du chapitre · ${tips.length}</span>${ICON.down}</summary>${tips.map(tipCard).join('')}</details>` : ''}`;
    $('c-back').onclick = () => go('sub');
    $('c-next').onclick = nx.go;
    const act = { fiche: () => openFiche(c.id), recall: () => startRecall(c.id), valid: () => startValid(c.id), prac: () => startPractice(c.id) };
    $('scr-chapter').querySelectorAll('[data-step]').forEach(b => { b.onclick = act[b.dataset.step]; });
    $('c-chrono').onchange = e => { S.prefs.chrono = e.target.checked; save(); };
    $('scr-chapter').querySelectorAll('[data-focus]').forEach(b => { b.onclick = () => startFocus(b.dataset.focus); });
  }
  function startValid(id) { curChap = id; S.prac = { ...newValid(id), from: 'chapter' }; save(); runRef = 'prac'; go('run'); }

  // ---------- Fiche visuelle ----------
  // une entrée { h } de l'essentiel est un sous-titre (fiches longues comme la géométrie)
  const essHtml = f => `<div class="fcards">${f.ess.map(e => (e.h ? `<h4 class="fsub">${e.h}</h4>`
    : `<div class="fcard"><p class="fc-t">${e.t}</p><div class="fc-f">${e.f}</div><p class="fc-ex">${e.ex}</p></div>`)).join('')}</div>`;
  const figsOf = f => f.figs || [[f.svg, f.cap]];
  function ficheHtml(id) {
    const f = F.FICHE2[id], exs = [].concat(f.ex);
    return `<nav class="fnav" aria-label="Sommaire de la fiche">${['L\'essentiel', 'En image', 'Reconnaître', 'Pièges', exs.length > 1 ? 'Exemples' : 'Exemple'].map((t, i) => `<button class="fs-c${i + 1}" data-fs="${i + 1}">${t}</button>`).join('')}</nav>
      <section class="fsec fs-c1" id="fs-1"><h3 class="fh"><span>1</span>L'essentiel</h3>${essHtml(f)}</section>
      <section class="fsec fs-c2" id="fs-2"><h3 class="fh"><span>2</span>En image</h3>${figsOf(f).map(([svg, cap]) => `<div class="box fig">${svg}<p class="sub small">${cap}</p></div>`).join('')}</section>
      <section class="fsec fs-c3" id="fs-3"><h3 class="fh"><span>3</span>Reconnaître la question</h3><div class="box rq">${f.rec.map(([a, b]) => `<div class="rq-row"><span class="rq-if">${a}</span><span class="rq-then">${b}</span></div>`).join('')}</div></section>
      <section class="fsec fs-c4" id="fs-4"><h3 class="fh"><span>4</span>Les pièges</h3>${f.traps.map(([bad, good]) => `<div class="trapc"><p class="tr-bad">${ICON.x}<span>${bad}</span></p><p class="tr-good">${ICON.check}<span>${good}</span></p></div>`).join('')}</section>
      <section class="fsec fs-c5" id="fs-5"><h3 class="fh"><span>5</span>${exs.length > 1 ? 'Exemples' : 'Exemple'} pas à pas</h3>${exs.map(x => `<div class="box wex"><p class="wex-q">${x.q}</p><p class="sub small">Cherche d'abord de tête, puis dévoile une étape à la fois.</p>
        <ol class="wex-steps">${x.steps.map(s => `<li hidden>${s}</li>`).join('')}<li class="wex-a" hidden>Réponse : <b>${x.a}</b></li></ol>
        <button class="btn1 wide-btn" data-wx>Voir la 1re étape</button></div>`).join('')}</section>`;
  }
  function openFiche(id) {
    const c = chapOf(id), f = F.FICHE2[id];
    curChap = id;
    S.read[id] = S.read[id] || dayKey(); save();
    $('scr-fiche').innerHTML = `<button class="ghost-btn back-btn" id="f-back">${ICON.back}${c.name}</button>
      ${f ? `<div class="fiche2"${fam(id)}><div class="fhead"><p class="rl-k"><span class="famt">${famName(id)}</span> · fiches ${c.fiches} de ton manuel · ${f.time} de lecture</p><h2 class="t">${c.name}</h2></div>${ficheHtml(id)}</div>
        <div class="acts f-acts"><button class="btn2" id="f-recall">Réciter les formules</button><button class="btn1" id="f-prac">S'entraîner</button></div>`
      : `<div class="box fiche"><p class="eyebrow">Fiches ${c.fiches} de ton manuel</p><h2 class="t">${c.name}</h2>${G.FICHES[id]}</div>
        <button class="big-btn" id="f-prac">S'entraîner : 10 questions</button>`}`;
    go('fiche', 'chap');
    $('f-back').onclick = () => go('chapter');
    $('f-prac').onclick = () => startPractice(id);
    if (f) {
      $('f-recall').onclick = () => startRecall(id);
      $('scr-fiche').querySelectorAll('[data-fs]').forEach(b => { b.onclick = () => $('fs-' + b.dataset.fs).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      // chaque exemple se dévoile étape par étape, indépendamment des autres
      $('scr-fiche').querySelectorAll('.wex').forEach(box => {
        const lis = [...box.querySelectorAll('li')], b = box.querySelector('[data-wx]'); let shown = 0;
        b.onclick = () => {
          lis[shown].hidden = false; shown++;
          if (shown >= lis.length) b.remove();
          else b.textContent = shown === lis.length - 1 ? 'Voir la réponse' : `Étape suivante (${shown + 1}/${lis.length - 1})`;
        };
      });
    }
  }

  // ---------- Réciter : la fiche cachée, on retrouve chaque formule de tête ----------
  let recall = null;
  function startRecall(id) {
    const r = S.recall[id] || {}, cards = F.recallCards(id);
    const order = shuffle(cards.slice()).sort((a, b) => (r[a.id] ? (r[a.id].k ? 2 : 0) : 1) - (r[b.id] ? (r[b.id].k ? 2 : 0) : 1));
    recall = { id, cards: order, i: 0, ok: 0, shown: false };
    curChap = id;
    go('fiche', 'chap');
    $('hdr').hidden = true; document.body.classList.add('focus');
    renderRecall();
  }
  function renderRecall() {
    const v = recall, el = $('scr-fiche');
    window.scrollTo(0, 0);
    if (v.i >= v.cards.length) {
      const all = recallOk(v.id);
      el.innerHTML = `<div class="runq"><div class="box center"><span class="big-check">${ICON.check}</span><h2 class="t">${v.ok} sur ${v.cards.length} de tête</h2>
        <p class="sub">${all ? 'Toutes les formules sont sues. Prochaine étape : t\'exercer, puis valider le chapitre.' : 'Celles à revoir passeront en premier la prochaine fois. Relis-les sur la fiche.'}</p></div>
        <button class="big-btn" id="rc-end">Terminer</button></div>`;
      $('rc-end').onclick = () => { recall = null; go('chapter'); };
      return;
    }
    const c = v.cards[v.i];
    el.innerHTML = `<div class="runq"><div class="run-top"><button class="icon-btn" id="rc-quit" aria-label="Arrêter">${ICON.x}</button><span class="sub">Carte ${v.i + 1} sur ${v.cards.length}</span></div>
      <div class="box flash"${fam(v.id)}><p class="rl-k famt">${chapOf(v.id).name}</p><h2 class="t">${c.q}</h2>
        ${v.shown ? `<div class="fc-f">${c.a}</div>${c.ex ? `<p class="fc-ex">${c.ex}</p>` : ''}` : '<p class="sub">Dis la réponse à voix haute ou écris-la, puis vérifie.</p>'}</div>
      ${v.shown ? '<div class="acts flash-acts"><button class="btn2" id="rc-ko">À revoir</button><button class="btn1" id="rc-ok">Je savais</button></div>'
        : '<button class="big-btn flash-acts" id="rc-show">Voir la réponse</button>'}</div>`;
    $('rc-quit').onclick = () => { recall = null; go('chapter'); };
    if (!v.shown) { $('rc-show').onclick = () => { v.shown = true; renderRecall(); }; return; }
    const mark = ok => {
      (S.recall[v.id] ||= {})[c.id] = { k: ok, last: dayKey() };
      save(); buzz(ok); v.ok += ok ? 1 : 0; v.i++; v.shown = false; renderRecall();
    };
    $('rc-ok').onclick = () => mark(true);
    $('rc-ko').onclick = () => mark(false);
  }
  // ---------- Réflexes : le par-cœur (carrés, cubes, tables, alphabet), le sprint et les astuces ----------
  // [id, nom, détail, sous-épreuves où le réflexe sert]
  const REFL = [['sq', 'Carrés', 'de 1 à 25, dans les deux sens', 'Calcul · Logique'], ['cu', 'Cubes', 'de 1 à 20, dans les deux sens', 'Calcul · Logique'], ['tb', 'Tables', 'de 2 à 9', 'Calcul · Conditions min.'],
    ['ab', 'Alphabet', 'A = 1 … Z = 26', 'Logique · Raisonnement'], ['rc', 'Carré ou cube ?', 'Les reconnaître d\'un coup d\'œil dans une suite', 'Logique'],
    ['dv', 'Divisible par ?', 'Les critères de 2 à 25 : simplifier et éliminer des réponses', 'Calcul · Conditions min.'], ['py', 'Triplets de Pythagore', 'Les 5 du manuel et leurs multiples : 3-4-5, 5-12-13…', 'Calcul']];
  function renderRefl() {
    const sum = window.AMmental ? window.AMmental.summary() : {}, good = G.TIPS.filter(t => tipStatus(t)[0] === 'good').length;
    $('scr-refl').innerHTML = `<div><h2 class="t">Réflexes</h2><p class="sub">Le par-cœur qui fait gagner des secondes. Chaque réflexe indique les sous-épreuves où il sert.</p></div>
      <button class="mode primary" id="x-sprint"><b>Sprint mélangé</b><span>3 min chrono · tous les automatismes${S.sprints.best ? ` · record ${S.sprints.best}` : ''}</span></button>
      <div class="rgrid">${REFL.map(([id, name, sub, use]) => {
        const s = sum[id] || { ok: 0, total: 1 }, p = Math.round(100 * s.ok / s.total);
        return `<button class="rcard${id === 'rc' || id === 'dv' || id === 'py' ? ' wide' : ''}" data-refl="${id}"><span class="rtag">${use}</span><b>${name}</b><span>${sub}</span><span class="mbar" aria-hidden="true"><span style="width:${p}%"></span></span><small>${s.ok}/${s.total} sus par cœur</small></button>`;
      }).join('')}</div>
      <button class="row-link" id="x-tips"><span class="rl-t">Astuces</span><span class="rl-s">${good} maîtrisée${good > 1 ? 's' : ''} sur ${G.TIPS.length} · à lire ou à réviser en cartes</span>${ICON.chev}</button>`;
    $('x-sprint').onclick = startSprint;
    $('x-tips').onclick = () => go('tips');
    $('scr-refl').querySelectorAll('[data-refl]').forEach(b => { b.onclick = () => { window.AMmental.open(b.dataset.refl); go('mental'); }; });
  }
  function renderTipsScreen() {
    const el = $('scr-tips');
    tipRev = null;
    el.innerHTML = `<button class="ghost-btn back-btn" id="tp-back">${ICON.back}Réflexes</button><div><h2 class="t">Astuces</h2></div>${mageSays('clin', 'Une astuce bien apprise, c\'est 20 secondes gagnées par question.', true)}`;
    renderTips(el);
    $('tp-back').onclick = () => go('refl');
  }
  function startPractice(id) { curChap = id; S.prac = { ...newPractice(id), from: 'chapter' }; save(); runRef = 'prac'; go('run'); }

  // ---------- Progrès ----------
  function chart() {
    const pts = Object.entries(S.history).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-30);
    if (pts.length < 2) return '<p class="sub small">La courbe apparaîtra après ta deuxième séance.</p>';
    const W = 320, H = 130, P = 6, x = i => P + i * (W - 2 * P) / (pts.length - 1), y = v => H - P - v / 60 * (H - 2 * P);
    const line = pts.map(([, v], i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const [, last] = pts[pts.length - 1];
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution de la note estimée sur ${pts.length} jours, dernière valeur ${last} sur 60">
      <rect x="0" y="${y(41)}" width="${W}" height="${y(36) - y(41)}" class="band"/>
      ${[0, 20, 40, 60].map(v => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${W - 2}" y="${y(v) - 3}" class="ax">${v}</text>`).join('')}
      <polyline points="${line}" class="ln"/><circle cx="${x(pts.length - 1)}" cy="${y(last)}" r="4" class="dot"/></svg>
      <div class="gauge-l"><span>${pts[0][0].slice(8)}/${pts[0][0].slice(5, 7)}</span><span>Zone verte : objectif 36–41</span><span>aujourd'hui</span></div>`;
  }
  // erreurs des 30 derniers jours, par cause
  function errBox() {
    const since = dayKey(-30);
    const recent = S.errs.filter(e => e[0] >= since && progHas(typeEp(e[1])));
    if (!recent.length) return '';
    const by = {}; recent.forEach(e => { by[e[2]] = (by[e[2]] || 0) + 1; });
    const rows = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<tr><td>${G.CAUSES[c] || 'Erreur de calcul probable'}</td><td class="num">${n}</td></tr>`).join('');
    return `<div class="box"><p class="eyebrow">Tes erreurs sur 30 jours</p><table class="tbl"><tbody>${rows}</tbody></table></div>`;
  }
  function recordsBox() {
    const ex = S.exams, all = readyAll();
    const hist = ex.slice(-6).reverse().map(x => { const n = x.n || 15, full = n === 15; return `<tr><td>${x.d.slice(8)}/${x.d.slice(5, 7)}</td><td>${EPREUVES[x.ep || 'calc'].short}</td><td class="num"><b>${full ? x.score : x.ok}</b>/${full ? 60 : n}</td><td class="num sub">${x.ok}/${n} justes</td></tr>`; }).join('');
    return `<div class="box"><p class="eyebrow">Tes chiffres</p><div class="stat-row stat-grid">
        <div class="stat"><small>Série en cours</small><b>${streakNow()} j</b></div>
        <div class="stat"><small>Meilleure série</small><b>${S.streak.best || 0} j</b></div>
        <div class="stat"><small>Épreuves blanches</small><b>${ex.length}</b></div>
        <div class="stat"><small>Record au sprint</small><b>${S.sprints.best || '–'}</b></div>
        <div class="stat"><small>Questions faites</small><b>${S.total}</b></div>
        <div class="stat"><small>Chapitres validés</small><b>${all.filter(c => S.valid[c.id]).length}/${all.length}</b></div></div>
      ${hist ? `<p class="sub small" style="margin-top:10px">Dernières épreuves blanches</p><table class="tbl"><tbody>${hist}</tbody></table>` : '<p class="sub small" style="margin-top:8px">Fais une épreuve blanche depuis Chapitres pour te mesurer en conditions réelles.</p>'}</div>`;
  }
  // notions à retravailler : vues mais fragiles, triées par erreurs récentes
  function weakBox() {
    const list = Object.entries(S.sr).filter(([t, s]) => G.TYPES[t] && progHas(typeEp(t)) && s.box <= 1)
      .map(([t, s]) => ({ t, err: recentErrors(t, 5), m: typeMastery(t) ?? 0 })).sort((a, b) => b.err - a.err || a.m - b.m).slice(0, 8);
    if (!list.length) return '';
    return `<div class="box"><p class="eyebrow">À retravailler</p>${list.map(x => `<div class="prio-row"><div class="prio-t"><b>${G.TYPES[x.t].label}</b><span>${EPREUVES[typeEp(x.t)].short} · ${chapOf(G.TYPES[x.t].chap).name} · ${x.err ? `${plural(x.err, 'erreur')} sur les 5 dernières` : `maîtrise ${Math.round(x.m * 100)} %`}</span></div><button class="btn2 prio-go" data-focus="${x.t}">Travailler</button></div>`).join('')}</div>`;
  }
  // détail par notion, replié par chapitre
  function notionsBox() {
    const groups = progChaps().map(c => {
      const rows = G.typesOf(c.id).map(t => {
        const h = S.stats[t] || [], s = S.sr[t], [k, l] = NOTION_STATUS(s ? s.box : undefined), last = h.slice(-10);
        return `<tr><td>${G.TYPES[t].label}</td><td class="num"><span class="pill ${k}">${l}</span></td><td class="num">${last.length ? Math.round(100 * last.filter(r => r[0]).length / last.length) + ' %' : '–'}</td><td class="num">${last.length ? Math.round(avg(last.map(r => r[1]))) + ' s' : '–'}</td></tr>`;
      }).join('');
      const ts = G.typesOf(c.id), ok = ts.filter(t => (S.sr[t] || {}).box >= 4).length;
      return `<details class="ngroup"><summary><span><i class="cdot"${fam(c.id)}></i>${c.name}</span><span class="sub small">${ok}/${ts.length} maîtrisées</span></summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Notion</th><th class="num">Statut</th><th class="num">Réussite</th><th class="num">Temps</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
    }).join('');
    return `<div class="box"><p class="eyebrow">Notions par chapitre</p>${groups}<p class="sub small">Réussite et temps sur les 10 dernières questions de chaque notion.</p></div>`;
  }
  // ---------- Transfert : passer sa progression d'un appareil à l'autre (téléphone ↔ ordinateur) ----------
  // Le code contient tout le localStorage de l'appli (TAGE MAGE + réflexes), compressé quand le navigateur sait le faire.
  // Avant un import, la progression de l'appareil est mise de côté pour pouvoir revenir en arrière.
  const SYNC_KEYS = [KEY, 'carres.v1'], PREV = 'automath.avantImport';
  const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  const snapshot = () => { const d = {}; SYNC_KEYS.forEach(k => { const v = localStorage.getItem(k); if (v) d[k] = v; }); return d; };
  const fmtDay = iso => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  async function exportCode() {
    const raw = new TextEncoder().encode(JSON.stringify({ app: 'automath', v: 1, at: new Date().toISOString(), data: snapshot() }));
    return window.CompressionStream ? 'AM1:' + b64(await through(raw, new CompressionStream('gzip'))) : 'AM0:' + b64(raw);
  }
  async function readCode(code) {
    const m = /^AM([01]):([A-Za-z0-9+/=]+)$/.exec(code.replace(/\s+/g, ''));
    if (!m) throw new Error('Ce n\'est pas un code TageUp : vérifie que tu l\'as copié en entier.');
    if (m[1] === '1' && !window.DecompressionStream) throw new Error('Ce navigateur est trop ancien pour lire ce code.');
    let p;
    try {
      let bytes = unb64(m[2]);
      if (m[1] === '1') bytes = await through(bytes, new DecompressionStream('gzip'));
      p = JSON.parse(new TextDecoder().decode(bytes));
      JSON.parse(p.data[KEY]);
    } catch { throw new Error('Le code est incomplet ou abîmé : recopie-le en entier.'); }
    if (p.app !== 'automath') throw new Error('Ce code ne vient pas de TageUp.');
    return p;
  }
  function replaceAll(data) {
    SYNC_KEYS.forEach(k => { if (data[k]) localStorage.setItem(k, data[k]); else localStorage.removeItem(k); });
    location.reload();
  }
  function syncBox() {
    let prev = null; try { prev = JSON.parse(localStorage.getItem(PREV)); } catch {}
    return `<div class="box sync"><p class="eyebrow">Transférer ma progression</p>
      <p class="sub small">Pour passer du téléphone à l'ordinateur (ou l'inverse) : exporte sur l'appareil à jour, puis importe sur l'autre. L'import remplace la progression de l'appareil qui le reçoit.</p>
      <div class="acts"><button class="btn2" id="sy-exp">Exporter</button><button class="btn2" id="sy-imp">Importer</button></div>
      <div id="sy-panel" class="sy-panel" hidden></div>
      ${prev && prev.data ? `<button class="linkish" id="sy-undo">Revenir à la progression d'avant l'import (${fmtDay(prev.at)})</button>` : ''}</div>`;
  }
  function bindSync() {
    const panel = $('sy-panel'), show = h => { panel.hidden = false; panel.innerHTML = h; };
    $('sy-exp').onclick = async () => {
      show('<p class="sub small">Préparation du code…</p>');
      const code = await exportCode(), name = `tageup-${dayKey()}.txt`, file = new File([code], name, { type: 'text/plain' });
      const canShare = navigator.canShare && navigator.canShare({ files: [file] });
      show(`<p class="sub small">Envoie-toi ce code (message, e-mail…) ou le fichier, puis ouvre « Importer » sur l'autre appareil. Il contient ta progression de maintenant : ${plural(S.total, 'question')}, série de ${plural(streakNow(), 'jour')}.</p>
        <textarea class="sy-code" id="sy-code" readonly rows="3" aria-label="Code de transfert">${code}</textarea>
        <div class="acts"><button class="btn1" id="sy-copy">Copier le code</button><button class="btn2" id="sy-file">${canShare ? 'Partager le fichier' : 'Télécharger le fichier'}</button></div>`);
      $('sy-copy').onclick = async () => {
        try { await navigator.clipboard.writeText(code); } catch { $('sy-code').select(); document.execCommand('copy'); }
        $('sy-copy').textContent = 'Code copié';
      };
      $('sy-file').onclick = async () => {
        if (canShare) { try { await navigator.share({ files: [file], title: 'Progression TageUp' }); } catch {} return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
    };
    $('sy-imp').onclick = () => {
      show(`<textarea class="sy-code" id="sy-in" rows="3" placeholder="Colle ici le code exporté depuis l'autre appareil" aria-label="Code à importer"></textarea>
        <div class="acts"><label class="btn2 file-btn">Choisir un fichier<input type="file" id="sy-f" accept=".txt,text/plain" hidden></label><button class="btn1" id="sy-go">Importer</button></div>
        <p class="sy-msg" id="sy-msg" role="status"></p>`);
      const check = async code => {
        const msg = $('sy-msg'); msg.className = 'sy-msg';
        try {
          const p = await readCode(code), d = JSON.parse(p.data[KEY]);
          show(`<p><b>Progression du ${fmtDay(p.at)}</b> : ${plural(d.total || 0, 'question')}.</p>
            <p class="sub small">Elle va remplacer celle de cet appareil (${plural(S.total, 'question')}). Tu pourras revenir en arrière juste après si besoin.</p>
            <div class="acts"><button class="btn2" id="sy-no">Annuler</button><button class="btn1" id="sy-yes">Remplacer</button></div>`);
          $('sy-no').onclick = () => { panel.hidden = true; };
          $('sy-yes').onclick = () => {
            try { localStorage.setItem(PREV, JSON.stringify({ at: new Date().toISOString(), data: snapshot() })); } catch {}
            replaceAll(p.data);
          };
        } catch (err) { msg.className = 'sy-msg bad'; msg.textContent = err.message; }
      };
      $('sy-go').onclick = () => check($('sy-in').value);
      $('sy-f').onchange = async e => { const f = e.target.files[0]; if (f) check(await f.text()); };
    };
    const undo = $('sy-undo');
    if (undo) undo.onclick = () => {
      show(`<p class="sub small">Remettre la progression qu'avait cet appareil avant l'import ? Ce qui a été fait depuis l'import sera perdu.</p>
        <div class="acts"><button class="btn2" id="sy-no">Annuler</button><button class="btn1" id="sy-yes">Revenir en arrière</button></div>`);
      $('sy-no').onclick = () => { panel.hidden = true; };
      $('sy-yes').onclick = () => { const p = JSON.parse(localStorage.getItem(PREV)); localStorage.removeItem(PREV); replaceAll(p.data); };
    };
  }
  const PROG_VIEWS = [['all', 'Résumé'], ['notions', 'Notions'], ['errs', 'Erreurs']];
  let progView = 'all', progEp = 'all';
  const progHas = e => OPEN.includes(e) && (progEp === 'all' || progEp === e);
  const progChaps = () => readyAll().filter(c => progHas(c.ep));
  // point fort et point faible d'une sous-épreuve : ses chapitres déjà évalués
  function forces(e) {
    const ev = G.CHAPTERS.filter(c => c.ep === e && c.ready && chapMastery(c.id) !== null).sort((x, y) => chapMastery(y.id) - chapMastery(x.id));
    if (ev.length < 2) return ev.length ? `1 chapitre évalué : ${ev[0].name}` : 'Pas encore assez de questions pour comparer tes chapitres';
    return `Point fort : ${ev[0].name} · à travailler : ${ev[ev.length - 1].name}`;
  }
  function subsBox() {
    return `<div class="box"><p class="eyebrow">Par sous-épreuve</p>${DIMS.map(d => `<p class="dim-l">${d.name}</p>` + d.subs.map(e => {
      const E = EPREUVES[e];
      if (!isOpen(e)) return `<div class="subrow soon"><span class="sr-t"><b>${E.name}</b><small>Bientôt</small></span></div>`;
      const v = estimate(e), mine = S.exams.filter(x => (x.ep || 'calc') === e), full = E.exam.n === 15;
      const best = mine.length ? ` · record à l'épreuve blanche ${full ? `${Math.max(...mine.map(x => x.score))}/60` : `${Math.max(...mine.map(x => x.ok))}/${E.exam.n}`}` : '';
      return `<button class="subrow" data-sub="${e}"><span class="sr-t"><b>${E.name} <em>${estTxt(v, e)}</em></b><small>${forces(e)}${best}</small></span>${marches(v, RAIS(e) ? null : 3)}${ICON.chev}</button>`;
    }).join('')).join('')}</div>`;
  }
  function renderProg() {
    const k = streakNow();
    const chapRows = progChaps().map(c => {
      const h = S.chaps[c.id] || [], m = chapMastery(c.id), ts = G.typesOf(c.id), ok = ts.filter(t => (S.sr[t] || {}).box >= 4).length;
      return `<tr><td><i class="cdot"${fam(c.id)}></i>${c.name}<span class="sub small block">${progEp === 'all' ? `${EPREUVES[c.ep].short} · ` : ''}${ok}/${ts.length} notions maîtrisées</span></td><td class="num">${m === null ? '–' : Math.round(m * 100) + ' %'}</td><td class="num">${h.length}</td><td class="num">${h.length ? Math.round(avg(h.slice(-15).map(r => r[1]))) + ' s' : '–'}</td></tr>`;
    }).join('');
    const autoRows = Object.entries(G.AUTO).map(([id, a]) => {
      const st = S.auto[id], b = st ? st.box : -1;
      const lvl = b < 0 ? '<span class="sub">À découvrir</span>' : `<span class="lvl" aria-label="Niveau ${b} sur 5">${'●'.repeat(b)}${'○'.repeat(5 - b)}</span>`;
      return `<tr><td>${a.label}</td><td class="num">${lvl}</td><td class="num">${st ? `${st.ok}/${st.n}` : '–'}</td></tr>`;
    }).join('');
    const view = PROG_VIEWS.some(([id]) => id === progView) ? progView : 'all';
    const body = {
      all: `<div class="box lvbox">${mageSays('objectif', `Niveau ${lvOf(S.xp.total)} · ${S.xp.total.toLocaleString('fr-FR')} XP en tout${xpToday() ? `, dont ${xpToday()} aujourd'hui` : ''}.`, false, 48)}${levelBar(true)}
        <details class="xprules"><summary>Comment gagner de l'XP</summary><table class="tbl"><tbody>${XP_RULES.map(([w, p, n]) => `<tr><td>${w}${n ? `<span class="sub small block">${n}</span>` : ''}</td><td class="num"><b>${p}</b></td></tr>`).join('')}</tbody></table></details></div>
      ${subsBox()}
      ${OPEN.includes('calc') ? `<div class="box"><p class="eyebrow">Évolution · note de calcul</p>${chart()}</div>` : ''}
      ${recordsBox()}
      ${syncBox()}
      <div class="reset" id="p-reset"><button class="ghost-btn" id="p-reset-ask">Réinitialiser ma progression TAGE MAGE</button></div>`,
      notions: `<div class="box"><p class="eyebrow">Par chapitre</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Chapitre</th><th class="num">Maîtrise</th><th class="num">Faites</th><th class="num">Temps</th></tr></thead><tbody>${chapRows}</tbody></table></div>
        <p class="sub small">Maîtrise sur les 15 dernières questions : juste en moins de 90 s = 1 point, juste mais lent = 0,6.</p></div>
      ${notionsBox()}
      ${!(progEp === 'all' || progEp === 'calc') ? '' : `<div class="box"><p class="eyebrow">Automatismes</p><table class="tbl"><tbody>${autoRows}</tbody></table></div>`}
      <p class="sub small center">${plural(Object.keys(S.sr).length, 'notion')} suivie${Object.keys(S.sr).length > 1 ? 's' : ''}, ${dueNotions(0, true).length} à réviser aujourd'hui.</p>`,
      errs: (weakBox() + errBox()) || `<div class="box">${mageSays('content', 'Aucune erreur enregistrée pour l\'instant. Tes notions fragiles et les causes de tes erreurs apparaîtront ici.')}</div>`,
    }[view];
    $('scr-prog').innerHTML = `
      <div><h2 class="t">Progrès</h2></div>
      <div class="seg seg3" role="tablist" aria-label="Vues">${PROG_VIEWS.map(([id, l]) => `<button role="tab" data-pv="${id}" aria-selected="${id === view}">${l}</button>`).join('')}</div>
      ${view !== 'all' && OPEN.length > 1 ? `<div class="fchips" role="group" aria-label="Filtrer par sous-épreuve">${[['all', 'Toutes'], ...OPEN.map(e => [e, EPREUVES[e].short])].map(([id, l]) => `<button data-pe="${id}" aria-pressed="${progEp === id}">${l}</button>`).join('')}</div>` : ''}
      ${body}`;
    $('scr-prog').querySelectorAll('[data-pe]').forEach(b => { b.onclick = () => { progEp = b.dataset.pe; renderProg(); }; });
    $('scr-prog').querySelectorAll('[data-sub]').forEach(b => { b.onclick = () => openSub(b.dataset.sub); });
    $('scr-prog').querySelectorAll('[data-pv]').forEach(b => { b.onclick = () => { progView = b.dataset.pv; renderProg(); window.scrollTo(0, 0); }; });
    $('scr-prog').querySelectorAll('[data-focus]').forEach(b => { b.onclick = () => startFocus(b.dataset.focus); });
    if ($('sy-exp')) bindSync();
    if ($('p-reset-ask')) $('p-reset-ask').onclick = () => {
      $('p-reset').innerHTML = '<span>Effacer la note, les statistiques, les révisions et la série ? Le calcul mental n\'est pas touché.</span><button class="ghost-btn danger" id="p-yes">Effacer</button><button class="ghost-btn" id="p-no">Annuler</button>';
      $('p-yes').onclick = () => { try { localStorage.removeItem(KEY); } catch {} location.reload(); };
      $('p-no').onclick = renderProg;
    };
  }

  // ---------- Clavier (ordinateur) ----------
  document.addEventListener('keydown', e => {
    if (AM.view !== 'run' || e.ctrlKey || e.metaKey || e.altKey) return;
    const s = cur(); if (!s) return;
    if (e.key === 'Escape') { quit(); return; }
    if (runRef === 'sprint' && !s.done) {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); sprintKey(e.key); }
      else if (e.key === ',' || e.key === '.') { e.preventDefault(); sprintKey(','); }
      else if (e.key === 'Backspace') { e.preventDefault(); sprintKey('del'); }
      else if (e.key === 'Enter') { e.preventDefault(); sprintKey('ok'); }
      return;
    }
    if (runRef === 'exam' && !s.done) {
      const k = 'abcde'.indexOf(e.key.toLowerCase()); if (k >= 0) { e.preventDefault(); const o = document.querySelectorAll('#r-opts .opt')[k]; if (o) o.click(); }
      else if (e.key === 'ArrowRight') examGo(s, s.cur + 1); else if (e.key === 'ArrowLeft') examGo(s, s.cur - 1);
      return;
    }
    const btn = $('r-next') || $('r-go') || $('r-home');
    if (e.key === 'Enter' && btn) { e.preventDefault(); btn.click(); return; }
    if (s.done) return;
    const blk = s.blocks[s.b];
    if (blk.i >= blk.items.length || (blk.intro && !blk.introDone) || blk.answered) return;
    if (blk.id === 'warm') {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); numKey(e.key); }
      else if (e.key === ',' || e.key === '.') { e.preventDefault(); numKey(','); }
      else if (e.key === 'Backspace') { e.preventDefault(); numKey('del'); }
      else if (e.key === 'Enter') { e.preventDefault(); numKey('ok'); }
      return;
    }
    const k = 'abcde'.indexOf(e.key.toLowerCase()), n = '12345'.indexOf(e.key), i = k >= 0 ? k : n;
    if (i >= 0) { e.preventDefault(); choose(i); }
  });

  document.addEventListener('visibilitychange', () => { if (!document.hidden && AM.view === 'home') renderHome(); });
  migrate(); save();
  go('home');
})();
