/* Мебель Фламинго: общий скрипт всех страниц.
   Шапка после первого экрана, проявление блоков при прокрутке (как у Terrena),
   видео ниже первого экрана грузятся, когда до них докрутили, галерея модели.
   Остров, слова и акция работают только там, где эти блоки есть. */
(function () {
  var d = document, H = d.documentElement, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vh = innerHeight, raf = 0;
  function $(s) { return d.querySelector(s); }
  function $$(s, el) { return [].slice.call((el || d).querySelectorAll(s)); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eo(p) { return 1 - Math.pow(1 - p, 3); }

  // слова для проявления текста
  $$('[data-words]').forEach(function (el) {
    var parts = el.textContent.trim().split(/ +/);
    el.textContent = '';
    parts.forEach(function (w, i) {
      var s = d.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s);
      if (i < parts.length - 1) el.appendChild(d.createTextNode(' '));
    });
  });

  // видео ниже первого экрана: адрес лежит в data-src, грузим за 600 px до появления.
  // При «уменьшить движение» видео не грузим, остается картинка-заставка.
  var lazy = $$('video[data-src]');
  function load(v) {
    v.src = v.getAttribute('data-src'); v.removeAttribute('data-src');
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  if (!rm && lazy.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } });
      }, { rootMargin: '600px 0px' });
      lazy.forEach(function (v) { io.observe(v); });
    } else lazy.forEach(load);
  }

  // видео первого экрана: при «уменьшить движение» стоит на заставке
  var heroV = $('header.outer video[autoplay]');
  if (rm && heroV) { heroV.removeAttribute('autoplay'); heroV.pause(); }

  // ленты карточек на телефоне и планшете: под лентой полоска, сколько пролистано (подсказка, что ленту можно листать)
  $$('.more-grid, .models').forEach(function (rail) {
    var line = d.createElement('div'), fill = d.createElement('i');
    line.className = 'rail-bar'; line.setAttribute('aria-hidden', 'true'); line.appendChild(fill);
    rail.parentNode.insertBefore(line, rail.nextSibling);
    function upd() {
      var max = rail.scrollWidth - rail.clientWidth, on = getComputedStyle(rail).overflowX === 'auto' && max > 2;
      line.hidden = !on;
      if (!on) return;
      var part = rail.clientWidth / rail.scrollWidth;
      fill.style.width = (part * 100).toFixed(1) + '%';
      fill.style.transform = 'translateX(' + (rail.scrollLeft / max * (1 / part - 1) * 100).toFixed(1) + '%)';
    }
    rail.addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd); upd();
  });

  // галерея модели: миниатюра меняет главное фото
  var galImg = d.getElementById('gal-img'), th = $$('.gal-th button');
  th.forEach(function (b) {
    b.addEventListener('click', function () {
      galImg.src = b.getAttribute('data-src'); galImg.alt = b.getAttribute('data-alt');
      th.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    });
  });

  var bar = $('.bar'), hero = $('header.outer');
  var stage = $('.isl-stage');
  var para = $('.isl-txt'), pw = para ? $$('.w', para) : [];
  var cta = $('.cta-p .ttl'), cw = cta ? $$('.w', cta) : [];
  var rv = $$('[data-r]');

  if (!rm) {
    H.classList.add('mo');
    // мелкие частицы вокруг острова
    var box = $('.pts'), cols = ['#F0D394', '#FFFFFF', '#F6C6D6', '#E9C27F'], seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var k = 0; box && k < 30; k++) {
      var p = d.createElement('i'), s = 2 + rnd() * 4;
      p.style.cssText = '--x:' + (18 + rnd() * 64) + '%;--y:' + (22 + rnd() * 62) + '%;--s:' + s.toFixed(1) + 'px;--c:' + cols[k % 4] +
        ';--o:' + (.45 + rnd() * .5).toFixed(2) + ';--t:' + (7 + rnd() * 7).toFixed(1) + 's;--d:-' + (rnd() * 12).toFixed(1) + 's';
      box.appendChild(p);
    }
  }

  function tick() {
    raf = 0;
    // на главной шапка выезжает после первого экрана, на остальных страницах стоит всегда
    if (bar && hero) bar.classList.toggle('show', bar.classList.contains('open') || hero.getBoundingClientRect().bottom < 40);

    if (rm) return;

    // остров растет при подходе
    if (stage) {
      var st = stage.getBoundingClientRect();
      stage.style.setProperty('--ip', eo(cl((vh - st.top) / (vh * .85))).toFixed(3));
    }
    if (para) {
      var f = cl((vh * .92 - para.getBoundingClientRect().top) / (vh * .5));
      pw.forEach(function (w, i) { w.classList.toggle('on', i / pw.length < f); });
    }
    if (cta) {
      var g = cl((vh * .95 - cta.getBoundingClientRect().top) / (vh * .35));
      cw.forEach(function (w, i) { w.classList.toggle('on', i / cw.length < g); });
    }

    // проявление из размытия
    rv.forEach(function (el) {
      if (!el.offsetParent) return;
      var top = el.getBoundingClientRect().top, q = eo(cl((vh - top) / (vh * .3) - (+el.dataset.r || 0)));
      if (q === el._q) return; el._q = q;
      if (q >= 1) { el.style.opacity = el.style.filter = el.style.transform = ''; return; }
      el.style.opacity = q.toFixed(3);
      el.style.filter = 'blur(' + ((1 - q) * 12).toFixed(1) + 'px)';
      el.style.transform = 'translateY(' + ((1 - q) * (el.tagName === 'B' ? 60 : 28)).toFixed(1) + 'px)';
    });
  }
  // меню на планшете и телефоне: кнопка в шапке, на главной еще кнопка на первом экране
  var tgs = $$('[aria-controls="bar-menu"]'), opener = null;
  function setMenu(open, from) {
    if (!bar) return;
    bar.classList.toggle('open', open);
    tgs.forEach(function (b) {
      b.setAttribute('aria-expanded', open);
      b.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    if (open) {
      opener = from || null;
      bar.classList.add('show');
      if (from && !bar.contains(from)) { var a = $('.bar-menu a'); if (a) a.focus({ preventScroll: true }); }
    } else if (opener) { opener.focus({ preventScroll: true }); opener = null; }
    tick();
  }
  tgs.forEach(function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!bar.classList.contains('open'), b); });
  });
  if (bar) {
    $$('.bar-menu a').forEach(function (a) { a.addEventListener('click', function () { opener = null; setMenu(false); }); });
    d.addEventListener('click', function (e) { if (bar.classList.contains('open') && !bar.contains(e.target)) { opener = null; setMenu(false); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) setMenu(false); });
    var wide = matchMedia('(min-width: 1024px)'), onWide = function () { if (wide.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide); else wide.addListener(onWide);
  }

  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener('resize', function () { vh = innerHeight; tick(); });
  tick();
})();
