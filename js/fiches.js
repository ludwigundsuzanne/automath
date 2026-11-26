// Fiches de cours visuelles : l'essentiel, un schéma, reconnaître la question, les pièges, un exemple pas à pas.
// Les chapitres absents d'ici gardent leur fiche courte (FICHES dans gen.js).
(() => {
  'use strict';
  // schémas : couleurs par classes (thème clair et sombre dans app.css)
  const svg = (w, h, body, label) => `<svg class="fsvg" viewBox="0 0 ${w} ${h + 6}" role="img" aria-label="${label}">${body}</svg>`;
  const arrow = (x1, y1, x2, y2) => `<line class="s-ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ah)"/>`;
  const DEFS = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="s-head" d="M0 0L10 5L0 10z"/></marker></defs>';

  const FICHE2 = {
    pct: {
      time: '5 min',
      ess: [
        { t: 'Hausse ou baisse : le coefficient', f: '+t % → × (1 + t/100)<br>−t % → × (1 − t/100)', ex: '+20 % → × 1,2 · −15 % → × 0,85 · +100 % → × 2' },
        { t: 'Évolutions successives : on multiplie', f: 'coef total = coef₁ × coef₂', ex: '+20 % puis −20 % → 1,2 × 0,8 = 0,96, soit −4 %' },
        { t: 'Taux d\'évolution', f: '(arrivée − départ) ÷ départ', ex: 'de 80 à 100 : 20 ÷ 80 = +25 % · de 100 à 80 : −20 %' },
        { t: 'Valeur de départ : on divise', f: 'départ = arrivée ÷ coef', ex: '150 € après +25 % → 150 ÷ 1,25 = 120 €' },
        { t: 'Pourcentages à connaître en fraction', f: '10 % = 1/10 · 12,5 % = 1/8 · 20 % = 1/5<br>25 % = 1/4 · 50 % = 1/2 · 75 % = 3/4', ex: '12,5 % de 64 = 64 ÷ 8 = 8' },
      ],
      svg: svg(320, 132, DEFS + `
        <rect class="s-box" x="6" y="22" width="72" height="40" rx="8"/><text class="s-big" x="42" y="48">100</text>
        <rect class="s-box" x="124" y="22" width="72" height="40" rx="8"/><text class="s-big" x="160" y="48">120</text>
        <rect class="s-box s-hl" x="242" y="22" width="72" height="40" rx="8"/><text class="s-big" x="278" y="48">96</text>
        ${arrow(80, 42, 120, 42)}${arrow(198, 42, 238, 42)}
        <text class="s-t s-acc" x="100" y="14">× 1,2</text><text class="s-t" x="100" y="78">+20 %</text>
        <text class="s-t s-acc" x="218" y="14">× 0,8</text><text class="s-t" x="218" y="78">−20 %</text>
        <path class="s-ln" d="M42 66 Q160 128 274 68" fill="none" marker-end="url(#ah)"/>
        <text class="s-t s-bad" x="160" y="118">en tout : × 0,96, soit −4 % (et non 0 %)</text>`, 'Cent, fois 1,2, donne 120, puis fois 0,8 donne 96 : en tout fois 0,96, soit moins 4 pour cent'),
      cap: 'On enchaîne les coefficients. Le −20 % s\'applique à 120, pas à 100 : c\'est pour ça qu\'on ne revient pas à 100.',
      rec: [
        ['« augmente de… puis baisse de… »', 'Multiplie les coefficients'],
        ['« de combien de % a varié… »', '(arrivée − départ) ÷ départ'],
        ['« prix avant la hausse », « prix initial », « HT à partir du TTC »', 'Divise par le coefficient'],
        ['Que des %, aucun montant', 'Pars d\'une base 100'],
        ['« 8 % de 25 »', 'Inverse : 25 % de 8 = 2'],
      ],
      traps: [
        ['+20 % puis −20 % = 0 %', '1,2 × 0,8 = 0,96 → −4 %'],
        ['150 € après +25 % → départ = 150 − 25 % = 112,50 €', '150 ÷ 1,25 = 120 €'],
        ['De 80 à 100, c\'est +20 %', '+20 sur une base de 80 → +25 %'],
        ['Prix +10 % et clients +10 % → CA +20 %', '1,1 × 1,1 = 1,21 → +21 %'],
      ],
      ex: {
        q: 'Un prix augmente de 25 %, puis baisse de 20 %. Quelle est l\'évolution globale ?',
        steps: ['Les coefficients : +25 % → × 1,25 et −20 % → × 0,8.', 'On les multiplie : 1,25 × 0,8 = 1 (astuce : 1,25 = 5/4 et 0,8 = 4/5).', 'Coefficient 1 : le prix revient exactement à sa valeur de départ.'],
        a: '0 % : aucune évolution',
      },
    },

    frac: {
      time: '5 min',
      ess: [
        { t: 'Additionner : même dénominateur d\'abord', f: 'a/b + c/d = (a×d + c×b) / (b×d)', ex: '1/3 + 1/4 = 4/12 + 3/12 = 7/12' },
        { t: 'Multiplier : haut × haut, bas × bas', f: 'a/b × c/d = (a×c) / (b×d)', ex: '2/3 × 3/4 : les 3 s\'annulent → 2/4 = 1/2' },
        { t: 'Diviser : multiplier par l\'inverse', f: 'a/b ÷ c/d = a/b × d/c', ex: '3/4 ÷ 1/2 = 3/4 × 2 = 3/2' },
        { t: '« Les a/b de N » : divise, puis multiplie', f: 'N ÷ b × a', ex: '3/5 de 40 = 40 ÷ 5 × 3 = 24' },
        { t: '« Du reste » : on multiplie ce qui reste', f: 'reste = (1 − f₁) × (1 − f₂)', ex: '1/3, puis 1/4 du reste → il reste 2/3 × 3/4 = 1/2' },
      ],
      svg: svg(320, 116, `
        ${[0, 1, 2, 3].map(i => `<rect class="s-fill" x="${10 + i * 25}" y="24" width="25" height="34"/>`).join('')}
        ${[4, 5].map(i => `<rect class="s-soft" x="${10 + i * 25}" y="24" width="25" height="34"/>`).join('')}
        ${[6, 7, 8, 9, 10, 11].map(i => `<rect class="s-box" x="${10 + i * 25}" y="24" width="25" height="34"/>`).join('')}
        <rect class="s-frame" x="10" y="24" width="300" height="34"/>
        <text class="s-t" x="60" y="16">loyer : 1/3</text><text class="s-t" x="135" y="16">courses</text><text class="s-t" x="235" y="16">reste</text>
        <path class="s-ln" d="M110 64v8h200v-8" fill="none"/><text class="s-t" x="210" y="86">le reste après le loyer = 2/3</text>
        <text class="s-t s-acc" x="160" y="108">1/4 de ce reste = 1/4 × 2/3 = 1/6 du total → il reste 1/2</text>`, 'Une barre coupée en 12 : 4 parts de loyer, 2 parts de courses, il reste 6 parts sur 12, soit la moitié'),
      cap: 'Le quart « du reste » se prend sur les 2/3 restants, pas sur la barre entière : 2 cases sur 8, et non 3 sur 12.',
      rec: [
        ['« du reste », « de ce qui reste »', 'Multiplie les fractions restantes'],
        ['« les 3/5 de… »', 'Divise par 5, puis multiplie par 3'],
        ['« il lui reste 900 € »', 'Fraction restante × total = 900 → total = 900 ÷ fraction'],
        ['« laquelle est la plus grande ? »', 'Compare à 1/2 ou à 1, ou en croix : a/b > c/d si a×d > c×b'],
      ],
      traps: [
        ['1/3 + 1/4 = 2/7', '4/12 + 3/12 = 7/12'],
        ['« 1/4 du reste » = 1/4 du total', '1/4 × 2/3 = 1/6 du total'],
        ['1/2 ÷ 1/4 = 1/8', '1/2 × 4 = 2'],
      ],
      ex: {
        q: 'Paul dépense 1/3 de son salaire en loyer, puis 1/4 de ce qui lui reste en courses. Il lui reste 900 €. Quel est son salaire ?',
        steps: ['Après le loyer, il reste 1 − 1/3 = 2/3 du salaire.', 'Les courses prennent 1/4 de ce reste : il en garde 3/4. Il reste donc 3/4 × 2/3 = 1/2 du salaire.', '1/2 du salaire = 900 €, donc le salaire vaut 900 × 2.'],
        a: '1 800 €',
      },
    },

    eq: {
      time: '5 min',
      ess: [
        { t: 'Somme S et différence D', f: 'grand = (S + D) ÷ 2<br>petit = (S − D) ÷ 2', ex: 'S = 50, D = 12 → 31 et 19' },
        { t: 'Traduire mot à mot', f: '« 3 fois plus que B » → A = 3B<br>« 5 de plus que B » → A = B + 5', ex: '« A a 3 fois moins que B » → A = B ÷ 3' },
        { t: 'Âges : l\'écart ne change jamais', f: 'dans n ans : chacun + n', ex: 'Père 40, fils 10 : 40 + n = 2 × (10 + n) → n = 20' },
        { t: 'Tester les réponses', f: 'Commence par la réponse du milieu (C)', ex: 'Trop grand ? Descends vers A–B. Trop petit ? Monte vers D–E.' },
        { t: 'Fausse hypothèse', f: 'Suppose tout du même type, puis répartis l\'écart', ex: '20 animaux, 56 pattes : 20 poules = 40 pattes, il manque 16 → 16 ÷ 2 = 8 lapins' },
      ],
      svg: svg(320, 124, `
        <rect class="s-fill" x="40" y="14" width="150" height="26" rx="4"/><rect class="s-hatch" x="190" y="14" width="70" height="26" rx="4"/>
        <text class="s-t s-inv" x="115" y="31">petit</text><text class="s-t" x="225" y="31">D</text>
        <text class="s-lbl" x="34" y="31">grand</text>
        <rect class="s-fill" x="40" y="50" width="150" height="26" rx="4"/><text class="s-t s-inv" x="115" y="67">petit</text>
        <text class="s-lbl" x="34" y="67">petit</text>
        <path class="s-ln" d="M268 14h8v62h-8" fill="none"/><text class="s-t" x="296" y="49">S</text>
        <text class="s-t s-acc" x="160" y="100">S − D = 2 petits → petit = (S − D) ÷ 2</text>
        <text class="s-t" x="160" y="118">puis grand = petit + D</text>`, 'Deux barres : le grand est un petit plus D. La somme S moins D vaut deux petits.'),
      cap: 'La méthode des barres : enlève D au total, il reste deux parts égales. Pas besoin de poser d\'équation.',
      rec: [
        ['« la somme… et la différence… »', '(S + D) ÷ 2 et (S − D) ÷ 2'],
        ['« dans n ans », « il y a n ans »', 'Ajoute (ou retire) n à chacun : l\'écart reste le même'],
        ['Deux sortes d\'objets, un nombre total et une valeur totale', 'Fausse hypothèse (ou système)'],
        ['Réponses entières proches les unes des autres', 'Teste les réponses en partant de C'],
      ],
      traps: [
        ['Dans n ans : 40 + n = 2 × 10 + n', '40 + n = 2 × (10 + n) : le fils vieillit aussi'],
        ['« 3 fois moins que B » → A = B − 3', 'A = B ÷ 3'],
        ['Cocher la valeur de l\'autre inconnue', 'Relis la question : on demande souvent la plus petite, ou les enfants, pas les adultes'],
      ],
      ex: {
        q: 'Une place adulte coûte 12 € et une place enfant 7 €. 20 places ont rapporté 190 €. Combien d\'enfants ?',
        steps: ['Hypothèse : les 20 places sont des places adultes → 20 × 12 = 240 €.', 'Écart avec la réalité : 240 − 190 = 50 €.', 'Chaque enfant à la place d\'un adulte fait baisser la recette de 12 − 7 = 5 €. 50 ÷ 5 = 10 enfants. Vérification : 10 × 12 + 10 × 7 = 190 €.'],
        a: '10 enfants',
      },
    },

    vit: {
      time: '6 min',
      ess: [
        { t: 'Distance = vitesse × temps', f: 'D = V × T · V = D ÷ T · T = D ÷ V', ex: '150 km en 2 h → 75 km/h' },
        { t: 'Minutes en fraction d\'heure', f: '45 min = 3/4 h · 20 min = 1/3 h · 12 min = 1/5 h', ex: '60 km/h pendant 20 min → 60 × 1/3 = 20 km' },
        { t: 'Croisement : on additionne', f: 'T = D ÷ (V₁ + V₂)', ex: '300 km, 70 et 80 km/h → 300 ÷ 150 = 2 h' },
        { t: 'Rattrapage : on soustrait', f: 'T = avance ÷ (V₂ − V₁)', ex: '30 km d\'avance, 60 et 90 km/h → 30 ÷ 30 = 1 h' },
        { t: 'Vitesse moyenne aller-retour', f: '2 × V₁ × V₂ ÷ (V₁ + V₂)', ex: '60 à l\'aller, 40 au retour → 4 800 ÷ 100 = 48 km/h (pas 50)' },
      ],
      svg: svg(320, 150, DEFS + `
        <text class="s-lbl2" x="10" y="14">Croisement : ils vont l'un vers l'autre</text>
        <line class="s-road" x1="20" y1="44" x2="300" y2="44"/>
        <circle class="s-dot" cx="20" cy="44" r="7"/><circle class="s-dot2" cx="300" cy="44" r="7"/>
        ${arrow(32, 32, 92, 32)}${arrow(288, 32, 228, 32)}
        <text class="s-t s-acc" x="160" y="36">V₁ + V₂</text><text class="s-t" x="160" y="62">D = distance qui les sépare</text>
        <text class="s-lbl2" x="10" y="92">Rattrapage : même sens, le plus rapide derrière</text>
        <line class="s-road" x1="20" y1="122" x2="300" y2="122"/>
        <circle class="s-dot2" cx="40" cy="122" r="7"/><circle class="s-dot" cx="150" cy="122" r="7"/>
        ${arrow(52, 110, 102, 110)}${arrow(162, 110, 202, 110)}
        <path class="s-ln" d="M40 134v6h110v-6" fill="none"/><text class="s-t" x="95" y="150">avance</text>
        <text class="s-t s-acc" x="250" y="114">V₂ − V₁</text>`, 'En haut, deux mobiles face à face : on additionne les vitesses. En bas, l\'un derrière l\'autre dans le même sens : on soustrait, et on divise l\'avance'),
      cap: 'Face à face, l\'écart fond de V₁ + V₂ par heure. Dans le même sens, il ne fond que de V₂ − V₁.',
      rec: [
        ['« se croisent », « se rencontrent », « partent l\'un vers l\'autre »', 'Temps = D ÷ (V₁ + V₂)'],
        ['« rattrape », « dépasse », « dans le même sens »', 'Calcule l\'avance, puis ÷ (V₂ − V₁)'],
        ['« part 30 min plus tard »', 'Le premier roule seul d\'abord : c\'est l\'avance'],
        ['« vitesse moyenne sur l\'aller-retour »', '2V₁V₂ ÷ (V₁ + V₂), ou distance totale ÷ temps total'],
        ['Des minutes dans les données', 'Convertis en fraction d\'heure avant tout'],
      ],
      traps: [
        ['Moyenne de 60 et 40 km/h = 50 km/h', '48 km/h : on passe plus de temps à la vitesse lente'],
        ['1 h 30 = 1,3 h', '1 h 30 = 1,5 h'],
        ['Oublier le départ décalé', 'Le premier part seul : calcule d\'abord la distance qu\'il a prise'],
      ],
      ex: {
        q: 'Une voiture part à 9 h à 60 km/h. Une moto part du même endroit à 10 h, à 90 km/h, dans le même sens. À quelle heure la rattrape-t-elle ?',
        steps: ['À 10 h, la voiture a roulé seule 1 h : elle a 60 km d\'avance.', 'La moto se rapproche de 90 − 60 = 30 km chaque heure.', 'Temps pour combler l\'avance : 60 ÷ 30 = 2 h après 10 h. Vérification : à 12 h, voiture 3 × 60 = 180 km, moto 2 × 90 = 180 km.'],
        a: 'À 12 h',
      },
    },
  };

  // cartes à réciter : les formules de l'essentiel, puis « reconnaître la question »
  const recallCards = id => {
    const f = FICHE2[id]; if (!f) return [];
    return [...f.ess.map((e, i) => ({ id: 'e' + i, q: e.t, a: e.f, ex: e.ex })), ...f.rec.map((r, i) => ({ id: 'r' + i, q: `Si l'énoncé dit : ${r[0]}`, a: r[1] }))];
  };

  const api = { FICHE2, recallCards };
  if (typeof module !== 'undefined') module.exports = api; else window.AMFiches = api;
})();
