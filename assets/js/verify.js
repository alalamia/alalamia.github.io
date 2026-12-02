/* Alalamia certificate verification.
   The published index (assets/data/certificates.json) maps sha256("alm-lookup|ID")
   to the record XOR-ed with a sha256 counter keystream derived from the ID, so the
   file reveals nothing unless you already hold a certificate ID. */
(function () {
  var form = document.getElementById('verify-form');
  if (!form || !window.crypto || !crypto.subtle) return;
  var out = form.querySelector('.vres');
  var base = (document.documentElement.lang === 'ar' ? '../' : '') + 'assets/data/certificates.json';
  var enc = new TextEncoder();
  function sha(s) { return crypto.subtle.digest('SHA-256', enc.encode(s)).then(function (b) { return new Uint8Array(b); }); }
  function hex(u) { return Array.prototype.map.call(u, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function unhex(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function show(kind, html) { out.className = 'vres ' + kind; out.innerHTML = html; }
  function keystream(id, n) {
    var blocks = [], i = 0, need = Math.ceil(n / 32);
    function next() { return sha('alm-key|' + id + '|' + (i++)).then(function (b) { blocks.push(b); return blocks.length < need ? next() : blocks; }); }
    return next().then(function (bs) { var k = new Uint8Array(need * 32); bs.forEach(function (b, j) { k.set(b, j * 32); }); return k; });
  }
  var index = null;
  function load() { return index ? Promise.resolve(index) : fetch(base, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { index = j; return j; }); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var id = (form.querySelector('input').value || '').replace(/\s+/g, '').toUpperCase();
    if (!id) return;
    show('busy', '…');
    Promise.all([load(), sha('alm-lookup|' + id)]).then(function (r) {
      var rec = r[0][hex(r[1])];
      if (!rec) { show('no', esc(form.getAttribute('data-notfound'))); return; }
      var data = unhex(rec);
      return keystream(id, data.length).then(function (k) {
        var plain = new Uint8Array(data.length);
        for (var i = 0; i < data.length; i++) plain[i] = data[i] ^ k[i];
        var o = JSON.parse(new TextDecoder().decode(plain));
        var lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
        var prog = (o.p && typeof o.p === 'object') ? (o.p[lang] || o.p.en) : o.p;
        show('ok', '<b>' + esc(form.getAttribute('data-found')) + '</b><dl>' +
          '<dt>' + esc(form.getAttribute('data-l-name')) + '</dt><dd>' + esc(o.n) + '</dd>' +
          '<dt>' + esc(form.getAttribute('data-l-prog')) + '</dt><dd>' + esc(prog) + '</dd>' +
          '<dt>' + esc(form.getAttribute('data-l-date')) + '</dt><dd dir="ltr">' + esc(o.d) + '</dd>' +
          (o.h ? '<dt>' + esc(form.getAttribute('data-l-hours')) + '</dt><dd>' + esc(o.h) + '</dd>' : '') + '</dl>');
      });
    }).catch(function () { show('no', esc(form.getAttribute('data-error'))); });
  });
})();
