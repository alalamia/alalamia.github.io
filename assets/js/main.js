/* Alalamia — site behavior (v2) */
(function () {
  // Keep Firebase preview subdomains (staging) out of search results.
  // Never fires on the real domain, so no launch-day cleanup is needed.
  if (/\.web\.app$|\.firebaseapp\.com$/.test(location.hostname)) {
    var _m = document.createElement('meta');
    _m.name = 'robots';
    _m.content = 'noindex, nofollow';
    document.head.appendChild(_m);
  }

  var rtl = document.documentElement.dir === 'rtl';

  // Site and language roots, derived from this script's own path, so links
  // built in JS work from pages in sub-folders (course/, certification/, ...).
  var selfSrc = (document.querySelector('script[src*="assets/js/main.js"]') || { getAttribute: function () { return ''; } }).getAttribute('src') || '';
  var siteRoot = selfSrc.replace(/assets\/js\/main\.js.*$/, '');
  var langRoot = siteRoot + (rtl ? 'ar/' : '');
  var assetV = (selfSrc.match(/\?v=([^&]+)/) || [])[1] || '';

  // ── Mobile nav ──
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      document.body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', document.body.classList.contains('nav-open'));
    });
    document.querySelectorAll('nav.main a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
    });
  }

  // ── Scroll progress + back-to-top ──
  var bar = document.querySelector('.scrollbar');
  var totop = document.querySelector('.totop');
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1);
    if (bar) bar.style.width = (p * 100) + '%';
    if (totop) totop.classList.toggle('show', h.scrollTop > 600);
    document.body.classList.toggle('scrolled', h.scrollTop > 40);
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (totop) totop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // ── Reveal on scroll + counters ──
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });

    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, target = parseFloat(el.getAttribute('data-count'));
        var suffix = el.getAttribute('data-suffix') || '', t0 = null;
        function tick(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1500, 1);
          var v = target * (1 - Math.pow(1 - p, 3));
          el.textContent = (target % 1 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US')) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });
  } else {
    document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
  }

  // ── FAQ accordion ──
  document.querySelectorAll('.qa button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var qa = btn.closest('.qa');
      var body = qa.querySelector('.qa-body');
      var open = qa.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      body.style.maxHeight = open ? body.scrollHeight + 'px' : '';
    });
  });

  // ── Tabs ──
  document.querySelectorAll('.tabs').forEach(function (tabs) {
    var group = tabs.getAttribute('data-tabs');
    tabs.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        document.querySelectorAll('.tabpane[data-group="' + group + '"]').forEach(function (p) {
          p.classList.toggle('on', p.getAttribute('data-pane') === b.getAttribute('data-target'));
        });
      });
    });
  });

  // ── Program sticky sub-nav highlight ──
  var psubLinks = document.querySelectorAll('.psub a');
  if (psubLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    psubLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          psubLinks.forEach(function (a) { a.classList.remove('now'); });
          if (map[e.target.id]) map[e.target.id].classList.add('now');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { if (map[s.id]) sio.observe(s); });
  }

  // ── Course catalogue: filter + detail modal ──
  var courseData = window.__COURSES__ || null;
  var chips = document.querySelectorAll('.filters .chip');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      var f = chip.getAttribute('data-filter');
      document.querySelectorAll('.course').forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-track') === f;
        card.style.display = show ? '' : 'none';
      });
    });
  });

  var modalWrap = document.querySelector('.modal-wrap');
  function openModal(html) {
    if (!modalWrap) return;
    modalWrap.querySelector('.modal').innerHTML = html;
    modalWrap.classList.add('open');
    document.body.classList.add('no-scroll');
    var c = modalWrap.querySelector('.m-close'); if (c) c.focus();
  }
  function closeModal() { if (modalWrap) { modalWrap.classList.remove('open'); document.body.classList.remove('no-scroll'); } }
  if (modalWrap) {
    modalWrap.addEventListener('click', function (e) {
      if (e.target.classList.contains('modal-bg') || e.target.closest('.m-close')) closeModal();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }
  document.querySelectorAll('.course[data-course]').forEach(function (card) {
    card.setAttribute('tabindex', '0');
    card.addEventListener('click', function () {
      var id = card.getAttribute('data-course');
      if (courseData && courseData[id]) openModal(courseData[id]);
    });
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter') card.click(); });
  });

  // ── Search overlay ──
  var searchTrigger = document.querySelector('.hsearch');
  var overlay = document.querySelector('.search-overlay');
  if (searchTrigger && overlay) {
    var input = overlay.querySelector('input');
    var res = overlay.querySelector('.sres');
    var idx = window.__SEARCH__ || [];
    // The full course catalogue index is large, so it loads on first open.
    var catalogState = 0; // 0 = not requested, 1 = loading, 2 = ready
    function loadCatalog() {
      if (catalogState) return;
      catalogState = 1;
      var s = document.createElement('script');
      s.src = siteRoot + 'assets/js/catalog-index-' + (rtl ? 'ar' : 'en') + '.js' + (assetV ? '?v=' + assetV : '');
      s.onload = function () { idx = idx.concat(window.__CATALOG__ || []); catalogState = 2; render(input.value); };
      s.onerror = function () { catalogState = 2; };
      document.head.appendChild(s);
    }
    function openSearch() { overlay.classList.add('open'); document.body.classList.add('no-scroll'); setTimeout(function () { input.focus(); }, 50); loadCatalog(); render(''); }
    function closeSearch() { overlay.classList.remove('open'); document.body.classList.remove('no-scroll'); input.value = ''; }
    function render(q) {
      q = q.trim().toLowerCase();
      var words = q.split(/\s+/).filter(Boolean);
      var items;
      if (!words.length) items = idx.slice(0, 6);
      else {
        // every word must match; titles that match rank above body matches
        items = [];
        idx.forEach(function (it) {
          var title = (it.t || '').toLowerCase();
          var hay = title + ' ' + (it.d || '').toLowerCase() + ' ' + (it.k || '').toLowerCase();
          for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return;
          var score = title.indexOf(q) === 0 ? 0 : title.indexOf(q) > -1 ? 1 : words.every(function (w) { return title.indexOf(w) > -1; }) ? 2 : 3;
          items.push({ it: it, s: score });
        });
        items.sort(function (a, b) { return a.s - b.s; });
        items = items.map(function (x) { return x.it; });
      }
      res.innerHTML = items.length ? items.slice(0, 12).map(function (it) {
        return '<a href="' + langRoot + it.u + '"><span class="tag">' + it.c + '</span><b>' + it.t + '</b><span>' + it.d + '</span></a>';
      }).join('') : '<a class="noh"><b>' + (rtl ? 'لا نتائج' : 'No results') + '</b><span>' + (rtl ? 'جرّب كلمة أخرى' : 'Try another word') + '</span></a>';
    }
    searchTrigger.addEventListener('click', openSearch);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
    input.addEventListener('input', function () { render(input.value); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openSearch(); }
      if (e.key === 'Escape') closeSearch();
    });
  }

  // ── Contact form: AJAX submit when an endpoint is configured ──
  // To activate real delivery: put your Formspree URL in the form's
  // data-endpoint="" attribute (in contact.html + ar/contact.html).
  // Until then the form keeps its mailto: action as a no-JS fallback.
  var cform = document.querySelector('form.contact-form');
  // Arriving from a course or certification page: start the message for them.
  if (cform) {
    var about = new URLSearchParams(location.search).get('about');
    var msg = cform.querySelector('#message');
    if (about && msg && !msg.value) {
      about = about.slice(0, 160);
      msg.value = (rtl ? 'أودّ معرفة المزيد عن: ' : "I'd like to know more about: ") + about + '\n';
    }
  }
  if (cform) {
    var endpoint = (cform.getAttribute('data-endpoint') || '').trim();
    var status = cform.querySelector('.form-status');
    function setStatus(kind, msg) {
      if (!status) return;
      status.className = 'form-status ' + kind;
      status.textContent = msg;
      status.style.display = 'block';
    }
    if (endpoint) {
      cform.setAttribute('action', endpoint);
      cform.setAttribute('method', 'POST');
      cform.addEventListener('submit', function (e) {
        // honeypot: if the hidden field is filled, silently drop (bot)
        var hp = cform.querySelector('input[name="_gotcha"]');
        if (hp && hp.value) { e.preventDefault(); return; }
        e.preventDefault();
        var btn = cform.querySelector('button[type="submit"]');
        var label = btn ? btn.innerHTML : '';
        if (btn) { btn.disabled = true; btn.innerHTML = rtl ? 'جارٍ الإرسال…' : 'Sending…'; }
        fetch(endpoint, { method: 'POST', body: new FormData(cform), headers: { 'Accept': 'application/json' } })
          .then(function (r) {
            if (r.ok) {
              cform.reset();
              setStatus('ok', rtl ? 'شكراً لك — وصلتنا رسالتك، وسنعاود التواصل خلال يوم عمل.' : 'Thank you — your message has reached us. We’ll reply within one business day.');
            } else { throw new Error('bad'); }
          })
          .catch(function () {
            setStatus('err', rtl ? 'تعذّر الإرسال. راسلنا مباشرةً على info@alalamia-sy.com أو عبر واتساب.' : 'Something went wrong. Please email info@alalamia-sy.com or reach us on WhatsApp.');
          })
          .finally(function () { if (btn) { btn.disabled = false; btn.innerHTML = label; } });
      });
    }
  }

  // ── WhatsApp-first forms: no backend needed. The form's fields become a
  // ready-written WhatsApp message; email (the mailto action) stays as the
  // no-JS fallback and as a link in the status line.
  // Arriving from a certification page: fill in the exam they want to book.
  (function () {
    var ex = new URLSearchParams(location.search).get('exam');
    var fld = ex && document.querySelector('form[data-wa] [name="exam"]');
    if (fld && !fld.value) fld.value = ex.slice(0, 160);
  })();
  document.querySelectorAll('form[data-wa]').forEach(function (f) {
    if ((f.getAttribute('data-endpoint') || '').trim()) return; // a real endpoint is configured
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var hp = f.querySelector('input[name="_gotcha"]');
      if (hp && hp.value) return;
      var lines = [f.getAttribute('data-title') || (rtl ? 'رسالة من موقع العالمية' : 'Message from the Alalamia website')];
      f.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (el.name === '_gotcha' || el.type === 'submit' || !el.value) return;
        var lab = f.querySelector('label[for="' + el.id + '"]');
        lines.push((lab ? lab.textContent.trim() : el.name) + ': ' + el.value.trim());
      });
      var text = lines.join('\n');
      // The 'Send via Telegram' button (data-via="tg") opens the same number on Telegram instead.
      var tg = !!(e.submitter && e.submitter.getAttribute('data-via') === 'tg');
      var app = tg ? (rtl ? 'تيليغرام' : 'Telegram') : (rtl ? 'واتساب' : 'WhatsApp');
      var url = (tg ? 'https://t.me/' + (f.getAttribute('data-tg') || 'alalamiasy') : 'https://wa.me/' + f.getAttribute('data-wa')) + '?text=' + encodeURIComponent(text);
      var mail = 'mailto:info@alalamia-sy.com?subject=' + encodeURIComponent(lines[0]) + '&body=' + encodeURIComponent(text);
      var st = f.querySelector('.form-status');
      if (st) {
        st.className = 'form-status ok';
        st.innerHTML = (rtl ? 'فتحنا ' + app + ' ورسالتك جاهزة: اضغط «إرسال» هناك. لم يُفتح؟ ' : app + ' is opening with your message ready: press Send there. Did not open? ') +
          '<a href="' + url + '" target="_blank" rel="noopener">' + (rtl ? 'افتح ' + app : 'Open ' + app) + '</a> · <a href="' + mail + '">' + (rtl ? 'أرسل بالبريد الإلكتروني بدلاً من ذلك' : 'Send by email instead') + '</a>';
        st.style.display = 'block';
      }
      var w = window.open(url, '_blank');
      if (w) { try { w.opener = null; } catch (x) {} } else { location.href = url; }
    });
  });

  // ── Home carousel arrows ──
  document.querySelectorAll('.hx-car-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var car = b.closest('section').querySelector('.hx-car'); if (!car) return;
      var step = (car.querySelector('.hx-slide') || car).getBoundingClientRect().width + 18;
      car.scrollBy({ left: (+b.getAttribute('data-dir')) * step * (rtl ? -1 : 1), behavior: 'smooth' });
    });
  });

  // ── Year ──
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
