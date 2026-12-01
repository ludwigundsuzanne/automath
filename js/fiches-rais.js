// Fiches visuelles du raisonnement (sous-test 3, fiches 73 à 90 du manuel) : ajoutées aux fiches du calcul.
(() => {
  'use strict';
  const svg = (w, h, body, label) => `<svg class="fsvg" viewBox="0 0 ${w} ${h + 6}" role="img" aria-label="${label}">${body}</svg>`;
  const arrow = (x1, y1, x2, y2) => `<line class="s-ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ahr)"/>`;
  const DEFS = '<defs><marker id="ahr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="s-head" d="M0 0L10 5L0 10z"/></marker></defs>';
  const box = (x, y, w, h, t, cls = '') => `<rect class="s-box ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text class="s-t" x="${x + w / 2}" y="${y + h / 2 + 4}">${t}</text>`;
  const J3 = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];

  const R = {
    lof: {
      time: '6 min',
      ess: [
        { t: 'L\'implication', f: 'A → B : si A est vrai, B l\'est forcément', ex: 's\'il pleut (A), je suis mouillé (B)' },
        { t: 'La contraposée : équivalente', f: 'A → B ⇔ non B → non A', ex: 'je ne suis pas mouillé → il ne pleut pas' },
        { t: 'Erreur classique', f: 'A → B ne donne PAS non A → non B<br>ni la réciproque B → A', ex: 'sans pluie, je peux être mouillé par une douche' },
        { t: 'Transitivité', f: 'A → B et B → C donnent A → C', ex: 'pluie → mouillé → froid : pluie → froid' },
        { t: 'Lois de Morgan', f: 'non (A et B) = non A ou non B<br>non (A ou B) = ni A ni B', ex: 'non « rouge et bleue » = « pas rouge, ou pas bleue »' },
        { t: 'Nier un quantificateur', f: 'non tous = au moins un… pas<br>non certains = aucun · non aucun = au moins un', ex: 'non « tous gris » = « au moins un n\'est pas gris »' },
        { t: 'Nier une comparaison', f: 'non (A > B) = A ≤ B', ex: 'non « plus riche » = « moins riche ou aussi riche »' },
      ],
      svg: svg(320, 150, DEFS + `
        ${box(20, 10, 80, 32, 'A')}${box(220, 10, 80, 32, 'B')}${arrow(102, 26, 216, 26)}<text class="s-t s-acc" x="160" y="18">si… alors</text>
        ${box(20, 62, 80, 32, 'non B', 's-hl')}${box(220, 62, 80, 32, 'non A', 's-hl')}${arrow(102, 78, 216, 78)}<text class="s-t s-acc" x="160" y="70">✓ contraposée</text>
        <text class="s-t s-bad" x="160" y="122">✗ B → A (réciproque)</text><text class="s-t s-bad" x="160" y="142">✗ non A → non B</text>`, 'A implique B équivaut à non B implique non A ; la réciproque et non A implique non B sont fausses'),
      cap: 'On inverse ET on nie les deux côtés. Ne jamais seulement inverser (réciproque), ni seulement nier.',
      rec: [
        ['« Si…, alors… » et « laquelle est forcément vraie ? »', 'La contraposée'],
        ['« Quelle est la négation de… » avec tous, certains, aucun', 'Tous ↔ au moins un… pas ; certains ↔ aucun'],
        ['Plusieurs « si… alors » et un fait', 'Pars du fait sûr et enchaîne, en contraposant si besoin'],
        ['« et », « ou », « ni… ni »', 'Lois de Morgan'],
      ],
      traps: [
        ['Non « tous les chats sont gris » = « aucun chat n\'est gris »', 'Un seul contre-exemple suffit : « au moins un chat n\'est pas gris »'],
        ['Si tu as HEC, tu as une voiture ; tu n\'as pas HEC, donc pas de voiture', 'On ne sait rien : seule la contraposée est sûre'],
        ['Non « certains sont » = « certains ne sont pas »', 'Les deux peuvent être vraies ensemble : la négation est « aucun »'],
        ['Non « A plus riche que B » = « A moins riche que B »', 'Il manque l\'égalité : « moins riche ou aussi riche »'],
      ],
      ex: {
        q: 'Julie ne choisit pas Négociation. Si elle ne choisit pas Anglais, elle choisit Espagnol. Si elle choisit Anglais, elle choisit Maths. Si elle choisit Espagnol, elle choisit Négociation. Que choisit-elle ?',
        steps: ['Fait sûr : pas Négociation.', 'Contraposée de « Espagnol → Négociation » : pas Négociation → pas Espagnol.', 'Contraposée de « pas Anglais → Espagnol » : pas Espagnol → Anglais.', '« Anglais → Maths » : elle choisit Maths.'],
        a: 'Anglais et Maths',
      },
    },

    ment: {
      time: '6 min',
      ess: [
        { t: 'Ce qu\'on dit, ce qui est vrai', f: 'un sincère dit le vrai · un menteur dit le faux', ex: 'un menteur qui dit « je mens » : impossible' },
        { t: 'Astuce des signes', f: 'sincère = +, menteur = −<br>type de la personne × propos = réalité', ex: 'un menteur (−) dit « X ment » (−) : X est sincère (+)' },
        { t: 'Accusations en chaîne', f: 'chacun accuse le suivant : M, V, M, V…', ex: 'file de 27, la 1re ment : 14 menteurs' },
        { t: 'Propos contradictoires', f: 'deux phrases contraires : exactement une est vraie', ex: '« c\'est rouge » / « ce n\'est pas rouge »' },
        { t: 'Menteur et calendrier', f: 'tableau des 7 jours, M ou V<br>la phrase : vraie un jour V, fausse un jour M', ex: 'ment lun-mar-mer, dit « hier j\'ai menti » : lundi ou jeudi' },
      ],
      svg: svg(320, 132, `
        ${J3.map((j, i) => `<text class="s-t" x="${26 + i * 44}" y="14">${j}</text>${box(8 + i * 44, 22, 36, 28, i < 3 ? 'M' : 'V', i < 3 ? 's-hl' : '')}`).join('')}
        <text class="s-t" x="160" y="72">« Hier, j'ai menti »</text>
        ${[6, 0, 1, 2, 3, 4, 5].map((d, i) => `<text class="s-sm" x="${26 + i * 44}" y="92">${d < 3 ? 'vraie' : 'fausse'}</text>`).join('')}
        ${[0, 1, 2, 3, 4, 5, 6].map(i => { const lie = i < 3, prevLie = [6, 0, 1, 2, 3, 4, 5].map(d => d < 3)[i], ok = prevLie === !lie; return `<text class="s-t ${ok ? 's-acc' : 's-bad'}" x="${26 + i * 44}" y="118">${ok ? '✓' : '✗'}</text>`; }).join('')}`,
      'Calendrier : menteur lundi, mardi, mercredi ; la phrase hier j\'ai menti n\'est cohérente que lundi et jeudi'),
      cap: 'Lundi, il ment et sa phrase est fausse (dimanche, il disait vrai) : cohérent. Jeudi, il dit vrai et sa phrase est vraie (mercredi, il mentait) : cohérent.',
      rec: [
        ['« Untel ment tel jour… quel jour sommes-nous ? »', 'Le tableau M / V des 7 jours'],
        ['« Chacun dit que son voisin ment »', 'Teste la 1re personne, puis alterne'],
        ['« Un seul message est vrai », boîtes ou portes', 'Suppose la réponse à chaque place et compte'],
        ['Deux phrases qui se contredisent', 'Une seule des deux est vraie'],
      ],
      traps: [
        ['Un menteur dit parfois vrai', 'Un menteur ne dit que des phrases fausses, toute la journée'],
        ['« Tous ceux derrière moi mentent » est faux → ils disent tous vrai', 'Faux veut seulement dire : au moins un dit vrai'],
        ['Représenter les 27 personnes', 'Un petit exemple impair (7) suffit pour voir l\'alternance'],
      ],
      ex: [{
        q: 'Valentin ment le lundi, le mardi et le mercredi, et dit la vérité les autres jours. Il dit : « Hier, j\'ai menti » et « Je mentirai encore deux jours après demain ». Quel jour sommes-nous ?',
        steps: ['« Hier, j\'ai menti » n\'est cohérent que lundi (il ment, la phrase est fausse) et jeudi (il dit vrai, la phrase est vraie).', '« Deux jours après demain », c\'est dans 3 jours.', 'Jeudi : dans 3 jours, dimanche, il dit la vérité ; « je mentirai » est faux alors qu\'il est sincère le jeudi : impossible.', 'Lundi : dans 3 jours, jeudi, il dit la vérité ; « je mentirai » est faux, et il ment le lundi : cohérent.'],
        a: 'Lundi',
      }, {
        q: '5 boîtes, un seul trésor, exactement 2 messages faux. Bleue : « Le trésor est dans la bleue. » Rouge : « Il n\'est pas dans la bleue. » Verte : « Il est dans la jaune. » Jaune : « Il n\'est pas dans la jaune. » Noire : « Il est dans la jaune. » Où est le trésor ?',
        steps: ['Bleue et rouge se contredisent : exactement un des deux messages est faux.', 'Verte et jaune se contredisent aussi : un faux de plus.', 'Les 2 faux sont dans ces 4 boîtes : la noire dit vrai.', 'Le trésor est dans la jaune.'],
        a: 'La boîte jaune',
      }],
    },

    coup: {
      time: '5 min',
      ess: [
        { t: 'Lister les cas', f: 'n suspects → 2ⁿ cas<br>3 suspects = 8 cas', ex: 'CCC, CCI, CIC, CII, ICC, ICI, IIC, III' },
        { t: 'Ce qu\'interdit « si A, alors B »', f: 'un seul cas : A vrai et B faux', ex: '« si Alain est coupable, Bernard aussi » interdit Alain C, Bernard I' },
        { t: 'Le postulat', f: 'suppose, enchaîne ;<br>contradiction → l\'hypothèse est fausse', ex: 'Johan innocent → … → Johan coupable : il est coupable' },
        { t: '« Un seul ment »', f: 'suppose chaque coupable tour à tour<br>et compte les phrases fausses', ex: '4 suspects : 4 cas seulement' },
      ],
      svg: svg(320, 118, `
        ${['CCC', 'CCI', 'CIC', 'CII', 'ICC', 'ICI', 'IIC', 'III'].map((c, i) => `${box(8 + (i % 4) * 78, 10 + Math.floor(i / 4) * 44, 70, 34, c, i === 0 ? '' : 's-hl')}`).join('')}
        <text class="s-t s-acc" x="160" y="114">8 cas : on raye tout ce qu'une phrase interdit, il en reste un</text>`, 'Les 8 cas de trois suspects, tous rayés sauf un'),
      cap: 'C = coupable, I = innocent, dans l\'ordre des suspects. Avec 3 suspects, 8 cas se testent en moins d\'une minute.',
      rec: [
        ['Plusieurs « si X est coupable, alors Y… »', 'Lister les 8 cas ou le postulat'],
        ['« Un seul dit la vérité » / « un seul ment »', 'Suppose chaque coupable et compte'],
        ['« Laquelle est vraie ? » parmi des combinaisons', 'Trouve le seul cas possible, puis lis les réponses'],
      ],
      traps: [
        ['« Si A est coupable, B aussi » : A innocent → B innocent', 'Si A est innocent, on ne sait rien sur B'],
        ['S\'arrêter au premier cas qui marche', 'Vérifie qu\'il est le seul : sinon, la réponse peut être « on ne peut pas savoir »'],
        ['Chercher d\'abord qui ment', 'Suppose plutôt le coupable : c\'est plus court'],
      ],
      ex: {
        q: 'Alain : « Si je suis coupable, Bernard l\'est aussi. » Bernard : « Si l\'un de nous est coupable, nous le sommes tous. » Johan : « Si je suis innocent, Bernard est innocent mais Alain est coupable. » Ils disent tous vrai. Qui est coupable ?',
        steps: ['Postulat : Johan innocent.', 'Alors (Johan) Alain coupable, donc (Alain) Bernard coupable.', 'Bernard coupable, donc (Bernard) tous coupables : Johan coupable. Contradiction.', 'Johan est coupable, donc (Bernard) tous le sont.'],
        a: 'Les trois sont coupables',
      },
    },

    fam: {
      time: '4 min',
      ess: [
        { t: 'Compter les générations', f: 'parent +1 · enfant −1<br>frère, sœur, cousin 0 · grand-parent +2', ex: 'le fils de la sœur du père de mon grand-père : +2 +1 0 −1 = +2' },
        { t: 'Lire à l\'envers', f: 'de droite à gauche, en partant de « moi »', ex: 'mon grand-père → son père → sa sœur → son fils' },
        { t: 'Le genre', f: 'il vient du premier mot de la phrase', ex: '« la grand-tante de… » est une femme' },
        { t: 'Le vocabulaire', f: 'bru = femme du fils · gendre = mari de la fille<br>aîné · cadet (2e) · benjamin (le + jeune)', ex: 'grand-oncle = frère d\'un grand-parent' },
        { t: 'Prénoms mixtes', f: 'Camille, Claude, Dominique, Sacha…', ex: 'on ne connaît pas le sexe de Claude' },
      ],
      svg: svg(320, 160, `
        ${[['+2', 'grands-parents', 'grands-oncles, grands-tantes'], ['+1', 'parents', 'oncles, tantes'], ['0', 'MOI', 'frères, sœurs, cousins'], ['−1', 'enfants', 'neveux, nièces'], ['−2', 'petits-enfants', '']].map(([g, a, b], i) => `
        <text class="s-t s-acc" x="18" y="${24 + i * 30}">${g}</text>${box(36, 8 + i * 30, 112, 24, a, a === 'MOI' ? 's-hl' : '')}${b ? box(158, 8 + i * 30, 156, 24, b) : ''}`).join('')}`, 'Arbre des générations, de plus 2 à moins 2 autour de moi'),
      cap: 'Chaque mot fait monter ou descendre d\'un ou deux étages. La réponse est sur l\'étage final.',
      rec: [
        ['« Qui est le fils de la sœur du père de… »', 'Additionne les +1 / −1'],
        ['« Qui peut être… »', 'La seule réponse sur la bonne génération'],
        ['Bru, gendre, cadet, benjamin', 'Le vocabulaire par cœur'],
        ['« Combien de garçons dans la famille ? » avec des prénoms', 'Attention aux prénoms mixtes'],
      ],
      traps: [
        ['Lire de gauche à droite', 'Pars de la fin (« mon grand-père ») et remonte'],
        ['Cadet = le plus jeune', 'Cadet = le 2e ; le plus jeune est le benjamin'],
        ['Claude est un garçon', 'Prénom mixte : on ne peut pas savoir'],
      ],
      ex: {
        q: 'Qui peut être la grand-tante de la grand-mère de la sœur du fils du petit-fils du père de mon frère ?',
        steps: ['Père de mon frère : +1.', 'Petit-fils : −2, fils : −1, sœur : 0.', 'Grand-mère : +2, grand-tante : +2.', 'Total : +1 −2 −1 0 +2 +2 = +2 : la génération des grands-parents.'],
        a: 'Ma grand-mère',
      },
    },

    ordre: {
      time: '5 min',
      ess: [
        { t: 'L\'axe gradué', f: 'trace un axe − → +, place les noms un à un', ex: 'Paul < Thibault < Quentin, Romain au-dessus : Romain 1er' },
        { t: 'Traduire avant de placer', f: 'moins pauvre = plus riche<br>plus lent = moins rapide', ex: '« Adrien est moins pauvre que Guillaume » → A > G' },
        { t: 'Les inéquations', f: 'A + B > C + D et D + E > A + F<br>→ B + E > C + F', ex: 'on additionne, puis on simplifie' },
        { t: 'Additionner : même sens', f: 'on n\'additionne que des inégalités de même sens', ex: 'jamais « > » avec « < »' },
        { t: 'Dépassements', f: 'pair : ordre inchangé · impair : ordre inversé', ex: 'P devant M, 8 dépassements → P reste devant' },
      ],
      svg: svg(320, 120, DEFS + `
        ${arrow(14, 40, 306, 40)}<text class="s-lbl2" x="10" y="20">moins riche</text><text class="s-lbl" x="310" y="20">plus riche</text>
        ${[['P', 60], ['T', 130], ['Q', 200], ['R', 270]].map(([n, x]) => `<circle class="s-dot" cx="${x}" cy="40" r="6"/><text class="s-big" x="${x}" y="64">${n}</text>`).join('')}
        <text class="s-t s-acc" x="160" y="104">Paul &lt; Thibault &lt; Quentin, Romain tout en haut</text>`, 'Axe gradué avec quatre personnes de la moins riche à la plus riche'),
      cap: 'Un point par personne : les « plus que » se lisent de gauche à droite, sans se tromper de sens.',
      rec: [
        ['« X est plus… que Y », « X n\'est pas le plus… »', 'Axe gradué'],
        ['« À eux deux, A et B ont plus que C et D »', 'Inéquations, puis addition'],
        ['« Se sont dépassés n fois »', 'Parité, paire par paire'],
      ],
      traps: [
        ['« Moins pauvre » placé du côté pauvre', 'Moins pauvre = plus riche'],
        ['Additionner deux inégalités de sens contraire', 'Retourne d\'abord l\'une des deux'],
        ['Conclure sur une seule personne à partir de sommes', 'On ne peut comparer que des sommes'],
      ],
      ex: [{
        q: 'Adrien n\'est pas le plus riche. Bruno est plus riche qu\'Adrien. Thomas est moins pauvre qu\'Adrien, mais moins riche que Bruno. Guillaume est plus pauvre qu\'Adrien. Classement, du plus riche au plus pauvre ?',
        steps: ['Traduis : « moins pauvre » = « plus riche », donc Thomas > Adrien.', 'Bruno > Thomas > Adrien.', 'Guillaume < Adrien : il est dernier.'],
        a: 'Bruno, Thomas, Adrien, Guillaume',
      }, {
        q: 'Au départ, Paul est 1er, Michel 2e, Louis 3e. Paul et Michel se sont dépassés 8 fois, Michel et Louis 11 fois, Paul et Louis 6 fois. Classement final ?',
        steps: ['P–M : 8, pair → Paul reste devant Michel.', 'M–L : 11, impair → Louis passe devant Michel.', 'P–L : 6, pair → Paul reste devant Louis.'],
        a: 'Paul, Louis, Michel',
      }],
    },

    cal: {
      time: '5 min',
      ess: [
        { t: 'Décaler de N jours', f: 'seul le reste de N ÷ 7 compte', ex: 'lundi + 1 000 jours : 1 000 = 7 × 142 + 6 → dimanche' },
        { t: 'Veille, lendemain…', f: 'veille −1 · lendemain +1<br>avant-veille −2 · surlendemain +2', ex: 'surlendemain de la veille du surlendemain d\'avant-hier : +1' },
        { t: '5 fois le même jour', f: 'il tombe le 1, le 2 ou le 3<br>1-8-15-22-29 · 2-9-16-23-30 · 3-10-17-24-31', ex: 'mois de 30 jours : seulement les deux premières' },
        { t: 'Repérer la bonne configuration', f: '3 impairs → n° 1 ou 3 · 3 pairs → n° 2<br>3 premiers → n° 3 (3, 17, 31)', ex: '5 jeudis dont 3 impairs → le 16 est mercredi ou vendredi' },
        { t: 'Années bissextiles', f: 'multiples de 4 : février a 29 jours', ex: '28 février 2016 + 2 jours = 1er mars 2016' },
      ],
      svg: svg(320, 112, `
        ${[[1, 8, 15, 22, 29], [2, 9, 16, 23, 30], [3, 10, 17, 24, 31]].map((r, i) => `<text class="s-lbl" x="44" y="${30 + i * 34}">n° ${i + 1}</text>${r.map((d, j) => box(54 + j * 52, 12 + i * 34, 44, 26, d, (i === 2 && [3, 17, 31].includes(d)) ? 's-hl' : '')).join('')}`).join('')}`, 'Les trois configurations d\'un jour qui revient 5 fois dans un mois de 31 jours'),
      cap: 'Les trois seules façons d\'avoir 5 fois le même jour dans un mois de 31 jours. En rouge : 3, 17 et 31, les 3 nombres premiers.',
      rec: [
        ['« Quel jour serons-nous dans 1 000 jours ? »', 'Reste de la division par 7'],
        ['« Le surlendemain de la veille de… »', 'Additionne −1, +1, +2, −2'],
        ['« 5 lundis dont 3 impairs / pairs / premiers »', 'Les 3 configurations'],
        ['Âges, dates de naissance fin février', 'Année bissextile ?'],
      ],
      traps: [
        ['Compter le jour de départ', 'Demain = +1 : on ne compte pas aujourd\'hui'],
        ['Oublier la longueur du mois', 'Avril a 30 jours : pas de 31'],
        ['Oublier le 29 février', '2012, 2016, 2020, 2024 sont bissextiles'],
      ],
      ex: {
        q: 'En octobre prochain, on comptera 5 lundis dont 3 ont des dates qui sont des nombres premiers. Quel jour tombe le 23 de ce mois ?',
        steps: ['5 lundis : configurations 1-8-15-22-29, 2-9-16-23-30 ou 3-10-17-24-31.', '3 dates premières : seulement 3, 17, 31.', 'Le 24 est un lundi, donc le 23 est un dimanche.'],
        a: 'Dimanche',
      },
    },

    plac: {
      time: '5 min',
      ess: [
        { t: 'L\'information la plus sûre', f: 'commence par « en face », « juste à droite »', ex: 'le Brésilien est en face de l\'Américain : 2 places fixées' },
        { t: 'À droite ≠ juste à droite', f: 'sur une ligne, « à droite » = n\'importe où plus à droite', ex: 'autour d\'une table ronde, « à droite » = juste à droite' },
        { t: 'Autour d\'une table', f: 'la droite se lit depuis la personne, face au centre', ex: 'en face = de l\'autre côté de la table' },
        { t: 'Le logigramme', f: 'grille personnes × choix : ○ vrai, × faux', ex: 'un ○ met des × sur sa ligne et sa colonne' },
        { t: 'Gagner du temps', f: 'remplace les noms par leurs initiales', ex: 'sauf si deux noms ont la même initiale' },
      ],
      figs: [[svg(320, 172, `
        <polygon class="s-box" points="160,22 222,58 222,118 160,154 98,118 98,58" transform="translate(0,-2)"/>
        ${[['A', 160, 12], ['F', 236, 52], ['B', 236, 120], ['C', 160, 160], ['D', 84, 120], ['E', 84, 52]].map(([n, x, y]) => `<circle class="s-dot" cx="${x}" cy="${y}" r="12"/><text class="s-t s-inv" x="${x}" y="${y + 4}">${n}</text>`).join('')}
        <text class="s-t s-acc" x="160" y="90">C est en face de A</text><text class="s-sm" x="48" y="26">à droite de A : E</text>`, 'Table hexagonale : six personnes, chacune face au centre'),
        'Chacun regarde le centre : la droite de A (en haut, tourné vers le bas) est de ton côté gauche sur le dessin. En face de A : la place opposée.'],
        [svg(320, 120, `
        <text class="s-t" x="40" y="14"></text>${['piano', 'guitare', 'violon'].map((h, j) => `<text class="s-t" x="${130 + j * 70}" y="16">${h}</text>`).join('')}
        ${['Alice', 'Bastien', 'Chloé'].map((n, i) => `<text class="s-lbl" x="88" y="${44 + i * 32}">${n}</text>${[0, 1, 2].map(j => box(100 + j * 70, 24 + i * 32, 60, 26, i === j ? '○' : '×', i === j ? '' : 's-hl')).join('')}`).join('')}`, 'Logigramme trois personnes et trois instruments'),
        'Le logigramme : un ○ par ligne et par colonne. Trois × sur une ligne mettent le ○ dans la case restante.']],
      rec: [
        ['« À droite de », « en face de », table ronde ou hexagonale', 'Schéma, en partant de l\'info la plus sûre'],
        ['Objets alignés (étagère, commerces)', 'Ligne de cases, à gauche ≠ juste à gauche'],
        ['« Qui exerce quel métier ? », plusieurs listes à relier', 'Logigramme ○ / ×'],
      ],
      traps: [
        ['Lire « à droite » depuis ta feuille', 'Depuis la personne : assise face au centre, sa droite est de ton côté gauche quand elle est en haut'],
        ['« À droite » = juste à côté', 'Seulement si l\'énoncé dit « juste à droite » (sauf table ronde)'],
        ['Kevin regarde les commerces de face', 'Quand il en sort, la gauche et la droite s\'inversent'],
      ],
      ex: {
        q: 'Sur une étagère, quatre livres. Le roman est en 2e position en partant de la droite. Le recueil de poèmes n\'est pas à côté du livre pour enfants. Le roman n\'est pas à côté de l\'essai. Quelle proposition est forcément vraie ?',
        steps: ['Places de gauche à droite : 1, 2, 3, 4. Le roman est en 3.', 'L\'essai n\'est pas à côté du roman : il n\'est ni en 2 ni en 4, donc en 1.', 'Poèmes et enfants ne sont pas côte à côte, mais il ne reste que 2 et 4 : ça marche dans les deux sens.', 'Forcément vrai : l\'essai est tout à gauche.'],
        a: 'L\'essai est tout à gauche',
      },
    },

    opti: {
      time: '4 min',
      ess: [
        { t: 'Le pire tirage', f: 'imagine le tirage le plus malchanceux, puis + 1', ex: 'gants : 6 gauches d\'abord, le 7e donne la paire' },
        { t: '2 éléments différents', f: 'plus grand groupe + 1', ex: '3B 4N 6R 8V → 8 + 1 = 9' },
        { t: '3 éléments différents', f: '1er groupe + 2e groupe + 1', ex: '8 + 6 + 1 = 15' },
        { t: 'Au moins un de chaque', f: 'total − plus petit groupe + 1', ex: '21 − 3 + 1 = 19' },
        { t: '2 (ou 3) éléments identiques', f: 'nb de groupes + 1 · 2 × nb de groupes + 1', ex: '4 couleurs : 5 pour une paire, 9 pour un trio' },
        { t: '2 paires de 2 couleurs', f: 'nb de groupes + plus grand groupe', ex: '4 + 8 = 12' },
      ],
      svg: svg(320, 104, `
        ${[...Array(8)].map((_, i) => `<circle class="s-dot" cx="${20 + i * 22}" cy="24" r="9"/>`).join('')}
        <circle class="s-dot2" cx="${20 + 8 * 22}" cy="24" r="9"/><circle class="s-hatch" cx="${20 + 9 * 22}" cy="24" r="9"/><circle class="s-box" cx="${20 + 10 * 22}" cy="24" r="9"/>
        <circle class="s-box s-hl" cx="${20 + 12 * 22}" cy="24" r="10"/><text class="s-t" x="${20 + 12 * 22}" y="28">+1</text>
        <text class="s-t" x="96" y="58">les 8 vertes d'abord…</text><text class="s-t" x="222" y="58">… puis 1 de chaque</text>
        <text class="s-t s-acc" x="160" y="92">2 paires de couleurs différentes : 8 + 3 + 1 = 12</text>`, 'Pire tirage : toutes les billes vertes puis une de chaque autre couleur, puis une de plus'),
      cap: 'Le malchanceux vide d\'abord la plus grosse couleur, puis prend une bille de chaque autre : 11 tirages sans réussir, le 12e garantit 2 paires.',
      rec: [
        ['« Combien faut-il tirer au minimum pour être sûr… »', 'Pire tirage + 1'],
        ['Gants, chaussettes dans le noir', 'Même méthode : couleurs ou mains'],
        ['« Au moins un de chaque »', 'Total − le plus petit + 1'],
      ],
      traps: [
        ['Oublier le + 1', 'Le pire cas est encore un échec : c\'est le suivant qui garantit'],
        ['Répondre 2 pour une paire', 'Deux tirages peuvent être de couleurs différentes'],
        ['Appliquer la formule « même couleur » à « couleurs différentes »', 'Relis l\'objectif : identiques ou différents ?'],
      ],
      ex: {
        q: 'Un sac contient 3 billes blanches, 4 noires, 6 rouges et 8 vertes. Combien faut-il en tirer au minimum pour être sûr d\'avoir 3 billes de la même couleur ?',
        steps: ['Pire cas : 2 billes de chaque couleur, soit 2 × 4 = 8 billes sans trio.', 'La 9e bille complète forcément un trio.'],
        a: '9 tirages',
      },
    },

    tab: {
      time: '4 min',
      ess: [
        { t: 'Tableau à double entrée', f: 'lignes × colonnes, avec les totaux', ex: 'hommes / femmes × français / anglais' },
        { t: 'Base 100', f: 'que des % : prends 100 personnes', ex: '60 % d\'hommes → 60 hommes, 40 femmes' },
        { t: '« Des deux »', f: 'comptés deux fois : uniquement gauchers = gauchers − les deux', ex: '12 gauchers, 4 des deux → 8 uniquement gauchers' },
        { t: 'Diagramme d\'Euler-Venn', f: 'tous : cercle dans un cercle · aucun : séparés<br>certains : cercles qui se chevauchent', ex: 'tous les A sont B, certains C sont A → certains C sont B' },
        { t: 'Conclusion certaine', f: 'vraie dans TOUS les dessins possibles', ex: 'sinon, elle est seulement possible' },
      ],
      figs: [[svg(320, 120, `
        ${box(10, 8, 90, 26, '')}${box(104, 8, 66, 26, 'Hommes')}${box(174, 8, 66, 26, 'Femmes')}${box(244, 8, 66, 26, 'Total')}
        ${[['Français', 12, 8, 20], ['Anglais', 48, 32, 80], ['Total', 60, 40, 100]].map((r, i) => `${box(10, 38 + i * 28, 90, 24, r[0])}${r.slice(1).map((v, j) => box(104 + j * 70, 38 + i * 28, 66, 24, v, i === 1 && j === 1 ? 's-hl' : '')).join('')}`).join('')}`, 'Tableau à double entrée sur 100 scientifiques'),
        'On remplit avec 100 personnes : chaque ligne et chaque colonne s\'additionne. 32 Anglaises sur 40 femmes = 80 %.'],
        [svg(320, 130, `
        <ellipse class="s-box" cx="120" cy="70" rx="100" ry="56"/><text class="s-t" x="60" y="40">B</text>
        <ellipse class="s-soft" cx="130" cy="74" rx="46" ry="28"/><text class="s-t" x="130" y="78">A</text>
        <ellipse class="s-box s-hl" cx="210" cy="78" rx="70" ry="40" fill-opacity=".35"/><text class="s-t" x="250" y="82">C</text>`, 'Diagramme : A inclus dans B, C chevauche A'),
        'Tous les A sont B (A dans B), certains C sont A (C touche A) : la partie de C dans A est forcément dans B.']],
      rec: [
        ['Pourcentages croisés (hommes, femmes, nationalités…)', 'Tableau à double entrée, base 100'],
        ['« Peut jouer des deux pieds », « parle les deux langues »', 'Le « des deux » est compté deux fois'],
        ['« Tous… certains… aucun… Que peut-on en déduire ? »', 'Diagramme d\'Euler-Venn'],
      ],
      traps: [
        ['Diviser par 100 au lieu du sous-groupe', '« Parmi les femmes » : divise par le nombre de femmes'],
        ['« Tous les A sont B » donc « tous les B sont A »', 'Faux : B peut contenir d\'autres éléments'],
        ['Prendre une conclusion possible pour certaine', 'Cherche un dessin où elle est fausse'],
      ],
      ex: {
        q: 'Dans un groupe de scientifiques français et anglais, 60 % sont des hommes et 20 % sont français ; 60 % des Français sont des hommes. Proportion d\'Anglaises parmi les femmes ?',
        steps: ['100 scientifiques : 60 hommes, 40 femmes, 20 Français.', 'Français : 60 % × 20 = 12 hommes, donc 8 femmes.', 'Anglaises : 40 − 8 = 32, sur 40 femmes : 80 %.'],
        a: '80 %',
      },
    },

    mots: {
      time: '5 min',
      ess: [
        { t: 'L\'intrus : le fond', f: 'sens, catégorie, champ lexical', ex: 'bateau, voiture, route, avion → route' },
        { t: 'L\'intrus : la forme', f: 'nb de lettres, 1re ou dernière lettre, genre, nature, anagrammes', ex: 'lune, rose, table, arbre, porte → arbre (masculin)' },
        { t: 'Les analogies', f: 'A est à B ce que C est à D : même lien', ex: 'paix → colombe, longévité → olivier' },
        { t: 'Les séries', f: 'ce qui change d\'un mot à l\'autre', ex: 'une lettre de plus, initiale qui avance, rime…' },
        { t: 'Compter les lettres', f: 'phrase sans le nombre + lettres du nombre = le nombre', ex: '36 + « quarante-huit » (12) = 48' },
      ],
      svg: svg(320, 112, `
        ${box(10, 10, 140, 34, 'Le fond')}${box(170, 10, 140, 34, 'La forme')}
        <text class="s-t" x="80" y="64">sens, catégorie</text><text class="s-t" x="80" y="82">champ lexical</text>
        <text class="s-t" x="240" y="64">lettres, voyelles</text><text class="s-t" x="240" y="82">genre, nature</text><text class="s-t" x="240" y="100">anagrammes</text>`, 'Deux familles de critères : le fond et la forme'),
      cap: 'Teste d\'abord le fond (rapide), puis la forme : souvent, un seul critère isole un seul mot.',
      rec: [
        ['« Quel est l\'intrus ? »', 'Fond puis forme'],
        ['« A est à B ce que C est à (…) »', 'Formule le lien en une phrase'],
        ['« Complétez la série »', 'Ce qui change d\'un mot au suivant'],
        ['« Quel nombre écrire pour que la phrase soit vraie ? »', 'Compte, élimine, teste'],
      ],
      traps: [
        ['S\'arrêter au premier critère trouvé', 'Vérifie qu\'il isole un seul mot'],
        ['Analogie : un mot lié à C, mais autrement', 'Le lien doit être le même que entre A et B'],
        ['Compter les tirets et le « et » de la réponse double', 'Seules les lettres comptent ; le « et » qui relie deux réponses ne compte pas'],
      ],
      ex: {
        q: 'Quel mot écrire à la place de ??? pour que la phrase soit vraie : « Le nombre de lettres dans la phrase s\'élève à ??? » ?',
        steps: ['Sans la réponse, la phrase compte 36 lettres : la réponse est au-dessus de 36.', '« Quarante-huit » compte 12 lettres : 36 + 12 = 48.', 'Le compte est bon.'],
        a: 'Quarante-huit',
      },
    },
  };

  const F = (typeof module !== 'undefined' ? require('./fiches.js') : window.AMFiches);
  if (F) Object.assign(F.FICHE2, R);
  if (typeof module !== 'undefined') module.exports = R;
})();
