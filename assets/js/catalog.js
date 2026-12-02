/* Alalamia: training catalogue behaviour (hub search, A–Z filters, curriculum tools) */
(function () {
  var rtl = document.documentElement.dir === 'rtl';
  function norm(s) { return (s || '').toLowerCase(); }

  // ── Instant catalogue search (hub): uses the lazily loaded search index ──
  var q = document.getElementById('catq');
  var out = document.getElementById('catres');
  if (q && out && !document.querySelector('.crow-list[data-filterable]')) {
    var src = (document.querySelector('script[src*="assets/js/main.js"]') || {}).getAttribute
      ? document.querySelector('script[src*="assets/js/main.js"]').getAttribute('src') : '';
    var siteRoot = src.replace(/assets\/js\/main\.js.*$/, '');
    var langRoot = siteRoot + (rtl ? 'ar/' : '');
    var v = (src.match(/\?v=([^&]+)/) || [])[1] || '';
    var loaded = false, loading = false;
    function ensure(cb) {
      if (loaded || window.__CATALOG__) { loaded = true; return cb(); }
      if (loading) return;
      loading = true;
      var s = document.createElement('script');
      s.src = siteRoot + 'assets/js/catalog-index-' + (rtl ? 'ar' : 'en') + '.js' + (v ? '?v=' + v : '');
      s.onload = function () { loaded = true; cb(); };
      document.head.appendChild(s);
    }
    function run() {
      var term = norm(q.value.trim());
      if (!term) { out.innerHTML = ''; return; }
      ensure(function () {
        var words = term.split(/\s+/), hits = [];
        (window.__CATALOG__ || []).forEach(function (it) {
          var t = norm(it.t), hay = t + ' ' + norm(it.d) + ' ' + norm(it.k);
          for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return;
          hits.push({ it: it, s: t.indexOf(term) === 0 ? 0 : t.indexOf(term) > -1 ? 1 : 2 });
        });
        hits.sort(function (a, b) { return a.s - b.s; });
        out.innerHTML = hits.length
          ? '<div class="crow-list">' + hits.slice(0, 40).map(function (h) {
              return '<a class="crow" href="' + langRoot + h.it.u + '"><b>' + h.it.t + '</b><span>' + h.it.d + '</span><span>' + h.it.c + '</span></a>';
            }).join('') + '</div>'
          : '<p class="catcount">' + (rtl ? 'لا نتائج، جرّب كلمة أخرى' : 'No matches. Try another word') + '</p>';
      });
    }
    q.addEventListener('input', run);
    q.addEventListener('focus', function () { ensure(function () {}); });
  }

  // ── A–Z list filtering (all-courses page) ──
  var list = document.querySelector('.crow-list[data-filterable]');
  if (list) {
    var rows = Array.prototype.slice.call(list.querySelectorAll('.crow'));
    var heads = Array.prototype.slice.call(document.querySelectorAll('[data-track-head]'));
    var count = document.getElementById('catcount');
    var group = 'all';
    rows.forEach(function (r) { r._q = norm(r.textContent + ' ' + (r.getAttribute('data-k') || '')); });
    function apply() {
      var term = q ? norm(q.value.trim()) : '';
      var words = term ? term.split(/\s+/) : [];
      var shown = 0, seen = {};
      rows.forEach(function (r) {
        var ok = group === 'all' || r.getAttribute('data-g') === group;
        for (var i = 0; ok && i < words.length; i++) if (r._q.indexOf(words[i]) < 0) ok = false;
        r.style.display = ok ? '' : 'none';
        if (ok) { shown++; seen[r.getAttribute('data-t')] = 1; }
      });
      heads.forEach(function (h) { h.style.display = seen[h.getAttribute('data-track-head')] ? '' : 'none'; });
      if (count) count.textContent = count.getAttribute(shown === 1 ? 'data-one' : 'data-many').replace('{n}', shown);
    }
    if (q) q.addEventListener('input', apply);
    document.querySelectorAll('.filters .chip[data-g]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        document.querySelectorAll('.filters .chip[data-g]').forEach(function (c) { c.classList.remove('on'); });
        chip.classList.add('on'); group = chip.getAttribute('data-g'); apply();
      });
    });
    apply();
  }

  // ── Curriculum: expand / collapse all ──
  var tog = document.querySelector('[data-expand-all]');
  if (tog) {
    tog.addEventListener('click', function () {
      var open = tog.getAttribute('data-open') !== '1';
      document.querySelectorAll('.mods .qa').forEach(function (qa) {
        var body = qa.querySelector('.qa-body'), btn = qa.querySelector('button');
        qa.classList.toggle('open', open);
        if (btn) btn.setAttribute('aria-expanded', open);
        if (body) body.style.maxHeight = open ? body.scrollHeight + 'px' : '';
      });
      tog.setAttribute('data-open', open ? '1' : '0');
      tog.textContent = open ? tog.getAttribute('data-less') : tog.getAttribute('data-more');
    });
  }
})();
