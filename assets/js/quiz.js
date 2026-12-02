/* Alalamia readiness checks and the English placement test: rendered and scored in the browser; nothing is sent anywhere.
   Optional extras in window.__QUIZ__: ui.progress (an "answered n of N" line) and lead (after the result, buttons that open
   WhatsApp or Telegram on Alalamia's number with the result written in; the visitor decides whether to send it). */
(function () {
  var Q = window.__QUIZ__, root = document.getElementById('quiz');
  if (!Q || !root) return;
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function progress() {
    var p = root.querySelector('.qz-progress'); if (!p) return;
    var n = root.querySelectorAll('.qz-q input:checked').length;
    p.textContent = Q.ui.progress + ': ' + n + ' / ' + Q.questions.length;
  }
  function render() {
    var h = '<ol class="qz-list">';
    Q.questions.forEach(function (q, i) {
      h += '<li class="qz-q"><p class="qz-text">' + esc(q.q) + '</p>' + (q.s ? '<p class="qz-sent" dir="ltr" lang="en">' + esc(q.s) + '</p>' : '') + '<div class="qz-opts">';
      q.o.forEach(function (o, j) {
        h += '<label class="qz-opt"><input type="radio" name="q' + i + '" value="' + j + '"><span dir="auto">' + esc(o) + '</span></label>';
      });
      h += '</div><p class="qz-explain" hidden></p></li>';
    });
    h += '</ol>' + (Q.ui.progress ? '<p class="qz-progress" aria-live="polite"></p>' : '') +
      '<p class="qz-need" role="alert" hidden>' + esc(Q.ui.need) + '</p><div class="qz-actions"><button class="btn btn-gold" type="button" id="qz-go">' + esc(Q.ui.submit) + '</button></div><div class="qz-result" hidden></div>';
    root.innerHTML = h;
    progress();
    document.getElementById('qz-go').addEventListener('click', score);
  }
  function score() {
    var ans = [], first = null;
    Q.questions.forEach(function (q, i) {
      var c = root.querySelector('input[name="q' + i + '"]:checked');
      if (!c) { var li = root.querySelectorAll('.qz-q')[i]; li.classList.add('miss'); if (!first) first = li; }
      ans.push(c ? +c.value : -1);
    });
    var need = root.querySelector('.qz-need');
    if (first) { need.hidden = false; first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    need.hidden = true;
    var s = 0;
    Q.questions.forEach(function (q, i) {
      var li = root.querySelectorAll('.qz-q')[i], ok = ans[i] === q.a;
      if (ok) s++;
      li.classList.add(ok ? 'right' : 'wrong');
      li.querySelectorAll('input').forEach(function (x) { x.disabled = true; });
      var ex = li.querySelector('.qz-explain');
      ex.innerHTML = (ok ? '' : '<b>' + esc(Q.ui.answer) + ':</b> <span dir="auto">' + esc(q.o[q.a]) + '</span>. ') + esc(q.e);
      ex.hidden = false;
    });
    var band = Q.bands.filter(function (b) { return s >= b.min && s <= b.max; })[0] || Q.bands[Q.bands.length - 1];
    var r = root.querySelector('.qz-result');
    var links = band.courses.map(function (c) { return '<li><a href="' + c.u + '">' + esc(c.t) + '</a></li>'; }).join('');
    var lead = '';
    if (Q.lead) {
      var msg = Q.lead.text.replace('{score}', s).replace('{total}', Q.questions.length).replace('{level}', band.label);
      var t = encodeURIComponent(msg);
      lead = '<div class="qz-lead"><p><b>' + esc(Q.lead.h) + '</b></p><div class="qz-lead-btns">' +
        '<a class="btn btn-gold" target="_blank" rel="noopener" href="https://wa.me/' + Q.lead.wa + '?text=' + t + '">' + esc(Q.lead.wa_btn) + '</a>' +
        '<a class="btn btn-outline" target="_blank" rel="noopener" href="https://t.me/' + (Q.lead.tg || 'alalamiasy') + '?text=' + t + '">' + esc(Q.lead.tg_btn) + '</a></div></div>';
    }
    r.innerHTML = '<p class="qz-score">' + esc(Q.ui.score) + ': <b>' + s + '</b> ' + esc(Q.ui.of) + ' ' + Q.questions.length + '</p><h3>' + esc(band.label) + '</h3><p>' + esc(band.advice) + '</p>' +
      (links ? '<p><b>' + esc(Q.ui.next) + '</b></p><ul>' + links + '</ul>' : '') + lead + '<button class="btn btn-outline" type="button" id="qz-again">' + esc(Q.ui.retry) + '</button>';
    r.hidden = false;
    document.getElementById('qz-go').hidden = true;
    var pr = root.querySelector('.qz-progress'); if (pr) pr.hidden = true;
    document.getElementById('qz-again').addEventListener('click', function () { render(); root.scrollIntoView({ behavior: 'smooth' }); });
    r.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  root.addEventListener('change', function (e) {
    var li = e.target.closest && e.target.closest('.qz-q'); if (li) li.classList.remove('miss');
    progress();
  });
  render();
})();
