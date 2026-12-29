/* برنامج القص — واجهة التشغيل. بيانات محلية على الجهاز، من غير إنترنت بعد أول فتح. */
(function () {
  'use strict';
  var KEY = 'ls:cutlist.v1';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function n(v) { var x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : 0; }
  function uid(p) { return (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function toast(msg) {
    var t = $('toast'); if (!t) return;
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.add('hidden'); }, 2600);
  }

  /* ---------- التخزين ---------- */
  function blank() {
    return {
      v: 1, orders: [], current: '', offcuts: [],
      settings: { cfg: CL.cfgDefaults(), materials: CL.MATERIALS.slice(), shopName: 'مصنع أولاد عبدالرازق للأثاث', phone: '01014865447' },
      workshop: { source: '', importedAt: '', orders: [], materials: [], raw: null }
    };
  }
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (!raw) return blank();
    try {
      var d = JSON.parse(raw), b = blank();
      Object.keys(b).forEach(function (k) { if (d[k] === undefined) d[k] = b[k]; });
      d.settings = Object.assign(b.settings, d.settings || {});
      d.settings.cfg = Object.assign(CL.cfgDefaults(), d.settings.cfg || {});
      if (!d.settings.materials || !d.settings.materials.length) d.settings.materials = CL.MATERIALS.slice();
      return d;
    } catch (e) { return blank(); }
  }
  var DB = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(DB)); }
    catch (e) { toast('المساحة اتملّت — امسح صورة كبيرة أو نزّل نسخة احتياطية'); }
  }
  function cur() {
    var o = DB.orders.filter(function (x) { return x.id === DB.current; })[0];
    if (!o && DB.orders.length) { o = DB.orders[0]; DB.current = o.id; }
    return o || null;
  }
  function newOrder(name) {
    var o = { id: uid('ord'), name: name || ('طلب ' + (DB.orders.length + 1)), client: '', kind: 'غرفة نوم',
      createdAt: Date.now(), updatedAt: Date.now(), pieces: [], note: '', image: '', offcutsSavedAt: 0 };
    DB.orders.unshift(o); DB.current = o.id; save();
    return o;
  }
  function touch(o) { if (o) { o.updatedAt = Date.now(); } save(); }

  /* ---------- الحساب ---------- */
  var CACHE = null;
  function compute() {
    var o = cur();
    if (!o) return null;
    var built = CL.build(o, DB.settings);
    var byMat = {};
    built.items.forEach(function (it) { (byMat[it.mat] = byMat[it.mat] || []).push(it); });
    var mats = DB.settings.materials || CL.MATERIALS;
    var nests = {}, used = {};
    Object.keys(byMat).forEach(function (mid) {
      var m = mats.filter(function (x) { return x.id === mid; })[0];
      if (!m || !m.sheet) return;
      var pool = DB.offcuts.filter(function (oc) { return !oc.mat || oc.mat === mid; })
        .map(function (oc) { return { w: oc.w, h: oc.h, qty: n(oc.qty) || 1, mat: mid, id: oc.id }; });
      var res = CL.nest(byMat[mid], CL.sheetOf(mid, DB.settings), DB.settings, pool);
      nests[mid] = res;
      pool.forEach(function (p) { if (p.qty !== n(p.qty)) used[p.id] = (used[p.id] || 0) + (n(p.qty) - p.qty); });
    });
    var totals = CL.totals(built.items, DB.settings);
    var sheetsTotal = 0, wasteArea = 0;
    Object.keys(nests).forEach(function (k) {
      sheetsTotal += nests[k].count;
      wasteArea += nests[k].count * nests[k].sheetArea - nests[k].usedArea;
    });
    var joints = 0;
    Object.keys(nests).forEach(function (k) {
      var si = nests[k].splitInfo || {};
      Object.keys(si).forEach(function (i) { joints += si[i].joints; });
    });
    return { order: o, items: built.items, byMat: byMat, nests: nests, totals: totals, sheetsTotal: sheetsTotal, wasteArea: wasteArea, joints: joints };
  }
  function comp() { if (!CACHE) CACHE = compute(); return CACHE; }
  function invalidate() { CACHE = null; }

  function matOf(id) {
    var mats = DB.settings.materials || CL.MATERIALS;
    return mats.filter(function (m) { return m.id === id; })[0] || { id: id, name: id, sheet: true, w: 244, h: 122 };
  }

  /* ---------- تبويب الطلب ---------- */
  function renderOrder() {
    var o = cur();
    var el = $('paneOrder');
    if (!o) {
      el.innerHTML = '<div class="card"><h2>مفيش طلبيات لسه</h2><p class="note">ابدأ بطلبية جديدة أو أوضة نوم كاملة جاهزة.</p>' +
        '<div class="row" style="margin-top:10px"><button class="btn" data-act="newOrder">+ طلبية جديدة</button>' +
        '<button class="btn ghost" data-act="fullBedroom">+ أوضة نوم كاملة</button></div></div>';
      bindOrder();
      return;
    }
    var sel = DB.orders.map(function (x) {
      return '<option value="' + esc(x.id) + '"' + (x.id === o.id ? ' selected' : '') + '>' + esc(x.name || 'طلب') + '</option>';
    }).join('');
    var C0 = comp();
    var ply0 = C0 ? (C0.totals.filter(function (t) { return t.mat === 'ply3'; })[0] || { area: 0 }) : { area: 0 };
    var mos0 = C0 ? (C0.totals.filter(function (t) { return t.mat === 'mosky'; })[0] || { meters: 0 }) : { meters: 0 };
    var h = '<div class="card"><label class="f">الطلبية</label><select id="ordSel">' + sel + '</select>' +
      '<div class="row" style="margin-top:8px">' +
      '<button class="btn small" data-act="newOrder">+ طلبية جديدة</button>' +
      '<button class="btn small ghost warn" data-act="delOrder">حذف الطلبية</button></div>' +
      (C0 ? '<div class="sum" style="margin-top:10px"><div>قطع<b>' + C0.items.length + '</b></div>' +
        '<div>ألواح أبلكاش<b>' + C0.sheetsTotal + '</b></div>' +
        '<div>أبلكاش<b>' + Math.round(ply0.area) + ' م²</b></div>' +
        '<div>موسكي<b>' + Math.round(mos0.meters) + ' م</b></div>' +
        '<div>وصلات<b>' + C0.joints + '</b></div></div>' : '') +
      '<div class="grid" style="margin-top:10px">' +
      '<div><label class="f">اسم الطلبية</label><input type="text" id="ordName" value="' + esc(o.name) + '"></div>' +
      '<div><label class="f">العميل</label><input type="text" id="ordClient" value="' + esc(o.client || '') + '"></div>' +
      '<div><label class="f">النوع</label><select id="ordKind">' +
      ['غرفة نوم', 'غرفة أطفال', 'مطبخ', 'ركنة', 'سفرة', 'نيش', 'جزامة', 'أخرى'].map(function (k) {
        return '<option' + (o.kind === k ? ' selected' : '') + '>' + k + '</option>';
      }).join('') + '</select></div>' +
      '</div>' +
      '<div class="grid" style="margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(95px,1fr))">' +
      '<button class="btn ghost small" data-act="fullBedroom">+ أوضة نوم كاملة</button>' +
      '<select id="addType"><option value="">+ قطعة…</option>' +
      CL.TYPES.map(function (t) { return '<option value="' + t.id + '">' + t.name + '</option>'; }).join('') +
      '</select><button class="btn small" data-act="addPiece">إضافة</button>' +
      '</div>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn ghost small" data-act="archImport">مقاسات من برنامج الإنشاءات</button>' +
      '<label class="btn ghost small" style="cursor:pointer">صورة التصميم<input type="file" id="imgFile" accept="image/*" class="hidden"></label>' +
      (o.image ? '<button class="btn ghost small" data-act="dropImg">امسح الصورة</button>' : '') +
      '</div>' +
      (o.image ? '<div style="margin-top:10px"><img class="imgprev" src="' + o.image + '" alt="صورة التصميم"></div>' +
        '<p class="note">الصورة للمراجعة والطباعة بس — المقاسات بتتكتب في الخانات أو بتيجي من برنامج الإنشاءات.</p>' : '') +
      '<p class="note">القطع بتتحسب كبس: وجهين أبلكاش + عوارض موسكي. تقدر تقفل الكبس من الإعدادات تحت.</p>' +
      '</div>';

    h += '<div class="card"><h2>القطع (' + o.pieces.length + ')' + (C0 ? ' — ' + C0.items.length + ' جزء' : '') + '</h2><div id="pieces">';
    h += o.pieces.length ? o.pieces.map(pieceHtml).join('') : '<div class="empty">مفيش قطع. اضغط «+ أوضة نوم كاملة» أو ضيف قطعة.</div>';
    h += '</div></div>';

    h += settingsHtml();
    el.innerHTML = h;
    bindOrder();
  }

  function pieceHtml(p, i) {
    var t = CL.TYPES.filter(function (x) { return x.id === p.type; })[0] || { name: p.type };
    var h = '<div class="piece" data-i="' + i + '">' +
      '<div class="ph"><b>' + esc(p.name || t.name) + '</b>' +
      '<div class="row"><button class="btn small ghost" data-act="dupPiece" data-i="' + i + '">نسخ</button>' +
      '<button class="btn small warn" data-act="delPiece" data-i="' + i + '">حذف</button></div></div>' +
      '<div class="grid">' +
      '<div><label class="f">الاسم</label><input type="text" data-p="name" data-i="' + i + '" value="' + esc(p.name || t.name) + '"></div>';
    if (p.type === 'bed') {
      h += numField('الطول', 'l', p.l, i) + numField('العرض', 'w', p.w, i) + numField('ارتفاع لوحة الرأس', 'h', p.h, i) +
        numField('ارتفاع الجانب', 'sideH', p.sideH, i) + numField('عدد الملل', 'slats', p.slats, i);
    } else if (p.type === 'corner') {
      h += numField('الطول', 'l', p.l, i) + numField('العرض', 'w', p.w, i) + numField('الارتفاع', 'h', p.h, i) +
        numField('ارتفاع القعدة', 'seatH', p.seatH, i) + numField('عدد القطع', 'segs', p.segs, i);
    } else {
      h += numField('العرض', 'w', p.w, i) + numField('الارتفاع', 'h', p.h, i) + numField('العمق', 'd', p.d, i) +
        numField('أرفف', 'shelves', p.shelves, i) + numField('أبواب', 'doors', p.doors, i) +
        numField('أدراج', 'drawers', p.drawers, i) + numField('قضبان علاقة', 'rods', p.rods, i);
      h += '<div><label class="f">نوع الباب</label><select data-p="doorType" data-i="' + i + '">' +
        '<option value="hinged"' + (p.doorType === 'hinged' ? ' selected' : '') + '>مفصلي</option>' +
        '<option value="sliding"' + (p.doorType === 'sliding' ? ' selected' : '') + '>جرار</option></select></div>';
    }
    h += '</div>';
    var items = CL.expand(Object.assign({}, p, { id: p.id }), DB.settings.cfg);
    var ply = items.filter(function (x) { return x.mat === 'ply3'; }).reduce(function (s, x) { return s + x.qty; }, 0);
    var mos = items.filter(function (x) { return x.mat === 'mosky'; }).reduce(function (s, x) { return s + x.L * x.qty / 100; }, 0);
    h += '<div class="chips"><span class="chip">أوجه أبلكاش: ' + ply + '</span><span class="chip">موسكي: ' + Math.round(mos) + ' م</span></div>';
    h += '</div>';
    return h;
  }
  function refreshSum() {
    var box = document.querySelector('#paneOrder .sum');
    if (!box) return;
    var C = comp(); if (!C) return;
    var ply = C.totals.filter(function (t) { return t.mat === 'ply3'; })[0] || { area: 0 };
    var mos = C.totals.filter(function (t) { return t.mat === 'mosky'; })[0] || { meters: 0 };
    box.innerHTML = '<div>قطع<b>' + C.items.length + '</b></div>' +
      '<div>ألواح أبلكاش<b>' + C.sheetsTotal + '</b></div>' +
      '<div>أبلكاش<b>' + Math.round(ply.area) + ' م²</b></div>' +
      '<div>موسكي<b>' + Math.round(mos.meters) + ' م</b></div>' +
      '<div>وصلات<b>' + C.joints + '</b></div>';
    var head = document.querySelector('#paneOrder h2');
    if (head && C.order) head.textContent = 'القطع (' + C.order.pieces.length + ') — ' + C.items.length + ' جزء';
  }

  function numField(label, key, val, i) {
    return '<div><label class="f">' + label + '</label><input type="number" inputmode="decimal" step="0.1" data-p="' + key + '" data-i="' + i + '" value="' + esc(val == null ? '' : val) + '"></div>';
  }

  function settingsHtml() {
    var c = DB.settings.cfg, mats = DB.settings.materials;
    var h = '<div class="card"><details><summary>إعدادات القص والألواح</summary><div class="grid" style="margin-top:10px">';
    mats.forEach(function (m) {
      if (!m.sheet) return;
      h += '<div><label class="f">' + esc(m.name) + ' (سم)</label>' +
        '<div class="row"><input type="number" step="0.5" data-mat="' + m.id + '" data-mf="w" value="' + esc(m.w) + '" style="max-width:90px">' +
        '<span style="font-weight:800">×</span>' +
        '<input type="number" step="0.5" data-mat="' + m.id + '" data-mf="h" value="' + esc(m.h) + '" style="max-width:90px"></div></div>';
    });
    h += '<div><label class="f">أصغر قصاصة تنفع (سم)</label><input type="number" data-cfg="minOffcut" value="' + esc(c.minOffcut) + '"></div>' +
      '<div><label class="f">سمك الجوانب (سم)</label><input type="number" step="0.1" data-cfg="thick" value="' + esc(c.thick) + '"></div>' +
      '<div><label class="f">عرض عارضة الكبس (سم)</label><input type="number" step="0.5" data-cfg="frameW" value="' + esc(c.frameW) + '"></div>' +
      '<div><label class="f">المسافة بين العوارض (سم)</label><input type="number" step="1" data-cfg="railGap" value="' + esc(c.railGap) + '"></div>' +
      '<div><label class="f">أوجه الأبلكاش للوح</label><select data-cfg="faces"><option value="2"' + (c.faces === 2 ? ' selected' : '') + '>وجهين (كبس)</option><option value="1"' + (c.faces === 1 ? ' selected' : '') + '>وجه واحد</option></select></div>' +
      '<div><label class="f">طريقة الحساب</label><select data-cfg="kabs"><option value="1"' + (c.kabs ? ' selected' : '') + '>كبس (موسكي + أبلكاش)</option><option value="0"' + (!c.kabs ? ' selected' : '') + '>لوح مباشر (MDF/كونتر)</option></select></div>' +
      '<div><label class="f">خامة اللوح المباشر</label><select data-cfg="directMat">' +
        ['mdf18','mdf12','kontr'].map(function (id) { return '<option value="' + id + '"' + (c.directMat === id ? ' selected' : '') + '>' + esc(matOf(id).name) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="f">شريط الحواف</label><select data-cfg="edging"><option value="1"' + (c.edging ? ' selected' : '') + '>بيتحسب</option><option value="0"' + (!c.edging ? ' selected' : '') + '>مش بيتحسب</option></select></div>' +
      '</div></details></div>';
    return h;
  }

  function bindOrder() {
    var o = cur(); if (!o) {
      document.querySelectorAll('[data-act="newOrder"]').forEach(function (b) { b.onclick = function () { newOrder(); renderAll(); }; });
      var fb = document.querySelector('[data-act="fullBedroom"]');
      if (fb) fb.onclick = function () { newOrder('أوضة نوم'); fullBedroom(); renderAll(); };
      return;
    }
    var sel = $('ordSel');
    if (sel) sel.onchange = function () { DB.current = sel.value; save(); invalidate(); renderAll(); };
    ['ordName', 'ordClient'].forEach(function (id) {
      var el = $(id); if (!el) return;
      el.oninput = function () { o[id === 'ordName' ? 'name' : 'client'] = el.value; touch(o); };
    });
    var kind = $('ordKind'); if (kind) kind.onchange = function () { o.kind = kind.value; touch(o); };
    document.querySelectorAll('[data-p]').forEach(function (el) {
      var handler = function () {
        var i = +el.getAttribute('data-i'), key = el.getAttribute('data-p');
        var p = o.pieces[i]; if (!p) return;
        p[key] = el.type === 'number' ? n(el.value) : el.value;
        invalidate(); touch(o);
        refreshSum();
        if (key === 'name' || el.type === 'number') { renderPartsSoft(); }
      };
      el.oninput = handler; el.onchange = handler;
    });
    document.querySelectorAll('[data-cfg]').forEach(function (el) {
      el.onchange = function () {
        var k = el.getAttribute('data-cfg');
        DB.settings.cfg[k] = el.type === 'number' ? n(el.value) : (k === 'kabs' || k === 'edging' ? el.value === '1' : (k === 'faces' ? n(el.value) : el.value));
        invalidate(); save(); renderAll();
      };
    });
    document.querySelectorAll('[data-mat]').forEach(function (el) {
      el.onchange = function () {
        var id = el.getAttribute('data-mat'), f = el.getAttribute('data-mf');
        DB.settings.materials.forEach(function (m) { if (m.id === id) m[f] = n(el.value); });
        invalidate(); save(); renderAll();
      };
    });
    document.querySelectorAll('[data-act]').forEach(function (b) {
      var act = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
      b.onclick = function () {
        if (act === 'newOrder') { newOrder(); }
        else if (act === 'delOrder') {
          if (!confirm('تحذف الطلبية «' + o.name + '»؟')) return;
          DB.orders = DB.orders.filter(function (x) { return x.id !== o.id; });
          DB.current = DB.orders[0] ? DB.orders[0].id : '';
        }
        else if (act === 'fullBedroom') { fullBedroom(); }
        else if (act === 'addPiece') {
          var t = $('addType').value; if (!t) return;
          var d = CL.pieceDefaults(t); d.id = uid('pc');
          if (t === 'custom') d.name = 'قطعة ' + (o.pieces.length + 1);
          o.pieces.push(d);
        }
        else if (act === 'dupPiece') { var c2 = JSON.parse(JSON.stringify(o.pieces[i])); c2.id = uid('pc'); o.pieces.splice(i + 1, 0, c2); }
        else if (act === 'delPiece') { o.pieces.splice(i, 1); }
        else if (act === 'dropImg') { o.image = ''; }
        else if (act === 'archImport') { pickArch(); return; }
        invalidate(); touch(o); renderAll();
      };
    });
    var img = $('imgFile');
    if (img) img.onchange = function () { attachImage(img.files && img.files[0]); };
  }

  function fullBedroom() {
    var o = cur() || newOrder('أوضة نوم');
    if (o.pieces.length && !confirm('الطلبية فيها قطع بالفعل. نضيف أوضة نوم كاملة كمان؟')) return;
    var add = ['wardrobe', 'commode', 'commode', 'vanity', 'bed', 'bench'];
    add.forEach(function (t) {
      var d = CL.pieceDefaults(t); d.id = uid('pc');
      if (t === 'commode' && o.pieces.filter(function (p) { return p.type === 'commode'; }).length >= 1) { d.name = 'كومودينو ٢'; d.w = 45; d.h = 50; d.d = 40; d.drawers = 2; d.shelves = 0; }
      if (t === 'commode') { d.name = 'كومودينو'; d.w = 50; d.h = 50; d.d = 40; d.drawers = 2; d.shelves = 0; }
      if (t === 'vanity') { d.name = 'تسريحة'; d.w = 120; d.h = 80; d.d = 45; d.drawers = 2; d.shelves = 1; }
      if (t === 'bench') { d.name = 'بانكيت'; d.w = 120; d.h = 45; d.d = 40; d.drawers = 2; }
      o.pieces.push(d);
    });
    touch(o);
  }

  function attachImage(file) {
    if (!file) return;
    var o = cur(); if (!o) return;
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 900, w = img.width, h = img.height;
        if (w > max || h > max) { var s = Math.min(max / w, max / h); w = Math.round(w * s); h = Math.round(h * s); }
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        o.image = cv.toDataURL('image/jpeg', 0.6);
        touch(o); renderAll();
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  window.__CUT = { DB: DB, save: save, invalidate: invalidate, renderAll: function () { renderAll(); } };
  window.CUTAPP = { DB: DB };

  /* ---------- تبويب قائمة القطع ---------- */
  function renderPartsSoft() {
    if (document.querySelector('#tabs button.on').getAttribute('data-tab') === 'parts') renderParts();
  }
  function renderParts() {
    var C = comp(), el = $('paneParts');
    if (!C) { el.innerHTML = '<div class="card empty">اعمل طلبية الأول.</div>'; return; }
    var o = C.order, items = C.items;
    var tot = C.totals;
    var plyT = tot.filter(function (t) { return t.mat === 'ply3'; })[0] || { area: 0, band: 0 };
    var mosT = tot.filter(function (t) { return t.mat === 'mosky'; })[0] || { meters: 0 };
    var sheets = C.sheetsTotal, waste = C.wasteArea;
    var h = '<div class="card"><h2>ملخص «' + esc(o.name) + '»</h2><div class="sum">' +
      '<div>قطع<b>' + items.length + '</b></div>' +
      '<div>أوجه أبلكاش<b>' + Math.round(plyT.area) + ' م²</b></div>' +
      '<div>ألواح أبلكاش<b>' + sheets + '</b></div>' +
      '<div>موسكي<b>' + Math.round(mosT.meters) + ' م</b></div>' +
      '<div>شريط حواف<b>' + Math.round(plyT.band) + ' م</b></div>' +
      '<div>وصلات<b>' + C.joints + '</b></div>' +
      '</div>' +
      '<div class="row noprint"><button class="btn" data-act="print">طباعة قائمة القص</button>' +
      '<button class="btn ghost" data-act="csv">تنزيل CSV</button></div></div>';

    var sheetItems = items.filter(function (it) { return it.kind !== 'strip'; });
    var groups = CL.groupBySize(sheetItems);
    h += '<div class="card"><h2>ترتيب القص (كل مقاس مرة واحدة)</h2><div class="scroll"><table><thead><tr>' +
      '<th>#</th><th>الطول</th><th>العرض</th><th>العدد</th><th>الخامة</th><th class="r">القطع</th><th>ملاحظات</th></tr></thead><tbody>';
    groups.forEach(function (g, i) {
      var names = Object.keys(g.parts).map(function (k) { return k + ' ×' + g.parts[k]; }).join(' · ');
      var jn = jointNote(C, g);
      h += '<tr><td>' + (i + 1) + '</td><td><b>' + g.L + '</b></td><td><b>' + g.W + '</b></td><td>' + g.qty + '</td>' +
        '<td>' + esc(matOf(g.mat).name) + '</td><td class="r">' + esc(names) + '</td><td>' + jn + '</td></tr>';
    });
    h += '</tbody></table></div><p class="note">المقاسات بالسنتمتر. المقاس الواحد بيتقص ورا بعضه قبل ما تتغير قاعدة المنشار. ' +
      'القطعة اللي أطول من مقاس اللوح بتتقسم وصلة — مقاس اللوح في إعدادات تاب «الطلب».</p></div>';

    h += '<div class="card"><h2>كل القطع (' + sheetItems.length + ')</h2><div class="scroll"><table><thead><tr>' +
      '<th class="r">القطعة</th><th class="r">الجزء</th><th>الطول</th><th>العرض</th><th>العدد</th><th>الخامة</th><th>شريط (م)</th></tr></thead><tbody>';
    sheetItems.forEach(function (it) {
      h += '<tr><td class="r">' + esc(it.piece) + '</td><td class="r">' + esc(it.part) + (it.note ? ' <small>(' + esc(it.note) + ')</small>' : '') + '</td>' +
        '<td>' + it.L + '</td><td>' + it.W + '</td><td><b>' + it.qty + '</b></td><td>' + esc(matOf(it.mat).name) + '</td>' +
        '<td>' + (it.band ? it.band : '—') + '</td></tr>';
    });
    h += '</tbody></table></div></div>';

    var strips = items.filter(function (it) { return it.mat === 'mosky'; });
    if (strips.length) {
      var sg = {};
      strips.forEach(function (it) { sg[it.L] = (sg[it.L] || 0) + it.qty; });
      var keys = Object.keys(sg).map(Number).sort(function (a, b) { return b - a; });
      h += '<div class="card"><h2>أطوال الموسكي (عرض ' + DB.settings.cfg.frameW + ' سم)</h2><div class="scroll"><table><thead><tr><th>الطول (سم)</th><th>العدد</th><th>الإجمالي (م)</th></tr></thead><tbody>';
      keys.forEach(function (k) { h += '<tr><td>' + k + '</td><td>' + sg[k] + '</td><td>' + (Math.round(k * sg[k] / 100 * 10) / 10) + '</td></tr>'; });
      h += '</tbody></table></div><p class="note">إجمالي الموسكي: ' + Math.round(mosT.meters) + ' متر طولي.</p></div>';
    }
    el.innerHTML = h;
    el.querySelectorAll('[data-act]').forEach(function (b) {
      var act = b.getAttribute('data-act');
      b.onclick = function () { if (act === 'print') doPrint(); else if (act === 'csv') exportCSV(); };
    });
  }

  function jointNote(C, g) {
    var out = '';
    Object.keys(C.nests).forEach(function (k) {
      var si = C.nests[k].splitInfo || {}, list = C.byMat[k] || [];
      Object.keys(si).forEach(function (idx) {
        var it = list[+idx];
        if (!it || !si[idx].joints) return;
        if (it.L === g.L && it.W === g.W) out = 'يتقسم ' + si[idx].pieces + ' (وصلة)';
      });
    });
    return out || '—';
  }

  /* ---------- تبويب توزيع الألواح ---------- */
  function renderSheets() {
    var C = comp(), el = $('paneSheets');
    if (!C) { el.innerHTML = '<div class="card empty">اعمل طلبية الأول.</div>'; return; }
    var keys = Object.keys(C.nests);
    if (!keys.length) { el.innerHTML = '<div class="card empty">مفيش قطع على ألواح.</div>'; return; }
    var h = '';
    keys.forEach(function (k) {
      var res = C.nests[k], m = matOf(k);
      h += '<div class="card"><h2>' + esc(m.name) + ' — ' + res.count + ' لوح</h2>' +
        '<div class="sum"><div>ألواح<b>' + res.count + '</b></div><div>مساحة القطع<b>' + Math.round(res.usedArea) + ' م²</b></div>' +
        '<div>هالك<b>' + res.waste + '%</b></div>' +
        (res.fromOffcuts && res.fromOffcuts.length ? '<div>من القصاصات<b>' + res.fromOffcuts.length + '</b></div>' : '') +
        '</div>';
      if (res.fromOffcuts && res.fromOffcuts.length) {
        h += '<div class="okbox">استخدمنا ' + res.fromOffcuts.length + ' قصاصة من المخزون: ' +
          res.fromOffcuts.slice(0, 6).map(function (f) { return esc(f.piece + ' — ' + f.part); }).join(' · ') +
          '<div style="margin-top:8px"><button class="btn small" data-act="useOffcuts">اخصم القصاصات دي من المخزون</button></div></div>';
      }
      h += '<div class="sheets">';
      res.sheets.forEach(function (s, si) {
        h += '<div class="sheet"><h4>لوح ' + (si + 1) + ' من ' + res.count + '</h4>' + sheetSvg(s, m, si) + '</div>';
      });
      h += '</div>';
      if (res.offcuts && res.offcuts.length) {
        h += '<h3>قصاصات تنفع بعد اللوح (' + res.offcuts.length + ')</h3><div class="chips">' +
          res.offcuts.slice(0, 30).map(function (o) { return '<span class="chip">' + Math.round(o.w) + '×' + Math.round(o.h) + '</span>'; }).join('') + '</div>' +
          '<div class="row" style="margin-top:10px"><button class="btn ghost small" data-act="saveOffcuts">حفظ القصاصات في المخزون</button></div>';
      }
      h += '</div>';
    });
    el.innerHTML = h;
    el.querySelectorAll('[data-act="saveOffcuts"]').forEach(function (b) { b.onclick = saveOffcuts; });
    el.querySelectorAll('[data-act="useOffcuts"]').forEach(function (b) { b.onclick = consumeOffcuts; });
  }

  function sheetSvg(sheet, m, si) {
    var W = m.w, H = m.h;
    var h = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" style="border:1px solid #999;background:#fffdf6">';
    h += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="none" stroke="#888" stroke-width="0.5"/>';
    (sheet.items || []).forEach(function (it) {
      var ref = it.ref, item = ref.item;
      var hue = hashHue(item.pieceId || item.piece);
      h += '<rect x="' + it.x + '" y="' + it.y + '" width="' + it.w + '" height="' + it.h + '" fill="hsl(' + hue + ',55%,80%)" stroke="#3b3b3b" stroke-width="0.35"/>';
      var fs = Math.max(2.6, Math.min(8, Math.min(it.w, it.h) * 0.22));
      if (it.w > 8 && it.h > 5) {
        h += '<text x="' + (it.x + it.w / 2) + '" y="' + (it.y + it.h / 2 - fs * 0.1) + '" font-size="' + fs + '" text-anchor="middle" fill="#111" font-weight="700">' + esc(ref.label) + '</text>';
        h += '<text x="' + (it.x + it.w / 2) + '" y="' + (it.y + it.h / 2 + fs * 1.05) + '" font-size="' + (fs * 0.85) + '" text-anchor="middle" fill="#333">' + Math.round(it.w) + '×' + Math.round(it.h) + '</text>';
      }
    });
    h += '</svg>';
    return h;
  }
  function hashHue(s) {
    var x = 0; s = String(s || '');
    for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 360;
    return x;
  }

  function consumeOffcuts() {
    var C = comp(); if (!C) return;
    var used = {};
    Object.keys(C.nests).forEach(function (k) {
      (C.nests[k].fromOffcuts || []).forEach(function (f) { if (f.id) used[f.id] = (used[f.id] || 0) + 1; });
    });
    var ids = Object.keys(used);
    if (!ids.length) { toast('مفيش قصاصات مستخدمة في الطلبية دي'); return; }
    ids.forEach(function (id) {
      var oc = DB.offcuts.filter(function (x) { return x.id === id; })[0];
      if (!oc) return;
      oc.qty = (n(oc.qty) || 1) - used[id];
      if (oc.qty <= 0) DB.offcuts = DB.offcuts.filter(function (x) { return x.id !== id; });
    });
    save(); invalidate(); renderAll();
    toast('اتخصمت ' + ids.length + ' قصاصة من المخزون');
  }

  function saveOffcuts() {
    var C = comp(); if (!C) return;
    var added = 0;
    Object.keys(C.nests).forEach(function (k) {
      (C.nests[k].offcuts || []).forEach(function (o) {
        var ex = DB.offcuts.filter(function (x) { return x.mat === k && Math.abs(x.w - o.w) < 0.6 && Math.abs(x.h - o.h) < 0.6; })[0];
        if (ex) ex.qty = (n(ex.qty) || 1) + 1;
        else { DB.offcuts.push({ id: uid('oc'), mat: k, w: Math.round(o.w * 10) / 10, h: Math.round(o.h * 10) / 10, qty: 1, from: C.order.name, at: today() }); }
        added++;
      });
    });
    C.order.offcutsSavedAt = Date.now();
    save(); invalidate(); renderAll();
    toast('اتحفظ ' + added + ' قصاصة في المخزون');
  }

  /* ---------- تبويب المخزون ---------- */
  function renderStock() {
    var el = $('paneStock');
    var ws = DB.workshop;
    var h = '<div class="card"><h2>قصاصات عندك</h2>';
    if (!DB.offcuts.length) h += '<div class="empty">مفيش قصاصات محفوظة. بعد أي طلبية اضغط «حفظ القصاصات في المخزون».</div>';
    else {
      h += '<div class="scroll"><table><thead><tr><th>الخامة</th><th>الطول</th><th>العرض</th><th>العدد</th><th>من طلبية</th><th></th></tr></thead><tbody>';
      DB.offcuts.forEach(function (o, i) {
        h += '<tr><td>' + esc(matOf(o.mat).name) + '</td><td>' + o.w + '</td><td>' + o.h + '</td>' +
          '<td><input type="number" min="0" data-oc="' + i + '" value="' + esc(o.qty) + '" style="max-width:80px"></td>' +
          '<td>' + esc(o.from || '') + '</td><td><button class="btn small warn" data-deloc="' + i + '">حذف</button></td></tr>';
      });
      h += '</tbody></table></div>';
    }
    h += '<div class="row" style="margin-top:10px"><input type="number" id="ocW" placeholder="الطول" style="max-width:100px">' +
      '<input type="number" id="ocH" placeholder="العرض" style="max-width:100px">' +
      '<select id="ocMat" style="max-width:170px">' + DB.settings.materials.filter(function (m) { return m.sheet; })
        .map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + '</option>'; }).join('') + '</select>' +
      '<button class="btn small" id="ocAdd">ضيف قصاصة</button></div>' +
      '<p class="note">أصغر قصاصة تنفع: ' + DB.settings.cfg.minOffcut + ' سم. القصاصات بتتخصم أوتوماتيك أول ما تعمل طلبية جديدة.</p></div>';

    h += '<div class="card"><h2>مخزون برنامج الورشة</h2>';
    if (!ws || !ws.materials || !ws.materials.length) {
      h += '<div class="empty">مفيش مخزون مربوط. اربط برنامج الورشة من تاب «تصدير وربط».</div>';
    } else {
      h += '<div class="scroll"><table><thead><tr><th class="r">الخامة</th><th>الوحدة</th><th>المخزون</th><th>السعر</th><th>حد التنبيه</th></tr></thead><tbody>';
      ws.materials.forEach(function (m) {
        var low = n(m.alert) > 0 && n(m.stock) <= n(m.alert);
        h += '<tr' + (low ? ' style="background:#fff1ef"' : '') + '><td class="r">' + esc(m.name) + '</td><td>' + esc(m.unit || '') + '</td>' +
          '<td><b>' + esc(m.stock == null ? '' : m.stock) + '</b></td><td>' + esc(m.price == null ? '' : m.price) + '</td><td>' + esc(m.alert == null ? '' : m.alert) + '</td></tr>';
      });
      h += '</tbody></table></div><p class="note">آخر قراءة: ' + esc(ws.importedAt || '') + ' — المصدر: ' + esc(ws.source === 'local' ? 'متصفح الجهاز' : 'ملف نسخة احتياطية') + '</p>';
    }
    h += '</div>';
    el.innerHTML = h;
    el.querySelectorAll('[data-oc]').forEach(function (inp) {
      inp.onchange = function () { var i = +inp.getAttribute('data-oc'); DB.offcuts[i].qty = n(inp.value); save(); invalidate(); renderStock(); };
    });
    el.querySelectorAll('[data-deloc]').forEach(function (b) {
      b.onclick = function () { DB.offcuts.splice(+b.getAttribute('data-deloc'), 1); save(); invalidate(); renderAll(); };
    });
    var add = $('ocAdd');
    if (add) add.onclick = function () {
      var w = n($('ocW').value), hh = n($('ocH').value), m = $('ocMat').value;
      if (!w || !hh) return toast('اكتب الطول والعرض');
      DB.offcuts.push({ id: uid('oc'), mat: m, w: w, h: hh, qty: 1, from: 'يدوي', at: today() });
      save(); invalidate(); renderAll();
    };
  }

  /* ---------- تبويب تصدير وربط ---------- */
  function renderOut() {
    var el = $('paneOut');
    var ws = DB.workshop || {};
    var local = readWorkshopLocal();
    var h = '<div class="card"><h2>طباعة وتصدير</h2><div class="row">' +
      '<button class="btn" data-act="print">طباعة / PDF</button>' +
      '<button class="btn ghost" data-act="csv">CSV (إكسل)</button>' +
      '<button class="btn ghost" data-act="json">ملف الطلبية (JSON)</button>' +
      '<label class="btn ghost" style="cursor:pointer">استيراد طلبية من ملف<input type="file" id="ordFile" accept=".json,application/json" class="hidden"></label>' +
      '</div><p class="note">الطباعة بتطلع قائمة القطع ورسومات الألواح على ورق A4.</p></div>';

    h += '<div class="card"><h2>الربط ببرنامج الورشة</h2>';
    h += '<div class="' + (local || (ws.orders && ws.orders.length) ? 'okbox' : 'note') + '">' +
      (local ? 'متصل مباشرة ببيانات برنامج الورشة على الجهاز — ' + local.orders.length + ' طلبية و' + (local.materials || []).length + ' خامة.'
        : (ws.orders && ws.orders.length ? 'مقروء من ملف نسخة: ' + ws.orders.length + ' طلبية (آخر قراءة ' + esc(ws.importedAt || '') + ').'
          : 'لسه مش مربوط. اختار ملف النسخة الاحتياطية من برنامج الورشة.')) + '</div>';
    h += '<div class="row" style="margin-top:10px">' +
      (local ? '<button class="btn" data-act="wsLocal">اقرأ طلبيات الورشة من الجهاز</button>' : '') +
      '<label class="btn ghost" style="cursor:pointer">ملف نسخة برنامج الورشة<input type="file" id="wsFile" accept=".json,application/json" class="hidden"></label>' +
      '<a class="btn ghost" href="https://room-cost-ar.surge.sh/workshop/" target="_blank" rel="noopener">افتح برنامج الورشة</a>' +
      '</div>';
    var orders = (window.__wsRaw && window.__wsRaw.orders) || ws.orders || [];
    if (orders.length) {
      h += '<h3>طلبيات الورشة (' + orders.length + ')</h3><div class="scroll"><table><thead><tr><th class="r">الطلبية</th><th>القطع</th><th>المرحلة</th><th></th><th></th></tr></thead><tbody>';
      orders.slice(0, 60).forEach(function (o, i) {
        var nm = wsOrderName(o, i);
        h += '<tr><td class="r">' + esc(nm) + '</td><td>' + ((o.cuts || []).length) + '</td><td>' + esc(o.status || '') + '</td>' +
          '<td><button class="btn small ghost" data-wsuse="' + i + '">استخدم قطعه</button></td>' +
          '<td><button class="btn small" data-wssend="' + i + '">ابعت القائمة</button></td></tr>';
      });
      h += '</tbody></table></div>';
      h += '<div class="row" style="margin-top:10px"><button class="btn ghost" data-act="wsDownload">نزّل نسخة محدثة لبرنامج الورشة</button></div>' +
        '<p class="note">«ابعت القائمة» بتحط قائمة القص جوه الطلبية في النسخة اللي بتنزلها، وبعدين تستوردها في برنامج الورشة من تاب «نسخة احتياطية».</p>';
    }
    h += '</div>';

    h += '<div class="card"><h2>لينك صفحة العميل من برنامج الورشة</h2>' +
      '<p class="note">من برنامج الورشة: الطلبية ← «صفحة العميل» ← انسخ اللينك، والصقه هنا. البرنامج بيقرا قطع الطلبية ومقاساتها.</p>' +
      '<input type="text" id="trackLink" placeholder="https://room-cost-ar.surge.sh/design/order-page.html#d=..." dir="ltr">' +
      '<div class="row" style="margin-top:8px"><button class="btn" data-act="trackGo">اقرأ الطلبية</button></div>' +
      '<div id="trackInfo"></div></div>';

    h += '<div class="card"><h2>من برنامج الإنشاءات</h2>' +
      '<p class="note">نزّل ملف JSON من برنامج الإنشاءات (زرار «ملف JSON») وارفعه هنا، والبرنامج بيقرا الأوض ومقاساتها.</p>' +
      '<label class="btn ghost" style="cursor:pointer">ملف تصميم JSON<input type="file" id="archFile" accept=".json,application/json" class="hidden"></label>' +
      '<div id="archRooms"></div></div>';

    h += '<div class="card"><h2>نسخة احتياطية للبرنامج</h2><div class="row">' +
      '<button class="btn ghost" data-act="bkExport">نزّل كل بيانات برنامج القص</button>' +
      '<label class="btn ghost" style="cursor:pointer">استرجاع نسخة<input type="file" id="bkFile" accept=".json,application/json" class="hidden"></label></div>' +
      '<p class="note">البيانات محفوظة في المتصفح ده بس. خد نسخة قبل أي تحديث.</p></div>';

    el.innerHTML = h;
    el.querySelectorAll('[data-act]').forEach(function (b) {
      var act = b.getAttribute('data-act');
      b.onclick = function () {
        if (act === 'print') doPrint();
        else if (act === 'csv') exportCSV();
        else if (act === 'json') exportJSON();
        else if (act === 'wsLocal') { loadWorkshopLocal(); }
        else if (act === 'wsDownload') { downloadWorkshopBackup(); }
        else if (act === 'bkExport') { downloadFile('cutlist-backup-' + today() + '.json', JSON.stringify(DB, null, 1)); }
        else if (act === 'trackGo') { readTrackLink($('trackLink').value); }
      };
    });
    el.querySelectorAll('[data-wsuse]').forEach(function (b) { b.onclick = function () { useWsOrder(+b.getAttribute('data-wsuse')); }; });
    el.querySelectorAll('[data-wssend]').forEach(function (b) { b.onclick = function () { sendToWsOrder(+b.getAttribute('data-wssend')); }; });
    var f = $('wsFile'); if (f) f.onchange = function () { readWorkshopFile(f.files && f.files[0]); };
    var a = $('archFile'); if (a) a.onchange = function () { readArchFile(a.files && a.files[0]); };
    var of = $('ordFile'); if (of) of.onchange = function () { importOrderFile(of.files && of.files[0]); };
    var bk = $('bkFile'); if (bk) bk.onchange = function () { importBackup(bk.files && bk.files[0]); };
  }

  /* ---------- الربط ببرنامج الورشة ---------- */
  var WS_KEY = 'ls:workshop.v1';
  function readWorkshopLocal() {
    try { var raw = localStorage.getItem(WS_KEY); if (!raw) return null; return JSON.parse(raw); } catch (e) { return null; }
  }
  function loadWorkshopLocal() {
    var d = readWorkshopLocal();
    if (!d) { toast('مفيش بيانات ورشة على المتصفح ده'); return; }
    window.__wsRaw = d;
    DB.workshop = { source: 'local', importedAt: today() + ' ' + new Date().toTimeString().slice(0, 5), orders: d.orders || [], materials: d.materials || [] };
    save(); renderOut(); renderStock();
    toast('اتقرأت ' + (d.orders || []).length + ' طلبية من برنامج الورشة');
  }
  function readWorkshopFile(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var d = JSON.parse(fr.result);
        if (!d || (!d.orders && !d.materials)) throw 0;
        window.__wsRaw = d;
        DB.workshop = { source: 'file', importedAt: today() + ' ' + new Date().toTimeString().slice(0, 5), orders: d.orders || [], materials: d.materials || [] };
        save(); renderOut(); renderStock();
        toast('اتقرأ ملف الورشة: ' + (d.orders || []).length + ' طلبية');
      } catch (e) { toast('الملف مش نسخة برنامج ورشة'); }
    };
    fr.readAsText(file);
  }
  function wsOrderName(o, i) {
    var client = '';
    try {
      var raw = window.__wsRaw || {};
      var cl = (raw.clients || []).filter(function (c) { return c.id === o.clientId; })[0];
      if (cl) client = cl.name || '';
    } catch (e) {}
    return (client ? client + ' — ' : '') + (o.name || o.title || ('طلبية ' + (i + 1)));
  }
  function useWsOrder(i) {
    var raw = window.__wsRaw || {};
    var src = (raw.orders || DB.workshop.orders || [])[i];
    if (!src) return;
    var o = cur() || newOrder('طلبية من الورشة');
    if (o.pieces.length && !confirm('الطلبية الحالية فيها قطع. نستبدلها بقطع طلبية الورشة؟')) return;
    var pieces = (src.cuts || []).map(function (c) {
      var d = CL.pieceDefaults(c.type || 'custom');
      Object.keys(c).forEach(function (k) { if (c[k] !== undefined && c[k] !== '') d[k] = c[k]; });
      d.id = uid('pc');
      if (!d.name) d.name = (CL.TYPES.filter(function (t) { return t.id === d.type; })[0] || {}).name || 'قطعة';
      return d;
    });
    if (!pieces.length) { toast('الطلبية دي مفيش فيها قطع في برنامج الورشة'); return; }
    o.pieces = pieces;
    o.name = wsOrderName(src, i);
    o.fromWs = true;
    touch(o); invalidate(); renderAll();
    toast('اتنقلت ' + pieces.length + ' قطعة من طلبية الورشة');
  }
  function cutlistPayload() {
    var C = comp(); if (!C) return null;
    return {
      app: 'cutlist', v: 1, createdAt: new Date().toISOString(), order: C.order.name, client: C.order.client,
      parts: C.items.map(function (it) { return { piece: it.piece, part: it.part, L: it.L, W: it.W, qty: it.qty, mat: matOf(it.mat).name }; }),
      totals: C.totals, sheets: Object.keys(C.nests).map(function (k) {
        return { mat: matOf(k).name, count: C.nests[k].count, waste: C.nests[k].waste };
      })
    };
  }
  function sendToWsOrder(i) {
    var raw = window.__wsRaw;
    if (!raw || !raw.orders) { toast('اختار ملف نسخة الورشة الأول'); return; }
    var o = raw.orders[i]; if (!o) return;
    var payload = cutlistPayload(); if (!payload) return;
    o.cutlist = payload;
    o.cutlistAt = new Date().toISOString();
    toast('قائمة القص اتحطت في الطلبية — نزّل النسخة المحدثة');
    downloadWorkshopBackup();
  }
  function downloadWorkshopBackup() {
    var raw = window.__wsRaw;
    if (!raw) { toast('اختار ملف نسخة الورشة الأول'); return; }
    downloadFile('workshop-backup-' + today() + '-with-cutlist.json', JSON.stringify(raw, null, 1));
  }

  /* ---------- لينك صفحة العميل من برنامج الورشة ---------- */
  function b64uDecode(s) {
    s = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function typeFromName(nm) {
    var s = String(nm || '');
    if (/دولاب|دولاب|خزانة|وابروب/.test(s)) return 'wardrobe';
    if (/كومودينو|كمودينو|كومدينو|nightstand/i.test(s)) return 'commode';
    if (/تسريح|درج.*مراي|vanity/i.test(s)) return 'vanity';
    if (/سرير|bed/i.test(s)) return 'bed';
    if (/بانكيت|بنش|bench/i.test(s)) return 'bench';
    if (/جزام|shoe/i.test(s)) return 'shoe';
    if (/مطبخ|kitchen/i.test(s)) return 'kitchen';
    if (/نيش|niche/i.test(s)) return 'niche';
    if (/ركن|corner/i.test(s)) return 'corner';
    return 'custom';
  }
  function readTrackLink(val) {
    var v = String(val || '').trim();
    var box = $('trackInfo');
    var i = v.indexOf('#d=');
    if (i < 0) { if (box) box.innerHTML = '<div class="warnbox">اللينك مش فيه بيانات طلبية (#d=). انسخ اللينك كامل من برنامج الورشة.</div>'; return; }
    var payload;
    try { payload = JSON.parse(b64uDecode(v.slice(i + 3))); } catch (e) { if (box) box.innerHTML = '<div class="warnbox">اللينك مش مقروء.</div>'; return; }
    var items = payload.items || [];
    if (!items.length) { if (box) box.innerHTML = '<div class="warnbox">الطلبية دي مفيش فيها قطع بمقاسات.</div>'; return; }
    var o = cur() || newOrder('من الورشة');
    var added = [];
    items.forEach(function (it) {
      var t = typeFromName(it.name);
      var d = CL.pieceDefaults(t);
      d.id = uid('pc');
      d.name = it.name || d.name;
      var w = n(it.w), hh = n(it.h), dd = n(it.d);
      if (t === 'bed') { d.l = n(it.h) || d.l; d.w = w || d.w; if (dd) d.d = dd; }
      else if (t === 'corner') { d.l = w || d.l; d.w = dd || d.w; d.h = hh || d.h; }
      else { if (w) d.w = w; if (hh) d.h = hh; if (dd) d.d = dd; }
      d.fromWs = true;
      var q = Math.max(1, Math.round(n(it.qty) || 1));
      for (var k = 0; k < q; k++) {
        var copy = k === 0 ? d : JSON.parse(JSON.stringify(d));
        if (k > 0) { copy.id = uid('pc'); copy.name = (d.name || '') + ' ' + (k + 1); }
        added.push(copy);
      }
    });
    if (o.pieces.length && !confirm('الطلبية الحالية فيها قطع. نضيف قطع طلبية الورشة؟')) return;
    o.pieces = o.pieces.concat(added);
    if (payload.client) o.client = payload.client;
    if (payload.id) o.name = (o.name === 'من الورشة' ? 'طلبية ' + payload.id : o.name);
    touch(o); invalidate(); renderAll();
    var b2 = document.getElementById('trackInfo');
    if (b2) b2.innerHTML = '<div class="okbox">اتقرأت ' + added.length + ' قطعة من طلبية ' + esc(payload.id || '') + (payload.client ? ' — ' + esc(payload.client) : '') + '</div>';
  }

  /* ---------- من برنامج الإنشاءات ---------- */
  function pickArch() {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = function () { readArchFile(inp.files && inp.files[0], true); };
    inp.click();
  }
  function readArchFile(file, inOrder) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var d = JSON.parse(fr.result);
        if (!d || !d.rooms) throw 0;
        window.__arch = d;
        if (inOrder) renderArchPicker(d);
        else { var box = $('archRooms'); if (box) { box.innerHTML = archRoomsHtml(d); bindArchRooms(box, d); } }
        toast('التصميم اتقرأ: ' + d.rooms.length + ' أوضة');
      } catch (e) { toast('الملف مش ملف تصميم من برنامج الإنشاءات'); }
    };
    fr.readAsText(file);
  }
  function archRoomsHtml(d) {
    var rooms = (d.rooms || []).filter(function (r) {
      var nm = String(r.name || '') + ' ' + String(r.type || '');
      return /نوم|bed/i.test(nm) || /مطبخ|kitchen/i.test(nm);
    });
    if (!rooms.length) return '<p class="note">مفيش أوض نوم أو مطابخ في التصميم ده.</p>';
    var h = '<h3>أوض التصميم</h3>';
    rooms.forEach(function (r, i) {
      var w = Math.round((r.w || 0) * 100), dd = Math.round((r.d || 0) * 100);
      var isBed = /نوم|bed/i.test(String(r.name || '') + String(r.type || ''));
      h += '<div class="piece"><div class="ph"><b>' + esc(r.name || (isBed ? 'غرفة نوم' : 'مطبخ')) + '</b>' +
        '<span class="chip">' + w + ' × ' + dd + ' سم</span></div>' +
        '<button class="btn small" data-archadd="' + i + '" data-kind="' + (isBed ? 'bed' : 'kitchen') + '">' +
        (isBed ? 'ضيف قطع الأوضة' : 'ضيف المطبخ') + '</button></div>';
    });
    return h;
  }
  function bindArchRooms(root, d) {
    var rooms = (d.rooms || []).filter(function (r) {
      var nm = String(r.name || '') + ' ' + String(r.type || '');
      return /نوم|bed/i.test(nm) || /مطبخ|kitchen/i.test(nm);
    });
    root.querySelectorAll('[data-archadd]').forEach(function (b) {
      b.onclick = function () {
        var r = rooms[+b.getAttribute('data-archadd')], kind = b.getAttribute('data-kind');
        addFromRoom(r, kind);
      };
    });
  }
  function renderArchPicker(d) {
    var box = $('archPicker');
    if (!box) {
      var card = document.createElement('div');
      card.className = 'card'; card.id = 'archPickerCard';
      card.innerHTML = '<h2>تصميم من برنامج الإنشاءات</h2><div id="archPicker"></div>';
      $('paneOrder').insertBefore(card, $('paneOrder').firstChild.nextSibling);
      box = $('archPicker');
    }
    box.innerHTML = archRoomsHtml(d);
    bindArchRooms(box, d);
  }
  function addFromRoom(r, kind) {
    var o = cur() || newOrder('من التصميم');
    var w = Math.round((r.w || 3) * 100), dd = Math.round((r.d || 3) * 100);
    var shortSide = Math.min(w, dd);
    if (kind === 'bed') {
      var wrW = Math.min(260, Math.max(150, Math.round((shortSide - 60) / 5) * 5));
      var ward = CL.pieceDefaults('wardrobe'); ward.id = uid('pc'); ward.w = wrW; ward.name = 'دولاب';
      var bed = CL.pieceDefaults('bed'); bed.id = uid('pc'); bed.name = 'سرير';
      if (shortSide < 300) { bed.w = 150; bed.l = 195; }
      var c1 = CL.pieceDefaults('commode'); c1.id = uid('pc'); c1.name = 'كومودينو'; c1.w = 50; c1.h = 50; c1.d = 40; c1.drawers = 2; c1.shelves = 0;
      var c2 = JSON.parse(JSON.stringify(c1)); c2.id = uid('pc'); c2.name = 'كومودينو ٢';
      o.pieces = o.pieces.concat([ward, bed, c1, c2]);
    } else {
      var k = CL.pieceDefaults('kitchen'); k.id = uid('pc');
      k.w = Math.max(120, Math.min(300, Math.round((w - 10) / 10) * 10)); k.name = 'مطبخ';
      o.pieces.push(k);
    }
    touch(o); invalidate(); renderAll();
    toast('اتضافت قطع الأوضة (' + Math.round(shortSide) + ' سم عرض)');
  }

  /* ---------- الطباعة والتصدير ---------- */
  function doPrint() {
    var C = comp(); if (!C) return;
    var o = C.order, items = C.items;
    var plyT = C.totals.filter(function (t) { return t.mat === 'ply3'; })[0] || { area: 0, band: 0 };
    var mosT = C.totals.filter(function (t) { return t.mat === 'mosky'; })[0] || { meters: 0 };
    var h = '<div style="border-bottom:3px solid #0b6b4f;margin-bottom:8px;padding-bottom:6px">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
      '<div><div style="font-size:18px;font-weight:800">' + esc(DB.settings.shopName) + '</div>' +
      '<div style="font-size:12px">قائمة قص — ' + esc(o.name) + (o.client ? ' — العميل: ' + esc(o.client) : '') + '</div></div>' +
      '<div style="font-size:12px;text-align:left">' + esc(today()) + '<br>' + esc(DB.settings.phone) + '</div></div></div>';
    h += '<div style="font-size:12px;margin-bottom:6px"><b>الملخص:</b> ' + items.length + ' قطعة · أوجه أبلكاش ' + Math.round(plyT.area) + ' م² · ' +
      'ألواح ' + C.sheetsTotal + ' · موسكي ' + Math.round(mosT.meters) + ' م · شريط ' + Math.round(plyT.band) + ' م · وصلات ' + C.joints + '</div>';

    var groups = CL.groupBySize(items.filter(function (it) { return it.kind !== 'strip'; }));
    h += '<div style="font-size:14px;font-weight:800;margin:8px 0 4px">ترتيب القص (مقاس واحد ورا بعضه)</div>' +
      '<table><thead><tr><th>#</th><th>الطول</th><th>العرض</th><th>العدد</th><th>الخامة</th><th>القطع</th><th>ملاحظات</th></tr></thead><tbody>';
    groups.forEach(function (g, i) {
      var names = Object.keys(g.parts).map(function (k) { return k + '×' + g.parts[k]; }).join(' · ');
      h += '<tr><td>' + (i + 1) + '</td><td><b>' + g.L + '</b></td><td><b>' + g.W + '</b></td><td>' + g.qty + '</td><td>' + esc(matOf(g.mat).name) + '</td><td class="r">' + esc(names) + '</td><td>' + jointNote(C, g) + '</td></tr>';
    });
    h += '</tbody></table>';

    h += '<div style="font-size:14px;font-weight:800;margin:10px 0 4px">كل القطع</div>' +
      '<table><thead><tr><th>القطعة</th><th>الجزء</th><th>الطول</th><th>العرض</th><th>العدد</th><th>الخامة</th></tr></thead><tbody>';
    items.filter(function (it) { return it.kind !== 'strip'; }).forEach(function (it) {
      h += '<tr><td class="r">' + esc(it.piece) + '</td><td class="r">' + esc(it.part) + '</td><td>' + it.L + '</td><td>' + it.W + '</td><td>' + it.qty + '</td><td>' + esc(matOf(it.mat).name) + '</td></tr>';
    });
    h += '</tbody></table>';

    var strips = items.filter(function (it) { return it.mat === 'mosky'; });
    if (strips.length) {
      var sg = {}; strips.forEach(function (it) { sg[it.L] = (sg[it.L] || 0) + it.qty; });
      h += '<div style="font-size:14px;font-weight:800;margin:10px 0 4px">أطوال الموسكي (عرض ' + DB.settings.cfg.frameW + ' سم)</div><table><thead><tr><th>الطول</th><th>العدد</th><th>متر</th></tr></thead><tbody>';
      Object.keys(sg).map(Number).sort(function (a, b) { return b - a; }).forEach(function (k) {
        h += '<tr><td>' + k + '</td><td>' + sg[k] + '</td><td>' + Math.round(k * sg[k] / 100 * 10) / 10 + '</td></tr>';
      });
      h += '</tbody></table>';
    }
    Object.keys(C.nests).forEach(function (k) {
      var res = C.nests[k], m = matOf(k);
      h += '<div class="pagebreak" style="margin-top:10px"><div style="font-size:14px;font-weight:800;margin-bottom:4px">' +
        esc(m.name) + ' — ' + res.count + ' لوح (هالك ' + res.waste + '%)</div><div class="sheets">';
      res.sheets.forEach(function (s, si) {
        h += '<div class="sheet"><h4>لوح ' + (si + 1) + '</h4>' + sheetSvg(s, m, si) + '</div>';
      });
      h += '</div></div>';
    });
    $('printArea').innerHTML = h;
    window.print();
  }

  function exportCSV() {
    var C = comp(); if (!C) return;
    var rows = [['القطعة', 'الجزء', 'الطول', 'العرض', 'العدد', 'الخامة', 'شريط (م)']];
    C.items.forEach(function (it) { rows.push([it.piece, it.part, it.L, it.W, it.qty, matOf(it.mat).name, it.band || 0]); });
    rows.push([]);
    rows.push(['الملخص']);
    C.totals.forEach(function (t) { rows.push([t.name, t.qty, t.area ? t.area + ' م²' : '', t.meters ? t.meters + ' م' : '']); });
    Object.keys(C.nests).forEach(function (k) { rows.push([matOf(k).name + ' — ألواح', C.nests[k].count, 'هالك ' + C.nests[k].waste + '%']); });
    var csv = '\ufeff' + rows.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    downloadFile('cutlist-' + (C.order.name || 'order').replace(/\s+/g, '-') + '-' + today() + '.csv', csv, 'text/csv;charset=utf-8');
  }
  function exportJSON() {
    var C = comp(); if (!C) return;
    downloadFile('cutlist-' + (C.order.name || 'order').replace(/\s+/g, '-') + '-' + today() + '.json', JSON.stringify(cutlistPayload(), null, 1));
  }
  function importOrderFile(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var d = JSON.parse(fr.result);
        if (d.app === 'cutlist' && d.order) {
          var o = newOrder(String(d.order) + ' (مستورد)');
          o.client = d.client || '';
          o.pieces = (d.parts || []).map(function (p) {
            var pc = CL.pieceDefaults('custom'); pc.id = uid('pc'); pc.name = p.piece;
            pc.w = p.L; pc.h = p.W; pc.d = 40; pc.shelves = 0; pc.doors = 0; pc.drawers = 0;
            return pc;
          });
          touch(o); invalidate(); renderAll(); toast('اتستوردت الطلبية');
        } else if (d.orders && d.settings) {
          importBackupObject(d);
        } else { toast('الملف مش ملف طلبية'); }
      } catch (e) { toast('الملف مش صالح'); }
    };
    fr.readAsText(file);
  }
  function importBackup(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      try { importBackupObject(JSON.parse(fr.result)); } catch (e) { toast('الملف مش نسخة صحيحة'); }
    };
    fr.readAsText(file);
  }
  function importBackupObject(d) {
    if (!d.orders || !d.settings) { toast('الملف مش نسخة برنامج القص'); return; }
    if (!confirm('الاسترجاع بيستبدل بيانات برنامج القص باللي في الملف. نكمل؟')) return;
    DB = Object.assign(blank(), d);
    DB.settings.cfg = Object.assign(CL.cfgDefaults(), d.settings.cfg || {});
    save(); invalidate(); renderAll(); toast('اترجعت النسخة');
  }
  function downloadFile(name, content, mime) {
    var blob = new Blob([content], { type: mime || 'application/json;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* ---------- التشغيل ---------- */
  function renderAll() {
    invalidate();
    var onBtn = document.querySelector('#tabs button.on');
    var tab = onBtn ? onBtn.getAttribute('data-tab') : 'order';
    renderOrder();
    if (tab === 'parts') renderParts();
    else if (tab === 'sheets') renderSheets();
    else if (tab === 'stock') renderStock();
    else if (tab === 'out') renderOut();
    window.__CUT = { DB: DB, comp: comp, CL: CL };
  }
  function showTab(t) {
    ['order', 'parts', 'sheets', 'stock', 'out'].forEach(function (k) {
      var p = $('pane' + k.charAt(0).toUpperCase() + k.slice(1));
      if (p) p.classList.toggle('hidden', k !== t);
    });
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === t); });
    if (t === 'parts') renderParts();
    else if (t === 'sheets') renderSheets();
    else if (t === 'stock') renderStock();
    else if (t === 'out') renderOut();
  }
  function init() {
    document.querySelectorAll('#tabs button').forEach(function (b) {
      b.onclick = function () { showTab(b.getAttribute('data-tab')); };
    });
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
    $('btnInstall').onclick = function () {
      if (deferred) { deferred.prompt(); deferred = null; }
      else toast('من كروم: القائمة ← «إضافة إلى الشاشة الرئيسية»');
    };
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('../sw.js').catch(function () {});
    }
    renderAll();
    /* لو اللينك جاي من برنامج التصميم وفيه قطع (#d=) نقراها على طول */
    if (location.hash && location.hash.indexOf('#d=') >= 0) {
      setTimeout(function () {
        try {
          readTrackLink(location.href);
          showTab('parts');
          toast('القطع وصلت من التصميم — دي قايمة القص.');
        } catch (e) {}
      }, 60);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
