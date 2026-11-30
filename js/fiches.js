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

    moy: {
      time: '6 min',
      ess: [
        { t: 'Moyenne et somme : les deux sens', f: 'moyenne = somme ÷ nombre<br>somme = moyenne × nombre', ex: '5 notes de moyenne 12 → somme 60' },
        { t: 'Fusionner deux groupes : additionne les sommes', f: '(n₁ × m₁ + n₂ × m₂) ÷ (n₁ + n₂)', ex: '10 élèves à 12 et 30 à 16 → (120 + 480) ÷ 40 = 15' },
        { t: 'Note nécessaire', f: 'somme visée − somme déjà obtenue', ex: '4 notes de moyenne 11, viser 12 sur 5 → 60 − 44 = 16' },
        { t: 'Nombres régulièrement espacés', f: 'moyenne = terme du milieu = (premier + dernier) ÷ 2', ex: '5 entiers consécutifs de somme 85 → milieu 17 : de 15 à 19' },
        { t: 'Méthode des écarts', f: 'moyenne = référence + moyenne des écarts', ex: '98, 103, 101, 102 : écarts à 100 = +4 au total → 100 + 1 = 101' },
        { t: 'Barycentre : les mélanges', f: 'effectif de a ÷ effectif de b<br>= (b − m) ÷ (m − a)', ex: 'garçons 10, filles 16, classe 12 → 4 ÷ 2 : 2 garçons pour 1 fille' },
        { t: 'Barycentre dans l\'autre sens', f: 'm = a + (part de b) × (b − a)', ex: '1/4 à 8 et 3/4 à 16 → 8 + 3/4 × 8 = 14' },
      ],
      figs: [[svg(320, 142, `
        <line class="s-ln" x1="34" y1="70" x2="300" y2="70"/><text class="s-lbl" x="28" y="74">100</text>
        <rect class="s-hl" x="62" y="70" width="36" height="24"/><text class="s-t" x="80" y="108">98 (−2)</text>
        <rect class="s-fill" x="122" y="34" width="36" height="36"/><text class="s-t" x="140" y="28">103 (+3)</text>
        <rect class="s-fill" x="182" y="58" width="36" height="12"/><text class="s-t" x="200" y="52">101 (+1)</text>
        <rect class="s-fill" x="242" y="46" width="36" height="24"/><text class="s-t" x="260" y="40">102 (+2)</text>
        <text class="s-t" x="160" y="126">somme des écarts : −2 + 3 + 1 + 2 = +4</text>
        <text class="s-t s-acc" x="160" y="142">moyenne = 100 + 4 ÷ 4 = 101</text>`, 'Quatre valeurs autour de 100 : écarts moins 2, plus 3, plus 1, plus 2. Somme des écarts plus 4, moyenne 101'),
        'Méthode des écarts : prends une valeur ronde proche des données, il ne reste que de petits écarts à additionner.'],
      [svg(320, 120, `
        <text class="s-t" x="40" y="16">a = 10</text><text class="s-t s-acc" x="120" y="16">m = 12</text><text class="s-t" x="280" y="16">b = 16</text>
        <line class="s-road" x1="40" y1="46" x2="280" y2="46"/>
        <circle class="s-dot" cx="40" cy="46" r="7"/><circle class="s-dot2" cx="280" cy="46" r="7"/>
        <path class="s-acc-tri" d="M120 36L112 24H128Z"/>
        <text class="s-t" x="80" y="38">écart 2</text><text class="s-t" x="200" y="38">écart 4</text>
        ${[0, 1, 2, 3].map(i => `<rect class="s-fill" x="28" y="${58 + i * 11}" width="24" height="9" rx="2"/>`).join('')}
        ${[0, 1].map(i => `<rect class="s-soft" x="268" y="${58 + i * 11}" width="24" height="9" rx="2"/>`).join('')}
        <text class="s-t" x="40" y="116">4 parts</text><text class="s-t" x="280" y="116">2 parts</text>
        <text class="s-t s-acc" x="160" y="84">poids inversés</text><text class="s-t s-acc" x="160" y="100">aux écarts</text>`, 'Sur une règle, a égale 10, m égale 12, b égale 16. L\'écart de a à m vaut 2, de m à b vaut 4 : a pèse 4 parts, b pèse 2 parts'),
        'Barycentre : la moyenne m tombe plus près du groupe le plus nombreux. Chaque groupe pèse l\'écart de l\'autre côté : 4 parts pour a (écart 2), 2 parts pour b (écart 4).']],
      rec: [
        ['« la moyenne de l\'ensemble des deux groupes »', 'Additionne les sommes, divise par l\'effectif total'],
        ['« quelle note doit-il obtenir pour… »', 'Somme visée − somme déjà obtenue'],
        ['« nombres consécutifs », « de 2 en 2 »', 'La moyenne est le terme du milieu'],
        ['« coefficient », « pondérée »', 'Σ (note × coef) ÷ Σ coef'],
        ['Des valeurs proches (98, 103, 101…)', 'Écarts à une valeur ronde'],
        ['On connaît la moyenne de chaque groupe et du total, on demande une part ou un effectif', 'Barycentre : (b − m) ÷ (m − a)'],
        ['« on mélange » deux prix ou deux concentrations', 'Barycentre : chaque produit pèse l\'écart de l\'autre côté'],
      ],
      traps: [
        ['Moyenne de deux groupes = moyenne des deux moyennes', 'Faux si les effectifs diffèrent : 10 à 12 et 30 à 16 → 15, pas 14'],
        ['Une 5e note de 15 sur une moyenne de 12 → (12 + 15) ÷ 2', '(4 × 12 + 15) ÷ 5 = 63 ÷ 5 = 12,6'],
        ['Coefficient 2 : la note compte une fois', 'Elle compte deux fois : (14 × 2 + 8) ÷ 3 = 12'],
        ['La moyenne du mélange est au milieu des deux', 'Seulement à effectifs égaux : elle penche vers le groupe le plus nombreux'],
        ['Barycentre : le groupe le plus éloigné de m est le plus nombreux', 'C\'est l\'inverse : le plus proche de m est le plus nombreux'],
      ],
      ex: [{
        q: 'Une classe de 25 élèves a 12 de moyenne. Les 10 garçons ont 9 de moyenne. Quelle est la moyenne des filles ?',
        steps: ['Somme de la classe : 25 × 12 = 300.', 'Somme des garçons : 10 × 9 = 90, donc somme des filles : 300 − 90 = 210.', 'Il y a 25 − 10 = 15 filles : 210 ÷ 15 = 14.'],
        a: '14',
      }, {
        q: 'On veut 30 kg de café à 10 €/kg en mélangeant un café à 8 €/kg et un café à 14 €/kg. Combien de kg du café à 8 € ?',
        steps: ['Écarts à 10 : le café à 8 € est à 2, celui à 14 € est à 4.', 'Poids inversés : 4 parts à 8 € pour 2 parts à 14 €, soit 2 pour 1. Le café à 8 € fait 2/3 du mélange.', '2/3 × 30 = 20 kg. Vérification : 20 × 8 + 10 × 14 = 300 = 30 × 10.'],
        a: '20 kg',
      }],
    },

    trav: {
      time: '4 min',
      ess: [
        { t: 'Raisonner en « travail par heure »', f: 'seul en T heures → 1/T de la tâche par heure', ex: 'en 6 h → 1/6 de la tâche par heure' },
        { t: 'À deux : on additionne les cadences', f: '1/T = 1/T₁ + 1/T₂<br>T = T₁ × T₂ ÷ (T₁ + T₂)', ex: '6 h et 3 h → 18 ÷ 9 = 2 h' },
        { t: 'Retrouver le temps d\'un seul', f: '1/T₂ = 1/T − 1/T₁', ex: 'ensemble 4 h, A seul 6 h → 1/4 − 1/6 = 1/12 → B : 12 h' },
        { t: 'Plus de monde, moins de temps', f: 'ouvriers × jours = constante', ex: '6 ouvriers en 10 jours → 15 ouvriers en 60 ÷ 15 = 4 jours' },
        { t: 'Production = cadence × temps', f: 'mêmes unités de temps partout', ex: '120 pièces/h pendant 2 h 30 → 120 × 2,5 = 300 pièces' },
      ],
      svg: svg(320, 106, `
        <text class="s-t" x="91" y="20">1re heure</text><text class="s-t" x="229" y="20">2e heure</text>
        <rect class="s-fill" x="22" y="28" width="46" height="34"/><rect class="s-soft" x="68" y="28" width="46" height="34"/><rect class="s-soft" x="114" y="28" width="46" height="34"/>
        <rect class="s-fill" x="160" y="28" width="46" height="34"/><rect class="s-soft" x="206" y="28" width="46" height="34"/><rect class="s-soft" x="252" y="28" width="46" height="34"/>
        <rect class="s-frame" x="22" y="28" width="276" height="34"/><line class="s-frame" x1="160" y1="22" x2="160" y2="68"/>
        <text class="s-t" x="160" y="84">A (foncé) : 1 case par heure · B (clair) : 2 cases par heure</text>
        <text class="s-t s-acc" x="160" y="102">à deux : 3 cases par heure → 6 ÷ 3 = 2 h</text>`, 'La tâche fait 6 cases. A en remplit 1 par heure, B 2 par heure : à deux, 3 par heure, la tâche est finie en 2 heures'),
      cap: 'La tâche fait 6 cases. A seul met 6 h (1 case par heure), B seul 3 h (2 cases par heure). Ensemble, 3 cases par heure : 2 h.',
      rec: [
        ['« ensemble », « à eux deux »', 'Additionne les fractions de travail par heure'],
        ['On donne le temps à deux, on demande le temps d\'un seul', 'Soustrais : 1/T − 1/T₁'],
        ['« si on ajoute des ouvriers »', 'Proportion inverse : ouvriers × jours constant'],
        ['« un robinet remplit, une fuite vide »', 'Cadence de la fuite en négatif'],
        ['Vérifier une réponse', 'À deux, c\'est plus rapide que le plus rapide seul'],
      ],
      traps: [
        ['A en 6 h, B en 3 h → ensemble (6 + 3) ÷ 2 = 4,5 h', '1/6 + 1/3 = 1/2 de la tâche par heure → 2 h'],
        ['Deux fois plus d\'ouvriers → deux fois plus de temps', 'Deux fois moins de temps'],
        ['Mélanger minutes et heures', 'Convertis tout dans la même unité avant de calculer'],
      ],
      ex: {
        q: 'Un robinet remplit une cuve en 4 h. Une fuite la vide en 12 h. La cuve est vide au départ : en combien de temps se remplit-elle ?',
        steps: ['Le robinet remplit 1/4 de cuve par heure, la fuite en retire 1/12 par heure.', 'Ensemble : 1/4 − 1/12 = 3/12 − 1/12 = 2/12 = 1/6 de cuve par heure.', 'Il faut donc 6 heures pour la remplir.'],
        a: '6 h',
      },
    },

    conv: {
      time: '3 min',
      ess: [
        { t: 'Heures décimales en minutes', f: 'partie décimale × 60', ex: '2,5 h = 2 h 30 · 0,1 h = 6 min · 0,75 h = 45 min' },
        { t: 'Fractions d\'heure', f: '1/6 h = 10 min · 1/4 h = 15 min<br>1/3 h = 20 min · 3/4 h = 45 min', ex: '1 h 20 = 4/3 h' },
        { t: 'Vitesses', f: 'm/s × 3,6 = km/h · km/h ÷ 3,6 = m/s', ex: '20 m/s = 72 km/h · 90 km/h = 25 m/s' },
        { t: 'Longueurs, aires, volumes', f: 'par cran : longueur × 10 · aire × 100 · volume × 1 000', ex: '1 m² = 10 000 cm² · 1 m³ = 1 000 dm³' },
        { t: 'Capacités et surfaces agricoles', f: '1 L = 1 dm³ · 1 m³ = 1 000 L · 1 mL = 1 cm³', ex: '1 ha = 10 000 m² · 1 a = 100 m²' },
      ],
      svg: svg(320, 100, DEFS + `
        <rect class="s-box" x="80" y="6" width="40" height="30" rx="6"/><text class="s-big" x="100" y="22">m</text>
        <rect class="s-box" x="145" y="6" width="40" height="30" rx="6"/><text class="s-big" x="165" y="22">dm</text>
        <rect class="s-box" x="210" y="6" width="40" height="30" rx="6"/><text class="s-big" x="230" y="22">cm</text>
        <rect class="s-box" x="275" y="6" width="40" height="30" rx="6"/><text class="s-big" x="295" y="22">mm</text>
        ${arrow(122, 21, 143, 21)}${arrow(187, 21, 208, 21)}${arrow(252, 21, 273, 21)}
        <text class="s-lbl2" x="4" y="58">longueur</text><text class="s-t" x="133" y="58">× 10</text><text class="s-t" x="198" y="58">× 10</text><text class="s-t" x="263" y="58">× 10</text>
        <text class="s-lbl2" x="4" y="78">aire</text><text class="s-t" x="133" y="78">× 100</text><text class="s-t" x="198" y="78">× 100</text><text class="s-t" x="263" y="78">× 100</text>
        <text class="s-lbl2" x="4" y="98">volume</text><text class="s-t s-acc" x="133" y="98">× 1 000</text><text class="s-t s-acc" x="198" y="98">× 1 000</text><text class="s-t s-acc" x="263" y="98">× 1 000</text>`, 'Mètre, décimètre, centimètre, millimètre : fois 10 par cran pour une longueur, fois 100 pour une aire, fois 1000 pour un volume'),
      cap: 'Vers une unité plus petite, à chaque cran : × 10 pour une longueur, × 100 pour une aire, × 1 000 pour un volume.',
      rec: [
        ['Des heures avec une virgule (2,4 h)', 'Décimale × 60 : 0,4 h = 24 min'],
        ['Vitesse en m/s, réponses en km/h', '× 3,6'],
        ['m², cm², ha', 'Facteur 100 par cran'],
        ['Litres et m³', '1 m³ = 1 000 L, 1 dm³ = 1 L'],
        ['Additionner 1 h 45 + 2 h 30', 'Heures et minutes à part, puis 60 min = 1 h'],
      ],
      traps: [
        ['1,3 h = 1 h 30', '0,3 × 60 = 18 min → 1 h 18'],
        ['1 m² = 100 cm²', '1 m² = 100 × 100 = 10 000 cm²'],
        ['1 h 45 + 2 h 30 = 3 h 75', '75 min = 1 h 15 → 4 h 15'],
      ],
      ex: {
        q: 'Un coureur parcourt 400 m en 1 min 20 s. Quelle est sa vitesse en km/h ?',
        steps: ['Tout en secondes : 1 min 20 s = 80 s.', 'Vitesse : 400 ÷ 80 = 5 m/s.', 'En km/h : 5 × 3,6 = 18 km/h.'],
        a: '18 km/h',
      },
    },

    salut: {
      time: '3 min',
      ess: [
        { t: 'Chacun salue chacun, une fois', f: 'N × (N − 1) ÷ 2', ex: '10 personnes → 10 × 9 ÷ 2 = 45 poignées de main' },
        { t: 'Aller-retour, deux bises', f: 'N × (N − 1)', ex: '8 équipes, matchs aller et retour → 8 × 7 = 56 matchs' },
        { t: 'Tournoi à élimination directe', f: 'N − 1 matchs', ex: '32 joueurs → 31 matchs (un éliminé par match)' },
        { t: 'Retrouver N', f: 'N × (N − 1) = 2 × total', ex: '66 poignées → N × (N − 1) = 132 = 12 × 11 → 12 personnes' },
        { t: 'Deux groupes, entre groupes seulement', f: 'n₁ × n₂', ex: 'deux équipes de 11 → 121 poignées' },
      ],
      svg: svg(320, 136, `
        ${[[160, 12], [207.6, 46.5], [189.4, 102.5], [130.6, 102.5], [112.4, 46.5]].flatMap((a, i, p) => p.slice(i + 1).map(b => `<line class="s-ln" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`)).join('')}
        ${[[160, 12], [207.6, 46.5], [189.4, 102.5], [130.6, 102.5], [112.4, 46.5]].map(([x, y]) => `<circle class="s-dot" cx="${x}" cy="${y}" r="7"/>`).join('')}
        <text class="s-t s-acc" x="160" y="130">5 personnes : 5 × 4 ÷ 2 = 10 poignées de main</text>`, 'Cinq points reliés deux à deux : dix segments, soit dix poignées de main'),
      cap: 'Chacun serre 4 mains, mais chaque poignée relie deux personnes : on la compterait deux fois, d\'où le ÷ 2.',
      rec: [
        ['« se serrent la main », « trinquent », « lignes entre villes »', 'N × (N − 1) ÷ 2'],
        ['« aller et retour », « deux bises »', 'N × (N − 1)'],
        ['« élimination directe »', 'N − 1'],
        ['On donne le total, on demande N', 'Deux entiers consécutifs dont le produit vaut 2 × total'],
        ['« chaque joueur d\'une équipe salue chaque joueur de l\'autre »', 'n₁ × n₂'],
      ],
      traps: [
        ['10 personnes → 10 × 9 = 90 poignées', 'Chaque poignée compte deux fois : 45'],
        ['16 équipes à élimination → 8 matchs', '8 + 4 + 2 + 1 = 15 = 16 − 1'],
        ['Chacun salue N personnes', 'N − 1 : on ne se salue pas soi-même'],
      ],
      ex: {
        q: 'À une réunion, il y a eu 28 poignées de main, chacun ayant salué tous les autres une fois. Combien de personnes ?',
        steps: ['N × (N − 1) ÷ 2 = 28, donc N × (N − 1) = 56.', 'Deux entiers consécutifs de produit 56 : 8 × 7.', 'Donc N = 8. Vérification : 8 × 7 ÷ 2 = 28.'],
        a: '8 personnes',
      },
    },

    geo: {
      time: '10 min',
      ess: [
        { h: 'Triangles' },
        { t: 'Tout triangle', f: 'somme des angles = 180°<br>aire = base × hauteur ÷ 2', ex: 'un triangle rectangle est la moitié d\'un rectangle : 6 × 8 ÷ 2 = 24' },
        { t: 'Isocèle et équilatéral', f: 'équilatéral de côté c :<br>hauteur = c√3 ÷ 2 · aire = c²√3 ÷ 4', ex: 'côté 6 → hauteur 3√3 ≈ 5,2 · la bissectrice d\'un isocèle le coupe en 2 aires égales' },
        { h: 'Pythagore' },
        { t: 'Le théorème (et sa réciproque)', f: 'a² + b² = c²<br>c = hypoténuse, le plus grand côté', ex: 'hypoténuse 17, un côté 8 → 289 − 64 = 225 → 15' },
        { t: 'Les 5 triplets du manuel', f: '3-4-5 · 5-12-13 · 6-8-10<br>8-15-17 · 9-12-15', ex: 'et leurs multiples : 30-40-50, 10-24-26… À entraîner dans Réflexes → Triplets de Pythagore' },
        { h: 'Quadrilatères et volumes' },
        { t: 'Aires', f: 'trapèze (B + b) × h ÷ 2 · parallélogramme base × h<br>losange D × d ÷ 2 · rectangle L × l · carré c²', ex: 'losange de diagonales 10 et 6 → 30' },
        { t: 'Périmètres et diagonale', f: 'rectangle 2 × (L + l) · carré et losange 4 × c<br>diagonale d\'un carré = c√2', ex: 'carré de côté 5 → diagonale 5√2 ≈ 7,1' },
        { t: 'Volumes et surfaces', f: 'pavé : V = L × l × h · S = 2(Ll + Lh + lh)<br>cube : V = c³ · S = 6c²', ex: 'cube de surface 150 → une face 25, côté 5, volume 125' },
        { h: 'Cercle' },
        { t: 'Périmètre et aire', f: 'P = 2πr · A = πr² · π ≈ 3,14', ex: 'un arc de 90°, c\'est 90/360 = 1/4 du cercle' },
        { t: 'Figures inscrites', f: 'carré dans un cercle : diamètre = c√2<br>cercle dans un carré : diamètre = côté', ex: 'un triangle dont un côté est un diamètre est rectangle' },
        { h: 'Angles' },
        { t: 'Droites qui se coupent', f: 'opposés par le sommet : égaux<br>côte à côte sur une droite : 180°<br>alternes-internes (parallèles) : égaux', ex: 'un angle de 70° → son voisin 110°, son opposé 70°' },
        { t: 'Polygones', f: 'somme = 180 × (N − 2)<br>régulier : chaque angle = 180 × (N − 2) ÷ N', ex: 'octogone : 180 × 6 = 1 080° · hexagone régulier : 120°' },
        { h: 'Thalès' },
        { t: 'Une parallèle → mêmes proportions', f: 'petit côté ÷ grand côté<br>= même rapport pour les 3 côtés', ex: 'AD/AC = 1/3 et BC = 12 → DE = 4' },
        { t: 'Droite des milieux', f: 'elle mesure la moitié du 3e côté', ex: '3e côté de 14 cm → segment des milieux de 7 cm' },
        { h: 'Agrandir et compter' },
        { t: 'Agrandissement × k', f: 'longueurs × k · aires × k² · volumes × k³', ex: 'côtés doublés → aire × 4, volume × 8' },
        { t: 'Figures imbriquées', f: 'carrés dans n × n : n(n+1)(2n+1) ÷ 6<br>rectangles C × L : C(C+1)L(L+1) ÷ 4<br>triangles (n points sur la base) : n(n−1) ÷ 2', ex: 'quadrillage 4 × 4 → 30 carrés' },
      ],
      figs: [
        [svg(320, 150, `
        <rect class="s-box" x="20" y="14" width="160" height="120"/>
        <line class="s-diag" x1="20" y1="134" x2="180" y2="14"/>
        <path class="s-ln" d="M168 134V122H180" fill="none"/>
        <text class="s-t" x="100" y="150">8</text><text class="s-t" x="194" y="78">6</text>
        <text class="s-t s-acc" x="88" y="66">10</text>
        <text class="s-t" x="262" y="52">6² + 8²</text><text class="s-t" x="262" y="74">= 36 + 64</text><text class="s-t s-acc" x="262" y="96">= 100 = 10²</text>`, 'Rectangle de 8 sur 6 : sa diagonale mesure 10, car 6 au carré plus 8 au carré égale 100'),
          'Pythagore : la diagonale d\'un rectangle est l\'hypoténuse. 6-8-10, c\'est le triplet 3-4-5 multiplié par 2.'],
        [svg(320, 150, `
        <path class="s-ln" d="M75 12L15 130H135Z" fill="none"/>
        <line class="s-diag" x1="48" y1="65" x2="102" y2="65"/>
        <text class="s-t" x="75" y="11">A</text><text class="s-t" x="8" y="136">C</text><text class="s-t" x="142" y="136">B</text>
        <text class="s-t" x="38" y="66">D</text><text class="s-t" x="112" y="66">E</text>
        <text class="s-t s-acc" x="75" y="150">AD/AC = AE/AB = DE/CB</text>
        <line class="s-diag" x1="180" y1="20" x2="240" y2="20"/><line class="s-diag" x1="170" y1="120" x2="310" y2="120"/>
        <line class="s-ln" x1="180" y1="20" x2="310" y2="120"/><line class="s-ln" x1="240" y1="20" x2="170" y2="120"/>
        <text class="s-t" x="174" y="16">A</text><text class="s-t" x="248" y="16">B</text><text class="s-t" x="314" y="134">C</text><text class="s-t" x="164" y="134">D</text><text class="s-t" x="232" y="52">E</text>
        <text class="s-t s-acc" x="240" y="150">EA/EC = EB/ED = AB/CD</text>`, 'À gauche, un triangle coupé par une parallèle DE à sa base. À droite, un nœud papillon : AB parallèle à CD, les deux triangles se touchent en E'),
          'Thalès : une parallèle crée un petit triangle aux mêmes proportions que le grand. À gauche le triangle simple, à droite le « nœud papillon ».'],
        [svg(320, 140, `
        <circle class="s-box" cx="80" cy="68" r="56"/>
        <rect class="s-soft" x="40.4" y="28.4" width="79.2" height="79.2"/>
        <line class="s-diag" x1="40.4" y1="107.6" x2="119.6" y2="28.4"/>
        <text class="s-t s-acc" x="80" y="138">diamètre = c√2</text>
        <rect class="s-soft" x="184" y="12" width="112" height="112"/>
        <circle class="s-box" cx="240" cy="68" r="56"/>
        <line class="s-diag" x1="184" y1="68" x2="296" y2="68"/>
        <text class="s-t s-acc" x="240" y="138">diamètre = côté</text>`, 'À gauche, un carré dans un cercle : le diamètre est la diagonale du carré. À droite, un cercle dans un carré : le diamètre est le côté'),
          'Carré dans le cercle : le diamètre est la diagonale (c√2). Cercle dans le carré : le diamètre est le côté.'],
        [svg(320, 146, `
        <line class="s-ln" x1="10" y1="35" x2="310" y2="35"/><line class="s-ln" x1="10" y1="95" x2="310" y2="95"/>
        <line class="s-diag" x1="100" y1="125" x2="220" y2="5"/>
        <text class="s-t s-acc" x="208" y="27">x</text><text class="s-t s-acc" x="172" y="52">x</text>
        <text class="s-t" x="222" y="52">180° − x</text>
        <text class="s-t s-acc" x="148" y="88">x</text>
        <text class="s-lbl2" x="12" y="28">parallèles</text>
        <text class="s-t" x="160" y="144">opposés par le sommet et alternes-internes : égaux</text>`, 'Deux parallèles coupées par une sécante : les angles marqués x sont égaux, et l\'angle voisin vaut 180 moins x'),
          'Les angles marqués x sont égaux : opposés par le sommet en haut, alternes-internes entre les deux parallèles. Deux angles côte à côte font 180°.'],
        [svg(320, 116, `
        <rect class="s-soft" x="60" y="20" width="70" height="70"/>
        <path class="s-soft" d="M130 20L130 90L190 55Z"/>
        <path class="s-ln" d="M130 20L60 20L60 90L130 90" fill="none"/><path class="s-ln" d="M130 20L190 55L130 90" fill="none"/>
        <line class="s-dash" x1="130" y1="20" x2="130" y2="90"/>
        <text class="s-t" x="95" y="60">24</text><text class="s-t" x="152" y="60">24</text><text class="s-t" x="95" y="14">6</text>
        <text class="s-t" x="255" y="40">24 + 24</text><text class="s-t s-bad" x="255" y="62">− 2 × 6</text><text class="s-t s-acc" x="255" y="84">= 36 cm</text>
        <text class="s-t" x="125" y="112">le côté commun (pointillé) n'est plus sur le bord</text>`, 'Un carré de côté 6 et un triangle de même périmètre, collés : 24 plus 24 moins deux fois 6, soit 36'),
          'Figures collées (exemple du manuel) : le côté commun disparaît du contour, et il était compté dans les deux périmètres.'],
        [svg(320, 136, `
        <path class="s-soft" d="M10 100L45 30H115L150 100Z"/><line class="s-dash" x1="80" y1="30" x2="80" y2="100"/>
        <text class="s-t" x="80" y="114">B</text><text class="s-t" x="80" y="24">b</text><text class="s-t" x="90" y="70">h</text>
        <path class="s-soft" d="M240 14L288 58L240 102L192 58Z"/><line class="s-dash" x1="240" y1="14" x2="240" y2="102"/><line class="s-dash" x1="192" y1="58" x2="288" y2="58"/>
        <text class="s-t" x="250" y="40">D</text><text class="s-t" x="215" y="52">d</text>
        <text class="s-t s-acc" x="80" y="134">(B + b) × h ÷ 2</text><text class="s-t s-acc" x="240" y="134">D × d ÷ 2</text>`, 'Un trapèze de bases B et b et de hauteur h, et un losange de diagonales D et d'),
          'Trapèze : moyenne des deux bases × hauteur. Losange : produit des diagonales ÷ 2.'],
      ],
      rec: [
        ['« diagonale », « distance à vol d\'oiseau »', 'Pythagore : cherche un triplet'],
        ['Une parallèle dans un triangle, ou un « nœud papillon »', 'Thalès : petit côté ÷ grand côté'],
        ['Un carré dans un cercle (sommets sur le cercle)', 'Diamètre = diagonale = c√2'],
        ['Un cercle dans un carré (il touche les côtés)', 'Diamètre = côté du carré'],
        ['« angles proportionnels à 1, 2, 3 »', '180 ÷ (1 + 2 + 3) = 30° par part'],
        ['« on double les dimensions »', 'Aire × 4, volume × 8'],
        ['Deux figures collées, on demande le périmètre', 'Somme des périmètres − 2 × côté commun'],
        ['« combien de carrés / rectangles / triangles dans la figure »', 'Les formules de comptage, pas de comptage à la main'],
        ['« polygone régulier », un angle intérieur', '180 × (N − 2) ÷ N'],
      ],
      traps: [
        ['Côtés × 2 → aire × 2', 'Aire × 2² = × 4, volume × 8'],
        ['Aire d\'un triangle = b × h', 'b × h ÷ 2'],
        ['Hypoténuse = a + b', 'c² = a² + b²'],
        ['Diagonale d\'un carré de côté 5 = 5', '5√2 ≈ 7,1'],
        ['Cercle autour d\'un carré : diamètre = côté', 'Diamètre = diagonale (c√2) ; c\'est le cercle dans le carré qui a le côté pour diamètre'],
        ['Figures collées : somme des périmètres', 'Retire 2 fois le côté commun'],
        ['Thalès : rapport à l\'envers', 'Le côté du petit triangle est le plus court : rapport < 1'],
      ],
      ex: [
        {
          q: 'Une pièce de 48 m² a une largeur égale aux 3/4 de sa longueur. Quelle est sa diagonale ?',
          steps: ['L × 3/4 L = 48, donc L² = 64 : L = 8 m et l = 6 m.', 'Diagonale² = 8² + 6² = 64 + 36 = 100.', 'Diagonale = 10 m (triplet 6-8-10).'],
          a: '10 m',
        },
        {
          q: 'Les segments [AF] et [BE] se coupent en C, et (AB) est parallèle à (EF). AC = 19 cm et EC = 4/20 de BC. Combien mesure CF ?',
          steps: ['« Nœud papillon » de centre C : les triangles CEF et CBA ont les mêmes proportions.', 'Le rapport petit ÷ grand vaut CE/CB = 4/20 = 1/5.', 'CF = AC × 1/5 = 19 ÷ 5 = 3,8 cm.'],
          a: '3,8 cm',
        },
        {
          q: 'Un carré de côté 6 cm et un triangle ont le même périmètre. On colle le triangle sur un côté du carré. Quel est le périmètre de la figure ?',
          steps: ['Périmètre du carré : 4 × 6 = 24 cm, donc le triangle fait aussi 24 cm.', 'En les collant, le côté commun de 6 cm disparaît du contour, des deux côtés.', '24 + 24 − 2 × 6 = 36 cm.'],
          a: '36 cm',
        },
      ],
    },

    proba: {
      time: '6 min',
      ess: [
        { t: 'La définition', f: 'P = cas favorables ÷ cas possibles', ex: 'un dé, un nombre pair → 3/6 = 1/2' },
        { t: 'Pièces et enfants', f: '2ⁿ cas · exactement k :<br>1-3-3-1 (n = 3) · 1-4-6-4-1 (n = 4)', ex: '3 enfants, exactement 2 filles → 3/8' },
        { t: 'Deux dés : 36 cas', f: 'somme s : 6 − |s − 7| cas', ex: 'somme 7 → 6/36 = 1/6 · somme 10 → 3/36 = 1/12' },
        { t: 'Au moins un', f: 'P(au moins un) = 1 − P(aucun)', ex: '3 pièces, au moins un pile → 1 − 1/8 = 7/8' },
        { t: 'Tirages successifs', f: '« et » → on multiplie<br>sans remise, le dénominateur baisse', ex: '2 rouges parmi 3 R et 2 B, sans remise → 3/5 × 2/4 = 3/10' },
      ],
      svg: svg(320, 146, `
        <circle class="s-dot" cx="14" cy="75" r="5"/>
        <line class="s-ln" x1="18" y1="72" x2="100" y2="40"/><line class="s-ln" x1="18" y1="78" x2="100" y2="110"/>
        <text class="s-t" x="56" y="46">3/5</text><text class="s-t" x="56" y="112">2/5</text>
        <circle class="s-box" cx="110" cy="38" r="11"/><text class="s-t" x="110" y="42">R</text>
        <circle class="s-box" cx="110" cy="112" r="11"/><text class="s-t" x="110" y="116">B</text>
        <line class="s-ln" x1="121" y1="34" x2="198" y2="16"/><line class="s-ln" x1="121" y1="42" x2="198" y2="58"/>
        <line class="s-ln" x1="121" y1="108" x2="198" y2="92"/><line class="s-ln" x1="121" y1="116" x2="198" y2="134"/>
        <text class="s-t" x="158" y="18">2/4</text><text class="s-t" x="158" y="62">2/4</text><text class="s-t" x="158" y="94">3/4</text><text class="s-t" x="158" y="138">1/4</text>
        <text class="s-t s-acc" x="214" y="20">R</text><text class="s-t" x="214" y="62">B</text><text class="s-t" x="214" y="96">R</text><text class="s-t" x="214" y="138">B</text>
        <text class="s-t s-acc" x="276" y="20">6/20 = 3/10</text><text class="s-t" x="276" y="62">6/20</text><text class="s-t" x="276" y="96">6/20</text><text class="s-t" x="276" y="138">2/20</text>`, 'Arbre de deux tirages sans remise dans une urne de 3 rouges et 2 bleues : rouge puis rouge, 3/5 fois 2/4, soit 3/10'),
      cap: 'Sur chaque branche, la probabilité du tirage ; le long d\'un chemin, on multiplie. Sans remise, il reste une boule de moins au 2e tirage.',
      rec: [
        ['« au moins un »', '1 − P(aucun)'],
        ['« successivement », « puis », « sans remise »', 'Multiplie, en retirant la boule tirée'],
        ['« exactement 2 sur 3 »', 'Compte les ordres possibles (FFG, FGF, GFF)'],
        ['« somme des deux dés »', '36 cas ; 7 est la somme la plus fréquente (6 cas)'],
        ['« A ou B »', 'P(A) + P(B) − P(A et B)'],
      ],
      traps: [
        ['Sans remise : 3/5 × 3/5', 'Une boule de moins : 3/5 × 2/4'],
        ['2 filles sur 3 enfants = 1/3', '8 cas équiprobables, 3 favorables → 3/8'],
        ['Au moins un 6 en 2 lancers = 2/6', '1 − (5/6)² = 11/36'],
      ],
      ex: {
        q: 'Une urne contient 6 boules numérotées de 0 à 5. On en tire 2 sans remise. Quelle est la probabilité que leur somme soit inférieure ou égale à 6 ?',
        steps: ['Nombre de paires possibles : 6 × 5 ÷ 2 = 15.', 'Paires de somme supérieure à 6 : (2 ; 5), (3 ; 4), (3 ; 5), (4 ; 5), soit 4.', 'Paires favorables : 15 − 4 = 11, donc P = 11/15.'],
        a: '11/15',
      },
    },

    int: {
      time: '4 min',
      ess: [
        { t: 'Intérêts simples', f: 'intérêts = C × t × n', ex: '2 000 € à 3 % pendant 4 ans → 240 €' },
        { t: 'Intérêts composés', f: 'capital final = C × (1 + t)ⁿ', ex: '1 000 € à 10 % sur 2 ans → 1 000 × 1,21 = 1 210 €' },
        { t: 'Repères à connaître', f: '1,1² = 1,21 · 1,1³ = 1,331<br>1,05² = 1,1025 · 1,2² = 1,44', ex: '+10 % trois ans de suite → +33,1 %' },
        { t: 'Retrouver le taux (composés)', f: 'intérêts année 2 ÷ intérêts année 1 = 1 + t', ex: '180 € puis 185,40 € → 1,03 → 3 %' },
        { t: 'Doublement', f: 'environ 72 ÷ taux années', ex: 'à 6 % → environ 12 ans' },
      ],
      svg: svg(320, 140, `
        <rect class="s-soft" x="10" y="4" width="10" height="10"/><text class="s-lbl2" x="24" y="13">intérêts simples</text>
        <rect class="s-fill" x="140" y="4" width="10" height="10"/><text class="s-lbl2" x="154" y="13">intérêts composés</text>
        <line class="s-ln" x1="40" y1="120" x2="310" y2="120"/>
        <rect class="s-soft" x="62" y="90" width="26" height="30"/><rect class="s-fill" x="92" y="90" width="26" height="30"/>
        <rect class="s-soft" x="152" y="60" width="26" height="60"/><rect class="s-fill" x="182" y="57" width="26" height="63"/>
        <rect class="s-soft" x="242" y="30" width="26" height="90"/><rect class="s-fill" x="272" y="21" width="26" height="99"/>
        <text class="s-sm" x="75" y="86">+100</text><text class="s-sm" x="105" y="86">+100</text>
        <text class="s-sm" x="165" y="56">+200</text><text class="s-sm s-acc" x="195" y="53">+210</text>
        <text class="s-sm" x="255" y="26">+300</text><text class="s-sm s-acc" x="285" y="17">+331</text>
        <text class="s-t" x="90" y="136">1 an</text><text class="s-t" x="180" y="136">2 ans</text><text class="s-t" x="270" y="136">3 ans</text>`, 'Mille euros à 10 pour cent : en intérêts simples, plus 100, plus 200, plus 300 ; en composés, plus 100, plus 210, plus 331'),
      cap: '1 000 € à 10 % : en composés, les intérêts rapportent eux aussi des intérêts, et l\'écart avec les intérêts simples grandit chaque année.',
      rec: [
        ['« intérêts simples », « chaque année le même montant »', 'C × t × n'],
        ['« intérêts composés », « capitalisés »', 'C × (1 + t)ⁿ'],
        ['Les intérêts de deux années consécutives', 'Leur rapport donne 1 + t, puis capital = intérêts ÷ t'],
        ['Une partie à un taux, le reste à un autre', 'Fausse hypothèse : tout au taux bas, puis répartis l\'écart'],
        ['« au bout de combien d\'années doublera-t-il ? »', '72 ÷ taux'],
      ],
      traps: [
        ['10 % pendant 2 ans en composés = +20 %', '1,1² = 1,21 → +21 %'],
        ['Confondre capital final et intérêts', 'Capital final = capital + intérêts : relis ce qu\'on demande'],
        ['3 % = 0,3', '3 % = 0,03'],
      ],
      ex: {
        q: '1 200 € sont placés un an, une partie à 3 % et le reste à 7 %. Après un an, le total vaut 1 250 €. Quelle somme est placée à 7 % ?',
        steps: ['Hypothèse : tout à 3 % → 1 200 × 1,03 = 1 236 €.', 'Écart avec la réalité : 1 250 − 1 236 = 14 €.', 'Chaque euro passé de 3 % à 7 % rapporte 4 centimes de plus : 14 ÷ 0,04 = 350 €.'],
        a: '350 €',
      },
    },

    pui: {
      time: '4 min',
      ess: [
        { t: 'Même base', f: 'aᵐ × aⁿ = aᵐ⁺ⁿ · aᵐ ÷ aⁿ = aᵐ⁻ⁿ', ex: '2³ × 2⁴ = 2⁷ = 128' },
        { t: 'Puissance de puissance, même exposant', f: '(aᵐ)ⁿ = aᵐˣⁿ · aᵐ × bᵐ = (ab)ᵐ · a⁰ = 1', ex: '(2³)² = 2⁶ = 64 · 2⁵ × 5⁵ = 10⁵' },
        { t: 'Comparer', f: 'même exposant, ou même base', ex: '2³⁰ = (2³)¹⁰ = 8¹⁰, plus petit que 9¹⁰' },
        { t: 'Racines', f: '√(a × b) = √a × √b · √(a² × b) = a√b', ex: '√72 = √(36 × 2) = 6√2' },
        { t: 'À connaître', f: '2¹⁰ = 1 024 · 3⁵ = 243<br>5⁴ = 625 · 7³ = 343', ex: '2²⁰ ≈ 1 million' },
      ],
      svg: svg(320, 100, `
        ${[20, 58, 96, 166, 204, 242, 280].map((x, i) => `<rect class="${i < 3 ? 's-fill' : 's-soft'}" x="${x}" y="10" width="34" height="34" rx="6"/><text class="s-big${i < 3 ? ' s-inv' : ''}" x="${x + 17}" y="28">2</text>`).join('')}
        <text class="s-big" x="148" y="28">×</text>
        <path class="s-ln" d="M20 52v6h110v-6" fill="none"/><text class="s-t" x="75" y="74">2³</text>
        <path class="s-ln" d="M166 52v6h148v-6" fill="none"/><text class="s-t" x="240" y="74">2⁴</text>
        <text class="s-t s-acc" x="160" y="96">3 + 4 = 7 facteurs : 2⁷ = 128</text>`, 'Trois facteurs 2 fois quatre facteurs 2 : sept facteurs 2, soit 2 puissance 7'),
      cap: 'Multiplier deux puissances de même base, c\'est mettre les facteurs bout à bout : on additionne les exposants, on ne les multiplie pas.',
      rec: [
        ['Des bases 2, 4, 8, 16…', 'Tout réécrire en puissances de 2'],
        ['« lequel est le plus grand ? »', 'Ramène à un même exposant ou une même base'],
        ['La racine d\'un grand nombre', 'Fais sortir un carré parfait : √72 = 6√2'],
        ['Inconnue en exposant (3ˣ = 81)', 'Même base des deux côtés : 81 = 3⁴, donc x = 4'],
        ['Puissances de 10 et virgules', 'Calcule les chiffres, puis place zéros et décimales'],
      ],
      traps: [
        ['2³ × 2⁴ = 2¹²', '2³⁺⁴ = 2⁷'],
        ['√9 + √16 = √25 = 5', '3 + 4 = 7'],
        ['2³ × 3³ = 6⁹', '(2 × 3)³ = 6³'],
      ],
      ex: {
        q: '3ˣ = 11 et 11ʸ = 729. Que vaut x × y ?',
        steps: ['Remplace 11 par 3ˣ : 11ʸ = (3ˣ)ʸ = 3ˣʸ.', '729 = 27 × 27 = 3⁶.', 'Donc 3ˣʸ = 3⁶ et x × y = 6.'],
        a: '6',
      },
    },

    ent: {
      time: '4 min',
      ess: [
        { t: 'Les entiers, un avantage', f: 'personnes, objets, âges : entiers → on peut lister', ex: '3a + 5b = 31 : b = 2 → a = 7 ; b = 5 → a = 2' },
        { t: 'Têtes et pattes', f: 'tout dans la petite catégorie, puis répartis l\'écart', ex: '35 têtes, 94 pattes : 70 pattes si tout poules ; 24 de plus ÷ 2 = 12 lapins' },
        { t: 'Restes de divisions', f: 'teste les réponses, une condition après l\'autre', ex: 'reste 1 par 2, 3 et 4, et multiple de 5 → 25' },
        { t: 'Compter les chiffres', f: '1 à 9 : 9 · 10 à 99 : 180 · 100 à 999 : 2 700', ex: 'de 1 à 120 : 9 + 180 + 21 × 3 = 252 chiffres' },
        { t: 'Compter des entiers', f: 'de A à B inclus : B − A + 1', ex: 'de 15 à 40 : 26 entiers' },
        { t: 'Critères de divisibilité', f: '2 : pair · 5 : 0 ou 5 · 4 : 2 derniers · 8 : 3 derniers<br>3 et 9 : somme des chiffres · 11 : + − + −<br>6 = 2 et 3 · 12 = 3 et 4 · 15 = 3 et 5', ex: '2 754 : 2 + 7 + 5 + 4 = 18 → divisible par 9 (et par 3)' },
      ],
      svg: svg(320, 104, `
        <text class="s-lbl" x="52" y="24">b</text><text class="s-lbl" x="52" y="58">31 − 5b</text><text class="s-lbl" x="52" y="92">a</text>
        <rect class="s-soft" x="130" y="74" width="36" height="28" rx="6"/><rect class="s-soft" x="238" y="74" width="36" height="28" rx="6"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(b => `<text class="s-t" x="${76 + b * 36}" y="24">${b}</text><text class="s-t" x="${76 + b * 36}" y="58">${31 - 5 * b}</text><text class="s-t${(31 - 5 * b) % 3 ? ' s-bad' : ' s-acc'}" x="${76 + b * 36}" y="92">${(31 - 5 * b) % 3 ? '✕' : (31 - 5 * b) / 3}</text>`).join('')}
        <line class="s-ln" x1="58" y1="38" x2="310" y2="38"/><line class="s-ln" x1="58" y1="72" x2="310" y2="72"/>`, 'Pour 3a plus 5b égale 31, on essaie b de 0 à 6 : seuls b égale 2, a égale 7, et b égale 5, a égale 2, donnent des entiers'),
      cap: 'Pour 3a + 5b = 31 : on fait varier b (le plus gros coefficient, donc le moins de cas) et on garde les lignes où le reste est divisible par 3.',
      rec: [
        ['Têtes et pattes, pièces de 2 € et de 5 €', 'Fausse hypothèse'],
        ['« de combien de façons… » avec un total', 'Liste les valeurs de l\'inconnue au plus gros coefficient'],
        ['« le reste de la division par… »', 'Teste les réponses condition par condition'],
        ['« combien de chiffres pour numéroter… »', '9, puis 180, puis 2 700 par tranche'],
        ['« entre 15 et 40 inclus »', 'B − A + 1'],
        ['Une grosse fraction à simplifier, ou « lequel est un multiple de… »', 'Les critères de divisibilité : somme des chiffres, derniers chiffres'],
      ],
      traps: [
        ['De 15 à 40 : 25 entiers', '40 − 15 + 1 = 26'],
        ['Garder une solution non entière', 'Élimine-la : on ne compte pas 4,5 personnes'],
        ['S\'arrêter au premier cas trouvé', 'Il peut y en avoir plusieurs : liste jusqu\'au bout (b = 2 et b = 5)'],
        ['Divisible par 12 car divisible par 2 et par 6', 'Il faut 3 et 4 : 18 est divisible par 2 et par 6, mais pas par 12'],
      ],
      ex: {
        q: 'Le produit de deux entiers vaut 96 et leur différence 20. Que vaut leur somme ?',
        steps: ['Couples de produit 96 : (1 ; 96), (2 ; 48), (3 ; 32), (4 ; 24), (6 ; 16), (8 ; 12).', 'Seul (4 ; 24) a une différence de 20.', 'Somme : 4 + 24 = 28.'],
        a: '28',
      },
    },
  };

  // cartes à réciter : les formules de l'essentiel, puis « reconnaître la question »
  const recallCards = id => {
    const f = FICHE2[id]; if (!f) return [];
    return [...f.ess.map((e, i) => (e.h ? null : { id: 'e' + i, q: e.t, a: e.f, ex: e.ex })).filter(Boolean), ...f.rec.map((r, i) => ({ id: 'r' + i, q: `Si l'énoncé dit : ${r[0]}`, a: r[1] }))];
  };

  const api = { FICHE2, recallCards };
  if (typeof module !== 'undefined') module.exports = api; else window.AMFiches = api;
})();
