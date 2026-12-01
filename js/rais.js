// Raisonnement (sous-test 3 du TAGE MAGE, partie énigmes) : générateurs de questions, astuces et chapitres.
// Chaque énigme est tirée au hasard puis résolue par énumération de tous les cas possibles (jours, ordres,
// coupables, placements…) : la bonne réponse est celle que l'énumération trouve, jamais une valeur écrite à la main.
// Installé par gen.js, qui fournit ses outils (def, numQ, E…).
(function (root) {
  'use strict';
  function install(H) {
    const { def, numQ, E, nf, pick, int, shuffle, TIPS, CAUSES } = H;
    CAUSES.logique = 'Erreur de logique';

    // ---------- Outils ----------
    const J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
    const mod = (a, n) => ((a % n) + n) % n;
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const ou = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ou ' + a[a.length - 1]);
    const et = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]);
    const sample = (a, n) => shuffle(a.slice()).slice(0, n);
    const perms = a => (a.length <= 1 ? [a.slice()] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
    const ul = a => `<ul class="qlist">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
    const tbl = (head, rows) => `<div class="tbl-wrap"><table class="qtab">${head ? `<tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
    const NONE = 'On ne peut pas savoir';
    const vow0 = w => /^[aeiouyéèêâîôûh]/i.test(w);
    const que = x => (vow0(x) ? `qu'${x}` : `que ${x}`);
    const deN = x => (vow0(x) ? `d'${x}` : `de ${x}`);
    const OK = '✓', KO = '✗';

    // QCM à réponses en texte. bads : textes ou [texte, cause, explication de l'erreur].
    // o.order(texte) : ordre d'affichage (jours, dates…) ; sinon mélangé. o.last : réponse fixée en E (« On ne peut pas savoir »).
    function txtQ(meta, good, bads, o = {}) {
      const pool = [], seen = new Set();
      const add = (t, why) => { if (t == null || seen.has(t)) return; seen.add(t); pool.push({ t, why }); };
      const goodLast = !!o.last && good === o.last;
      if (o.last) seen.add(o.last);
      if (!goodLast) add(good, null);
      bads.forEach(b => (Array.isArray(b) ? add(b[0], b[1] ? [b[1], b[2]] : null) : add(b, null)));
      const list = pool.slice(0, o.last ? 4 : 5);
      if (o.order) list.sort((a, b) => o.order(a.t) - o.order(b.t)); else shuffle(list);
      if (o.last) list.push({ t: o.last, why: goodLast ? null : (o.lastWhy || ['logique', 'Les informations suffisent pour conclure : reprends le raisonnement pas à pas.']) });
      return { ...meta, choices: list.map(x => ({ k: x.t, h: x.t, ...(x.why ? { why: x.why } : {}) })), ans: list.findIndex(x => x.t === good) };
    }
    // jours possibles : réponse « mardi ou jeudi », pièges = autres jours ou paires de jours, dans l'ordre de la semaine
    const dayTxt = ds => cap(ou(ds.slice().sort((a, b) => a - b).map(d => J[d])));
    function daySetQ(meta, ans, why) {
      const key = s => s.slice().sort((a, b) => a - b).join(), aKey = key(ans), cands = [];
      for (let d = 0; d < 7; d++) cands.push([d]);
      for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) cands.push([a, b]);
      const bads = shuffle(cands.filter(c => key(c) !== aKey && c.length <= Math.max(2, ans.length)))
        .sort((x, y) => Math.abs(x.length - ans.length) - Math.abs(y.length - ans.length)).slice(0, 8).map(c => [dayTxt(c), ...why]);
      const first = t => J.indexOf(t.toLowerCase().split(/,| ou /)[0].trim()) * 10 + t.split(/,| ou /).length;
      return txtQ(meta, dayTxt(ans), shuffle(bads), { order: first });
    }

    // =====================================================================
    // Logique formelle (fiche 73)
    // =====================================================================
    const IMPL = [
      ['il pleut', 'il ne pleut pas', 'le match est annulé', 'le match n\'est pas annulé'],
      ['Léa conduit', 'Léa ne conduit pas', 'Léa a son permis', 'Léa n\'a pas son permis'],
      ['le magasin est ouvert', 'le magasin est fermé', 'la lumière est allumée', 'la lumière est éteinte'],
      ['Hugo gagne la course', 'Hugo ne gagne pas la course', 'Hugo est qualifié', 'Hugo n\'est pas qualifié'],
      ['ce nombre est divisible par 6', 'ce nombre n\'est pas divisible par 6', 'ce nombre est pair', 'ce nombre est impair'],
      ['Inès révise', 'Inès ne révise pas', 'Inès réussit', 'Inès échoue'],
      ['le train est en retard', 'le train est à l\'heure', 'Paul rate sa correspondance', 'Paul ne rate pas sa correspondance'],
      ['il fait beau', 'il ne fait pas beau', 'nous allons à la plage', 'nous n\'allons pas à la plage'],
      ['Zoé est à Lyon', 'Zoé n\'est pas à Lyon', 'Zoé est en France', 'Zoé n\'est pas en France'],
      ['l\'alarme sonne', 'l\'alarme ne sonne pas', 'tout le monde sort', 'quelqu\'un reste à l\'intérieur'],
    ];
    const si = (a, b) => `Si ${a}, alors ${b}.`;
    def('lof.contra', 'lof', 1, 'Contraposée', 'contra', () => {
      const [A, nA, B, nB] = pick(IMPL);
      return txtQ({ text: `On sait que : « ${si(A, B)} »<br>Quelle proposition est forcément vraie ?`,
        exp: E({ r: `<p>Une implication A → B équivaut à sa <b>contraposée</b> non B → non A : on inverse <b>et</b> on nie les deux.</p><p>Ici : si ${nB}, alors ${nA}.</p>`,
          p: `<p>La réciproque (B → A) et « non A → non B » sont fausses en général : ${B} peut arriver pour une autre raison.</p>` }), chk: { k: 'contra' } },
      si(nB, nA), [
        [si(B, A), 'logique', 'C\'est la réciproque : B peut être vrai sans A.'],
        [si(nA, nB), 'logique', 'Erreur classique : si A est faux, on ne sait rien sur B.'],
        [si(nB, A), 'logique', 'Contraposée incomplète : il faut aussi nier A.'],
        [si(A, nB), 'enonce', 'C\'est le contraire de la phrase de départ.'],
      ]);
    });

    const QW = [['chat', 'chats', 'gris', 'gris'], ['élève', 'élèves', 'présent', 'présents'], ['joueur', 'joueurs', 'fatigué', 'fatigués'], ['candidat', 'candidats', 'admis', 'admis'],
      ['salarié', 'salariés', 'satisfait', 'satisfaits'], ['gâteau', 'gâteaux', 'sucré', 'sucrés'], ['train', 'trains', 'complet', 'complets'], ['client', 'clients', 'fidèle', 'fidèles']];
    def('lof.neg', 'lof', 1, 'Nier tous, certains, aucun', 'neg', () => {
      const [S, P, a, aP] = pick(QW);
      const F = { tous: `Tous les ${P} sont ${aP}.`, unpas: `Au moins un ${S} n'est pas ${a}.`, aucun: `Aucun ${S} n'est ${a}.`, un: `Au moins un ${S} est ${a}.`,
        cert: `Certains ${P} sont ${aP}.`, certpas: `Certains ${P} ne sont pas ${aP}.` };
      const compat = 'Compatible avec la phrase de départ : les deux peuvent être vraies en même temps, ce n\'est donc pas son contraire.';
      const [o, c, bads] = pick([
        ['tous', 'unpas', [['aucun', 'Trop fort : pour contredire « tous », un seul contre-exemple suffit.'], ['un', compat], ['cert', compat], ['tous', 'C\'est la phrase de départ.']]],
        ['aucun', 'un', [['tous', 'Trop fort : pour contredire « aucun », il suffit d\'un seul.'], ['unpas', compat], ['certpas', compat], ['aucun', 'C\'est la phrase de départ.']]],
        ['cert', 'aucun', [['certpas', 'Piège classique : « certains ne sont pas » peut être vrai en même temps que « certains sont ».'], ['tous', 'Le contraire de « certains sont » est « aucun n\'est ».'], ['unpas', compat], ['cert', 'C\'est la phrase de départ.']]],
        ['certpas', 'tous', [['aucun', 'Piège classique : le contraire de « certains ne sont pas » est « tous sont ».'], ['cert', compat], ['un', compat], ['certpas', 'C\'est la phrase de départ.']]],
      ]);
      return txtQ({ text: `Quelle est la négation (le contraire logique) de : « ${F[o]} » ?`,
        exp: E({ r: `<p>${tbl(['Phrase', 'Sa négation'], [['Tous … sont', 'Au moins un … n\'est pas'], ['Certains … sont', 'Aucun … n\'est'], ['Aucun … n\'est', 'Au moins un … est'], ['Certains … ne sont pas', 'Tous … sont']])}</p><p>Donc : « ${F[c]} »</p>`,
          p: '<p>La négation doit être vraie exactement quand la phrase est fausse. « Aucun » est trop fort pour nier « tous » : un seul contre-exemple suffit.</p>' }), chk: { k: 'neg' } },
      F[c], bads.map(([k, m]) => [F[k], 'logique', m]));
    });

    const OBJ = [['un chien', 'de chien', 'chien'], ['un chat', 'de chat', 'chat'], ['un vélo', 'de vélo', 'vélo'], ['une voiture', 'de voiture', 'voiture'], ['un piano', 'de piano', 'piano'], ['une moto', 'de moto', 'moto']];
    const MEN = ['Hugo', 'Malik', 'Arnaud', 'Paul', 'Léo', 'Nathan'];
    const CMP = [['plus riche', 'moins riche', 'aussi riche'], ['plus grand', 'plus petit', 'aussi grand'], ['plus âgé', 'plus jeune', 'aussi âgé'], ['plus rapide', 'plus lent', 'aussi rapide']];
    def('lof.morgan', 'lof', 2, 'Négation de et, ou, plus que', 'morgan', () => {
      const N = pick(MEN), [a, b] = sample(OBJ, 2), kind = pick(['et', 'ou', 'cmp']);
      const tab = tbl(['Phrase', 'Sa négation'], [['A et B', 'non A ou non B'], ['A ou B', 'ni A ni B'], ['A plus … que B', 'A moins … que B, ou autant']]);
      if (kind === 'cmp') {
        const [up, down, eq] = pick(CMP), Y = pick(MEN.filter(x => x !== N));
        return txtQ({ text: `Quelle est la négation de : « ${N} est ${up} ${que(Y)}. » ?`,
          exp: E({ r: `<p>Le contraire de « ${up} » n'est pas seulement « ${down} » : il y a aussi l'égalité. Négation : ${N} est ${down} ${que(Y)}, ou ${eq} que lui.</p>${tab}`, p: '<p>Oublier le cas d\'égalité est l\'erreur la plus fréquente.</p>' }), chk: { k: 'morgan' } },
        `${N} est ${down} ${que(Y)}, ou ${eq} que lui.`, [
          [`${N} est ${down} ${que(Y)}.`, 'logique', 'Tu oublies le cas où ils sont à égalité.'],
          [`${N} est ${eq} ${que(Y)}.`, 'logique', 'Ce n\'est qu\'un des deux cas possibles.'],
          [`${Y} est ${down} ${que(N)}.`, 'enonce', 'C\'est la même chose que la phrase de départ, dite dans l\'autre sens.'],
          [`${Y} est ${up} ${que(N)}.`, 'logique', 'Tu oublies le cas où ils sont à égalité.'],
        ]);
      }
      const AND = `${N} n'a pas ${a[1]}, ou n'a pas ${b[1]}.`, NOR = `${N} n'a ni ${a[2]} ni ${b[2]}.`;
      const orig = kind === 'et' ? `${N} a ${a[0]} et ${b[0]}.` : `${N} a ${a[0]} ou ${b[0]}.`;
      return txtQ({ text: `Quelle est la négation de : « ${orig} » ?`,
        exp: E({ r: `<p>${kind === 'et' ? 'Pour que « A et B » soit faux, il suffit qu\'<b>un des deux</b> manque : non A ou non B.' : 'Pour que « A ou B » soit faux, il faut que les <b>deux</b> manquent : ni A ni B.'}</p>${tab}`,
          p: `<p>${kind === 'et' ? '« Ni A ni B » est trop fort : c\'est la négation de « A ou B ».' : '« Non A ou non B » est trop faible : c\'est la négation de « A et B ».'}</p>` }), chk: { k: 'morgan' } },
      kind === 'et' ? AND : NOR, [
        kind === 'et' ? [NOR, 'logique', 'Trop fort : c\'est la négation de « A ou B ».'] : [AND, 'logique', 'Trop faible : c\'est la négation de « A et B ».'],
        [`${N} a ${a[0]} mais pas ${b[1]}.`, 'logique', 'Ce n\'est qu\'un des cas possibles.'],
        [`${N} n'a pas ${a[1]} mais a ${b[0]}.`, 'logique', 'Ce n\'est qu\'un des cas possibles.'],
        kind === 'et' ? [`${N} a ${a[0]} ou ${b[0]}.`, 'logique', 'Compatible avec la phrase de départ : ce n\'est pas son contraire.'] : [`${N} a ${a[0]} et ${b[0]}.`, 'logique', 'Compatible avec la phrase de départ : ce n\'est pas son contraire.'],
      ]);
    });

    const MAT = ['anglais', 'espagnol', 'maths', 'droit', 'chinois', 'marketing', 'finance'];
    const WOMEN = ['Julie', 'Emma', 'Nora', 'Inès', 'Léna', 'Sarah'];
    def('lof.chain', 'lof', 3, 'Implications en chaîne', 'chain', () => {
      const N = pick(WOMEN), V = sample(MAT, 4), vb = p => (p ? 'choisit' : 'ne choisit pas');
      let W; do W = V.map(() => Math.random() < 0.5); while (W.every(x => x) || W.every(x => !x));
      const o = shuffle([0, 1, 2, 3]), im = [];
      for (let i = 0; i < 3; i++) { const a = o[i], b = o[i + 1]; im.push(Math.random() < 0.5 ? { a, pa: W[a], b, pb: W[b] } : { a: b, pa: !W[b], b: a, pb: !W[a], contra: true }); }
      const da = o[int(0, 3)], db = pick(o.filter(x => x !== da));
      im.push({ a: da, pa: !W[da], b: db, pb: Math.random() < 0.5, decoy: true }); // condition fausse : ne sert à rien
      const fact = [o[0], W[o[0]]];
      const sols = [];
      for (let m = 0; m < 16; m++) { const w = [0, 1, 2, 3].map(i => !!((m >> i) & 1)); if (w[fact[0]] === fact[1] && im.every(x => w[x.a] !== x.pa || w[x.b] === x.pb)) sols.push(w); }
      if (sols.length !== 1) throw new Error('lof.chain : solution non unique');
      const desc = w => { const t = V.filter((_, i) => w[i]); return t.length ? `Seulement ${et(t)}` : 'Aucune des quatre'; };
      const lines = [`${N} ${vb(fact[1])} ${V[fact[0]]}.`, ...shuffle(im.slice()).map(x => `Si elle ${vb(x.pa)} ${V[x.a]}, elle ${vb(x.pb)} ${V[x.b]}.`)];
      const steps = [`On part du seul fait sûr : elle ${vb(fact[1])} ${V[fact[0]]}.`, ...im.filter(x => !x.decoy).map(x => (x.contra
        ? `« Si elle ${vb(x.pa)} ${V[x.a]}, elle ${vb(x.pb)} ${V[x.b]} » se lit par sa contraposée : elle ${vb(!x.pb)} ${V[x.b]} → elle ${vb(!x.pa)} ${V[x.a]}.`
        : `Elle ${vb(x.pa)} ${V[x.a]} → elle ${vb(x.pb)} ${V[x.b]}.`))];
      const dc = im.find(x => x.decoy);
      return txtQ({ text: `${N} choisit ses options parmi ${et(V)}. On sait que :${ul(lines)}Que choisit-elle parmi ces quatre options ?`,
        exp: E({ r: `${ul(steps)}<p>Donc : ${desc(W).toLowerCase()}.</p>`, p: `<p>La phrase « Si elle ${vb(dc.pa)} ${V[dc.a]}… » ne sert à rien : sa condition est fausse, elle ne permet de rien conclure.</p>` }),
        chk: { k: 'chain', fact, im: im.map(x => [x.a, x.pa, x.b, x.pb]), W } },
      desc(W), [0, 1, 2, 3].map(i => [desc(W.map((x, j) => (j === i ? !x : x))), 'logique', 'Une des implications n\'est pas respectée : reprends la chaîne depuis le fait sûr.']));
    });

    // =====================================================================
    // Menteurs et vérité (fiches 74 et 75)
    // =====================================================================
    const BOYS = ['Valentin', 'Ryan', 'Olivier', 'Sacha', 'Hugo', 'Nathan', 'Karim', 'Tom'];
    const daysList = L => et([...L].sort((a, b) => a - b).map(d => `le ${J[d]}`));
    const lieSet = () => { if (Math.random() < 0.6) { const s = int(0, 6), n = int(2, 4); return new Set(Array.from({ length: n }, (_, i) => mod(s + i, 7))); } return new Set(sample([0, 1, 2, 3, 4, 5, 6], int(2, 4))); };
    // phrase sur soi-même : [décalage en jours, parle de mensonge ?, texte]
    const SELF = [[-1, true, 'Hier, j\'ai menti.'], [-1, false, 'Hier, j\'ai dit la vérité.'], [1, true, 'Demain, je mentirai.'], [1, false, 'Demain, je dirai la vérité.'],
      [-2, true, 'Avant-hier, j\'ai menti.'], [-2, false, 'Avant-hier, j\'ai dit la vérité.'], [2, true, 'Après-demain, je mentirai.'], [2, false, 'Après-demain, je dirai la vérité.']];
    const calRow = L => J.map((_, d) => (L.has(d) ? 'M' : 'V'));
    def('ment.cal', 'ment', 2, 'Menteur et jours de la semaine', 'mentcal', () => {
      for (;;) {
        const N = pick(BOYS), L = lieSet(), st = sample(SELF, Math.random() < 0.5 ? 1 : 2);
        const holds = (s, d) => L.has(mod(d + s[0], 7)) === s[1];
        const okDay = d => st.every(s => holds(s, d) === !L.has(d));
        const sol = [0, 1, 2, 3, 4, 5, 6].filter(okDay);
        if (!sol.length || sol.length > 2) continue;
        const rows = [['Ce jour', ...calRow(L)], ...st.map((s, i) => [`Phrase${st.length > 1 ? ' ' + (i + 1) : ''}`, ...J.map((_, d) => (holds(s, d) ? 'vrai' : 'faux'))]), ['Possible ?', ...J.map((_, d) => (okDay(d) ? OK : KO))]];
        return daySetQ({ text: `${N} ment ${daysList(L)}, et dit la vérité les autres jours. Un jour, il affirme : ${st.map(s => `« ${s[2]} »`).join(' et ')}<br>Quel(s) jour(s) peut-on être ?`,
          exp: E({ r: `<p>Un jour convient si la phrase est <b>vraie</b> un jour de vérité (V), ou <b>fausse</b> un jour de mensonge (M).</p>${tbl(['', ...J.map(j => j.slice(0, 3))], rows)}<p>Jours possibles : ${ou(sol.map(d => J[d]))}.</p>`,
            p: '<p>Un menteur ne dit que des phrases fausses : un jour de mensonge, sa phrase doit être fausse.</p>' }), chk: { k: 'cal', L: [...L], st: st.map(s => [s[0], s[1]]), sol } },
        sol, ['logique', 'Vérifie la phrase jour par jour dans le tableau M / V.']);
      }
    });

    const WHEN = { '-3': 'il y a trois jours', '-2': 'avant-hier', '-1': 'hier', 1: 'demain', 2: 'après-demain', 3: 'dans trois jours' };
    const aboutOther = (X, off, lie) => (off > 0 ? `${X} ${lie ? 'mentira' : 'dira la vérité'} ${WHEN[off]}` : `${X} ${lie ? 'a menti' : 'a dit la vérité'} ${WHEN[off]}`);
    def('ment.cal2', 'ment', 3, 'Deux menteurs et un calendrier', 'mentcal', () => {
      for (;;) {
        const [A, B] = sample(BOYS, 2), La = lieSet(), Lb = lieSet();
        if ([...La].join() === [...Lb].join()) continue;
        const sa = [pick([-3, -2, -1, 1, 2, 3]), Math.random() < 0.6], sb = [pick([-3, -2, -1, 1, 2, 3]), Math.random() < 0.6];
        const ha = d => Lb.has(mod(d + sa[0], 7)) === sa[1], hb = d => La.has(mod(d + sb[0], 7)) === sb[1];
        const okDay = d => ha(d) === !La.has(d) && hb(d) === !Lb.has(d);
        const sol = [0, 1, 2, 3, 4, 5, 6].filter(okDay);
        if (!sol.length || sol.length > 3) continue;
        const rows = [[A, ...calRow(La)], [B, ...calRow(Lb)], [`Dit ${A}`, ...J.map((_, d) => (ha(d) ? 'vrai' : 'faux'))], [`Dit ${B}`, ...J.map((_, d) => (hb(d) ? 'vrai' : 'faux'))], ['Possible ?', ...J.map((_, d) => (okDay(d) ? OK : KO))]];
        return daySetQ({ text: `${A} ment ${daysList(La)} ; ${B} ment ${daysList(Lb)}. Les autres jours, ils disent la vérité.<br>${A} affirme : « ${aboutOther(B, ...sa)}. »<br>${B} affirme : « ${aboutOther(A, ...sb)}. »<br>Quel(s) jour(s) peut-on être ?`,
          exp: E({ r: `<p>Fais le tableau M / V des deux, puis teste chaque jour : la phrase de chacun doit être vraie s'il dit la vérité ce jour-là, fausse s'il ment.</p>${tbl(['', ...J.map(j => j.slice(0, 3))], rows)}<p>Jours possibles : ${ou(sol.map(d => J[d]))}.</p>`,
            p: '<p>Les deux conditions doivent tenir le même jour : teste d\'abord la phrase la plus contraignante, puis vérifie l\'autre seulement sur les jours restants.</p>' }),
          chk: { k: 'cal2', La: [...La], Lb: [...Lb], sa, sb, sol } },
        sol, ['logique', 'Une des deux phrases ne tient pas ce jour-là : vérifie-les toutes les deux.']);
      }
    });

    def('ment.file', 'ment', 2, 'File de menteurs', 'file', () => {
      const N = int(9, 41), v = pick(['tous', 'un']);
      const claim = v === 'tous' ? 'Toutes les personnes derrière moi mentent' : 'Au moins une personne derrière moi ment';
      const ok = [true, false].filter(t1 => { const t = [t1]; for (let i = 1; i < N; i++) t.push(!t[i - 1]); const o = t.slice(1); return (v === 'tous' ? o.every(x => !x) : o.some(x => !x)) === t1; });
      if (ok.length !== 1) throw new Error('ment.file');
      const t1 = ok[0], liars = t1 ? Math.floor(N / 2) : Math.ceil(N / 2);
      const askTrue = Math.random() < 0.3, ans = askTrue ? N - liars : liars;
      return numQ({ text: `${N} personnes font la queue devant un guichet. Chacune ment toujours ou dit toujours la vérité. Chacune affirme : « La personne juste devant moi ment. », sauf la première de la file (au guichet), qui affirme : « ${claim}. »<br>Combien de personnes ${askTrue ? 'disent la vérité' : 'mentent'} ?`,
        exp: E({ r: `<p>Teste la 1re personne. ${v === 'tous' ? 'Si elle disait vrai, la 2e mentirait, donc la 3e dirait vrai : contradiction. Elle <b>ment</b>.' : 'Si elle mentait, tous ceux derrière diraient vrai ; mais la 2e dirait vrai, donc la 3e mentirait : contradiction. Elle <b>dit vrai</b>.'}</p>
          <p>Ensuite, chacun accuse celui de devant : sincères et menteurs alternent. ${t1 ? 'V, M, V, M…' : 'M, V, M, V…'} Sur ${N} personnes : ${liars} menteurs et ${N - liars} sincères.</p>`,
          p: '<p>Ne dessine pas les 41 personnes : un petit exemple (7 personnes) suffit pour voir l\'alternance.</p>' }), chk: { k: 'file', N, v, askTrue } },
      ans, [[N - ans, 'enonce', `Tu as compté ${askTrue ? 'les menteurs' : 'ceux qui disent la vérité'}.`], [N - 1, 'logique', 'Deux voisins ne peuvent pas mentir tous les deux : l\'accusation d\'un menteur est fausse, donc son voisin est sincère.'],
        [1, 'logique', 'Les accusations en chaîne font alterner sincères et menteurs.'], [ans + 1, 'calc', 'Erreur de comptage dans l\'alternance.']], { min: 0, dp: 0 });
    });

    const BOX = ['bleue', 'rouge', 'verte', 'jaune', 'noire'];
    def('ment.box', 'ment', 3, 'Messages vrais ou faux', 'boxes', () => {
      for (;;) {
        const msgs = BOX.map((_, i) => {
          const others = [0, 1, 2, 3, 4].filter(x => x !== i), [x, y] = sample(others, 2);
          return pick([
            { t: 'Le trésor est dans cette boîte.', f: p => p === i }, { t: 'Le trésor n\'est pas dans cette boîte.', f: p => p !== i },
            { t: `Le trésor est dans la boîte ${BOX[x]}.`, f: p => p === x }, { t: `Le trésor n'est pas dans la boîte ${BOX[x]}.`, f: p => p !== x },
            { t: `Le trésor n'est ni dans la boîte ${BOX[x]}, ni dans la ${BOX[y]}.`, f: p => p !== x && p !== y },
            { t: `Le trésor est dans la boîte ${BOX[x]} ou dans la ${BOX[y]}.`, f: p => p === x || p === y },
          ]);
        });
        const nTrue = [0, 1, 2, 3, 4].map(p => msgs.filter(m => m.f(p)).length);
        const conds = [];
        for (let k = 1; k <= 4; k++) {
          const a = [0, 1, 2, 3, 4].filter(p => nTrue[p] === k); if (a.length === 1) conds.push(['vrai', k, a[0]]);
          const b = [0, 1, 2, 3, 4].filter(p => 5 - nTrue[p] === k); if (b.length === 1) conds.push(['faux', k, b[0]]);
        }
        if (!conds.length) continue;
        const [kind, k, ans] = pick(conds);
        const ct = kind === 'vrai' ? (k === 1 ? 'un seul message est vrai' : `exactement ${k} messages sont vrais`) : (k === 1 ? 'un seul message est faux' : `exactement ${k} messages sont faux`);
        return txtQ({ text: `Cinq boîtes fermées portent chacune un message. Une seule contient un trésor, et ${ct}.${ul(msgs.map((m, i) => `Boîte ${BOX[i]} : « ${m.t} »`))}Dans quelle boîte est le trésor ?`,
          exp: E({ r: `<p>Suppose le trésor dans chaque boîte tour à tour et compte les messages ${kind === 'vrai' ? 'vrais' : 'faux'}.</p>${tbl(['Trésor dans', `Messages ${kind === 'vrai' ? 'vrais' : 'faux'}`], BOX.map((b, p) => [`la ${b}`, `${kind === 'vrai' ? nTrue[p] : 5 - nTrue[p]}${p === ans ? ' ' + OK : ''}`]))}<p>Seule la boîte ${BOX[ans]} donne ${k} message${k > 1 ? 's' : ''} ${kind === 'vrai' ? 'vrai' : 'faux'}${k > 1 ? 's' : ''}.</p>`,
            p: '<p>Deux messages contradictoires (« il est dans la bleue » et « il n\'est pas dans la bleue ») : exactement un des deux est vrai. Ça fait gagner du temps.</p>' }),
          chk: { k: 'box', kind, n: k, ans } },
        `La boîte ${BOX[ans]}`, BOX.map(b => [`La boîte ${b}`, 'logique', 'Avec le trésor ici, le nombre de messages vrais ne correspond pas à l\'énoncé.']), { order: t => BOX.indexOf(t.split(' ').pop()) });
      }
    });

    // =====================================================================
    // Coupable ou innocent (fiche 76)
    // =====================================================================
    const SUS = ['Alain', 'Bernard', 'Charles', 'Denis', 'Franck', 'Johan', 'Marc', 'Sébastien', 'Thierry'];
    const gi = g => (g ? 'coupable' : 'innocent');
    const descW = (names, w) => {
      const g = names.filter((_, i) => w[i]), n = names.filter((_, i) => !w[i]);
      if (g.length === names.length) return names.length === 3 ? 'Les trois sont coupables' : 'Tous sont coupables';
      if (!g.length) return names.length === 3 ? 'Les trois sont innocents' : 'Tous sont innocents';
      if (g.length === 1) return `Seul ${g[0]} est coupable`;
      return `${et(g)} sont coupables, ${et(n)} ${n.length > 1 ? 'sont innocents' : 'est innocent'}`;
    };
    def('coup.impl', 'coup', 2, 'Coupables et implications', 'cases', () => {
      for (;;) {
        const names = sample(SUS, 3), W = names.map(() => Math.random() < 0.5);
        const worlds = []; for (let m = 0; m < 8; m++) worlds.push([0, 1, 2].map(i => !!((m >> i) & 1)));
        const cands = [];
        for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) if (x !== y) for (const gx of [true, false]) for (const gy of [true, false]) {
          cands.push({ t: `Si ${names[x]} est ${gi(gx)}, alors ${names[y]} est ${gi(gy)}.`, f: w => w[x] !== gx || w[y] === gy, imp: true });
        }
        cands.push({ t: 'Au moins un des trois est coupable.', f: w => w.some(Boolean) }, { t: 'Ils ne sont pas coupables tous les trois.', f: w => !w.every(Boolean) },
          { t: 'Soit ils sont tous coupables, soit ils sont tous innocents.', f: w => w.every(Boolean) || w.every(x => !x) }, { t: 'Un seul des trois est coupable.', f: w => w.filter(Boolean).length === 1 });
        const pool = shuffle(cands.filter(c => c.f(W)));
        let st = null;
        for (let tries = 0; tries < 60 && !st; tries++) {
          const n = Math.random() < 0.5 ? 3 : 4, s = sample(pool, n);
          if (s.filter(c => !c.imp).length > 1) continue;
          if (worlds.filter(w => s.every(c => c.f(w))).length === 1) st = s;
        }
        if (!st) continue;
        const ord = worlds.filter(w => w.join() !== W.join()).sort((a, b) => a.filter((x, i) => x !== W[i]).length - b.filter((x, i) => x !== W[i]).length);
        const bads = [...ord.slice(0, 3), pick(ord.slice(3))].map(w => [descW(names, w), 'logique', `Ce cas contredit la phrase « ${st.find(c => !c.f(w)).t} »`]);
        const head = [names.map(x => x[0]).join(' '), ...st.map((_, i) => `(${i + 1})`), ''];
        const rows = worlds.map(w => [w.map(g => (g ? 'C' : 'I')).join(' '), ...st.map(c => (c.f(w) ? OK : KO)), st.every(c => c.f(w)) ? '<b>possible</b>' : '']);
        return txtQ({ text: `Après un vol, trois suspects sont interrogés : ${et(names)}. L'enquête établit que :${ul(st.map((c, i) => `(${i + 1}) ${c.t}`))}Que peut-on conclure ?`,
          exp: E({ r: `<p>Liste les 8 cas (C = coupable, I = innocent, dans l'ordre ${et(names)}) et raye ceux qu'une phrase interdit.</p>${tbl(head, rows)}<p>Il reste un seul cas : ${descW(names, W).toLowerCase()}.</p>`,
            p: '<p>Une implication « si A alors B » ne dit rien quand A est faux. Elle n\'interdit qu\'un cas : A vrai et B faux.</p>',
            c: '<p>Méthode du postulat : suppose un suspect innocent, enchaîne les implications ; si tu arrives à une contradiction, il est coupable.</p>' }),
          chk: { k: 'impl', W } },
        descW(names, W), bads);
      }
    });

    def('coup.dire', 'coup', 2, 'Un seul ment', 'dire', () => {
      for (;;) {
        const names = sample(SUS, 4);
        const says = names.map((_, s) => {
          const x = pick([0, 1, 2, 3].filter(i => i !== s)), y = pick([0, 1, 2, 3].filter(i => i !== s && i !== x));
          return pick([
            { t: `C'est ${names[x]}.`, f: c => c === x }, { t: `Ce n'est pas ${names[x]}.`, f: c => c !== x }, { t: 'Ce n\'est pas moi.', f: c => c !== s },
            { t: 'C\'est moi.', f: c => c === s }, { t: `C'est ${names[x]} ou ${names[y]}.`, f: c => c === x || c === y }, { t: `Ce n'est ni moi, ni ${names[x]}.`, f: c => c !== s && c !== x },
          ]);
        });
        const nt = [0, 1, 2, 3].map(c => says.filter(m => m.f(c)).length), conds = [];
        for (const [kind, k] of [['ment', 1], ['vrai', 1], ['ment', 2]]) {
          const a = [0, 1, 2, 3].filter(c => (kind === 'ment' ? 4 - nt[c] : nt[c]) === k); if (a.length === 1) conds.push([kind, k, a[0]]);
        }
        if (!conds.length) continue;
        const [kind, k, ans] = pick(conds);
        const ct = kind === 'vrai' ? 'Un seul des quatre dit la vérité.' : k === 1 ? 'Un seul des quatre ment.' : 'Exactement deux des quatre mentent.';
        return txtQ({ text: `Un vol a été commis par une seule personne parmi ${et(names)}. Interrogés, ils déclarent :${ul(says.map((m, i) => `${names[i]} : « ${m.t} »`))}${ct} Qui est le coupable ?`,
          exp: E({ r: `<p>Suppose chaque suspect coupable tour à tour, et compte les phrases ${kind === 'vrai' ? 'vraies' : 'fausses'}.</p>${tbl(['Coupable', ...names, kind === 'vrai' ? 'Vraies' : 'Fausses'], names.map((n, c) => [n, ...says.map(m => (m.f(c) ? 'V' : 'F')), `${kind === 'vrai' ? nt[c] : 4 - nt[c]}${c === ans ? ' ' + OK : ''}`]))}<p>Seul le cas « ${names[ans]} coupable » donne le bon nombre de ${kind === 'vrai' ? 'phrases vraies' : 'menteurs'}.</p>`,
            p: '<p>Ne cherche pas d\'abord qui ment : suppose le coupable, c\'est beaucoup plus rapide (4 cas seulement).</p>' }), chk: { k: 'dire', kind, n: k, ans } },
        names[ans], names.map(n => [n, 'logique', 'Avec ce coupable, le nombre de menteurs ne correspond pas à l\'énoncé.']), { last: NONE });
      }
    });

    // =====================================================================
    // Familles et liens de parenté (fiche 77)
    // =====================================================================
    const REL = [['père', 1, 'm'], ['mère', 1, 'f'], ['fils', -1, 'm'], ['fille', -1, 'f'], ['frère', 0, 'm'], ['sœur', 0, 'f'], ['grand-père', 2, 'm'], ['grand-mère', 2, 'f'],
      ['petit-fils', -2, 'm'], ['petite-fille', -2, 'f'], ['oncle', 1, 'm'], ['tante', 1, 'f'], ['neveu', -1, 'm'], ['nièce', -1, 'f'], ['cousin', 0, 'm'], ['cousine', 0, 'f'],
      ['grand-oncle', 2, 'm'], ['grand-tante', 2, 'f']];
    const vow = w => /^[aeiouéè]/i.test(w);
    const leR = ([w, , g]) => (vow(w) ? `l'${w}` : g === 'm' ? `le ${w}` : `la ${w}`);
    const duR = ([w, , g]) => (vow(w) ? `de l'${w}` : g === 'm' ? `du ${w}` : `de la ${w}`);
    const monR = ([w, , g]) => (g === 'm' || vow(w) ? `mon ${w}` : `ma ${w}`);
    const GEN_OPT = { 2: ['grand-père', 'grand-mère'], 1: ['père', 'mère'], 0: ['frère', 'sœur'], '-1': ['fils', 'fille'], '-2': ['petit-fils', 'petite-fille'] };
    const sgn = n => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
    def('fam.gen', 'fam', 2, 'Liens de parenté en chaîne', 'gen', d => {
      for (;;) {
        const n = d === 1 ? 3 : d === 2 ? 4 : 5, rs = Array.from({ length: n }, () => pick(REL));
        const tot = rs.reduce((s, r) => s + r[1], 0);
        if (tot < -2 || tot > 2 || rs.every(r => r[1] === 0)) continue;
        const phrase = leR(rs[0]) + rs.slice(1, -1).map(r => ' ' + duR(r)).join('') + ' de ' + monR(rs[n - 1]);
        const g = rs[0][2] === 'm' ? 0 : 1, opt = k => { const w = GEN_OPT[k][g]; return cap(g === 0 ? `mon ${w}` : `ma ${w}`); };
        return txtQ({ text: `Qui peut être ${phrase} ?`,
          exp: E({ r: `<p>Compte les générations : parent +1, enfant −1, frère, sœur ou cousin 0, grand-parent +2, petit-enfant −2.</p><p>${rs.map(r => `${r[0]} (${sgn(r[1])})`).join(' · ')} → total <b>${sgn(tot)}</b>.</p><p>La seule réponse sur la génération ${sgn(tot)} est « ${opt(tot).toLowerCase()} ».</p>`,
            p: `<p>Le genre vient du <b>premier</b> mot (« ${leR(rs[0])} »), pas du dernier.</p>` }), chk: { k: 'gen', tot } },
        opt(tot), [2, 1, 0, -1, -2].filter(k => k !== tot).map(k => [opt(k), 'calc', `Génération ${sgn(k)} : refais le compte des +1 / −1.`]), { order: t => [2, 1, 0, -1, -2].findIndex(k => opt(k) === t) });
      }
    });
    const PAR = [['le gendre', 'le mari de la fille'], ['la bru', 'la femme du fils'], ['le benjamin', 'le plus jeune des enfants'], ['l\'aîné', 'le plus âgé des enfants'],
      ['le cadet', 'le deuxième enfant de la fratrie'], ['le cousin germain', 'le fils de l\'oncle ou de la tante'], ['le grand-oncle', 'le frère d\'un grand-parent'],
      ['la grand-tante', 'la sœur d\'un grand-parent'], ['le neveu', 'le fils du frère ou de la sœur'], ['les beaux-parents', 'les parents du conjoint'],
      ['les arrière-grands-parents', 'les parents des grands-parents'], ['la fratrie', 'les frères et sœurs issus d\'une même famille']];
    def('fam.def', 'fam', 1, 'Le vocabulaire de la famille', 'parente', () => {
      const [t, d] = pick(PAR), others = sample(PAR.filter(p => p[0] !== t), 6), dir = Math.random() < 0.5;
      return txtQ({ text: dir ? `Que désigne « ${t} » ?` : `Comment appelle-t-on ${d} ?`,
        exp: E({ r: `<p>${cap(t)} = ${d}.</p>`, p: '<p>À connaître par cœur : bru et gendre, aîné, cadet (le 2e) et benjamin (le plus jeune), grand-oncle et grand-tante.</p>' }), chk: { k: 'def' } },
      cap(dir ? d : t), others.map(o => [cap(dir ? o[1] : o[0]), 'enonce', `${cap(o[0])} = ${o[1]}.`]));
    });

    // =====================================================================
    // Classements et relations d'ordre (fiches 79 et 80)
    // =====================================================================
    const RUN = ['Paul', 'Michel', 'Louis', 'Karim', 'Théo', 'Yann', 'Bruno', 'Nadia'];
    const ORD = ['1er', '2e', '3e', '4e'];
    def('ordre.depass', 'ordre', 1, 'Dépassements dans une course', 'depass', d => {
      const n = d === 3 ? 4 : 3, init = sample(RUN, n), fin = shuffle(init.slice()), pairs = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const swap = fin.indexOf(init[i]) > fin.indexOf(init[j]);
        pairs.push([init[i], init[j], swap ? 2 * int(1, 6) + 1 : 2 * int(1, 6), swap]);
      }
      const all = perms(init).map(p => p.join(', '));
      return txtQ({ text: `Au départ d'une course, ${init.map((x, i) => `${x} est ${ORD[i]}`).join(', ')}. Pendant la course, ${pairs.map(([a, b, k]) => `${a} et ${b} se sont dépassés ${k} fois`).join(', ')}. Quel est le classement final, du 1er au dernier ?`,
        exp: E({ r: `<p>Nombre de dépassements <b>pair</b> : l'ordre des deux ne change pas. <b>Impair</b> : il s'inverse.</p>${ul(pairs.map(([a, b, k, s]) => `${a} – ${b} : ${k}, ${s ? 'impair → ' + b + ' passe devant' : 'pair → ' + a + ' reste devant'}`))}<p>Classement : ${fin.join(', ')}.</p>`,
          p: '<p>Inutile de simuler la course : seule la parité compte, paire par paire.</p>' }), chk: { k: 'depass', init, pairs: pairs.map(p => p.slice(0, 3)), fin } },
      fin.join(', '), shuffle(all.filter(p => p !== fin.join(', '))).map(p => [p, 'logique', 'La parité des dépassements n\'est pas respectée pour au moins une paire.']));
    });

    const ADJ = [
      { up: 'plus riche', dn: 'moins riche', upI: 'moins pauvre', dnI: 'plus pauvre', top: 'le plus riche', bot: 'le plus pauvre', ord: 'du plus riche au plus pauvre' },
      { up: 'plus grand', dn: 'moins grand', upI: 'moins petit', dnI: 'plus petit', top: 'le plus grand', bot: 'le plus petit', ord: 'du plus grand au plus petit' },
      { up: 'plus rapide', dn: 'moins rapide', upI: 'moins lent', dnI: 'plus lent', top: 'le plus rapide', bot: 'le plus lent', ord: 'du plus rapide au plus lent' },
    ];
    const GUYS = ['Adrien', 'Bruno', 'Guillaume', 'Thomas', 'Hugo', 'Rémi', 'Samuel', 'Victor'];
    def('ordre.ineq', 'ordre', 2, 'Classer avec des comparaisons', 'axe', d => {
      for (;;) {
        const A = pick(ADJ), n = d === 1 ? 4 : 5, W = sample(GUYS, n), r = x => W.indexOf(x);
        const clue = () => {
          const t = pick(['pair', 'pair', 'pair', 'notTop', 'notBot', 'between']);
          if (t === 'notTop') { const x = pick(W.slice(1)); return { t: `${x} n'est pas ${A.top}.`, f: p => p[0] !== x }; }
          if (t === 'notBot') { const x = pick(W.slice(0, -1)); return { t: `${x} n'est pas ${A.bot}.`, f: p => p[n - 1] !== x }; }
          if (t === 'between') { const [a, b, c] = sample(W, 3).sort((x, y) => r(x) - r(y)); return { t: `${b} est ${A.up} ${que(c)}, mais ${A.dn} ${que(a)}.`, f: p => p.indexOf(a) < p.indexOf(b) && p.indexOf(b) < p.indexOf(c) }; }
          const [a, b] = sample(W, 2).sort((x, y) => r(x) - r(y)); // a devant b
          const f = p => p.indexOf(a) < p.indexOf(b);
          return pick([{ t: `${a} est ${A.up} ${que(b)}.`, f }, { t: `${b} est ${A.dn} ${que(a)}.`, f }, { t: `${a} est ${A.upI} ${que(b)}.`, f }, { t: `${b} est ${A.dnI} ${que(a)}.`, f }]);
        };
        const all = perms(W), cl = [];
        let sols = all;
        for (let k = 0; k < 30 && sols.length > 1; k++) { const c = clue(); const s = sols.filter(c.f); if (s.length < sols.length && !cl.some(x => x.t === c.t)) { cl.push(c); sols = s; } }
        if (sols.length !== 1) continue;
        for (let i = cl.length - 1; i >= 0; i--) { const rest = cl.filter((_, j) => j !== i); if (all.filter(p => rest.every(c => c.f(p))).length === 1) cl.splice(i, 1); }
        if (cl.length < 3 || cl.length > 7) continue;
        const good = W.join(', '), near = [];
        for (let i = 0; i < n - 1; i++) { const p = W.slice(); [p[i], p[i + 1]] = [p[i + 1], p[i]]; near.push(p.join(', ')); }
        near.push(W.slice().reverse().join(', '));
        return txtQ({ text: `On sait que :${ul(shuffle(cl.slice()).map(c => c.t))}Quel est le classement, ${A.ord} ?`,
          exp: E({ r: `<p>Traduis chaque phrase en « X devant Y » sur un axe gradué (« ${A.upI} » = « ${A.up} »), puis place les noms un à un.</p><p>Axe : ${W.join(' > ')}.</p>`,
            p: `<p>« ${A.dnI} que » veut dire « ${A.dn} que » : relis bien le sens de chaque comparaison avant de placer.</p>` }), chk: { k: 'ineq', W } },
        good, shuffle(near).map(p => [p, 'logique', 'Ce classement contredit au moins une des phrases.']));
      }
    });

    const SIX = ['Bruno', 'Cédric', 'Damien', 'Fabien', 'Gilles', 'Jérôme', 'Karim', 'Lucas'];
    def('ordre.sum', 'ordre', 3, 'Additionner des inégalités', 'ineqsum', () => {
      const [P, Q, R, S, T, U] = sample(SIX, 6);
      const two = (x, y) => `${x} et ${y}`;
      return txtQ({ text: `À eux deux, ${two(P, Q)} ont plus d'argent que ${two(R, S)} réunis. De leur côté, ${two(S, T)} ont plus d'argent que ${two(P, U)} réunis. Que peut-on en conclure avec certitude ?`,
        exp: E({ r: `<p>Écris les inégalités : ${P[0]} + ${Q[0]} > ${R[0]} + ${S[0]} et ${S[0]} + ${T[0]} > ${P[0]} + ${U[0]}. Elles sont dans le même sens : on peut les additionner.</p><p>${P[0]} + ${Q[0]} + ${S[0]} + ${T[0]} > ${R[0]} + ${S[0]} + ${P[0]} + ${U[0]}, puis ${P[0]} et ${S[0]} s'annulent : <b>${Q[0]} + ${T[0]} > ${R[0]} + ${U[0]}</b>.</p>`,
          p: '<p>On n\'additionne que des inégalités de même sens. Et on ne peut jamais comparer deux personnes seules : seulement des sommes.</p>' }), chk: { k: 'sum', v: [P, Q, R, S, T, U] } },
      `${two(Q, T)} ont à eux deux plus d'argent que ${two(R, U)}.`, [
        [`${two(R, U)} ont à eux deux plus d'argent que ${two(Q, T)}.`, 'logique', 'Sens inversé : additionne les deux inégalités telles quelles.'],
        [`${Q} a plus d'argent ${que(R)}.`, 'logique', 'On ne peut pas comparer deux personnes seules, seulement des sommes.'],
        [`${two(P, T)} ont à eux deux plus d'argent que ${two(R, U)}.`, 'calc', `${P} apparaît des deux côtés : il s'annule.`],
        [`${two(Q, S)} ont à eux deux plus d'argent que ${two(R, U)}.`, 'calc', `${S} apparaît des deux côtés : il s'annule.`],
      ], { last: 'On ne peut rien conclure' });
    });

    // =====================================================================
    // Calendrier (fiche 85)
    // =====================================================================
    def('cal.shift', 'cal', 1, 'Dans N jours', 'mod7', d => {
      const d0 = int(0, 6), N = d === 1 ? int(15, 60) : d === 2 ? int(61, 400) : int(401, 2000), dir = d === 1 ? 1 : pick([1, -1]);
      const r = N % 7, ans = mod(d0 + dir * N, 7), q = Math.floor(N / 7);
      const day = x => cap(J[mod(x, 7)]);
      return txtQ({ text: dir > 0 ? `Nous sommes ${J[d0]}. Quel jour de la semaine serons-nous dans ${nf(N)} jours ?` : `Nous sommes ${J[d0]}. Quel jour de la semaine était-on il y a ${nf(N)} jours ?`,
        exp: E({ r: `<p>Seul le reste de la division par 7 compte : ${nf(N)} = 7 × ${nf(q)} + ${r}. On ${dir > 0 ? 'avance' : 'recule'} donc de ${r} jour${r > 1 ? 's' : ''} : ${J[d0]} → <b>${J[ans]}</b>.</p>`,
          p: '<p>Ne compte pas le jour de départ : demain, c\'est +1.</p>' }), chk: { k: 'shift', d0, N, dir } },
      day(ans), [[day(ans + 1), 'inatt', 'Décalage d\'un jour : on ne compte pas le jour de départ.'], [day(ans - 1), 'inatt', 'Décalage d\'un jour : refais la division par 7.'],
        [day(d0 - dir * N), 'enonce', dir > 0 ? 'Tu as reculé au lieu d\'avancer.' : 'Tu as avancé au lieu de reculer.'], [day(d0 + dir * (7 - r)), 'calc', 'On décale du reste, pas de ce qui manque pour arriver à 7.'],
        ...[0, 1, 2, 3, 4, 5, 6].map(x => day(x))], { order: t => J.indexOf(t.toLowerCase()) });
    });
    const RJ = [['le lendemain', 'du lendemain', 1], ['la veille', 'de la veille', -1], ['le surlendemain', 'du surlendemain', 2], ['l\'avant-veille', 'de l\'avant-veille', -2]];
    const ANC = [['d\'aujourd\'hui', 0], ['de demain', 1], ['d\'hier', -1], ['d\'avant-hier', -2], ['d\'après-demain', 2]];
    def('cal.chain', 'cal', 1, 'Veille, lendemain, surlendemain', 'veille', d => {
      const k = d === 1 ? 2 : d === 2 ? 3 : 4, rs = Array.from({ length: k }, () => pick(RJ)), an = pick(ANC), d0 = int(0, 6);
      const tot = rs.reduce((s, r) => s + r[2], 0) + an[1], ans = mod(d0 + tot, 7), day = x => cap(J[mod(x, 7)]);
      const phrase = rs[0][0] + rs.slice(1).map(r => ' ' + r[1]).join('') + ' ' + an[0];
      return txtQ({ text: `Nous sommes ${J[d0]}. Quel jour de la semaine est ${phrase} ?`,
        exp: E({ r: `<p>Additionne les décalages : ${[...rs.map(r => `${r[0].replace(/^(le |la |l')/, '')} ${sgn(r[2])}`), `${an[0].replace(/^d'|^de /, '')} ${sgn(an[1])}`].join(' · ')} → total ${sgn(tot)}.</p><p>${cap(J[d0])} ${sgn(tot)} = <b>${J[ans]}</b>.</p>`,
          p: '<p>Surlendemain = +2 et avant-veille = −2 : ne les confonds pas avec +1 et −1.</p>' }), chk: { k: 'chain', d0, tot } },
      day(ans), [[day(ans + 1), 'calc', 'Un décalage mal compté.'], [day(ans - 1), 'calc', 'Un décalage mal compté.'], [day(d0 - tot), 'enonce', 'Tu as pris les décalages dans le mauvais sens.'],
        ...[0, 1, 2, 3, 4, 5, 6].map(x => day(x))], { order: t => J.indexOf(t.toLowerCase()) });
    });
    const M31 = ['janvier', 'mars', 'mai', 'juillet', 'août', 'octobre', 'décembre'], M30 = ['avril', 'juin', 'septembre', 'novembre'];
    const isPrime = n => n > 1 && [...Array(Math.floor(Math.sqrt(n)) + 1).keys()].slice(2).every(k => n % k);
    const COND = { impairs: ['impaires', x => x % 2 === 1], pairs: ['paires', x => x % 2 === 0], premiers: ['qui sont des nombres premiers', isPrime] };
    const de = m => (vow(m) ? `d'${m}` : `de ${m}`);
    def('cal.config', 'cal', 2, '5 fois le même jour dans le mois', 'config', () => {
      for (;;) {
        const L = Math.random() < 0.7 ? 31 : 30, m = pick(L === 31 ? M31 : M30), X = int(0, 6), c = pick(Object.keys(COND)), T = int(4, L);
        const sol = new Set(), cfg = [];
        for (let s = 0; s < 7; s++) {
          const first = mod(X - s, 7) + 1, ds = []; for (let x = first; x <= L; x += 7) ds.push(x);
          if (ds.length === 5 && ds.filter(COND[c][1]).length === 3) { sol.add(mod(s + T - 1, 7)); cfg.push(ds); }
        }
        if (!sol.size) continue;
        const res = [...sol].sort((a, b) => a - b);
        return daySetQ({ text: `Au mois ${de(m)} prochain (${L} jours), on comptera 5 ${J[X]}s, dont 3 tombent à des dates ${COND[c][0]}. Quel(s) jour(s) de la semaine sera-t-on le ${T} ${m} ?`,
          exp: E({ r: `<p>Pour avoir 5 ${J[X]}s, le 1er ${J[X]} tombe le 1, le 2 ou le 3 : ${[[1, 8, 15, 22, 29], [2, 9, 16, 23, 30], [3, 10, 17, 24, 31]].filter(x => x[4] <= L).map(x => x.join('-')).join(' ; ')}.</p>
            <p>Avec 3 dates ${COND[c][0]} : ${cfg.map(x => x.join('-')).join(' ou ')}.</p>${ul(cfg.map(x => { const k = mod(X + (T - x[0]), 7); return `Si les ${J[X]}s sont les ${x.join(', ')} : le ${T} est un ${J[k]}.`; }))}`,
            p: `<p>Pense à la longueur du mois : en ${m}, il y a ${L} jours${L === 30 ? ', donc pas de 31' : ''}.</p>` }), chk: { k: 'config', L, X, c, T, sol: res } },
        res, ['calc', 'Liste les configurations possibles (le 1, le 2 ou le 3), garde celles qui respectent la condition, puis décale jusqu\'à la date demandée.']);
      }
    });
    const MO = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const fmtD = t => { const x = new Date(t); return `${x.getUTCDate() === 1 ? '1er' : x.getUTCDate()} ${MO[x.getUTCMonth()]} ${x.getUTCFullYear()}`; };
    const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    def('cal.bis', 'cal', 2, 'Âges et années bissextiles', 'bissex', () => {
      const trap = Math.random() < 0.65;
      const y = trap ? pick([2011, 2015, 2019, 2023]) : int(2005, 2020), m = trap ? 1 : int(0, 11), day = trap ? int(25, 28) : int(1, 28), k = trap ? int(1, 4) : int(1, 9);
      const X = pick(['Charlotte', 'Inès', 'Zoé', 'Léa']), Y = pick(['Martin', 'Hugo', 'Paul', 'Yanis']);
      const D = Date.UTC, born = D(y, m, day), plus1 = D(y + 1, m, day), ans = D(y + 1, m, day + k), dayMs = 864e5;
      const crosses = m === 1 && leap(y + 1) && day + k > 28;
      const bads = [[fmtD(ans - dayMs), crosses ? 'inatt' : 'calc', crosses ? `Oubli du 29 février : ${y + 1} est bissextile.` : 'Un jour de trop retiré.'], [fmtD(ans + dayMs), 'calc', 'Un jour de trop ajouté.'],
        [fmtD(D(y - 1, m, day - k)), 'enonce', `« Plus âgée » : ${X} est née avant, donc ${Y} est né après.`], [fmtD(D(y, m, day + k)), 'calc', 'Il faut aussi ajouter un an.'], [fmtD(D(y + 2, m, day + k)), 'calc', 'Un an de trop.']];
      return txtQ({ text: `${X} est née le ${fmtD(born)}. Elle est plus âgée que ${Y} d'un an et ${k} jour${k > 1 ? 's' : ''}. Quel jour ${Y} est-il né ?`,
        exp: E({ r: `<p>${fmtD(born)} + 1 an = ${fmtD(plus1)}, puis + ${k} jour${k > 1 ? 's' : ''} = <b>${fmtD(ans)}</b>.${crosses ? ` ${y + 1} est bissextile : février a 29 jours.` : ''}</p>`,
          p: '<p>Dès qu\'un calcul passe fin février, vérifie si l\'année est bissextile (multiple de 4 : 2012, 2016, 2020, 2024…).</p>' }), chk: { k: 'bis', born, k } },
      fmtD(ans), bads, { order: t => { const [dd, mm, yy] = t.replace('1er', '1').split(' '); return D(+yy, MO.indexOf(mm), +dd); } });
    });

    // =====================================================================
    // Placements et logigrammes (fiches 78, 88 et 89)
    // =====================================================================
    const SHOPS = [['le tabac', 'du tabac'], ['le snack', 'du snack'], ['le café', 'du café'], ['le restaurant', 'du restaurant'], ['la pharmacie', 'de la pharmacie'],
      ['la boulangerie', 'de la boulangerie'], ['le fleuriste', 'du fleuriste'], ['la librairie', 'de la librairie']];
    const POS = ['tout à gauche', 'en 2e position en partant de la gauche', 'en 3e position en partant de la gauche', 'tout à droite'];
    def('plac.ligne', 'plac', 2, 'Placements en ligne', 'sure', () => {
      for (;;) {
        const it = sample(SHOPS, 4), W = shuffle([0, 1, 2, 3]), q = int(0, 3), amb = Math.random() < 0.2; // W[position] = commerce
        const pos = (p, x) => p.indexOf(x), L = x => it[x][0], Du = x => it[x][1];
        const clue = () => {
          const [a, b] = sample([0, 1, 2, 3], 2), pa = pos(W, a), pb = pos(W, b);
          const c = [];
          if (pa === pb + 1) c.push({ t: `${cap(L(a))} est juste à droite ${Du(b)}.`, f: p => pos(p, a) === pos(p, b) + 1 });
          if (pa === pb - 1) c.push({ t: `${cap(L(a))} est juste à gauche ${Du(b)}.`, f: p => pos(p, a) === pos(p, b) - 1 });
          if (pa > pb + 1) c.push({ t: `${cap(L(a))} est à droite ${Du(b)}, mais pas juste à côté.`, f: p => pos(p, a) > pos(p, b) + 1 });
          if (pa > pb) c.push({ t: `${cap(L(a))} est quelque part à droite ${Du(b)}.`, f: p => pos(p, a) > pos(p, b) });
          if (Math.abs(pa - pb) > 1) c.push({ t: `${cap(L(a))} et ${L(b)} ne sont pas côte à côte.`, f: p => Math.abs(pos(p, a) - pos(p, b)) > 1 });
          if (Math.abs(pa - pb) === 1) c.push({ t: `${cap(L(a))} et ${L(b)} sont côte à côte.`, f: p => Math.abs(pos(p, a) - pos(p, b)) === 1 });
          if (pa === 0 || pa === 3) c.push({ t: `${cap(L(a))} est à une extrémité.`, f: p => [0, 3].includes(pos(p, a)) });
          else c.push({ t: `${cap(L(a))} n'est à aucune extrémité.`, f: p => ![0, 3].includes(pos(p, a)) });
          return pick(c);
        };
        const all = perms([0, 1, 2, 3]), cl = [];
        let sols = all;
        for (let k = 0; k < 40; k++) {
          const ans = new Set(sols.map(p => p[q]));
          if (!amb && ans.size === 1) break;
          if (amb && cl.length >= 3 && sols.length <= 3 && ans.size >= 2) break;
          const c = clue(), s = sols.filter(c.f);
          if (s.length < sols.length && (!amb || new Set(s.map(p => p[q])).size >= 2) && !cl.some(x => x.t === c.t)) { cl.push(c); sols = s; }
        }
        const ansSet = new Set(sols.map(p => p[q]));
        if (cl.length < 2 || cl.length > 5 || (!amb && ansSet.size !== 1) || (amb && ansSet.size < 2)) continue;
        const good = amb ? NONE : cap(L(W[q]));
        const show = p => p.map(x => L(x).replace(/^(le |la |l')/, '')).join(' – ');
        return txtQ({ text: `Quatre commerces sont alignés le long d'une rue. Vus depuis le trottoir d'en face :${ul(cl.map(c => c.t))}Quel commerce est ${POS[q]} ?`,
          exp: E({ r: `<p>Pars de l'information la plus sûre (« juste à droite », « côte à côte », « extrémité »), puis teste les places restantes.</p><p>${sols.length === 1 ? 'Seul ordre possible' : 'Ordres possibles'} (de gauche à droite) :</p>${ul(sols.map(show))}<p>${amb ? `Plusieurs commerces peuvent être ${POS[q]} : on ne peut pas savoir.` : `${cap(L(W[q]))} est ${POS[q]}.`}</p>`,
            p: '<p>« À droite » ne veut pas dire « juste à droite » : l\'un peut être n\'importe où plus à droite.</p>' }), chk: { k: 'ligne', q, sols } },
        good, it.map(x => [cap(x[0]), 'logique', 'Teste cette place avec chaque indice : un des indices ne tient pas.']), { last: NONE, lastWhy: ['logique', 'Les indices suffisent : un seul commerce peut être à cette place.'] });
      }
    });

    const NAT = ['Italien', 'Espagnol', 'Suisse', 'Japonais', 'Canadien', 'Portugais', 'Grec', 'Mexicain'];
    const leN = n => (vow(n) ? `l'${n}` : `le ${n}`), duN = n => (vow(n) ? `de l'${n}` : `du ${n}`);
    def('plac.table', 'plac', 3, 'Autour d\'une table', 'sure', () => {
      for (;;) {
        const P = sample(NAT, 6), seat = [0, ...shuffle([1, 2, 3, 4, 5])]; // seat[i] = place de P[i], places 0 à 5 dans le sens des aiguilles d'une montre
        const R = s => (s + 5) % 6; // voisin de droite de la personne assise en s (tournée vers le centre)
        const clue = () => {
          const [a, b] = sample([0, 1, 2, 3, 4, 5], 2), A = cap(leN(P[a])), sa = seat[a], sb = seat[b], c = [];
          if ((sa + 3) % 6 === sb) c.push({ t: `${A} est en face ${duN(P[b])}.`, f: z => (z[a] + 3) % 6 === z[b] });
          else c.push({ t: `${A} n'est pas en face ${duN(P[b])}.`, f: z => (z[a] + 3) % 6 !== z[b] });
          if (sa === R(sb)) c.push({ t: `${A} est assis juste à droite ${duN(P[b])}.`, f: z => z[a] === R(z[b]) });
          if (sb === R(sa)) c.push({ t: `${A} est assis juste à gauche ${duN(P[b])}.`, f: z => z[b] === R(z[a]) });
          if (sa !== R(sb) && sb !== R(sa) && (sa + 3) % 6 !== sb) c.push({ t: `${A} et ${leN(P[b])} ne sont pas voisins.`, f: z => z[a] !== R(z[b]) && z[b] !== R(z[a]) });
          return pick(c);
        };
        const all = perms([1, 2, 3, 4, 5]).map(p => [0, ...p]), ask = int(0, 5), face = Math.random() < 0.3;
        const target = z => z.indexOf(face ? (z[ask] + 3) % 6 : R(z[ask]));
        const cl = []; let sols = all;
        for (let k = 0; k < 60 && new Set(sols.map(target)).size > 1; k++) { const c = clue(), s = sols.filter(c.f); if (s.length < sols.length && !cl.some(x => x.t === c.t)) { cl.push(c); sols = s; } }
        if (new Set(sols.map(target)).size !== 1 || cl.length < 3 || cl.length > 6) continue;
        const ans = target(seat), z = sols[0], order = []; let s = z[ask];
        for (let i = 0; i < 6; i++) { order.push(P[z.indexOf(s)]); s = R(s); }
        return txtQ({ text: `Six personnes de nationalités différentes sont assises autour d'une table hexagonale, une par côté, chacune tournée vers le centre.${ul(cl.map(c => c.t))}Qui est assis ${face ? 'en face' : 'juste à droite'} ${duN(P[ask])} ?`,
          exp: E({ r: `<p>Dessine l'hexagone et place d'abord les couples « en face » ou « juste à droite », qui fixent deux places à la fois. « À droite de X » se lit du point de vue de X, assis face au centre.</p><p>En partant ${duN(P[ask])} et en tournant vers sa droite : ${order.join(', ')}.</p><p>Réponse : ${leN(P[ans])}.</p>`,
            p: '<p>Ne lis pas « à droite » depuis ta feuille : chacun regarde le centre, donc sa droite dépend de sa place.</p>' }), chk: { k: 'table', ask, face, sols } },
        cap(leN(P[ans])), P.filter((_, i) => i !== ask && i !== ans).map(n => [cap(leN(n)), 'logique', 'Place les indices un à un sur l\'hexagone : celui-ci n\'est pas à cette place.']));
      }
    });

    const KIDS = ['Alice', 'Bastien', 'Chloé', 'David', 'Elsa', 'Farid', 'Gina', 'Hector'];
    const INST = [['le piano', 'du piano'], ['la guitare', 'de la guitare'], ['le violon', 'du violon'], ['la batterie', 'de la batterie'], ['la flûte', 'de la flûte'], ['le saxophone', 'du saxophone']];
    def('plac.logi', 'plac', 2, 'Logigramme', 'grille', () => {
      for (;;) {
        const P = sample(KIDS, 4), I = sample(INST, 4), W = shuffle([0, 1, 2, 3]); // W[personne] = instrument
        const clue = () => {
          const p = int(0, 3), q = pick([0, 1, 2, 3].filter(x => x !== p)), wrong = [0, 1, 2, 3].filter(i => i !== W[p]), [i, j] = sample(wrong, 2);
          const c = [{ t: `${P[p]} ne joue pas ${I[i][1]}.`, f: z => z[p] !== i }, { t: `${P[p]} ne joue ni ${I[i][1]} ni ${I[j][1]}.`, f: z => z[p] !== i && z[p] !== j }];
          const k = pick([0, 1, 2, 3].filter(x => x !== W[p] && x !== W[q]));
          c.push({ t: `Ni ${P[p]} ni ${P[q]} ne jouent ${I[k][1]}.`, f: z => z[p] !== k && z[q] !== k });
          return pick(c);
        };
        const all = perms([0, 1, 2, 3]), cl = []; let sols = all;
        for (let k = 0; k < 40 && sols.length > 1; k++) { const c = clue(), s = sols.filter(c.f); if (s.length < sols.length && !cl.some(x => x.t === c.t)) { cl.push(c); sols = s; } }
        if (sols.length !== 1 || cl.length < 3 || cl.length > 6) continue;
        const byPerson = Math.random() < 0.5, x = int(0, 3);
        const grid = tbl(['', ...I.map(i => i[0].replace(/^(le |la )/, ''))], P.map((n, p) => [n, ...I.map((_, i) => (W[p] === i ? '○' : '×'))]));
        const good = byPerson ? cap(I[W[x]][1]) : P[W.indexOf(x)];
        return txtQ({ text: `${et(P)} jouent chacun d'un instrument différent : ${et(I.map(i => i[0]))}.${ul(cl.map(c => c.t))}${byPerson ? `De quel instrument joue ${P[x]} ?` : `Qui joue ${I[x][1]} ?`}`,
          exp: E({ r: `<p>Fais une grille personnes × instruments : × pour chaque « ne joue pas ». Une ligne ou une colonne avec trois × a son ○ dans la case restante ; un ○ met des × sur sa ligne et sa colonne.</p>${grid}`,
            p: '<p>« Ni A ni B ne jouent de X » donne deux croix d\'un coup : une pour A, une pour B.</p>' }), chk: { k: 'logi', W } },
        good, byPerson ? I.map(i => [cap(i[1]), 'logique', 'Remplis la grille : cette case reçoit une croix.']) : P.map(n => [n, 'logique', 'Remplis la grille : cette case reçoit une croix.']), { last: NONE, lastWhy: ['logique', 'La grille se remplit entièrement : un seul ○ par ligne et par colonne.'] });
      }
    });

    // =====================================================================
    // Optimisation : le pire tirage (fiche 81)
    // =====================================================================
    const CTX = [
      { pl: 'billes', sg: 'bille', un: 'une', cat: 'couleur', cats: ['blanches', 'noires', 'rouges', 'vertes', 'bleues', 'jaunes'], verb: 'tirer, sans regarder,', intro: l => `Un sac contient ${l}.` },
      { pl: 'chaussettes', sg: 'chaussette', un: 'une', cat: 'couleur', cats: ['rouges', 'bleues', 'noires', 'grises', 'blanches'], verb: 'prendre dans le noir', intro: l => `Un tiroir contient ${l}, toutes mélangées.` },
      { pl: 'bonbons', sg: 'bonbon', un: 'un', cat: 'couleur', cats: ['rouges', 'verts', 'jaunes', 'noirs', 'blancs'], verb: 'piocher, sans regarder,', intro: l => `Un paquet contient ${l}.` },
      { pl: 'étudiants', sg: 'étudiant', un: 'un', cat: 'nationalité', cats: ['français', 'italiens', 'belges', 'anglais', 'espagnols'], verb: 'contacter, au hasard,', intro: l => `Un groupe d'étudiants internationaux compte ${l}.` },
    ];
    const GOALS = {
      diff2: [c => `2 ${c.pl} de ${c.cat}s différentes`, n => n.length >= 2, v => v.filter(x => x > 0).length >= 2],
      diff3: [c => `3 ${c.pl} de 3 ${c.cat}s différentes`, n => n.length >= 3, v => v.filter(x => x > 0).length >= 3],
      all: [c => `au moins ${c.un} ${c.sg} de chaque ${c.cat}`, n => n.length >= 2, v => v.every(x => x > 0)],
      same2: [c => `2 ${c.pl} de la même ${c.cat}`, n => true, v => v.some(x => x >= 2)],
      same3: [c => `3 ${c.pl} de la même ${c.cat}`, n => n.every(x => x >= 3), v => v.some(x => x >= 3)],
      pairs2: [c => `2 ${c.pl} d'une ${c.cat} et 2 d'une autre`, n => n.filter(x => x >= 2).length >= 2, v => v.filter(x => x >= 2).length >= 2],
    };
    // pire cas par énumération : le plus grand tirage qui rate encore l'objectif, plus un
    const worst = (n, goal) => { let best = 0; const v = n.map(() => 0); const rec = i => { if (i === n.length) { if (!goal(v)) best = Math.max(best, v.reduce((a, b) => a + b, 0)); return; } for (let x = 0; x <= n[i]; x++) { v[i] = x; rec(i + 1); } }; rec(0); return best + 1; };
    def('opti.tirage', 'opti', 2, 'Le pire tirage', 'pire', () => {
      if (Math.random() < 0.15) {
        const n = int(4, 12);
        const ans = worst([n, n], GOALS.diff2[2]);
        return numQ({ text: `${n} amis ont chacun une paire de gants, tous identiques. Les ${2 * n} gants sont rangés en vrac dans un tiroir. Combien de gants faut-il prendre au minimum, dans le noir, pour être sûr d'avoir une paire utilisable (un gant gauche et un gant droit) ?`,
          exp: E({ r: `<p>Pire cas : les ${n} gants de la même main d'abord. Le suivant est forcément de l'autre main : ${n} + 1 = <b>${ans}</b>.</p>`, p: '<p>Ne réponds pas 2 : deux gants peuvent être de la même main.</p>' }), chk: { k: 'tirage', n: [n, n], g: 'diff2' } },
        ans, [[2, 'methode', 'Deux gants peuvent être deux gants gauches.'], [3, 'methode', 'Pense au pire cas : tous les gants d\'une même main sortent d\'abord.'], [n, 'calc', 'Oubli du +1 : après le pire cas, il faut encore un tirage.'], [2 * n, 'methode', 'Pas besoin de tout vider : le pire cas s\'arrête à une main entière.']], { min: 1, dp: 0 });
      }
      for (;;) {
        const c = pick(CTX), k = int(3, 4), cats = sample(c.cats, k), n = cats.map(() => int(3, 12));
        if (new Set(n).size < k) continue;
        const g = pick(Object.keys(GOALS)); if (!GOALS[g][1](n)) continue;
        const ans = worst(n, GOALS[g][2]), s = n.slice().sort((a, b) => b - a), tot = n.reduce((a, b) => a + b, 0);
        const F = { diff2: s[0] + 1, diff3: s[0] + s[1] + 1, all: tot - s[k - 1] + 1, same2: k + 1, same3: 2 * k + 1, pairs2: k + s[0] };
        if (F[g] !== ans) throw new Error(`opti.tirage : formule ${g} ≠ énumération`);
        const how = {
          diff2: `Pire cas : toute la ${c.cat} la plus nombreuse (${s[0]}). Le suivant est forcément différent : ${s[0]} + 1`,
          diff3: `Pire cas : les deux ${c.cat}s les plus nombreuses (${s[0]} + ${s[1]}). Le suivant apporte la 3e : ${s[0]} + ${s[1]} + 1`,
          all: `Pire cas : tout, sauf la ${c.cat} la moins nombreuse (${tot} − ${s[k - 1]}). Le suivant la donne : ${tot - s[k - 1]} + 1`,
          same2: `Pire cas : ${c.un} de chaque ${c.cat} (${k}). Le suivant forme forcément une paire : ${k} + 1`,
          same3: `Pire cas : 2 de chaque ${c.cat} (2 × ${k}). Le suivant fait un trio : 2 × ${k} + 1`,
          pairs2: `Pire cas : toute la ${c.cat} la plus nombreuse (${s[0]}), puis ${c.un} de chacune des ${k - 1} autres. Le suivant forme la 2e paire : ${s[0]} + ${k - 1} + 1`,
        }[g];
        const lst = et(cats.map((x, i) => `${n[i]} ${c.pl} ${x}`));
        return numQ({ text: `${c.intro(lst)} Combien ${deN(c.pl)} faut-il ${c.verb} au minimum pour être certain d'avoir ${GOALS[g][0](c)} ?`,
          exp: E({ r: `<p>Imagine le tirage le plus malchanceux, puis ajoute 1.</p><p>${how} = <b>${ans}</b>.</p>`, p: '<p>Oublier le « + 1 » final : le pire cas, c\'est encore l\'échec ; c\'est le tirage suivant qui garantit l\'objectif.</p>' }),
          chk: { k: 'tirage', n, g } },
        ans, [[ans - 1, 'calc', 'Oubli du +1 : le pire cas est encore un échec.'], ...Object.entries(F).filter(([h]) => h !== g).map(([, v]) => [v, 'formule', 'Ce n\'est pas la bonne formule pour cet objectif : imagine le pire tirage.']), [tot, 'methode', 'Pas besoin de tout tirer : seul le pire cas compte.']], { min: 1, dp: 0 });
      }
    });

    // =====================================================================
    // Diagrammes et tableaux (fiche 82)
    // =====================================================================
    def('tab.pct', 'tab', 2, 'Tableau à double entrée', 'base100', () => {
      if (Math.random() < 0.45) {
        for (;;) {
          const N = pick([20, 25, 40, 50]), r = pick([40, 50, 60, 70, 80]), l = pick([20, 30, 40, 50, 60]), b = pick([10, 20, 30]);
          const R = N * r / 100, Lf = N * l / 100, B = N * b / 100;
          if (![R, Lf, B].every(Number.isInteger) || B >= Lf || B >= R || R + Lf - B > N) continue;
          const neither = Math.random() < 0.3, ans = neither ? N - R - Lf + B : Lf - B;
          return numQ({ text: `Dans un club de ${N} footballeurs, ${r} % peuvent jouer du pied droit, ${l} % du pied gauche, et ${b} % des deux pieds. Combien de joueurs ${neither ? 'ne jouent ni du pied droit ni du pied gauche' : 'jouent uniquement du pied gauche'} ?`,
            exp: E({ r: `<p>En nombres : ${R} droitiers, ${Lf} gauchers, ${B} des deux pieds.</p>${tbl(['', 'Droit', 'Pas droit', 'Total'], [['Gauche', B, Lf - B, Lf], ['Pas gauche', R - B, N - R - Lf + B, N - Lf], ['Total', R, N - R, N]])}<p>Réponse : <b>${ans}</b>.</p>`,
              p: '<p>Ceux qui jouent des deux pieds sont comptés deux fois : dans les gauchers ET dans les droitiers.</p>' }), chk: { k: 'feet', N, r, l, b, neither } },
          ans, neither ? [[N - R - Lf, 'methode', 'Tu as oublié de rajouter ceux qui jouent des deux pieds (comptés deux fois).'], [N - R, 'methode', 'Ce sont ceux qui ne jouent pas du pied droit.'], [B, 'enonce', 'Ce sont ceux qui jouent des deux pieds.']]
            : [[Lf, 'methode', 'Tu as oublié de retirer ceux qui jouent des deux pieds.'], [B, 'enonce', 'Ce sont ceux qui jouent des deux pieds.'], [N - R, 'methode', 'Ce sont ceux qui ne jouent pas du pied droit (y compris ceux qui ne jouent d\'aucun pied).']], { min: 0, dp: 0 });
        }
      }
      for (;;) {
        const h = pick([40, 50, 60, 70, 75, 80]), fr = pick([10, 20, 25, 30, 40]), m = pick([20, 40, 50, 60, 75, 80]);
        const frH = fr * m / 100, frF = fr - frH, wo = 100 - h, angF = wo - frF;
        if (!Number.isInteger(frH) || angF <= 0 || frH > h) continue;
        const ans = angF / wo * 100; if (!Number.isInteger(ans) || ans >= 100) continue;
        return numQ({ text: `Dans un groupe de scientifiques français et anglais, ${h} % sont des hommes et ${fr} % sont français. Parmi les Français, ${m} % sont des hommes. Quelle est la proportion d'Anglaises parmi les femmes ?`,
          exp: E({ r: `<p>Prends 100 scientifiques et remplis le tableau :</p>${tbl(['', 'Hommes', 'Femmes', 'Total'], [['Français', frH, frF, fr], ['Anglais', h - frH, angF, 100 - fr], ['Total', h, wo, 100]])}<p>Anglaises parmi les femmes : ${angF} ÷ ${wo} = <b>${nf(ans)} %</b>.</p>`,
            p: `<p>La question porte sur les femmes : on divise par ${wo}, pas par 100.</p>` }), chk: { k: 'sci', h, fr, m } },
        ans, [[angF, 'methode', `${angF} Anglaises sur 100 personnes : il faut rapporter au nombre de femmes (${wo}).`], [100 - fr, 'enonce', 'C\'est la part des Anglais dans tout le groupe.'], [Math.round(frF / wo * 100), 'enonce', 'C\'est la part des Françaises parmi les femmes.']], { min: 1, dp: 0, fmt: v => nf(v) + ' %' });
      }
    });

    const VN = [['musicien', 'musiciens'], ['sportif', 'sportifs'], ['étudiant', 'étudiants'], ['médecin', 'médecins'], ['cycliste', 'cyclistes'], ['végétarien', 'végétariens'], ['gaucher', 'gauchers'], ['bilingue', 'bilingues']];
    const VF = {
      A: (x, y) => `Tous les ${x[1]} sont ${y[1]}.`, I: (x, y) => `Certains ${x[1]} sont ${y[1]}.`,
      E: (x, y) => `Aucun ${x[0]} n'est ${y[0]}.`, O: (x, y) => `Certains ${x[1]} ne sont pas ${y[1]}.`,
    };
    // un modèle = les 8 zones du diagramme à 3 ensembles, occupées ou vides ; chaque ensemble est non vide
    const vModels = (() => { const out = []; for (let m = 0; m < 256; m++) { const occ = r => !!((m >> r) & 1); if ([0, 1, 2].every(s => [...Array(8).keys()].some(r => occ(r) && (r >> s) & 1))) out.push(occ); } return out; })();
    const vHolds = (st, occ) => { const [f, x, y] = st, zs = [...Array(8).keys()].filter(occ), inX = r => (r >> x) & 1, inY = r => (r >> y) & 1;
      return f === 'A' ? !zs.some(r => inX(r) && !inY(r)) : f === 'I' ? zs.some(r => inX(r) && inY(r)) : f === 'E' ? !zs.some(r => inX(r) && inY(r)) : zs.some(r => inX(r) && !inY(r)); };
    def('tab.venn', 'tab', 2, 'Diagrammes d\'Euler-Venn', 'venn', () => {
      for (;;) {
        const S = sample(VN, 3);
        const p1 = [pick(['A', 'A', 'I', 'E']), ...pick([[0, 1], [1, 0]])], p2 = [pick(['A', 'A', 'I', 'E', 'O']), ...pick([[2, 0], [0, 2], [2, 1], [1, 2]])];
        const prem = [p1, p2], ms = vModels.filter(o => prem.every(p => vHolds(p, o)));
        if (!ms.length) continue;
        const cands = [];
        for (const f of ['A', 'I', 'E', 'O']) for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) if (x !== y) cands.push([f, x, y]);
        const key = s => s.join();
        const fresh = cands.filter(c => !prem.some(p => key(p) === key(c)));
        const valid = fresh.filter(c => ms.every(o => vHolds(c, o)));
        const alone = c => [p1, p2].some(p => vModels.filter(o => vHolds(p, o)).every(o => vHolds(c, o)));
        const strong = valid.filter(c => !alone(c));
        const invalid = shuffle(fresh.filter(c => !ms.every(o => vHolds(c, o))));
        const useNone = !strong.length;
        if (useNone && Math.random() < 0.6) continue; // « aucune conclusion » : de temps en temps seulement
        const good = useNone ? null : pick(strong), txt = s => VF[s[0]](S[s[1]], S[s[2]]);
        const bads = invalid.slice(0, 4).map(c => [txt(c), 'logique', 'Possible, mais pas certain : on peut dessiner les ensembles de façon à respecter les deux phrases sans que celle-ci soit vraie.']);
        const LAST = 'Aucune de ces conclusions n\'est certaine';
        return txtQ({ text: `On sait que :${ul(prem.map(txt))}Que peut-on en déduire avec certitude ?`,
          exp: E({ r: `<p>Dessine les ensembles (cercles emboîtés pour « tous », qui se chevauchent pour « certains », séparés pour « aucun »). Une conclusion est certaine seulement si elle est vraie dans <b>tous</b> les dessins possibles.</p><p>${good ? `Ici : « ${txt(good)} »` : 'Ici, aucune des propositions n\'est vraie dans tous les dessins possibles.'}</p>`,
            p: '<p>« Tous les A sont B » ne veut pas dire « tous les B sont A ». Et « certains » ne permet presque jamais de conclure avec « tous ».</p>' }), chk: { k: 'venn', prem, good } },
        good ? txt(good) : LAST, bads, { last: LAST, lastWhy: ['logique', 'Une conclusion est certaine ici : cherche celle qui reste vraie dans tous les dessins.'] });
      }
    });

    // =====================================================================
    // Mots : intrus, analogies, séries, nombre de lettres (fiches 83, 84, 86, 87)
    // =====================================================================
    const INTRUS = [
      [['Saumon', 'Thon', 'Dauphin', 'Truite', 'Sardine'], 'Dauphin', 'Fond : c\'est un mammifère, les autres sont des poissons.'],
      [['Merle', 'Pie', 'Moineau', 'Chauve-souris', 'Mésange'], 'Chauve-souris', 'Fond : c\'est un mammifère, les autres sont des oiseaux.'],
      [['Lyon', 'Nantes', 'Genève', 'Lille', 'Rennes'], 'Genève', 'Fond : ville suisse, les autres sont françaises.'],
      [['Chêne', 'Sapin', 'Hêtre', 'Rose', 'Érable'], 'Rose', 'Fond : une fleur, les autres sont des arbres.'],
      [['Courir', 'Sauter', 'Nager', 'Rapide', 'Marcher'], 'Rapide', 'Nature : un adjectif, les autres sont des verbes.'],
      [['Lune', 'Rose', 'Table', 'Arbre', 'Porte'], 'Arbre', 'Genre : seul nom masculin.'],
      [['Argent', 'Gérant', 'Grenat', 'Ganter', 'Manger'], 'Manger', 'Anagrammes : les autres s\'écrivent avec les mêmes lettres (A, E, G, N, R, T).'],
      [['Kayak', 'Radar', 'Rotor', 'Bateau', 'Sagas'], 'Bateau', 'Palindromes : les autres se lisent dans les deux sens.'],
      [['Lit', 'Sol', 'Mur', 'Toit', 'Bol'], 'Toit', 'Nombre de lettres : 4, les autres en ont 3.'],
      [['Mangue', 'Myrtille', 'Mûre', 'Poire', 'Mandarine'], 'Poire', 'Première lettre : les autres commencent par M.'],
      [['Café', 'Thé', 'Pré', 'Bébé', 'Lundi'], 'Lundi', 'Dernière lettre : les autres finissent par « é ».'],
      [['Grand', 'Petit', 'Lourd', 'Bientôt', 'Léger'], 'Bientôt', 'Nature : un adverbe, les autres sont des adjectifs.'],
      [['Euro', 'Dollar', 'Yen', 'Franc', 'Mètre'], 'Mètre', 'Fond : une unité de longueur, les autres sont des monnaies.'],
      [['Lundi', 'Mardi', 'Juillet', 'Jeudi', 'Samedi'], 'Juillet', 'Fond : un mois, les autres sont des jours.'],
      [['Violon', 'Guitare', 'Harpe', 'Trompette', 'Contrebasse'], 'Trompette', 'Fond : un instrument à vent, les autres sont à cordes.'],
      [['Rouge', 'Vert', 'Bleu', 'Carré', 'Jaune'], 'Carré', 'Fond : une forme, les autres sont des couleurs.'],
    ];
    def('mots.intrus', 'mots', 1, 'Trouver l\'intrus', 'intrus', () => {
      const [ws, ans, why] = pick(INTRUS);
      return txtQ({ text: `Parmi ces mots, quel est l'intrus ?<br><b>${ws.join(' – ')}</b>`, exp: E({ r: `<p>${why}</p>`, p: '<p>Teste d\'abord le fond (sens, catégorie), puis la forme : lettres, genre, nature, anagrammes.</p>' }), chk: { k: 'bank' } },
        ans, ws.map(w => [w, 'methode', 'Cherche le critère qui isole un seul mot : sens, puis lettres, genre, nature.']), { order: t => ws.indexOf(t) });
    });
    const ANALOG = [
      ['Pied', 'Chaussure', 'Main', 'Gant', ['Doigt', 'Bague', 'Bras', 'Montre'], 'Ce qu\'on enfile pour couvrir la partie du corps.'],
      ['Oiseau', 'Nid', 'Abeille', 'Ruche', ['Miel', 'Fleur', 'Guêpe', 'Pollen'], 'L\'endroit où l\'animal vit.'],
      ['Chaud', 'Froid', 'Haut', 'Bas', ['Grand', 'Sommet', 'Élevé', 'Montagne'], 'Des contraires.'],
      ['Peintre', 'Pinceau', 'Écrivain', 'Stylo', ['Livre', 'Roman', 'Lecteur', 'Éditeur'], 'L\'outil du métier.'],
      ['Lait', 'Vache', 'Miel', 'Abeille', ['Ruche', 'Fleur', 'Sucre', 'Ours'], 'L\'animal qui le produit.'],
      ['Rapide', 'Lent', 'Lourd', 'Léger', ['Pesant', 'Gros', 'Fort', 'Épais'], 'Des contraires.'],
      ['Dentiste', 'Dents', 'Ophtalmologue', 'Yeux', ['Lunettes', 'Oreilles', 'Peau', 'Cœur'], 'La partie du corps soignée.'],
      ['Livre', 'Bibliothèque', 'Tableau', 'Musée', ['Peintre', 'Cadre', 'Toile', 'Couleur'], 'Le lieu où on les conserve et les montre.'],
      ['Agneau', 'Mouton', 'Poulain', 'Cheval', ['Poule', 'Âne', 'Vache', 'Écurie'], 'Le petit et l\'adulte.'],
      ['Content', 'Joyeux', 'Rapide', 'Véloce', ['Lent', 'Course', 'Voiture', 'Retard'], 'Des synonymes.'],
    ];
    def('mots.analog', 'mots', 1, 'Les analogies', 'analog', () => {
      const [a, b, c, d, bads, why] = pick(ANALOG);
      return txtQ({ text: `« ${a} » est à « ${b} » ce que « ${c} » est à (…).`, exp: E({ r: `<p>Le lien : ${why.charAt(0).toLowerCase() + why.slice(1)} ${a} → ${b}, donc ${c} → <b>${d}</b>.</p>`, p: '<p>Formule le lien en une phrase précise avant de regarder les réponses : plusieurs mots ont un lien avec C, un seul a le <b>même</b> lien.</p>' }), chk: { k: 'bank' } },
      d, bads.map(w => [w, 'methode', 'Il a un lien avec le mot, mais pas le même que dans la première paire.']));
    });
    const SERIES = [
      ['LA – LAC – LACE – LACET – ?', 'LACETS', ['LACER', 'PLACE', 'CALE', 'LACÉ'], 'Chaque mot ajoute une lettre au précédent.'],
      ['ARBRE – BALLE – CHAISE – DOMINO – ?', 'ÉTOILE', ['FLEUR', 'ARBRE', 'DAUPHIN', 'GARE'], 'Les initiales suivent l\'alphabet : A, B, C, D, puis E.'],
      ['PAIN – MAIN – BAIN – SAIN – ?', 'NAIN', ['PAINS', 'MAINE', 'BAINS', 'SEIN'], 'Quatre lettres qui finissent par « AIN ».'],
      ['PIANO – OCÉAN ; LAMPE – ESCARGOT ; TABLE – ?', 'ÉTOILE', ['LAMPE', 'BATEAU', 'TOMATE', 'ARBRE'], 'Le 2e mot commence par la dernière lettre du 1er.'],
      ['SOLEIL – LUNE – ÉTOILE – ?', 'PLANÈTE', ['MER', 'ARBRE', 'ROUTE', 'CHAISE'], 'Champ lexical : les astres.'],
    ];
    def('mots.serie', 'mots', 2, 'Les séries de mots', 'serie', () => {
      const [s, ans, bads, why] = pick(SERIES);
      return txtQ({ text: `Complétez la série : <b>${s}</b>`, exp: E({ r: `<p>${why}</p>`, p: '<p>Plusieurs critères se cumulent souvent : vérifie que ta réponse les respecte tous.</p>' }), chk: { k: 'bank' } },
        ans, bads.map(w => [w, 'methode', 'Ce mot ne respecte pas le lien qui relie les mots de la série.']));
    });
    // nombres en lettres (orthographe traditionnelle), de 0 à 99
    const UNI = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
    const DIZ = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
    const frNum = n => {
      if (n < 20) return UNI[n];
      const t = Math.floor(n / 10), u = n % 10;
      if (t < 7) return DIZ[t] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + UNI[u]);
      if (t === 7) return 'soixante' + (u === 1 ? ' et onze' : '-' + UNI[10 + u]);
      if (t === 8) return u === 0 ? 'quatre-vingts' : 'quatre-vingt-' + UNI[u];
      return 'quatre-vingt-' + UNI[10 + u];
    };
    const letters = s => (s.normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z]/gi) || []).length;
    const PHR = ['Cette phrase contient exactement ??? lettres.', 'Le nombre de lettres de cette phrase est ???.', 'On compte ??? lettres dans la phrase que voici.',
      'Il y a ??? lettres dans cette courte phrase.', 'Cette petite phrase compte en tout ??? lettres.', 'La présente phrase est formée de ??? lettres.', 'Cette phrase comporte ??? lettres en tout.'];
    def('mots.lettres', 'mots', 3, 'Compter les lettres d\'une phrase', 'lettres', () => {
      for (const p of shuffle(PHR.slice())) {
        const base = letters(p.replace('???', '')), sol = [];
        for (let n = 10; n < 100; n++) if (!frNum(n).includes(' et ') && base + letters(frNum(n)) === n) sol.push(n);
        if (sol.length !== 1) continue;
        const n = sol[0], w = x => cap(frNum(x)), lw = letters(frNum(n));
        const cands = [n + 1, n - 1, n + 2, n - 2, base, base + 10, n + 10].filter(x => x >= 10 && x < 100 && x !== n && !frNum(x).includes(' et '));
        return txtQ({ text: `Quel nombre, écrit en toutes lettres, faut-il mettre à la place de ??? pour que la phrase soit vraie ?<br>« ${p} »`,
          exp: E({ r: `<p>Sans le nombre, la phrase compte <b>${base}</b> lettres : la réponse est donc supérieure à ${base}.</p><p>« ${frNum(n)} » compte ${lw} lettres : ${base} + ${lw} = ${n}. Le compte est bon.</p>`,
            p: '<p>Les tirets, espaces et apostrophes ne sont pas des lettres. Teste chaque réponse : phrase + lettres du nombre = le nombre ?</p>' }), chk: { k: 'lettres', p, n } },
        w(n), cands.map(x => [w(x), x === base ? 'methode' : 'calc', x === base ? 'C\'est le compte de la phrase sans le nombre : il faut ajouter ses propres lettres.' : `Phrase + « ${frNum(x)} » = ${base + letters(frNum(x))} lettres, pas ${x}.`]),
        { order: t => { for (let x = 0; x < 100; x++) if (w(x) === t) return x; return 0; } });
      }
      throw new Error('mots.lettres : aucune phrase à solution unique');
    });

    // ---------- Astuces ----------
    TIPS.push(
      { id: 'contra', chap: 'lof', title: 'La contraposée', rule: 'Si A alors B ⇔ si non B alors non A. Jamais : si non A alors non B, ni la réciproque B → A.', ex: 'S\'il pleut, le match est annulé → s\'il n\'est pas annulé, il ne pleut pas' },
      { id: 'neg', chap: 'lof', title: 'Nier tous, certains, aucun', rule: 'Non (tous sont) = au moins un n\'est pas. Non (certains sont) = aucun n\'est. Non (aucun) = au moins un est.', ex: 'Non « tous les chats sont gris » = « au moins un chat n\'est pas gris »' },
      { id: 'morgan', chap: 'lof', title: 'Lois de Morgan', rule: 'Non (A et B) = non A ou non B. Non (A ou B) = ni A ni B. Non (A > B) = A < B ou A = B.', ex: 'Non « il a un chien et un chat » = « il n\'a pas de chien, ou pas de chat »' },
      { id: 'chain', chap: 'lof', title: 'Implications en chaîne', rule: 'Pars du seul fait sûr et enchaîne. Si une phrase part de la négation, lis-la par sa contraposée.', ex: 'non NI → non E → A → M' },
      { id: 'mentcal', chap: 'ment', title: 'Menteur et calendrier', rule: 'Tableau des 7 jours (M ou V). Un jour convient si la phrase est vraie un jour V, ou fausse un jour M.', ex: 'Ment lun, mar, mer et dit « Hier, j\'ai menti » : lundi ou jeudi' },
      { id: 'file', chap: 'ment', title: 'Accusations en chaîne', rule: '« X ment » dit par un sincère : X ment ; dit par un menteur : X est sincère. En chaîne, M et V alternent. Teste la 1re personne.', ex: 'File de 27, la 1re dit « tous mentent derrière moi » → elle ment : 14 menteurs' },
      { id: 'boxes', chap: 'ment', title: 'Messages vrais ou faux', rule: 'Suppose la solution à chaque place tour à tour et compte les messages vrais. Deux messages contradictoires : exactement un des deux est vrai.', ex: '« Il est dans la bleue » et « il n\'est pas dans la bleue » : un seul est vrai' },
      { id: 'cases', chap: 'coup', title: 'Lister les cas', rule: '3 suspects = 8 cas (2³). Raye ceux qu\'une phrase interdit : il doit en rester un. « Si A alors B » n\'interdit que A vrai et B faux.', ex: 'Ou méthode du postulat : une hypothèse qui mène à une contradiction est fausse' },
      { id: 'dire', chap: 'coup', title: 'Un seul ment', rule: 'Suppose chaque suspect coupable tour à tour et compte les phrases fausses. Garde le cas qui colle à l\'énoncé.', ex: '« Un seul ment » : exactement 1 phrase fausse' },
      { id: 'gen', chap: 'fam', title: 'Les générations', rule: 'Lis de droite à gauche et compte : parent +1, enfant −1, frère, sœur ou cousin 0, grand-parent +2, petit-enfant −2.', ex: 'Le fils de la sœur du père de mon grand-père : −1 0 +1 +2 = +2' },
      { id: 'parente', chap: 'fam', title: 'Le vocabulaire', rule: 'Bru = femme du fils · gendre = mari de la fille · aîné = le plus âgé · cadet = le 2e · benjamin = le plus jeune · grand-oncle = frère d\'un grand-parent.', ex: 'Le mari de ma fille est mon gendre' },
      { id: 'depass', chap: 'ordre', title: 'Dépassements', rule: 'Nombre pair de dépassements entre deux personnes : leur ordre ne change pas. Impair : il s\'inverse.', ex: 'Paul devant Michel, 8 dépassements → Paul reste devant' },
      { id: 'axe', chap: 'ordre', title: 'L\'axe gradué', rule: 'Place chacun sur un axe. Traduis d\'abord « moins pauvre » en « plus riche », « plus lent » en « moins rapide ».', ex: 'B > A, C < A, A n\'est pas le plus riche → B, A, C' },
      { id: 'ineqsum', chap: 'ordre', title: 'Additionner des inégalités', rule: 'On n\'additionne que des inégalités de même sens ; ce qui est des deux côtés s\'annule.', ex: 'A + B > C + D et D + E > A + F → B + E > C + F' },
      { id: 'mod7', chap: 'cal', title: 'Décaler les jours', rule: 'Seul le reste de la division par 7 compte.', ex: 'Lundi + 1 000 jours : 1 000 = 7 × 142 + 6 → dimanche' },
      { id: 'veille', chap: 'cal', title: 'Veille et lendemain', rule: 'Veille −1, lendemain +1, avant-veille −2, surlendemain +2 : additionne tout, puis décale.', ex: 'Le surlendemain de la veille d\'hier : +2 −1 −1 = 0' },
      { id: 'config', chap: 'cal', title: '5 fois le même jour', rule: 'Un jour tombe 5 fois dans le mois s\'il tombe le 1, le 2 ou le 3. 3 impairs → 1-15-29 ou 3-17-31 ; 3 pairs → 2-16-30 ; 3 premiers → 3-17-31.', ex: '5 jeudis dont 3 impairs → le 16 est un mercredi ou un vendredi' },
      { id: 'bissex', chap: 'cal', title: 'Années bissextiles', rule: 'Février a 29 jours les années multiples de 4 (2016, 2020, 2024…). Pense-y dès qu\'un calcul passe fin février.', ex: '28 février 2016 + 2 jours = 1er mars 2016' },
      { id: 'sure', chap: 'plac', title: 'L\'information la plus sûre', rule: 'Commence par ce qui fixe une place (« en face », « juste à droite »). « À droite » ≠ « juste à droite ». Autour d\'une table, la droite se lit depuis la personne assise.', ex: 'Remplace les noms par leurs initiales pour schématiser plus vite' },
      { id: 'grille', chap: 'plac', title: 'Le logigramme', rule: 'Grille personnes × choix : ○ vrai, × faux. Un ○ met des × sur sa ligne et sa colonne ; trois × sur une ligne → ○ dans la dernière case.', ex: '4 personnes, 4 instruments : 16 cases' },
      { id: 'pire', chap: 'opti', title: 'Le pire tirage', rule: 'Imagine le tirage le plus malchanceux, puis + 1. 2 de même couleur : nb de couleurs + 1. 3 de même : 2 × couleurs + 1. Une de chaque : total − la plus petite + 1.', ex: '4 couleurs, 3 de la même couleur : 2 × 4 + 1 = 9' },
      { id: 'base100', chap: 'tab', title: 'Tableau sur 100 personnes', rule: 'Prends 100 personnes et remplis un tableau à double entrée : lignes et colonnes s\'additionnent.', ex: '60 % d\'hommes, 20 % de Français dont 60 % d\'hommes → 8 Françaises sur 40 femmes' },
      { id: 'venn', chap: 'tab', title: 'Diagrammes d\'Euler-Venn', rule: 'Dessine les ensembles. Une conclusion est certaine seulement si elle est vraie dans tous les dessins possibles.', ex: 'Tous les A sont B, certains C sont A → certains C sont B' },
      { id: 'intrus', chap: 'mots', title: 'Trouver l\'intrus', rule: 'Teste le fond (sens, catégorie), puis la forme : nombre de lettres, première ou dernière lettre, genre, nature, anagrammes.', ex: 'Lune, rose, table, arbre, porte → arbre (seul masculin)' },
      { id: 'analog', chap: 'mots', title: 'Les analogies', rule: 'Formule le lien exact entre les deux premiers mots (sert à, vit dans, contraire…), puis applique le même.', ex: 'Pied → chaussure, comme main → gant' },
      { id: 'serie', chap: 'mots', title: 'Les séries de mots', rule: 'Cherche ce qui change d\'un mot à l\'autre : une lettre de plus, l\'initiale qui avance, la rime, la dernière lettre qui devient la première.', ex: 'Arbre, balle, chaise, domino → un mot en E' },
      { id: 'lettres', chap: 'mots', title: 'Compter les lettres', rule: 'Compte la phrase sans le nombre, élimine les réponses trop petites, puis teste : phrase + lettres du nombre = le nombre.', ex: '36 lettres + « quarante-huit » (12) = 48' },
    );

    // ---------- Chapitres (w : poids dans la partie raisonnement) ----------
    return [
      { id: 'lof', name: 'Logique formelle', fiches: '73', freq: 5, w: 0.15, step: 1, ep: 'rais' },
      { id: 'ment', name: 'Menteurs et vérité', fiches: '74–75', freq: 5, w: 0.14, step: 1, ep: 'rais' },
      { id: 'coup', name: 'Coupable ou innocent', fiches: '76', freq: 4, w: 0.10, step: 1, ep: 'rais' },
      { id: 'ordre', name: 'Classements et relations d\'ordre', fiches: '79–80', freq: 4, w: 0.11, step: 1, ep: 'rais' },
      { id: 'cal', name: 'Calendrier', fiches: '85', freq: 4, w: 0.10, step: 1, ep: 'rais' },
      { id: 'fam', name: 'Familles et liens de parenté', fiches: '77', freq: 4, w: 0.08, step: 1, ep: 'rais' },
      { id: 'plac', name: 'Placements et logigrammes', fiches: '78, 88–89', freq: 3, w: 0.11, step: 1, ep: 'rais' },
      { id: 'opti', name: 'Optimisation : le pire tirage', fiches: '81', freq: 3, w: 0.07, step: 1, ep: 'rais' },
      { id: 'tab', name: 'Diagrammes et tableaux', fiches: '82', freq: 2, w: 0.06, step: 1, ep: 'rais' },
      { id: 'mots', name: 'Intrus, analogies, séries de mots', fiches: '83–87', freq: 2, w: 0.07, step: 1, ep: 'rais' },
    ];
  }
  root.AMRaisInstall = install;
  if (typeof module !== 'undefined') module.exports = install;
})(typeof window !== 'undefined' ? window : globalThis);
