/* Hash router, active navigation and header search. */
(function () {
  'use strict';
  var JN = window.JN, app = document.getElementById('app');
  var lastW = window.innerWidth;

  function parse() {
    var h = location.hash.replace(/^#/, '') || '/';
    var i = h.indexOf('?'), path = i < 0 ? h : h.slice(0, i), qs = i < 0 ? '' : h.slice(i + 1);
    if (path.length > 1 && path.charAt(path.length - 1) === '/') path = path.slice(0, -1);
    return { path: path || '/', params: new URLSearchParams(qs) };
  }

  function setNav(path) {
    document.querySelectorAll('#nav a').forEach(function (a) {
      var on = a.getAttribute('data-route') === path;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      if (on && a.scrollIntoView && window.innerWidth < 900) { try { a.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* ignore */ } }
    });
  }

  function render(opts) {
    opts = opts || {};
    var r = parse(), route = JN.routes[r.path];
    if (!route) {
      app.innerHTML = '<div class="page-head"><p class="kicker">Not found</p><h1>That page does not exist</h1><p class="lead">Try the <a href="#/">overview</a> or search for an indicator.</p></div>';
      document.title = 'Not found · Japan in Numbers';
      setNav('');
      return;
    }
    var y = window.scrollY;
    try {
      app.innerHTML = route.render(r.params);
      if (route.mount) route.mount(app, r.params);
    } catch (err) {
      app.innerHTML = '<div class="notice">Something went wrong drawing this page: ' + String(err && err.message || err) + '</div>';
      if (window.console) console.error(err);
    }
    document.title = (r.path === '/' ? 'Japan in Numbers' : route.title + ' · Japan in Numbers');
    setNav(r.path);
    var a = r.params.get('a'), target = a && document.getElementById(a);
    if (opts.keepScroll) { window.scrollTo(0, y); return; }
    if (target) {
      target.scrollIntoView({ block: 'start' });
      target.classList.add('flash');
      setTimeout(function () { target.classList.remove('flash'); }, 1800);
    } else {
      window.scrollTo(0, 0);
    }
    if (!opts.silentFocus) app.focus({ preventScroll: true });
  }

  window.addEventListener('hashchange', function () { render(); });
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (Math.abs(window.innerWidth - lastW) > 16) { lastW = window.innerWidth; render({ keepScroll: true, silentFocus: true }); }
    }, 200);
  });
  var tt = document.getElementById('to-top');
  if (tt) tt.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo(0, 0); });

  /* ---------- search ---------- */
  var input = document.getElementById('q'), list = document.getElementById('results'), hits = [], active = -1;

  function search(term) {
    var toks = term.toLowerCase().split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    var out = [];
    JN.INDEX.forEach(function (e, i) {
      var t = e.title.toLowerCase(), hay = t + ' ' + e.kw + ' ' + e.kind.toLowerCase(), ok = true, score = 0;
      toks.forEach(function (k) {
        if (hay.indexOf(k) < 0) ok = false;
        else score += (t.indexOf(k) === 0 ? 3 : t.indexOf(k) > 0 ? 2 : 1);
      });
      if (ok) { if (e.kind === 'Section') score += 1; out.push({ e: e, score: score, i: i }); }
    });
    out.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    return out.slice(0, 10).map(function (x) { return x.e; });
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function paint() {
    if (!hits.length) {
      list.innerHTML = input.value.trim() ? '<li class="res-empty" role="presentation">No match. Try “life”, “gdp” or a prefecture name.</li>' : '';
      list.hidden = !input.value.trim();
    } else {
      list.hidden = false;
      list.innerHTML = hits.map(function (h, i) {
        return '<li role="option" id="res-' + i + '" data-i="' + i + '" aria-selected="' + (i === active) + '" class="' + (i === active ? 'on' : '') + '"><span class="r-t">' + esc(h.title) + '</span><span class="r-k">' + esc(h.kind) + '</span></li>';
      }).join('');
    }
    input.setAttribute('aria-expanded', String(!list.hidden));
    if (active >= 0) input.setAttribute('aria-activedescendant', 'res-' + active); else input.removeAttribute('aria-activedescendant');
  }

  function close() { hits = []; active = -1; list.hidden = true; list.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }

  function go(h) {
    var qs = [];
    if (h.q) qs.push(h.q);
    if (h.a) qs.push('a=' + h.a);
    var target = '#' + h.route + (qs.length ? '?' + qs.join('&') : '');
    close(); input.value = ''; input.blur();
    if (location.hash === target) render(); else location.hash = target;
  }

  input.addEventListener('input', function () { hits = search(input.value); active = hits.length ? 0 : -1; paint(); });
  input.addEventListener('focus', function () { if (input.value.trim()) { hits = search(input.value); active = hits.length ? 0 : -1; paint(); } });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (hits.length) { active = (active + 1) % hits.length; paint(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { active = (active - 1 + hits.length) % hits.length; paint(); } }
    else if (e.key === 'Enter') { if (hits[active]) { e.preventDefault(); go(hits[active]); } }
    else if (e.key === 'Escape') { if (!list.hidden) { close(); } else { input.value = ''; input.blur(); } }
    else if (e.key === 'Home' && hits.length && list.hidden === false && e.ctrlKey) { active = 0; paint(); }
  });
  list.addEventListener('mousedown', function (e) {
    var li = e.target.closest('li[data-i]');
    if (li) { e.preventDefault(); go(hits[+li.getAttribute('data-i')]); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.search')) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    e.preventDefault(); input.focus(); input.select();
  });

  render({ silentFocus: true });
})();
