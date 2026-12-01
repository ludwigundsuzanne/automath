// Vérification indépendante des énigmes de raisonnement : relit l'énoncé affiché (texte seul, sans les données
// internes du générateur), résout l'énigme à nouveau par énumération, puis compare à la bonne réponse proposée.
// Usage : node tools/verify-rais.js [tirages par type et par difficulté]
const G = require('../js/gen.js');
const N = +process.argv[2] || 200;
const J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const strip = h => h.replace(/<li>/g, '\n').replace(/<br>/g, '\n').replace(/<\/ul>/g, '\n').replace(/<[^>]+>/g, '').replace(/[   ]/g, ' ');
const lines = t => t.split('\n').map(x => x.trim()).filter(Boolean);
const mod = (a, n) => ((a % n) + n) % n;
const perms = a => (a.length <= 1 ? [a.slice()] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
const daySet = t => t.toLowerCase().split(/, | ou /).map(x => J.indexOf(x.trim())).sort((a, b) => a - b).join();
const daysIn = s => [...s.matchAll(/le (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)/g)].map(m => J.indexOf(m[1]));
const bare = s => s.trim().replace(/[.,]$/, '').replace(/^(le |la |l'|du |de la |de l')/i, '').toLowerCase();
const fail = m => { throw new Error(m); };

const CHECKS = {
  'lof.contra': (t, good, q) => {
    const sp = h => h.match(/^Si (.*?), alors (.*?)\.$/).slice(1), [a, b] = t.match(/« Si (.*?), alors (.*?)\. »/).slice(1);
    const nb = q.choices.map(c => sp(c.h)).find(([x, y]) => x === a && y !== b)[1]; // « Si A, alors non B » donne non B
    const [x, y] = sp(good);
    return x === nb && ![a, b, nb].includes(y);
  },
  'lof.neg': (t, good) => {
    const o = t.match(/« (.*?) »/)[1];
    const exp = /^Tous les/.test(o) ? /^Au moins un .* n'est pas/ : /^Aucun/.test(o) ? /^Au moins un .* est /
      : / ne sont pas /.test(o) ? /^Tous les/ : /^Certains/.test(o) ? /^Aucun/ : null;
    return exp.test(good);
  },
  'lof.morgan': (t, good) => { const o = t.match(/« (.*?) »/)[1]; return / et (un|une) /.test(o) ? /, ou n'a pas /.test(good) : / ou (un|une) /.test(o) ? / n'a ni /.test(good) : /, ou aussi /.test(good); },
  'lof.chain': (t, good) => {
    const ls = lines(t), name = ls[0].split(' ')[0], opts = ls[0].match(/parmi (.*)\. On sait/)[1].split(/, | et /);
    const lit = (s, w) => { const m = s.match(/(ne choisit pas|choisit) (\S+?)\.?$/); return w[opts.indexOf(m[2])] === (m[1] === 'choisit'); };
    const fact = ls.find(l => l.startsWith(name + ' ') && !l.includes('parmi'));
    const imps = ls.filter(l => l.startsWith('Si elle')).map(l => l.match(/^Si elle (.*?), elle (.*)$/).slice(1));
    const sols = [];
    for (let m = 0; m < 16; m++) { const w = [0, 1, 2, 3].map(i => !!((m >> i) & 1)); if (lit(fact, w) && imps.every(([a, b]) => !lit(a, w) || lit(b, w))) sols.push(w); }
    if (sols.length !== 1) fail('chain : ' + sols.length + ' solutions');
    const chosen = opts.filter((_, i) => sols[0][i]);
    return good === (chosen.length ? `Seulement ${chosen.length > 1 ? chosen.slice(0, -1).join(', ') + ' et ' + chosen[chosen.length - 1] : chosen[0]}` : 'Aucune des quatre');
  },
  'ment.cal': (t, good) => {
    const L = new Set(daysIn(t.match(/ ment (.*?), et dit/)[1]));
    const OFF = { Hier: -1, 'Avant-hier': -2, Demain: 1, 'Après-demain': 2 };
    const st = [...t.matchAll(/« (Hier|Avant-hier|Demain|Après-demain), (.*?)\. »/g)].map(m => [OFF[m[1]], /menti/.test(m[2])]);
    const sol = [0, 1, 2, 3, 4, 5, 6].filter(d => st.every(([o, lie]) => (L.has(mod(d + o, 7)) === lie) === !L.has(d)));
    return sol.join() === daySet(good);
  },
  'ment.cal2': (t, good) => {
    const [, A, la, B, lb] = t.match(/^(\S+) ment (.*?) ; (\S+) ment (.*?)\. Les autres/);
    const L = { [A]: new Set(daysIn(la)), [B]: new Set(daysIn(lb)) };
    const W = { 'il y a trois jours': -3, 'avant-hier': -2, hier: -1, demain: 1, 'après-demain': 2, 'dans trois jours': 3 };
    const st = [...t.matchAll(/(\S+) affirme : « (\S+) (mentira|dira la vérité|a menti|a dit la vérité) (.*?)\. »/g)].map(m => [m[1], m[2], /ment/.test(m[3]), W[m[4]]]);
    const sol = [0, 1, 2, 3, 4, 5, 6].filter(d => st.every(([who, about, lie, o]) => (L[about].has(mod(d + o, 7)) === lie) === !L[who].has(d)));
    return sol.join() === daySet(good);
  },
  'ment.file': (t, good) => {
    const n = +t.match(/^(\d+) personnes/)[1], all = /Toutes les personnes/.test(t), askTrue = /disent la vérité \?/.test(t), res = [];
    for (const t1 of [true, false]) {
      const p = [t1]; for (let i = 1; i < n; i++) p.push(!p[i - 1]);
      const others = p.slice(1), claim = all ? others.every(x => !x) : others.some(x => !x);
      if (claim === t1) res.push(askTrue ? p.filter(Boolean).length : p.filter(x => !x).length);
    }
    if (res.length !== 1) fail('file : ' + res.length);
    return +good === res[0];
  },
  'ment.box': (t, good) => {
    const BOX = ['bleue', 'rouge', 'verte', 'jaune', 'noire'];
    const msgs = [...t.matchAll(/Boîte (\S+) : « (.*?) »/g)].map(m => [BOX.indexOf(m[1]), m[2]]);
    const ev = ([i, s], p) => {
      let m;
      if (s === 'Le trésor est dans cette boîte.') return p === i;
      if (s === 'Le trésor n\'est pas dans cette boîte.') return p !== i;
      if ((m = s.match(/^Le trésor n'est ni dans la boîte (\S+), ni dans la (\S+)\.$/))) return p !== BOX.indexOf(m[1]) && p !== BOX.indexOf(m[2]);
      if ((m = s.match(/^Le trésor est dans la boîte (\S+) ou dans la (\S+)\.$/))) return p === BOX.indexOf(m[1]) || p === BOX.indexOf(m[2]);
      if ((m = s.match(/^Le trésor n'est pas dans la boîte (\S+)\.$/))) return p !== BOX.indexOf(m[1]);
      if ((m = s.match(/^Le trésor est dans la boîte (\S+)\.$/))) return p === BOX.indexOf(m[1]);
      fail('box : ' + s);
    };
    const c = t.match(/(un seul message est|exactement (\d) messages sont) (vrai|faux)/), k = c[2] ? +c[2] : 1, wantTrue = c[3] === 'vrai';
    const sol = [0, 1, 2, 3, 4].filter(p => { const v = msgs.filter(x => ev(x, p)).length; return (wantTrue ? v : 5 - v) === k; });
    return sol.length === 1 && good === `La boîte ${BOX[sol[0]]}`;
  },
  'coup.impl': (t, good) => {
    const names = t.match(/interrogés : (.*?)\. L'enquête/)[1].split(/, | et /);
    const st = [...t.matchAll(/\(\d\) (.*?)(?=\n|$)/g)].map(m => m[1].trim());
    const ev = (s, w) => {
      let m;
      if ((m = s.match(/^Si (\S+) est (coupable|innocent), alors (\S+) est (coupable|innocent)\.$/))) return w[names.indexOf(m[1])] !== (m[2] === 'coupable') || w[names.indexOf(m[3])] === (m[4] === 'coupable');
      if (s === 'Au moins un des trois est coupable.') return w.some(Boolean);
      if (s === 'Ils ne sont pas coupables tous les trois.') return !w.every(Boolean);
      if (s === 'Soit ils sont tous coupables, soit ils sont tous innocents.') return w.every(Boolean) || w.every(x => !x);
      if (s === 'Un seul des trois est coupable.') return w.filter(Boolean).length === 1;
      fail('impl : ' + s);
    };
    const sols = []; for (let m = 0; m < 8; m++) { const w = [0, 1, 2].map(i => !!((m >> i) & 1)); if (st.every(s => ev(s, w))) sols.push(w); }
    if (sols.length !== 1) fail('impl : ' + sols.length);
    const w = sols[0], g = names.filter((_, i) => w[i]);
    const parse = good === 'Les trois sont coupables' ? 3 : good === 'Les trois sont innocents' ? 0 : null;
    if (parse !== null) return g.length === parse;
    let m;
    if ((m = good.match(/^Seul (\S+) est coupable$/))) return g.length === 1 && g[0] === m[1];
    m = good.match(/^(\S+) et (\S+) sont coupables, (\S+) est innocent$/);
    return g.length === 2 && g.includes(m[1]) && g.includes(m[2]);
  },
  'coup.dire': (t, good) => {
    const names = t.match(/parmi (.*?)\. Interrogés/)[1].split(/, | et /);
    const says = [...t.matchAll(/^(\S+) : « (.*?) »/gm)].map(m => [names.indexOf(m[1]), m[2]]);
    const ev = ([s, x], c) => {
      let m;
      if (x === 'Ce n\'est pas moi.') return c !== s;
      if (x === 'C\'est moi.') return c === s;
      if ((m = x.match(/^Ce n'est ni moi, ni (\S+)\.$/))) return c !== s && c !== names.indexOf(m[1]);
      if ((m = x.match(/^C'est (\S+) ou (\S+)\.$/))) return c === names.indexOf(m[1]) || c === names.indexOf(m[2]);
      if ((m = x.match(/^Ce n'est pas (\S+)\.$/))) return c !== names.indexOf(m[1]);
      if ((m = x.match(/^C'est (\S+)\.$/))) return c === names.indexOf(m[1]);
      fail('dire : ' + x);
    };
    const want = /Un seul des quatre dit la vérité/.test(t) ? ['v', 1] : /Un seul des quatre ment/.test(t) ? ['m', 1] : ['m', 2];
    const sol = [0, 1, 2, 3].filter(c => { const v = says.filter(x => ev(x, c)).length; return (want[0] === 'v' ? v : 4 - v) === want[1]; });
    return sol.length === 1 && good === names[sol[0]];
  },
  'fam.gen': (t, good) => {
    const D = { 'grand-père': 2, 'grand-mère': 2, 'grand-oncle': 2, 'grand-tante': 2, 'petit-fils': -2, 'petite-fille': -2, père: 1, mère: 1, oncle: 1, tante: 1, fils: -1, fille: -1, neveu: -1, nièce: -1, frère: 0, sœur: 0, cousine: 0, cousin: 0 };
    const F = new Set(['mère', 'fille', 'sœur', 'grand-mère', 'petite-fille', 'tante', 'nièce', 'cousine', 'grand-tante']);
    const ws = t.match(/grand-père|grand-mère|grand-oncle|grand-tante|petit-fils|petite-fille|père|mère|oncle|tante|fils|fille|neveu|nièce|frère|sœur|cousine|cousin/g);
    const tot = ws.reduce((s, w) => s + D[w], 0), fem = F.has(ws[0]);
    const O = { 2: ['grand-père', 'grand-mère'], 1: ['père', 'mère'], 0: ['frère', 'sœur'], '-1': ['fils', 'fille'], '-2': ['petit-fils', 'petite-fille'] };
    return good === (fem ? 'Ma ' : 'Mon ') + O[tot][fem ? 1 : 0];
  },
  'ordre.depass': (t, good) => {
    const init = [...t.matchAll(/(\S+) est (1er|2e|3e|4e)/g)].map(m => m[1]);
    const pr = [...t.matchAll(/(\S+) et (\S+) se sont dépassés (\d+) fois/g)].map(m => [m[1], m[2], +m[3]]);
    const sol = perms(init).filter(p => pr.every(([a, b, k]) => (p.indexOf(a) < p.indexOf(b)) === (init.indexOf(a) < init.indexOf(b)) === (k % 2 === 0)));
    return sol.length === 1 && sol[0].join(', ') === good;
  },
  'ordre.ineq': (t, good) => {
    const pos = t.match(/du plus (\S+) au plus/)[1], neg = { riche: 'pauvre', grand: 'petit', rapide: 'lent' }[pos];
    const people = good.split(', ');
    const above = (cmp, adj) => (cmp === 'plus') === (adj === pos); // « plus riche » ou « moins pauvre » : au-dessus
    const cl = lines(t).slice(1, -1).map(l => {
      let m;
      if ((m = l.match(/^(\S+) n'est pas le plus (\S+)\.$/))) return p => (m[2] === pos ? p[0] !== m[1] : p[p.length - 1] !== m[1]);
      if ((m = l.match(/^(\S+) est (plus|moins) (\S+) qu(?:e |')(\S+?), mais (plus|moins) (\S+) qu(?:e |')(\S+?)\.$/))) {
        const r1 = above(m[2], m[3]), r2 = above(m[5], m[6]);
        return p => (p.indexOf(m[1]) < p.indexOf(m[4])) === r1 && (p.indexOf(m[1]) < p.indexOf(m[7])) === r2;
      }
      if ((m = l.match(/^(\S+) est (plus|moins) (\S+) qu(?:e |')(\S+?)\.$/))) { const r = above(m[2], m[3]); if (![pos, neg].includes(m[3])) fail(l); return p => (p.indexOf(m[1]) < p.indexOf(m[4])) === r; }
      fail('ineq : ' + l);
    });
    const sol = perms(people).filter(p => cl.every(f => f(p)));
    return sol.length === 1 && sol[0].join(', ') === good;
  },
  'ordre.sum': (t, good, q) => {
    const [, P, Q, R, S] = t.match(/À eux deux, (\S+) et (\S+) ont plus d'argent que (\S+) et (\S+) réunis/);
    const [, S2, T, P2, U] = t.match(/De leur côté, (\S+) et (\S+) ont plus d'argent que (\S+) et (\S+) réunis/);
    const parse = o => { let m; if ((m = o.match(/^(\S+) et (\S+) ont à eux deux plus d'argent que (\S+) et (\S+)\.$/))) return v => v[m[1]] + v[m[2]] > v[m[3]] + v[m[4]]; if ((m = o.match(/^(\S+) a plus d'argent qu(?:e |')(\S+)\.$/))) return v => v[m[1]] > v[m[2]]; return null; };
    const samples = [];
    while (samples.length < 3000) { const v = {}; [P, Q, R, S, T, U].forEach(n => { v[n] = Math.random() * 100; }); if (v[P] + v[Q] > v[R] + v[S] && v[S2] + v[T] > v[P2] + v[U]) samples.push(v); }
    if (!samples.every(parse(good))) return false;
    return q.choices.filter((_, i) => i !== q.ans).every(c => { const f = parse(c.h); return f ? !samples.every(f) : true; });
  },
  'cal.shift': (t, good) => {
    const [, d0, n] = t.match(/Nous sommes (\S+)\. .*? (\d[\d ]*) jours/), N = +n.replace(/\s/g, ''), back = /il y a/.test(t);
    return good.toLowerCase() === J[mod(J.indexOf(d0) + (back ? -N : N), 7)];
  },
  'cal.chain': (t, good) => {
    const [, d0, ph] = t.match(/Nous sommes (\S+)\. Quel jour de la semaine est (.*) \?/);
    const V = { lendemain: 1, veille: -1, surlendemain: 2, 'avant-veille': -2, "aujourd'hui": 0, demain: 1, hier: -1, 'avant-hier': -2, 'après-demain': 2 };
    const ws = ph.match(/surlendemain|lendemain|avant-veille|veille|aujourd'hui|après-demain|avant-hier|demain|hier/g);
    return good.toLowerCase() === J[mod(J.indexOf(d0) + ws.reduce((s, w) => s + V[w], 0), 7)];
  },
  'cal.config': (t, good) => {
    const L = +t.match(/\((\d+) jours\)/)[1], X = J.indexOf(t.match(/5 (\S+)s, dont/)[1]), T = +t.match(/sera-t-on le (\d+)/)[1];
    const c = /impaires/.test(t) ? x => x % 2 : /paires/.test(t) ? x => x % 2 === 0 : x => [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31].includes(x);
    const res = new Set();
    for (let first = 0; first < 7; first++) { // jour de la semaine du 1er du mois
      const ds = []; for (let d = 1; d <= L; d++) if (mod(first + d - 1, 7) === X) ds.push(d);
      if (ds.length === 5 && ds.filter(c).length === 3) res.add(mod(first + T - 1, 7));
    }
    return [...res].sort((a, b) => a - b).join() === daySet(good);
  },
  'cal.bis': (t, good) => {
    const MO = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const pd = s => { const [d, m, y] = s.replace('1er', '1').split(' '); return [+y, MO.indexOf(m), +d]; };
    const [y, m, d] = pd(t.match(/née le (.*?)\. Elle/)[1]), k = +t.match(/d'un an et (\d+) jour/)[1];
    const x = new Date(Date.UTC(y + 1, m, d)); x.setUTCDate(x.getUTCDate() + k);
    const [gy, gm, gd] = pd(good);
    return x.getUTCFullYear() === gy && x.getUTCMonth() === gm && x.getUTCDate() === gd;
  },
  'plac.ligne': (t, good, q) => {
    const shops = q.choices.map(c => c.h).filter(h => h !== 'On ne peut pas savoir').map(bare);
    const at = { 'tout à gauche': 0, 'en 2e position en partant de la gauche': 1, 'en 3e position en partant de la gauche': 2, 'tout à droite': 3 }[t.match(/Quel commerce est (.*) \?/)[1]];
    const cl = lines(t).slice(1, -1).map(l => {
      let m; const P = (p, x) => p.indexOf(bare(x));
      if ((m = l.match(/^(.*?) est juste à droite (.*)\.$/))) return p => P(p, m[1]) === P(p, m[2]) + 1;
      if ((m = l.match(/^(.*?) est juste à gauche (.*)\.$/))) return p => P(p, m[1]) === P(p, m[2]) - 1;
      if ((m = l.match(/^(.*?) est à droite (.*), mais pas juste à côté\.$/))) return p => P(p, m[1]) > P(p, m[2]) + 1;
      if ((m = l.match(/^(.*?) est quelque part à droite (.*)\.$/))) return p => P(p, m[1]) > P(p, m[2]);
      if ((m = l.match(/^(.*?) et (.*?) ne sont pas côte à côte\.$/))) return p => Math.abs(P(p, m[1]) - P(p, m[2])) > 1;
      if ((m = l.match(/^(.*?) et (.*?) sont côte à côte\.$/))) return p => Math.abs(P(p, m[1]) - P(p, m[2])) === 1;
      if ((m = l.match(/^(.*?) est à une extrémité\.$/))) return p => [0, 3].includes(P(p, m[1]));
      if ((m = l.match(/^(.*?) n'est à aucune extrémité\.$/))) return p => ![0, 3].includes(P(p, m[1]));
      fail('ligne : ' + l);
    });
    const ans = new Set(perms(shops).filter(p => cl.every(f => f(p))).map(p => p[at]));
    return ans.size > 1 ? good === 'On ne peut pas savoir' : ans.size === 1 && bare(good) === [...ans][0];
  },
  'plac.table': (t, good, q) => {
    const [, kind, who] = t.match(/Qui est assis (en face|juste à droite) (.*) \?/);
    const names = [...new Set([bare(who), ...q.choices.map(c => bare(c.h))])];
    if (names.length !== 6) fail('table : ' + names);
    // ordre = les 6 personnes en tournant vers la droite de chacun : ordre[i + 1] est juste à droite de ordre[i]
    const I = (o, x) => o.indexOf(bare(x));
    const cl = lines(t).slice(1, -1).map(l => {
      let m;
      if ((m = l.match(/^(.*?) n'est pas en face (.*)\.$/))) return o => mod(I(o, m[1]) - I(o, m[2]), 6) !== 3;
      if ((m = l.match(/^(.*?) est en face (.*)\.$/))) return o => mod(I(o, m[1]) - I(o, m[2]), 6) === 3;
      if ((m = l.match(/^(.*?) est assis juste à droite (.*)\.$/))) return o => I(o, m[1]) === mod(I(o, m[2]) + 1, 6);
      if ((m = l.match(/^(.*?) est assis juste à gauche (.*)\.$/))) return o => I(o, m[1]) === mod(I(o, m[2]) - 1, 6);
      if ((m = l.match(/^(.*?) et (.*?) ne sont pas voisins\.$/))) return o => ![1, 5].includes(mod(I(o, m[1]) - I(o, m[2]), 6));
      fail('table : ' + l);
    });
    const ans = new Set(perms(names.slice(1)).map(p => [names[0], ...p]).filter(o => cl.every(f => f(o))).map(o => o[mod(I(o, who) + (kind === 'en face' ? 3 : 1), 6)]));
    return ans.size === 1 && bare(good) === [...ans][0];
  },
  'plac.logi': (t, good) => {
    const [, ppl, ins] = t.match(/^(.*?) jouent chacun d'un instrument différent : (.*?)\.\n/);
    const P = ppl.split(/, | et /), I = ins.split(/, | et /).map(bare);
    const ib = s => I.indexOf(bare(s));
    const cl = lines(t).slice(1, -1).map(l => {
      let m;
      if ((m = l.match(/^Ni (\S+) ni (\S+) ne jouent (.*)\.$/))) return z => z[P.indexOf(m[1])] !== ib(m[3]) && z[P.indexOf(m[2])] !== ib(m[3]);
      if ((m = l.match(/^(\S+) ne joue ni (.*?) ni (.*)\.$/))) return z => z[P.indexOf(m[1])] !== ib(m[2]) && z[P.indexOf(m[1])] !== ib(m[3]);
      if ((m = l.match(/^(\S+) ne joue pas (.*)\.$/))) return z => z[P.indexOf(m[1])] !== ib(m[2]);
      fail('logi : ' + l);
    });
    const sol = perms([0, 1, 2, 3]).filter(z => cl.every(f => f(z)));
    if (sol.length !== 1) return good === 'On ne peut pas savoir';
    let m;
    if ((m = t.match(/De quel instrument joue (\S+) \?/))) return ib(good) === sol[0][P.indexOf(m[1])];
    m = t.match(/Qui joue (.*) \?/);
    return P.indexOf(good) === sol[0].indexOf(ib(m[1]));
  },
  'opti.tirage': (t, good) => {
    let n, goal;
    if (/gants/.test(t)) { const a = +t.match(/^(\d+) amis/)[1]; n = [a, a]; goal = v => v[0] > 0 && v[1] > 0; } else {
      n = [...t.match(/(?:contient|compte) (.*?)(?:, toutes mélangées)?\. Combien/)[1].matchAll(/(\d+) \S+ \S+/g)].map(m => +m[1]);
      const g = t.match(/certain d'avoir (.*) \?/)[1];
      goal = /^2 \S+ de \S+s différentes/.test(g) ? v => v.filter(x => x).length >= 2 : /^3 \S+ de 3 /.test(g) ? v => v.filter(x => x).length >= 3 : /^au moins/.test(g) ? v => v.every(x => x)
        : /^2 \S+ de la même/.test(g) ? v => v.some(x => x >= 2) : /^3 \S+ de la même/.test(g) ? v => v.some(x => x >= 3) : /et 2 d'une autre/.test(g) ? v => v.filter(x => x >= 2).length >= 2 : fail('goal ' + g);
    }
    // on tire une à une dans le pire ordre : on cherche le plus long tirage possible qui rate encore l'objectif
    let worst = 0; const tot = n.reduce((a, b) => a + b, 0);
    for (let code = 0; code < n.reduce((a, b) => a * (b + 1), 1); code++) {
      let c = code; const v = n.map(x => { const r = c % (x + 1); c = Math.floor(c / (x + 1)); return r; });
      if (!goal(v)) worst = Math.max(worst, v.reduce((a, b) => a + b, 0));
    }
    return worst < tot && +good === worst + 1;
  },
  'tab.pct': (t, good) => {
    let m;
    if ((m = t.match(/club de (\d+) footballeurs, (\d+) % .*?, (\d+) % .*?, et (\d+) %/))) {
      const [Nn, r, l, b] = m.slice(1).map(Number), R = Nn * r / 100, Lf = Nn * l / 100, B = Nn * b / 100;
      let cnt = 0; for (let i = 0; i < Nn; i++) { const right = i < R, left = (i < B) || (i >= R && i < R + Lf - B); if (/ni du pied droit ni/.test(t) ? !right && !left : left && !right) cnt++; }
      return +good === cnt;
    }
    m = t.match(/(\d+) % sont des hommes et (\d+) % sont français\. Parmi les Français, (\d+) %/);
    const [h, f, mm] = m.slice(1).map(Number), fH = f * mm / 100, fF = f - fH, W = 100 - h;
    return Math.abs(+good.replace(' %', '').replace(',', '.') - (W - fF) / W * 100) < 1e-9;
  },
  'tab.venn': (t, good, q) => {
    const st = s => { let m;
      if ((m = s.match(/^Tous les (\S+) sont (\S+)\.$/))) return ['A', m[1], m[2]];
      if ((m = s.match(/^Certains (\S+) ne sont pas (\S+)\.$/))) return ['O', m[1], m[2]];
      if ((m = s.match(/^Certains (\S+) sont (\S+)\.$/))) return ['I', m[1], m[2]];
      if ((m = s.match(/^Aucun (\S+) n'est (\S+)\.$/))) return ['E', m[1] + 's', m[2] + 's'];
      return null; };
    const prem = lines(t).slice(1, -1).map(st), sets = [...new Set(prem.flatMap(p => [p[1], p[2]]))];
    q.choices.forEach(c => { const s = st(c.h); if (s) [s[1], s[2]].forEach(x => { if (!sets.includes(x)) sets.push(x); }); });
    // un monde = la liste des « types d'individus » présents (appartenance à chaque ensemble) ; chaque ensemble a au moins un membre
    const K = sets.length, types = [...Array(2 ** K).keys()];
    const holds = (s, world) => { const x = sets.indexOf(s[1]), y = sets.indexOf(s[2]); const inn = (r, i) => (r >> i) & 1;
      return s[0] === 'A' ? world.every(r => !inn(r, x) || inn(r, y)) : s[0] === 'I' ? world.some(r => inn(r, x) && inn(r, y)) : s[0] === 'E' ? world.every(r => !(inn(r, x) && inn(r, y))) : world.some(r => inn(r, x) && !inn(r, y)); };
    const worlds = [];
    for (let m = 1; m < 2 ** types.length; m++) { const w = types.filter(r => (m >> r) & 1); if ([...Array(K).keys()].every(i => w.some(r => (r >> i) & 1)) && prem.every(p => holds(p, w))) worlds.push(w); }
    const certain = s => worlds.every(w => holds(s, w));
    const verdicts = q.choices.map(c => { const s = st(c.h); return s ? certain(s) : null; });
    const nOk = verdicts.filter(v => v === true).length;
    return st(good) ? certain(st(good)) && nOk === 1 : nOk === 0;
  },
  'mots.lettres': (t, good) => {
    const ph = t.match(/« (.*) »/)[1];
    const cnt = s => (s.normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z]/gi) || []).length;
    const W = { dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9 };
    const val = w => { const p = w.toLowerCase().split('-'); if (p[0] === 'quatre' && /^vingts?$/.test(p[1])) return 80 + p.slice(2).reduce((s, x) => s + W[x], 0); if (p[0] === 'soixante' && p.length > 1) return 60 + p.slice(1).reduce((s, x) => s + W[x], 0); return p.reduce((s, x) => s + W[x], 0); };
    return cnt(ph.replace('???', good)) === val(good);
  },
};
const BANK = ['mots.intrus', 'mots.analog', 'mots.serie', 'fam.def'];

let total = 0; const errs = [];
const ids = Object.values(G.TYPES).filter(x => G.CHAPTERS.find(c => c.id === x.chap).ep === 'rais').map(x => x.id);
for (const id of ids) {
  if (!CHECKS[id] && !BANK.includes(id)) { errs.push(`${id} : pas de vérification`); continue; }
  for (const d of [1, 2, 3]) for (let i = 0; i < N; i++) {
    const q = G.gen(id, d), t = strip(q.text), good = q.choices[process.env.MUTATE ? (q.ans + 1) % 5 : q.ans].h;
    total++;
    if (q.choices.length !== 5 || new Set(q.choices.map(c => c.h)).size !== 5) errs.push(`${id} : choix ${q.choices.map(c => c.h)}`);
    if (BANK.includes(id)) continue;
    if (process.env.MUTATE) { let ok = false; try { ok = CHECKS[id](t, good, q); } catch (e) { ok = false; } if (ok) errs.push(`${id} : une mauvaise réponse passe le contrôle`); continue; }
    try { if (!CHECKS[id](t, good, q)) errs.push(`${id} : écart\n${t}\n→ ${good}`); } catch (e) { errs.push(`${id} : ${e.message}\n${t}`); }
  }
}
const uniq = [...new Set(errs)];
console.log(uniq.slice(0, 12).join('\n\n'));
console.log(`${total} énigmes vérifiées, ${uniq.length} écart(s)`);
process.exit(uniq.length ? 1 : 0);
