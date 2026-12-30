/* متجر مصنع أولاد عبدالرازق — سكربت واحد خفيف */
(function () {
  var WA = '201014865447';
  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
  var DEFAULT_MSG = 'السلام عليكم، عايز أستفسر عن أثاث بيتنفذ على المقاس.';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg || DEFAULT_MSG); }
  function nf(n) { return Number(n).toLocaleString('en-US'); }

  /* ---- روابط الواتساب ---- */
  function initLinks() {
    $$('[data-wa]').forEach(function (a) {
      var m = a.getAttribute('data-wa');
      a.setAttribute('href', waLink(m));
      a.setAttribute('rel', 'noopener');
    });
  }

  /* ---- الأسعار: نفس قاعدة «يبدأ من» + تعديلات الأسعار المحفوظة ---- */
  function priceOf(base, unit, m) {
    if (base === null || base === undefined || base === '') return { t: 'السعر حسب المقاس', na: true };
    if (typeof m !== 'number' || !isFinite(m) || m <= 0) m = 1;
    var v = Math.round((base * m) / 100) * 100;
    return { t: 'يبدأ من ' + nf(v) + ' جنيه' + (unit === 'm' ? ' للمتر' : ''), na: false };
  }

  function initPrices() {
    var S = null;
    Promise.all([
      fetch('/data/settings.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      fetch('/data/models.json', { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (res) {
      S = res[0]; var M = res[1];
      if (!M) return;
      var mult = (S && S.multipliers) || {};
      var cats = {};
      (M.categories || []).forEach(function (c) { cats[c.id] = c; });
      $$('[data-price]').forEach(function (el) {
        var c = cats[el.getAttribute('data-price')];
        if (!c) return;
        var p = priceOf(c.base, c.unit, Number(mult[c.id]) || 1);
        el.textContent = p.t;
        if (p.na) el.className = el.className.replace(/\s*na\b/, '') + ' na';
      });
      if (S && S.phone) $$('[data-phone]').forEach(function (e) { e.textContent = S.phone; });
      if (S && S.hours) $$('[data-hours]').forEach(function (e) { e.textContent = S.hours; });
    }).catch(function () {});
  }

  /* ---- صندوق الصور الكبير ---- */
  var LB = (function () {
    var el, img, cntEl, waEl, list = [], i = 0, msg = DEFAULT_MSG, built = false, sx = 0, sy = 0;

    function build() {
      if (built) return;
      built = true;
      el = document.createElement('div');
      el.className = 'lb';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-label', 'صورة من الشغل');
      el.innerHTML =
        '<div class="lb-top"><button class="icbtn" data-x="close" aria-label="اقفل">✕</button>' +
        '<span class="cnt"></span><span style="width:48px"></span></div>' +
        '<div class="lb-mid"><button class="icbtn lb-nav p" data-x="prev" aria-label="اللي قبله">‹</button>' +
        '<img alt="صورة من شغل المصنع"><button class="icbtn lb-nav n" data-x="next" aria-label="اللي بعده">›</button></div>';
      document.body.appendChild(el);
      img = $('img', el); cntEl = $('.cnt', el);
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]');
        if (b) {
          var x = b.getAttribute('data-x');
          if (x === 'close') close();
          if (x === 'next') go(i + 1);
          if (x === 'prev') go(i - 1);
          return;
        }
        if (e.target === el) close();
      });
      el.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
      el.addEventListener('touchend', function (e) {
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(i + (dx > 0 ? 1 : -1));
      }, { passive: true });
      document.addEventListener('keydown', function (e) {
        if (!el.classList.contains('on')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') go(i + 1);
        if (e.key === 'ArrowRight') go(i - 1);
      });
    }

    function show() {
      var it = list[i];
      if (!it) return;
      img.src = it.full;
      img.alt = it.alt || 'صورة من شغل المصنع';
      cntEl.textContent = (i + 1) + ' / ' + list.length;
      var pv = $('.lb-nav.p', el), nx = $('.lb-nav.n', el);
      if (pv) pv.style.display = i > 0 ? 'grid' : 'none';
      if (nx) nx.style.display = i < list.length - 1 ? 'grid' : 'none';
      var n1 = list[i + 1], n0 = list[i - 1];
      [n1, n0].forEach(function (o) { if (o) { var p = new Image(); p.src = o.full; } });
    }
    function go(n) {
      if (n < 0 || n >= list.length) return;
      i = n; show();
    }
    function close() {
      el.classList.remove('on');
      document.body.style.overflow = '';
      img.removeAttribute('src');
    }
    function open(l, n, m) {
      build();
      list = l; i = n || 0; msg = m || DEFAULT_MSG;
      el.classList.add('on');
      document.body.style.overflow = 'hidden';
      show();
    }
    return { open: open, close: close };
  })();

  /* ---- أسعار الموديلات تحت صور القسم ---- */
  function renderModelPrices(cat) {
    var sec = $('#mprices'), list = $('#mlist'), cnt = $('#mcnt');
    if (!sec || !list) return;
    Promise.all([
      fetch('/data/models.json', { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }),
      fetch('/data/settings.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (res) {
      var M = res[0], S = res[1];
      if (!M) return;
      var mult = (S && S.multipliers) || {};
      var ms = (M.models || []).filter(function (x) { return x.cat === cat; });
      if (!ms.length) return;
      var frag = document.createDocumentFragment();
      ms.forEach(function (x) {
        var li = document.createElement('li');
        var nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = x.name || x.id;
        var pr = document.createElement('span'); pr.className = 'pr';
        var p = priceOf(x.base, x.unit, Number(mult[cat]) || 1);
        pr.textContent = p.t;
        if (p.na) pr.className += ' na';
        li.appendChild(nm); li.appendChild(pr); frag.appendChild(li);
      });
      list.appendChild(frag);
      if (cnt) cnt.textContent = ms.length + ' موديل';
      sec.style.display = 'block';
    }).catch(function () {});
  }

  /* ---- معرض القسم ---- */
  function initGallery() {
    var grid = $('#gal');
    if (!grid) return;
    var cat = new URLSearchParams(location.search).get('c') || 'bedrooms';
    var PAGE = 12, items = [], shown = 0, base = '', short = '';
    var more = $('#more'), cnt = $('#cnt'), err = $('#galerr'), sent = $('#galend');

    function tile(it, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile';
      b.setAttribute('data-i', idx);
      b.setAttribute('aria-label', 'افتح الصورة ' + (idx + 1));
      var im = document.createElement('img');
      im.src = base + '/thumbs/' + it + '.webp';
      im.alt = (short || 'شغل المصنع') + ' — صورة ' + (idx + 1);
      im.loading = idx < 4 ? 'eager' : 'lazy';
      im.decoding = 'async';
      im.width = 420; im.height = 420;
      b.appendChild(im);
      return b;
    }

    function paint() {
      var end = Math.min(shown + PAGE, items.length);
      var frag = document.createDocumentFragment();
      for (var k = shown; k < end; k++) frag.appendChild(tile(items[k], k));
      grid.appendChild(frag);
      shown = end;
      if (cnt) cnt.textContent = shown + ' من ' + items.length + ' صورة';
      if (more) more.style.display = 'none';
      if (sent) sent.style.display = shown < items.length ? 'block' : 'none';
      if (shown < items.length) requestAnimationFrame(maybeMore);
    }

    function maybeMore() {
      if (!sent || shown >= items.length) return;
      if (sent.getBoundingClientRect().top < innerHeight + 400) paint();
    }

    function auto() {
      if (!sent) return;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) maybeMore();
        }, { rootMargin: '400px 0px' }).observe(sent);
      } else {
        addEventListener('scroll', maybeMore, { passive: true });
        addEventListener('resize', maybeMore, { passive: true });
      }
      maybeMore();
    }

    function listForLb() {
      return items.map(function (n) { return { full: base + '/full/' + n + '.webp', thumb: base + '/thumbs/' + n + '.webp', alt: short }; });
    }

    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.tile');
      if (!b) return;
      var idx = Number(b.getAttribute('data-i')) || 0;
      LB.open(listForLb(), idx, 'السلام عليكم، عايز أعرف سعر شغل زي اللي في صورة ' + (short || 'من شغلكم') + '.');
    });
    if (more) more.addEventListener('click', paint);

    fetch('/data/pics/' + cat + '.json?v=p5', { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('nf'); return r.json(); })
      .then(function (d) {
        base = d.base; short = d.short || '';
        var t = $('#ctitle'), bl = $('#cblurb'), pr = $('#cprice');
        if (t) t.textContent = d.title || short || 'صور الشغل';
        if (bl) bl.textContent = d.blurb || '';
        if (pr) {
          pr.textContent = 'السعر حسب المقاس';
          fetch('/data/models.json', { cache: 'force-cache' }).then(function (r) { return r.json(); }).then(function (m) {
            var c = (m.categories || []).filter(function (x) { return x.id === cat; })[0];
            if (c && c.base != null) pr.textContent = 'يبدأ من ' + Number(c.base).toLocaleString('en-US') + ' جنيه' + (c.unit === 'm' ? ' للمتر' : '');
          }).catch(function () {});
        }
        document.title = (d.title || 'صور الشغل') + ' — مصنع أولاد عبدالرازق';
        items = [];
        (d.groups || []).forEach(function (g) {
          (g.items || []).forEach(function (n) { if (items.indexOf(n) < 0) items.push(n); });
        });
        $$('.tile.sk', grid).forEach(function (s) { s.remove(); });
        if (!items.length) throw new Error('empty');
        paint();
        auto();
        renderModelPrices(cat);
      })
      .catch(function () {
        $$('.tile.sk', grid).forEach(function (s) { s.remove(); });
        if (err) err.style.display = 'block';
      });
  }

  /* ---- حيطة صور «شغلنا» ---- */
  function initWall() {
    var wall = $('#wall');
    if (!wall) return;
    var PAGE = 24, items = [], shown = 0, sent = $('#wallend'), more = $('#wallmore');
    function paint() {
      var end = Math.min(shown + PAGE, items.length);
      var frag = document.createDocumentFragment();
      for (var k = shown; k < end; k++) {
        var im = document.createElement('img');
        im.src = items[k].thumb;
        im.alt = 'شغل من المصنع — صورة ' + (k + 1);
        im.loading = k < 6 ? 'eager' : 'lazy';
        im.decoding = 'async';
        im.width = 300; im.height = 300;
        im.setAttribute('data-i', k);
        frag.appendChild(im);
      }
      wall.appendChild(frag);
      shown = end;
      if (more) more.style.display = 'none';
      if (sent) sent.style.display = shown < items.length ? 'block' : 'none';
      if (shown < items.length) requestAnimationFrame(maybeMore);
    }
    function maybeMore() {
      if (!sent || shown >= items.length) return;
      if (sent.getBoundingClientRect().top < innerHeight + 400) paint();
    }
    function auto() {
      if (!sent) return;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) maybeMore();
        }, { rootMargin: '400px 0px' }).observe(sent);
      } else {
        addEventListener('scroll', maybeMore, { passive: true });
        addEventListener('resize', maybeMore, { passive: true });
      }
      maybeMore();
    }
    wall.addEventListener('click', function (e) {
      var im = e.target.closest('img');
      if (!im) return;
      LB.open(items, Number(im.getAttribute('data-i')) || 0, 'السلام عليكم، عايز أعرف سعر شغل زي اللي في الصورة.');
    });
    if (more) more.addEventListener('click', paint);
    fetch('/data/pics/all.json?v=3', { cache: 'force-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var arr = (d.items || []).map(function (p) {
          return { thumb: p, full: p.replace('/thumbs/', '/full/') };
        });
        items = arr;
        if (!items.length) throw new Error('empty');
        paint();
        auto();
      })
      .catch(function () { var e = $('#wallerr'); if (e) e.style.display = 'block'; });
  }

  function boot() {
    initLinks();
    initPrices();
    initGallery();
    initWall();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
