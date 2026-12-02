/* Alalamia — Find Your Path (client-side, no backend) */
(function () {
  var form = document.getElementById('sfForm');
  if (!form || !window.__PATHS__) return;
  var paths = window.__PATHS__, S = window.__PSTR__ || {};
  var result = document.getElementById('sfResult');
  var stepQ = form.querySelector('.sf-step');
  var prog = document.getElementById('sfProg');
  // two dots: choose → result
  for (var i = 0; i < 2; i++) prog.appendChild(document.createElement('span'));
  var dots = [].slice.call(prog.children);
  dots[0].className = 'active';

  function show(idx) {
    var p = paths[idx];
    var steps = (p.steps || []).map(function (s, i) { return '<li>' + s + '</li>'; }).join('');
    result.innerHTML =
      '<div class="sf-res-head"><span class="eyebrow center"><span class="dot" style="width:8px;height:8px;border-radius:50%;background:var(--sun);display:inline-block"></span> ' + (S.recTitle || 'Your recommended path') + '</span>' +
      '<h2 style="margin-top:12px">' + p.goal + '</h2><p>' + (p.forWho || '') + '</p></div>' +
      '<div class="path" style="max-width:560px;margin:0 auto 22px"><div class="pl-goal">' + (S.stepsH || 'The steps') + '</div><ol>' + steps + '</ol>' +
      '<div class="pl-out"><svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 6"/></svg><span><b>' + (S.outH || 'Where it leads') + ':</b> ' + (p.outcome || '') + '</span></div></div>' +
      '<div class="sf-cta"><a class="btn btn-gold" href="' + (S.pre || '') + 'contact.html">' + (S.talk || 'Talk to an advisor') + ' <span class="arr">' + (S.arrow || '→') + '</span></a>' +
      '<a class="btn btn-outline" href="' + (S.pre || '') + 'courses.html">' + (S.browse || 'Browse courses') + '</a>' +
      '<div><button type="button" class="sf-restart" id="sfRestart">' + (S.restart || 'Start over') + '</button></div></div>';
    stepQ.classList.remove('on');
    result.classList.add('on');
    dots[0].className = 'done'; dots[1].className = 'active';
    window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
    document.getElementById('sfRestart').addEventListener('click', restart);
  }
  function restart() {
    result.classList.remove('on'); stepQ.classList.add('on');
    form.querySelectorAll('input').forEach(function (x) { x.checked = false; });
    form.querySelectorAll('.sf-opt.sel').forEach(function (o) { o.classList.remove('sel'); });
    dots[0].className = 'active'; dots[1].className = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  form.querySelectorAll('.sf-opt').forEach(function (opt) {
    opt.addEventListener('click', function (e) {
      e.preventDefault();
      form.querySelectorAll('.sf-opt').forEach(function (o) { o.classList.remove('sel'); });
      opt.classList.add('sel');
      opt.querySelector('input').checked = true;
      setTimeout(function () { show(parseInt(opt.getAttribute('data-goal'), 10)); }, 200);
    });
  });
})();
