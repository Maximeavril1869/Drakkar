/* Drakkar — affichage. */
(function () {
  'use strict';
  var J = window.Jeu, N = ['rouge', 'or', 'vert', 'bleu', 'violet', 'gris'];
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(c, x, at) { var t = at ? 'button' : 'div'; return '<' + t + ' class="c k' + J.k(c) + ' ' + (x || '') + '"' + (at || '') + ' aria-label="' + J.v(c) + ' ' + N[J.k(c)] + '">' + J.v(c) + '<i class="rune r' + J.k(c) + '"></i></' + t + '>'; }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, l = c.S.l || [], o = '', t = '', mine = '', ac = '', msg, h = me >= 0 ? R.main[me] : [], jeu = R.phase === 'jeu' && c.actif, tri = function (a) { return a.slice().sort(function (x, y) { return J.v(y) - J.v(x); }); };
    l = l.filter(function (x) { return h.indexOf(x) >= 0; });
    G.seats.forEach(function (s, p) { if (p !== me) o += '<div class="opp' + (R.turn === p && R.phase !== 'over' ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + G.totals[p] + ' pt' + (G.totals[p] > 1 ? 's' : '') + '</em></div><div class="inf">' + R.main[p].length + ' carte' + (R.main[p].length > 1 ? 's' : '') + (R.dit[p] ? ' · ' + R.dit[p] : '') + '</div></div>'; });
    t = '<div class="mer"><small>' + (R.centre.length ? 'Au centre, posé par ' + c.nom(R.der) : 'Le centre est vide') + '</small><div class="rang">' + (R.centre.length ? tri(R.centre).map(function (x) { return carte(x); }).join('') : '<div class="c vide"></div>') + '</div>' + (R.centre.length ? '<b class="val">' + J.valeur(R.centre) + '</b>' : '') + '</div>';
    if (R.phase === 'prise') t += '<div class="encart"><small>' + (c.actif ? 'Reprends une de ces cartes, l\'autre part à la défausse' : c.nom(R.turn) + ' choisit une carte à reprendre') + '</small><div class="rang prise">' + tri(R.avant).map(function (x) { return carte(x, c.actif ? 'can' : '', c.actif ? A({ t: 'prend', c: x }) : ''); }).join('') + '</div></div>';
    var ok = l.length && J.legal(G, me, l);
    if (R.phase === 'over') msg = 'Manche terminée'; else if (!c.actif) msg = 'Au tour de ' + c.nom(R.turn) + '…'; else if (R.phase === 'prise') msg = 'Quelle carte reprends-tu ?';
    else if (!l.length) msg = R.centre.length ? 'Fais plus que ' + J.valeur(R.centre) + ' avec ' + R.centre.length + ' ou ' + (R.centre.length + 1) + ' cartes' : h.length > 1 && J.groupe(h) ? 'Tu peux poser toute ta main !' : 'Lance le tour avec une carte';
    else if (ok) msg = 'Valeur : ' + J.valeur(l); else msg = !J.groupe(l) ? 'Même couleur ou même valeur, sinon rien' : R.centre.length ? 'Valeur ' + J.valeur(l) + (l.length < R.centre.length ? ' : il faut ' + R.centre.length + ' cartes ou une de plus' : l.length > R.centre.length + 1 ? ' : trop de cartes' : ' : pas assez fort') : 'Une seule carte pour lancer le tour';
    if (me >= 0) {
      mine = '<div class="titreMain">Ta main · ' + G.totals[me] + ' pt' + (G.totals[me] > 1 ? 's' : '') + '</div><div class="main">' + h.map(function (x) { return carte(x, l.indexOf(x) >= 0 ? 'on' : '', jeu ? Se(x) : ''); }).join('') + '</div>';
      if (jeu) ac = '<button class="btn sun"' + (ok ? '' : ' disabled') + A({ t: 'pose', c: l }) + '>' + (ok ? 'Poser ' + J.valeur(l) : 'Poser') + '</button>' + (R.centre.length ? '<button class="btn ghost"' + A({ t: 'passe' }) + '>Passer</button>' : '');
    }
    return { sous: G.opt.limite ? 'Fin à ' + G.opt.limite + ' points, le moins gagne' : 'Une manche', opps: o, table: t, msg: msg, mine: mine, actions: ac };
  }
  window.Vue = { masquable: true, rend: rend, sel: function (S, s) { var x = +s; S.l = S.l || []; var i = S.l.indexOf(x); if (i >= 0) S.l.splice(i, 1); else S.l.push(x); }, hero: function () { return [6, 3, 2].map(function (x) { return carte(30 + x); }).join('') + '<b class="val">632</b>'; },
    regles: '<h4>But</h4><p>Vider sa main le premier. À la fin de la manche, chaque carte qui te reste coûte un point. Quand quelqu\'un atteint la limite, le plus petit total gagne.</p><h4>À ton tour</h4><ul><li>Le premier lance avec une seule carte.</li><li>Ensuite, pose autant de cartes qu\'au centre, ou une de plus, pour une valeur plus grande. Plusieurs cartes posées ensemble doivent avoir la même couleur ou la même valeur.</li><li>Les chiffres se collent pour faire le plus grand nombre : 2, 3 et 6 donnent 632.</li><li>Après avoir posé, tu reprends une carte de celles qui étaient au centre ; les autres sont défaussées.</li><li>Tu peux passer, et rejouer au tour suivant.</li></ul><h4>Nouveau tour</h4><p>Quand tous les autres passent, le centre est vidé et le dernier à avoir posé relance. Si toute sa main a la même couleur ou la même valeur, il peut la poser d\'un coup et finir la manche.</p>' };
})();
