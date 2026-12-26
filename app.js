(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var lexo = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var shkruaj = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* pa memorie */ } };
  var LINKU = /^https:\/\/script\.google\.com\/(a\/macros\/[^/]+|macros)\/s\/[A-Za-z0-9_-]+\/exec$/;
  var PRITJA = 25000, kornize = null, pret = {}, fillimi = 0, ora = 0, tLidhja = 0, rresht = null, nr = 0;
  var ekrani = Math.round(performance.now()), hapja = true;

  function sek(ms) { return ms == null ? '' : (ms / 1000).toFixed(1).replace('.', ',') + ' s'; }
  function euro(n) { return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; }
  function trego(titulli, teksti, hyr, prap) { $('g').textContent = titulli; $('d').textContent = teksti || ''; $('hyr').hidden = !hyr; $('prap').hidden = !prap; }
  function tabela() {
    var b = $('t'); b.textContent = '';
    (lexo('hapjet') || []).forEach(function (h) {
      var r = document.createElement('tr'), d = new Date(h.k), z = function (n) { return ('0' + n).slice(-2); };
      [z(d.getDate()) + '.' + z(d.getMonth() + 1) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()), sek(h.e), sek(h.l), sek(h.s), h.r].forEach(function (x) { var c = document.createElement('td'); c.textContent = x; r.appendChild(c); });
      b.appendChild(r);
    });
  }
  function mbaro(r, s) {
    clearTimeout(ora);
    if (!rresht) return;
    rresht.r = r; rresht.s = s; rresht.l = tLidhja || null;
    shkruaj('hapjet', [rresht].concat(lexo('hapjet') || []).slice(0, 40)); rresht = null; tabela();
  }
  // Mesazhi pranohet vetëm nga korniza jonë dhe vetëm nga adresa e Apps Script.
  function eJona(e) {
    if (!kornize || !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin)) return false;
    try { for (var w = e.source, i = 0; w && i < 5; i++) { if (w === kornize.contentWindow) return true; if (w === w.parent) break; w = w.parent; } } catch (x) { return false; }
    return false;
  }
  function thirr(fn, mire, keq) { var id = 'm' + (++nr); pret[id] = { mire: mire, keq: keq, w: thirr.w, o: thirr.o }; thirr.w.postMessage({ id: id, fn: fn }, thirr.o); }
  addEventListener('message', function (e) {
    if (!eJona(e) || !e.data) return;
    if (e.data.gati) {
      if (tLidhja) return;
      thirr.w = e.source; thirr.o = e.origin; tLidhja = Math.round(performance.now() - fillimi);
      trego('U lidh', 'Po lexohet shifra…');
      thirr('prove', function (v) {
        var s = Math.round(performance.now() - fillimi);
        trego(euro(v.mund), 'Mund të shpenzosh, dokumenti TEST. U lexua pas ' + sek(s) + '.', false, true); mbaro('Mirë, pa hyrje', s);
      }, function (g) { trego('Gabim', g, false, true); mbaro('Gabim'); });
      return;
    }
    var p = pret[e.data.id]; if (!p) return; delete pret[e.data.id];
    e.data.gabim ? p.keq(String(e.data.gabim)) : p.mire(e.data.v);
  });
  function lidhu() {
    var l = lexo('linku'); clearTimeout(ora); if (kornize) kornize.remove(); kornize = null; pret = {}; tLidhja = 0;
    $('vendos').hidden = !!l; $('ndrro').hidden = !l;
    if (!l) return trego('Mungon linku', 'Ngjite një herë, pastaj mbahet mend.');
    fillimi = performance.now(); rresht = { k: Date.now(), e: hapja ? ekrani : null, r: '' }; hapja = false;
    if (!navigator.onLine) { trego('Pa internet', 'Ekrani u hap edhe pa lidhje. Kjo është pikërisht ajo që duam.', false, true); return mbaro('Pa internet, u hap'); }
    trego('Duke u lidhur…', 'Ekrani u hap për ' + sek(ekrani) + '.');
    kornize = document.createElement('iframe'); kornize.title = 'Lidhja me Google'; kornize.setAttribute('aria-hidden', 'true'); kornize.tabIndex = -1; kornize.src = l; document.body.appendChild(kornize);
    ora = setTimeout(function () { trego('Nuk u lidh', 'Me gjasë Google kërkon hyrje. Prek "Hyr në Google", pastaj kthehu këtu.', true, true); mbaro(tLidhja ? 'Pa përgjigje' : 'Kërkon hyrje'); }, PRITJA);
  }
  $('ruaj').onclick = function () { var v = $('u').value.trim(), ok = LINKU.test(v); $('ug').hidden = ok; if (ok) { shkruaj('linku', v); lidhu(); } };
  $('prap').onclick = lidhu;
  $('hyr').onclick = function () { window.open(lexo('linku'), '_blank', 'noopener'); };
  $('ndrro').onclick = function () { $('u').value = lexo('linku') || ''; $('vendos').hidden = false; $('ndrro').hidden = true; };
  // Kur kthehet pas një pauze, provohet përsëri, që të shihet a mbetet hyrja.
  var fshehur = 0;
  document.addEventListener('visibilitychange', function () { if (document.hidden) fshehur = Date.now(); else if (fshehur && Date.now() - fshehur > 60000 && lexo('linku')) lidhu(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () { });
  tabela(); lidhu();
})();
