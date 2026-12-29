/* one.js — «البرنامج الواحد»: يربط التقسيم بالفرش بالأثاث وبالتكلفة وقائمة القص */
(function () {
  'use strict';
  var A = window.__arch;
  var LSKEY = 'one:furn:v1';

  function $(id) { return document.getElementById(id); }
  function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : 0; }
  function fmt(v) { return String(Math.round(v * 100) / 100); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function b64e(str) { try { return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch (e) { return ''; } }
  function b64d(str) { try { var s = String(str).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); } catch (e) { return ''; } }

  /* ---------- مقاسات الورشة المبدئية لكل نوع أوضة (سم) ---------- */
  var PRESETS = {
    master: [{ n: 'دولاب', w: 250, h: 240, d: 60, q: 1 }, { n: 'سرير', w: 180, h: 200, d: 45, q: 1 }, { n: 'كومودينو', w: 50, h: 55, d: 45, q: 2 }, { n: 'تسريحة', w: 100, h: 80, d: 45, q: 1 }],
    bedroom: [{ n: 'دولاب', w: 200, h: 240, d: 60, q: 1 }, { n: 'سرير', w: 160, h: 200, d: 45, q: 1 }, { n: 'كومودينو', w: 50, h: 55, d: 45, q: 1 }, { n: 'تسريحة', w: 100, h: 80, d: 45, q: 1 }],
    reception: [{ n: 'وحدة تلفزيون', w: 200, h: 60, d: 45, q: 1 }, { n: 'نيش', w: 180, h: 240, d: 35, q: 1 }],
    living: [{ n: 'وحدة تلفزيون', w: 180, h: 60, d: 45, q: 1 }, { n: 'نيش', w: 160, h: 240, d: 35, q: 1 }],
    dining: [{ n: 'بوفيه', w: 160, h: 90, d: 45, q: 1 }],
    kitchen: [{ n: 'مطبخ', w: 300, h: 85, d: 60, q: 1 }],
    bath: [{ n: 'وحدة حوض', w: 100, h: 85, d: 50, q: 1 }],
    guestWC: [{ n: 'وحدة حوض', w: 80, h: 85, d: 50, q: 1 }],
    laundry: [{ n: 'وحدة غسالة', w: 80, h: 85, d: 60, q: 1 }],
    store: [{ n: 'رفوف', w: 100, h: 200, d: 40, q: 1 }],
    entrance: [{ n: 'جزامة', w: 100, h: 120, d: 35, q: 1 }],
    shop: [{ n: 'رفوف محل', w: 200, h: 200, d: 40, q: 2 }],
    _default: [{ n: 'وحدة', w: 120, h: 90, d: 45, q: 1 }]
  };

  var NAME_TYPES = [
    [/دولاب|خزانة|وابروب/, 'wardrobe'], [/كومودينو|كمودينو|كومدينو/, 'commode'], [/تسريح/, 'vanity'],
    [/سرير/, 'bed'], [/جزام/, 'shoe'], [/مطبخ/, 'kitchen'], [/نيش/, 'niche'], [/ركن/, 'corner'], [/بانكيت|بنش/, 'bench']
  ];
  function typeOf(nm) { var s = String(nm || ''); for (var i = 0; i < NAME_TYPES.length; i++) if (NAME_TYPES[i][0].test(s)) return NAME_TYPES[i][1]; return 'custom'; }

  /* ---------- اللي اترجع من مرحلة الفرش ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(LSKEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveStore(o) { try { localStorage.setItem(LSKEY, JSON.stringify(o)); } catch (e) { } }

  /* ---------- أوض المقترح المختار ---------- */
  var SKIP = { corridor: 1, stair: 1, shaft: 1, yard: 1, lightwell: 1 };
  function rooms() {
    if (!A || !A.state || !A.state.proposals || !A.state.proposals.length) return [];
    var p = A.state.proposals[A.state.current];
    if (!p) return [];
    var out = [];
    function add(list, floor) {
      (list || []).forEach(function (r) {
        if (!r || SKIP[r.type]) return;
        if (!(num(r.w) > 0) || !(num(r.d) > 0)) return;
        out.push({ name: r.name || r.type, type: r.type, w: num(r.w), d: num(r.d), floor: floor, key: floor + '|' + (r.name || r.type) });
      });
    }
    add(p.rooms, 'أرضي');
    if (p.upper && p.upper.rooms) add(p.upper.rooms, 'أول');
    return out;
  }

  function piecesFor(room, store) {
    var f = store[room.key];
    if (f && f.items && f.items.length) {
      return {
        src: 'furn', items: f.items.map(function (x) {
          return { n: x.n || 'قطعة', w: num(x.w), h: num(x.h), d: num(x.d), q: Math.max(1, Math.round(num(x.q) || 1)) };
        })
      };
    }
    var pre = PRESETS[room.type] || PRESETS._default;
    return { src: 'preset', items: pre.map(function (x) { return { n: x.n, w: x.w, h: x.h, d: x.d, q: x.q }; }) };
  }

  /* ---------- تقدير الخامات بمحرك القص ---------- */
  function estimate(all) {
    try {
      if (!window.CL) return null;
      var list = [];
      all.forEach(function (it, i) {
        for (var k = 0; k < it.q; k++) {
          var t = typeOf(it.n), d = CL.pieceDefaults(t);
          d.id = 'p' + i + '_' + k; d.name = it.n;
          if (t === 'bed') { d.l = it.h || 200; d.w = it.w || 160; d.h = 110; if (it.d) d.d = it.d; }
          else if (t === 'corner') { d.l = it.w; d.w = it.d || 90; d.h = it.h || 90; }
          else { d.w = it.w; d.h = it.h; d.d = it.d; }
          list.push(d);
        }
      });
      var settings = { materials: CL.MATERIALS, cfg: CL.cfgDefaults() };
      var built = CL.build({ name: 'design', pieces: list }, settings);
      var tot = CL.totals(built.items, settings) || [];
      var rows = [], cost = 0, sheets = 0;
      tot.forEach(function (t) {
        var m = CL.MATERIALS.filter(function (x) { return x.id === t.mat; })[0] || {};
        var sa = (m.w && m.h) ? (m.w * m.h) / 10000 : 0;
        var sh = (t.sheet && sa) ? Math.ceil(t.area / sa) : 0;
        var money = sh * (m.price || 0);
        sheets += sh; cost += money;
        rows.push({ name: t.name, area: t.area, meters: t.meters, sheets: sh, money: money });
      });
      return { rows: rows, cost: cost, sheets: sheets };
    } catch (e) { return null; }
  }

  /* ---------- رسم الكروت ---------- */
  var lastSig = '';
  function render() {
    var rs = rooms();
    var rt = $('roomsTable'); if (!rt) return;
    var store = loadStore();

    var h = '';
    if (!rs.length) h = '<div class="rsm">لسه مفيش أوض — دوس «اطلع المقترح» الأول.</div>';
    rs.forEach(function (r) {
      var has = store[r.key] && store[r.key].items && store[r.key].items.length;
      var link = 'rooms/?w=' + encodeURIComponent(Math.round(r.w * 100)) + '&d=' + encodeURIComponent(Math.round(r.d * 100)) +
        '&name=' + encodeURIComponent(r.name) + '&floor=' + encodeURIComponent(r.floor) + '&from=one';
      h += '<div class="rrow"><div class="rmain"><b>' + esc(r.name) + '</b>' +
        '<div class="rsm">' + fmt(r.w) + ' × ' + fmt(r.d) + ' م · ' + fmt(r.w * r.d) + ' م² · ' + esc(r.floor) + '</div></div>' +
        (has ? '<span class="badge">✔ مفروشة</span>' : '<span class="badge set">مبدئي</span>') +
        '<a class="abtn sm" href="' + link + '">افرش</a></div>';
    });
    rt.innerHTML = h;

    var ra = $('roomsActions');
    if (ra) {
      ra.innerHTML = '<a class="abtn ghost" href="#costCard">التكلفة وقائمة القص ↓</a>' +
        (Object.keys(store).length ? ' <button class="small ghost" id="btnClearFurn">مسح اللي اترجع من الفرش</button>' : '');
      var bc = $('btnClearFurn');
      if (bc) bc.onclick = function () { if (confirm('تمسح قطع الفرش اللي رجعت للبرنامج؟ (التصميم نفسه مش بيتأثر)')) { saveStore({}); render(); } };
    }

    var cb = $('costBox'); if (!cb) return;
    var all = [], perRoom = [];
    rs.forEach(function (r) {
      var p = piecesFor(r, store);
      var tot = 0;
      p.items.forEach(function (it) { all.push(it); tot += it.q; });
      perRoom.push({ room: r, src: p.src, items: p.items, count: tot });
    });

    var est = estimate(all);
    var ch = '';
    ch += '<div class="hint" style="margin-bottom:8px">إجمالي القطع: <b>' + all.reduce(function (s, x) { return s + x.q; }, 0) + ' قطعة</b> في ' + rs.length + ' أوضة.</div>';
    ch += '<div style="overflow-x:auto"><table><tr><th>الأوضة</th><th>القطع</th><th>المصدر</th></tr>';
    perRoom.forEach(function (x) {
      var txt = x.items.map(function (it) { return esc(it.n) + ' ' + fmt(it.w) + '×' + fmt(it.h) + (it.q > 1 ? ' ×' + it.q : ''); }).join('، ');
      ch += '<tr><td><b>' + esc(x.room.name) + '</b><div style="font-size:12px;color:#4a5450">' + fmt(x.room.w) + '×' + fmt(x.room.d) + ' م</div></td><td style="font-size:14px">' + txt + '</td>' +
        '<td>' + (x.src === 'furn' ? '<span class="badge">من الفرش</span>' : '<span class="badge set">مبدئي</span>') + '</td></tr>';
    });
    ch += '</table></div>';

    if (est) {
      ch += '<div style="margin-top:12px;overflow-x:auto"><table><tr><th>الخامة</th><th>المساحة / الطول</th><th>ألواح</th><th>تقدير</th></tr>';
      est.rows.forEach(function (r) {
        ch += '<tr><td>' + esc(r.name) + '</td><td>' + (r.area ? fmt(r.area) + ' م²' : fmt(r.meters) + ' م طول') + '</td><td>' + (r.sheets || '—') + '</td><td>' + (r.money ? fmt(r.money) + ' ج' : '—') + '</td></tr>';
      });
      ch += '</table></div>';
      ch += '<div style="margin-top:8px;font-weight:800;color:#0b6b4f">تقدير الخامات: ' + fmt(est.cost) + ' ج تقريبًا (' + est.sheets + ' لوح).</div>' +
        '<div class="hint">ده تقدير مساحة الخامات بس، من غير هالك القص ولا المصنعية ولا المفصلات والدربكل — الرقم النهائي والتوزيع على الألواح في مرحلة القص.</div>';
    } else {
      ch += '<div class="hint">حساب الخامات محتاج مرحلة القص — دوس «قائمة القص والتكلفة» تحت.</div>';
    }
    cb.innerHTML = ch;

    var ca = $('costActions'); if (!ca) return;
    var payload = { v: 1, id: 'DESIGN-' + new Date().toISOString().slice(0, 10), client: 'تصميم البيت', items: all.map(function (it) { return { name: it.n, w: it.w, h: it.h, d: it.d, qty: it.q }; }) };
    var link = 'cut/#d=' + b64e(JSON.stringify(payload));
    ca.innerHTML = '<a class="abtn" href="' + link + '">قائمة القص والتكلفة ←</a> ' +
      '<button class="small ghost" id="btnFurnJson">حمّل قايمة الأثاث JSON</button>';
    var bj = $('btnFurnJson');
    if (bj) bj.onclick = function () {
      var blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'furniture-' + payload.id + '.json';
      document.body.appendChild(a); a.click(); a.remove();
    };
  }

  function sig() {
    if (!A || !A.state || !A.state.proposals || !A.state.proposals.length) return '';
    var p = A.state.proposals[A.state.current];
    if (!p) return '';
    return A.state.current + '|' + (p.rooms || []).length + '|' + ((p.upper && p.upper.rooms) ? p.upper.rooms.length : 0) + '|' +
      (p.rooms || []).map(function (r) { return r.name + r.w + 'x' + r.d; }).join(',');
  }
  function tick() {
    var s = sig();
    if (s !== lastSig) { lastSig = s; try { render(); } catch (e) { } }
  }

  /* ---------- رجوع من مرحلة الفرش: #f=<base64> ---------- */
  function takeHash() {
    var h = location.hash || '';
    var i = h.indexOf('#f=');
    if (i < 0) return false;
    var raw = b64d(h.slice(i + 3));
    if (!raw) return false;
    var d;
    try { d = JSON.parse(raw); } catch (e) { return false; }
    if (!d || !d.room || !d.items || !d.items.length) return false;
    var store = loadStore();
    store[(d.floor || 'أرضي') + '|' + d.room] = { items: d.items, at: Date.now() };
    saveStore(store);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    lastSig = '';
    setTimeout(function () {
      try { render(); } catch (e) { }
      var c = $('costCard'); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 400);
    return true;
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    var cameBack = takeHash();
    /* أول ما الصفحة تفتح من غير رجوع من الفرش: نفضل في أول الصفحة (رسم القطعة) مش ننط للمقترح */
    if (!cameBack) {
      setTimeout(function () { try { window.scrollTo(0, 0); } catch (e) { } }, 700);
      setTimeout(function () { try { if (window.scrollY > 40) window.scrollTo(0, 0); } catch (e) { } }, 1600);
    }
    tick();
    setInterval(tick, 900);
    window.addEventListener('hashchange', function () { if (!takeHash()) tick(); });
    var links = document.querySelectorAll('#oneNav a');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function () {
        for (var j = 0; j < links.length; j++) links[j].classList.remove('on');
        this.classList.add('on');
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.__one = { render: render, rooms: rooms };
})();
