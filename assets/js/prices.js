/* أسعار المتجر: بتقرا أي تعديل محفوظ وتحطه فوق الأسعار الأصلية، وبتحدّث الصفحة فورًا لو التعديل اتغيّر */
(function () {
  var CFG = { url: '', key: '' };            /* Supabase — يتفضل فاضي لحد ما يتوصل */
  var K = 'awlad_prices_v1';
  var f = window.fetch.bind(window);
  var cached = null, RAW = null, S = null;

  function readStore(v) {
    var o = null;
    try { o = JSON.parse(v || 'null'); } catch (e) { o = null; }
    if (o && o.p) o = o.p;
    return (o && o.v) ? o : null;
  }
  cached = readStore(localStorage.getItem(K));

  function apply(d, o) {
    if (!o || !o.v) return;
    (d.categories || []).forEach(function (c) { var v = o.cats && o.cats[c.id]; if (typeof v === 'number') c.base = v; });
    (d.models || []).forEach(function (m) { var v = o.models && o.models[m.id]; if (typeof v === 'number') m.base = v; });
  }

  function nf(n) { return Number(n).toLocaleString('en-US'); }
  function textOf(base, unit, m) {
    if (base === null || base === undefined || base === '') return { t: 'السعر حسب المقاس', na: true };
    if (typeof m !== 'number' || !isFinite(m) || m <= 0) m = 1;
    var v = Math.round((base * m) / 100) * 100;
    return { t: 'يبدأ من ' + nf(v) + ' جنيه' + (unit === 'm' ? ' للمتر' : ''), na: false };
  }

  var p = (function () {
    var baked = f('/data/prices.json', { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    if (!CFG.url || !CFG.key) return baked.then(function (b) { return cached || b; });
    var live = f(CFG.url.replace(/\/$/, '') + '/rest/v1/store_prices?select=prices&id=eq.1', {
      headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key }, cache: 'no-cache'
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
      var o = rows && rows[0] && rows[0].prices;
      if (o && o.v) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} return o; }
      return null;
    }).catch(function () { return null; });
    var race = Promise.race([live, new Promise(function (r) { setTimeout(function () { r(null); }, 1500); })]);
    return Promise.all([baked, race]).then(function (a) { return a[1] || cached || a[0]; });
  })();

  /* بنلفّ fetch عشان أي حد بيقرا models.json يلاقي الأسعار المعدّلة */
  window.fetch = function (u, opt) {
    var url = typeof u === 'string' ? u : (u && u.url) || '';
    if (url.indexOf('/data/models.json') > -1) {
      return Promise.all([f.apply(window, arguments), p]).then(function (a) {
        return a[0].clone().json().then(function (d) {
          if (!RAW) RAW = JSON.parse(JSON.stringify(d));
          apply(d, a[1]);
          return new Response(JSON.stringify(d), { headers: { 'Content-Type': 'application/json' } });
        });
      });
    }
    return f.apply(window, arguments);
  };

  function settings() {
    if (S) return Promise.resolve(S);
    return f('/data/settings.json', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (s) { S = s || {}; return S; })
      .catch(function () { S = {}; return S; });
  }

  /* تحديث الأسعار اللي ظاهرة في الصفحة من غير ريفريش */
  function refresh() {
    if (!RAW) return;
    var d = JSON.parse(JSON.stringify(RAW));
    apply(d, cached);
    settings().then(function (s) {
      var mult = (s && s.multipliers) || {};
      var cats = {};
      (d.categories || []).forEach(function (c) { cats[c.id] = c; });
      var nodes = document.querySelectorAll('[data-price]');
      for (var i = 0; i < nodes.length; i++) {
        var c = cats[nodes[i].getAttribute('data-price')];
        if (!c) continue;
        var t = textOf(c.base, c.unit, Number(mult[c.id]) || 1);
        nodes[i].textContent = t.t;
        nodes[i].className = nodes[i].className.replace(/\s*na\b/, '') + (t.na ? ' na' : '');
      }
      var cp = document.getElementById('cprice');
      if (cp) {
        var cid = new URLSearchParams(location.search).get('c');
        if (cid && cats[cid]) cp.textContent = textOf(cats[cid].base, cats[cid].unit, 1).t;
      }
    });
  }

  addEventListener('storage', function (e) {
    if (e.key !== K && e.key !== null) return;
    cached = readStore(e.newValue);
    refresh();
  });
  addEventListener('focus', function () { cached = readStore(localStorage.getItem(K)); refresh(); });
})();
