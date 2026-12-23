/* Drakkar — moteur pur. Se défausser en posant toujours plus haut ; chaque pose fait reprendre une carte. */
(function (root, f) { var x = f(); if (typeof module !== "undefined" && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function marque(G, g, bas, but) { G.R.phase = 'over'; G.R.gain = g; G.rounds.push(g.slice()); G.totals = G.totals.map(function (t, p) { return t + g[p]; }); }
  /* carte = couleur * 10 + valeur (6 couleurs, 1 à 9) */
  function v(c) { return c % 10; } function k(c) { return Math.floor(c / 10); }
  function tri(h) { return h.sort(function (a, b) { return k(a) - k(b) || v(a) - v(b); }); }
  function newRound(G) {
    var d = []; serie(6).forEach(function (c) { for (var i = 1; i <= 9; i++) d.push(c * 10 + i); }); melange(d);
    var t = G.mem.prem == null ? rnd(G.n) : (G.mem.prem + 1) % G.n; G.mem.prem = t;
    G.R = { phase: 'jeu', turn: t, main: G.seats.map(function () { return tri(d.splice(0, 9)); }), centre: [], der: -1, avant: [], passes: 0, dit: G.seats.map(function () { return ''; }), nb: 0 };
  }
  function valeur(l) { return +l.map(v).sort(function (a, b) { return b - a; }).join(''); }
  function groupe(l) { return l.every(function (c) { return k(c) === k(l[0]); }) || l.every(function (c) { return v(c) === v(l[0]); }); }
  function legal(G, p, l) {
    var R = G.R, h = R.main[p]; if (!l || !l.length || l.some(function (c, i) { return h.indexOf(c) < 0 || l.indexOf(c) !== i; }) || !groupe(l)) return false;
    if (!R.centre.length) return l.length === 1 || l.length === h.length;
    return (l.length === R.centre.length || l.length === R.centre.length + 1) && valeur(l) > valeur(R.centre);
  }
  function attend(G) { return G.R.phase === 'over' ? [] : [G.R.turn]; }
  function suivant(G) { var R = G.R; R.phase = 'jeu'; R.turn = (R.turn + 1) % G.n; }
  function fin(G) { marque(G, G.R.main.map(function (h) { return h.length; })); G.over = G.opt.limite === 0 || Math.max.apply(null, G.totals) >= G.opt.limite; }
  function act(G, p, a) {
    var R = G.R, h = R.main[p]; if (!a) return false;
    if (R.phase === 'jeu' && a.t === 'pose') {
      if (!legal(G, p, a.c)) return false;
      R.main[p] = h.filter(function (c) { return a.c.indexOf(c) < 0; }); R.avant = R.centre; R.centre = tri(a.c.slice()); R.der = p; R.passes = 0; R.nb++; R.dit[p] = 'pose ' + valeur(a.c); G.note = nom(G, p) + ' pose ' + valeur(a.c) + '.';
      if (!R.main[p].length) { G.note = nom(G, p) + ' a vidé sa main !'; fin(G); return true; }
      if (!R.avant.length) suivant(G);
      else if (R.avant.length === 1) { R.main[p].push(R.avant[0]); tri(R.main[p]); R.avant = []; suivant(G); }
      else R.phase = 'prise';
      return true;
    }
    if (R.phase === 'prise' && a.t === 'prend') { if (R.avant.indexOf(a.c) < 0) return false; h.push(a.c); tri(h); R.avant = []; suivant(G); return true; }
    if (R.phase === 'jeu' && a.t === 'passe') {
      if (!R.centre.length) return false;
      R.dit[p] = 'passe'; G.note = nom(G, p) + ' passe.';
      if (++R.passes >= G.n - 1) { R.centre = []; R.passes = 0; R.turn = R.der; R.dit = R.dit.map(function () { return ''; }); G.note = 'Tout le monde passe : ' + nom(G, R.der) + ' relance.'; } else suivant(G);
      return true;
    }
    return false;
  }
  function cout(h) {      // nombre approché de poses pour vider la main
    var r = h.slice(), n = 0;
    while (r.length) { var g = {}, m = null; r.forEach(function (c) { ['c' + k(c), 'v' + v(c)].forEach(function (x) { (g[x] = g[x] || []).push(c); }); }); for (var x in g) if (!m || g[x].length > m.length) m = g[x]; r = r.filter(function (c) { return m.indexOf(c) < 0; }); n++; }
    return n + h.length * .22 - h.reduce(function (s, c) { return s + v(c); }, 0) * .012;
  }
  function poses(G, p) {
    var h = G.R.main[p], n = G.R.centre.length, vu = {}, o = [];
    function combi(l, t, i, acc) { if (acc.length === t) { var s = acc.slice().sort(), c = s.join(); if (!vu[c]) { vu[c] = 1; if (legal(G, p, s)) o.push(s); } return; } for (; i < l.length; i++) combi(l, t, i + 1, acc.concat(l[i])); }
    (n ? [n, n + 1] : [1, h.length]).forEach(function (t) { if (t < 1 || t > h.length) return; serie(6).forEach(function (c) { combi(h.filter(function (x) { return k(x) === c; }), t, 0, []); }); for (var y = 1; y <= 9; y++) combi(h.filter(function (x) { return v(x) === y; }), t, 0, []); });
    return o;
  }
  function apres(G, h, l) { var r = h.filter(function (c) { return l.indexOf(c) < 0; }), C = G.R.centre; if (!r.length) return -20; if (!C.length) return cout(r); return Math.min.apply(null, C.map(function (c) { return cout(r.concat(c)); })); }
  function liste(G, p) {
    var R = G.R, h = R.main[p], niv = G.seats[p].bot, br = niv === 1 ? 2.2 : niv === 2 ? .4 : .05;
    if (R.phase === 'prise') return R.avant.map(function (c) { return { a: { t: 'prend', c: c }, s: cout(h.concat(c)) + Math.random() * br }; });
    var o = poses(G, p).map(function (l) { return { a: { t: 'pose', c: l }, s: apres(G, h, l) + (l.length > R.centre.length && R.centre.length ? -.1 : 0) + valeur(l) / Math.pow(10, l.length) * .25 + Math.random() * br }; });
    if (R.centre.length) o.push({ a: { t: 'passe' }, s: cout(h) + (niv === 1 ? .3 : .05) + Math.random() * br });
    return o;
  }
  function choisit(o) { return o.sort(function (a, b) { return a.s - b.s; }); }
  function bot(G, p) {
    var l = choisit(liste(G, p)), R = G.R; if (G.seats[p].bot < 3 || l.length < 2 || l[0].s < -10) return l[0].a;
    l = l.slice(0, 5); var inc = [], pts = l.map(function () { return 0; }), base = JSON.stringify(G), i;
    serie(6).forEach(function (c) { for (var y = 1; y <= 9; y++) if (R.main[p].concat(R.centre, R.avant).indexOf(c * 10 + y) < 0) inc.push(c * 10 + y); });
    for (i = 0; i < 16; i++) { var d = melange(inc.slice()), m = R.main.map(function (h, q) { return q === p ? h : tri(d.splice(0, h.length)); });
      l.forEach(function (x, j) { var g = JSON.parse(base), n = 0; g.R.main = m.map(function (h) { return h.slice(); }); g.seats.forEach(function (z) { z.bot = 2; }); act(g, p, x.a); while (g.R.phase !== 'over' && n++ < 60) act(g, g.R.turn, choisit(liste(g, g.R.turn))[0].a); g.R.main.forEach(function (h, q) { pts[j] += q === p ? -h.length : h.length / (g.n - 1) * .6; }); }); }
    return l[pts.indexOf(Math.max.apply(null, pts))].a;
  }
  return { id: 'drakkar', nom: 'Drakkar', format: 1, v: v, k: k, valeur: valeur, legal: legal, groupe: groupe, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 1; },
    texteSolo: '2 à 6 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux', options: [{ k: 'limite', titre: 'Fin de partie', choix: [[0, 'Une manche'], [10, '10'], [15, '15'], [20, '20 points']], def: 15 }], delai: function () { return 1200; },
    newRound: newRound, attend: attend, act: act, bot: bot, winners: function (G) { var m = Math.min.apply(null, G.totals); return serie(G.n).filter(function (p) { return G.totals[p] === m; }); } };
});
