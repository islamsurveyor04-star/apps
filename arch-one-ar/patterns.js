/* patterns.js — قراءة قاعدة الأنماط (arch-db.js) وبناء توزيع منها */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ArchPatterns = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function DB() {
    if (typeof ARCH_DB !== 'undefined' && ARCH_DB) return ARCH_DB;
    if (typeof window !== 'undefined' && window.ARCH_DB) return window.ARCH_DB;
    return null;
  }

  function splitType(t) { var p = String(t).split('@'); return { type: p[0], code: p[1] === 'code' }; }

  function dims(SPEC, t, code, useCode) {
    var s = SPEC[t] || { hardW: 1, hardD: 1 };
    var w = s.hardW, d = s.hardD;
    if (code && useCode && t === 'bedroom') { w = 2.5; d = 3.0; }  // مقاس الكود م94 — بس لو السويتش مفتوح
    return { w: w, d: d };
  }

  function programOf(inp) {
    var need = { stair: !!inp.stairs, kitchen: (+inp.kitchens || 0) > 0, bath: (+inp.baths || 0) > 0, beds: Math.max(0, Math.round(+inp.beds || 0)) };
    return need;
  }

  /* الأنماط اللي تتركب على المساحة الصافية والبرنامج */
  function patternTypes(p) {
    var out = [];
    var push = function (arr) { (arr || []).forEach(function (t) { out.push(String(t).split('@')[0]); }); };
    if (p.spec) { push(p.spec.rows); push(p.spec.left); push(p.spec.right); push(p.spec.main); push(p.spec.side); push(p.spec.upper); }
    return out;
  }

  function fit(geom, inp, SPEC) {
    var db = DB(); if (!db || !db.patterns) return [];
    var need = programOf(inp);
    return db.patterns.filter(function (p) {
      if (p.type === 'reference') return false;          // أنماط مرجعية موثقة: قواعد ومقاسات مش توليد هندسي
      if (!p.spec) return false;
      if (p.minFootprint.w > geom.bw + 0.01 || p.minFootprint.d > geom.bd + 0.01) return false;
      if (p.beds < need.beds) return false;
      if (need.stair && p.stair === 'none') return false;
      // نوع المبنى: النمط اللي فيه محل/جراج مايتعرضش إلا لو المستخدم طلبه
      var ts = patternTypes(p);
      if (!inp.shop && ts.indexOf('shop') >= 0) return false;
      if (!inp.parking && ts.indexOf('parking') >= 0) return false;
      if (inp.shop && ts.indexOf('shop') < 0) return false;
      // مطابقة البرنامج: النمط لازم يغطي اللي المستخدم طلبه بالظبط (وإلا يبقى مرجع مش مقترح)
      var has = function (t) { return ts.indexOf(t) >= 0; };
      var pBeds = ts.filter(function (t) { return t === 'master' || t === 'bedroom'; }).length;
      if (pBeds !== need.beds) return false;
      if (need.kitchen && !has('kitchen')) return false;
      if (need.bath && !(has('bath') || has('masterBath') || has('guestWC'))) return false;
      if (inp.reception && !has('reception')) return false;
      if (inp.living && !has('living')) return false;
      if (inp.guestWC && !has('guestWC')) return false;
      if (inp.laundry && !has('laundry')) return false;
      if (inp.store && !has('store')) return false;
      return true;
    });
  }

  function comfort(SPEC, t) {
    var db = DB();
    if (db && db.rooms && db.rooms[t] && db.rooms[t].design && db.rooms[t].design.comfortable) {
      var c = db.rooms[t].design.comfortable;
      if (c && c.w) return { w: c.w, d: c.d };
    }
    var s = SPEC[t] || {};
    return { w: (s.hardW || 1) * 1.3, d: (s.hardD || 1) * 1.3 };
  }

  /* توزيع بالحدود: كل فراغ ياخد حتى المريح، والباقي للأكبر */
  function allocCapped(min, comf, extra) {
    var out = min.slice(), i, room = extra;
    for (i = 0; i < out.length && room > 0; i++) { var add = Math.min(room, Math.max(0, comf[i] - out[i])); out[i] += add; room -= add; }
    var sum = 0; out.forEach(function (v) { sum += v; });
    for (i = 0; i < out.length && room > 0; i++) { out[i] += room * (out[i] / sum); }
    return out;
  }

  function alloc(min, extra, count) {
    var sum = 0, i; for (i = 0; i < count; i++) sum += min[i];
    var out = [], acc = 0;
    for (i = 0; i < count; i++) { out.push(min[i] + (sum > 0 ? extra * (min[i] / sum) : extra / count)); acc += out[i]; }
    return out;
  }

  function room(SPEC, t, x, y, w, d, extra) {
    var r = { type: t, name: (SPEC[t] && SPEC[t].name) || t, x: x, y: y, w: w, d: d, index: 0 };
    if (extra) for (var k in extra) r[k] = extra[k];
    return r;
  }

  /* يبني توزيعًا كاملًا من نمط: صفوف متراكبة في العمق، أو L، أو أعمدة */
  function buildPlan(inp, geom, pat, SPEC) {
    var useCode = !!inp.codeMin;
    var rows = [], x0 = geom.x0, y0 = geom.y0, bw = geom.bw, bd = geom.bd;
    var rooms = [], i, j;

    if (pat.type === 'rows') {
      var SLEEP = ['master', 'bedroom', 'masterBath', 'bedroom@code', 'master@code'];
      var isSleepRow = function (r) { return r.every(function (t) { return SLEEP.indexOf(t) >= 0; }); };
      rows = pat.spec.rows.filter(function (r) { return !isSleepRow(r); });
      var upperRows = pat.spec.upper ? pat.spec.upper : (rows.length ? null : pat.spec.rows);
      if (!rows.length) rows = [['reception', 'kitchen', 'bath']];
      var minD = rows.map(function (r) { var m = 0; r.forEach(function (t) { var s = splitType(t); m = Math.max(m, dims(SPEC, s.type, s.code, useCode).d); }); return m; });
      var sumD = 0; minD.forEach(function (v) { sumD += v; });
      // لو النمط مفيهوش طرقة: نضيف طرقة خلفية بعرض 1.10-1.20 لو العمق يسمح (كل غرفة بابها عليها)
      var hasCorr = false;
      rows.forEach(function (r) { if (r.indexOf('corridor') >= 0) hasCorr = true; });
      var corrD = 0;
      if (!hasCorr && bd - sumD >= 0.9) corrD = Math.min(1.2, bd - sumD);
      // مدخل: شريط جانبي من الشارع للطرقة لو النمط مفيهوش مدخل
      var hasEnt = false;
      rows.forEach(function (r) { if (r.indexOf('entrance') >= 0) hasEnt = true; });
      var entW = hasEnt ? 0 : 1.4;
      if (entW && bw - entW < 3.0) entW = 0;
      // سقف شد للعمق: النمط مايمططش الفراغ (كان بيطلع ريسبشن ٣٫٦×٧٫٨)
      var capD = rows.map(function (r, ix) {
        var m = minD[ix];
        r.forEach(function (t) { var sp = splitType(t); var sd = SPEC[sp.type] || {}; m = Math.max(m, (sd.hardD || 2.4) * 1.7); });
        return m;
      });
      var ds = allocCapped(minD, capD, Math.max(0, bd - sumD - corrD));
      var y = y0;
      for (i = 0; i < rows.length; i++) {
        var types = rows[i].map(function (t) { var s = splitType(t); return { t: s.type, code: s.code }; });
        var minW = types.map(function (o) { return dims(SPEC, o.t, o.code, useCode).w; });
        var sumW = 0; minW.forEach(function (v) { sumW += v; });
        var comfW = types.map(function (o) { return comfort(SPEC, o.t).w; });
        var ws = allocCapped(minW, comfW, Math.max(0, bw - entW - sumW));
        var x = x0;
        for (j = 0; j < types.length; j++) { rooms.push(room(SPEC, types[j].t, x, y, ws[j], ds[i])); x += ws[j]; }
        y += ds[i];
      }
      if (entW && corrD > 0) rooms.push(room(SPEC, 'entrance', x0 + bw - entW, y0, entW, bd - corrD));
      if (corrD > 0) rooms.push(room(SPEC, 'corridor', x0, y, bw, corrD, { main: true }));
      // الدور الأول: يتُرسم كامل (غرف + طرقة + سلم لو داخلي)
      var upPlan = null;
      if (upperRows && upperRows.length) {
        upPlan = buildUpper(inp, geom, pat, SPEC, upperRows, useCode);
        if (upPlan && upPlan.infeasible) return upPlan;
      }
      return { rooms: rooms, upper: upPlan, dropped: [], corridorW: inp.corridorW, bands: rows.length, patternId: pat.id, externalStair: pat.stair === 'external' };
    }

    if (pat.type === 'L') {
      var side = pat.spec.side.map(function (t) { var s = splitType(t); return { t: s.type, code: s.code }; });
      var main = pat.spec.main.map(function (t) { var s = splitType(t); return { t: s.type, code: s.code }; });
      var sideW = 0; side.forEach(function (o) { sideW = Math.max(sideW, dims(SPEC, o.t, o.code, useCode).w); });
      var minSD = side.map(function (o) { return dims(SPEC, o.t, o.code, useCode).d; });
      var sumSD = 0; minSD.forEach(function (v) { sumSD += v; });
      var sd = alloc(minSD, Math.max(0, bd - sumSD), side.length);
      var sy = y0;
      for (j = 0; j < side.length; j++) { rooms.push(room(SPEC, side[j].t, x0 + bw - sideW, sy, sideW, sd[j])); sy += sd[j]; }
      var mw = bw - sideW;
      var mainW = main.map(function (o) { return dims(SPEC, o.t, o.code, useCode).w; });
      var sumMW = 0; mainW.forEach(function (v) { sumMW += v; });
      var mws = alloc(mainW, Math.max(0, mw - sumMW), main.length);
      var mx = x0;
      var mainD = 0; main.forEach(function (o) { mainD = Math.max(mainD, dims(SPEC, o.t, o.code, useCode).d); });
      for (j = 0; j < main.length; j++) { rooms.push(room(SPEC, main[j].t, mx, y0, mws[j], Math.min(bd, Math.max(mainD, bd * 0.7)))); mx += mws[j]; }
      return { rooms: rooms, dropped: [], corridorW: inp.corridorW, bands: 2, patternId: pat.id };
    }

    /* columns: عمودان وطرقة بينهما */
    var cw = Math.max(1.1, +inp.corridorW || 1.2);
    var L = pat.spec.left.map(function (t) { var s = splitType(t); return { t: s.type, code: s.code }; });
    var R = pat.spec.right.map(function (t) { var s = splitType(t); return { t: s.type, code: s.code }; });
    var lw = 0, rw = 0;
    L.forEach(function (o) { lw = Math.max(lw, dims(SPEC, o.t, o.code, useCode).w); });
    R.forEach(function (o) { rw = Math.max(rw, dims(SPEC, o.t, o.code, useCode).w); });
    var availW = bw - cw - lw - rw;
    if (availW < -0.01) return { infeasible: true, reason: 'عرض المبنى ' + bw.toFixed(2) + ' م ما يكفيش عمودين ' + lw.toFixed(2) + '+' + rw.toFixed(2) + ' وطرقة ' + cw.toFixed(2) + ' م.' };
    lw += availW / 2; rw += availW / 2;
    function stack(list, x, w) {
      var mn = list.map(function (o) { return dims(SPEC, o.t, o.code, useCode).d; });
      var sum = 0; mn.forEach(function (v) { sum += v; });
      var dsx = alloc(mn, Math.max(0, bd - sum), list.length), y = y0;
      for (var k = 0; k < list.length; k++) { rooms.push(room(SPEC, list[k].t, x, y, w, dsx[k])); y += dsx[k]; }
    }
    stack(L, x0, lw);
    rooms.push(room(SPEC, 'corridor', x0 + lw, y0, cw, bd));
    stack(R, x0 + lw + cw, rw);
    return { rooms: rooms, dropped: [], corridorW: cw, bands: 2, patternId: pat.id };
  }

  function schemes(inp, geom, SPEC) {
    return fit(geom, inp, SPEC).map(function (p) {
      return { key: 'pat-' + p.id, name: 'نمط ' + p.id + ' — ' + p.name, idea: p.notes + ' (من قاعدة الأنماط، مصدره: ' + (p.sources || []).join('، ') + ')', pattern: p };
    });
  }

  /* الدور الأول: صف غرف + حمام على الطرقة + طرقة، وسلم داخلي لو السلّم جوّه البيت */
  function buildUpper(inp, geom, pat, SPEC, upperRows, useCode) {
    var bw = geom.bw, bd = geom.bd, x0 = geom.x0, y0 = geom.y0;
    var cw = 1.10;                       // حد الكود (م100)
    var needStair = pat.stair === 'internal';
    var stairW = 2.2, bW = 1.4, bD = 2.0;
    var types = upperRows[0].map(function (t) { var s = splitType(t); return { t: s.type, code: s.code }; });
    var hasBath = types.some(function (o) { return o.t === 'bath' || o.t === 'masterBath'; });
    var dropped = [];

    function build(list) {
      var usableW = bw - (needStair ? stairW : 0);
      var minW = list.map(function (o) { return dims(SPEC, o.t, o.code, useCode).w; });
      var sumW = 0; minW.forEach(function (v) { sumW += v; });
      var bathW = hasBath ? 0 : bW;
      var roomD = bd - cw;
      if (sumW + bathW + 0.3 > usableW || roomD < 2.6) return null;
      var rooms = [];
      var ws = allocCapped(minW, list.map(function (o) { return comfort(SPEC, o.t).w; }), Math.max(0, usableW - sumW - bathW));
      var x = x0;
      for (var i = 0; i < list.length; i++) { rooms.push(room(SPEC, list[i].t, x, y0, ws[i], roomD)); x += ws[i]; }
      if (!hasBath) { rooms.push(room(SPEC, 'bath', x, y0, bW, roomD, { upperBath: true })); x += bW; }
      if (needStair) rooms.push(room(SPEC, 'stair', x0 + bw - stairW, y0, stairW, Math.min(3.0, roomD)));
      var bn = 0, ban = 0;
      rooms.forEach(function (r) {
        if (r.type === 'bedroom') { bn++; r.name = 'غرفة نوم ' + (bn + 1); }
        if (r.type === 'bath') { ban++; if (ban > 1) r.name = 'حمام ' + ban; }
      });
      rooms.push(room(SPEC, 'corridor', x0, y0 + roomD, bw, cw, { main: true, upperHall: true }));
      return { rooms: rooms, infeasible: false, dropped: dropped.slice() };
    }

    var res = build(types);
    if (!res && !hasBath) {
      var list2 = types.slice();
      for (var k = list2.length - 1; k >= 0; k--) {
        if (list2[k].t === 'bedroom' || list2[k].t === 'master') { list2.splice(k, 1); dropped.push('أوضة'); break; }
      }
      if (list2.length) res = build(list2);
      if (res) res.note = 'الحمام على الطرقة نزل بعدد أوض أقل: الدور الأول ' + list2.length + ' أوض + حمام. تلات أوض + حمام محتاجة واجهة 10.20 م (2.50+3.00+3.00+1.40 حمام + 0.30 هدر) أو عمق قطعة 6.50 م يحط الحمام في صف تاني. على 8.50 م الأوضة التالتة لازم تنزل الأرضي.';
    }
    if (!res) {
      return { infeasible: true, reason: 'الدور الأول محتاج حمام على الطرقة، ومفيش عرض يكفيه مع الأوض على ' + bw.toFixed(2) + ' م. البديل: أوضتين + حمام، أو توسيع الواجهة لـ9.00 م.' };
    }
    return res;
  }

  return { fit: fit, buildPlan: buildPlan, schemes: schemes, dims: dims, buildUpper: buildUpper };
});
