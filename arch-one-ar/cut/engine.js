/* محرّك القص — كل الأرقام بالسنتمتر. بيحوّل قطع الأوضة (كبس موسكي + أبلكاش) لقائمة قطع
   ولتوزيع على الألواح. مفيش أي مكتبات خارجية. */
(function (root) {
  'use strict';

  /* ---------- الخامات ---------- */
  var MATERIALS = [
    { id: 'ply3', name: 'أبلكاش 3 مم', w: 152.5, h: 152.5, t: 0.3, sheet: true, price: 300, color: '#f0c987' },
    { id: 'mdf18', name: 'MDF 18 مم', w: 244, h: 122, t: 1.8, sheet: true, price: 1000, color: '#c9b8a0' },
    { id: 'mdf12', name: 'MDF 12 مم', w: 244, h: 122, t: 1.2, sheet: true, price: 667, color: '#d8c9b4' },
    { id: 'kontr', name: 'كونتر', w: 244, h: 122, t: 1.8, sheet: true, price: 700, color: '#cbb79a' },
    { id: 'mosky', name: 'موسكي (أطوال)', sheet: false, t: 2, price: 0, color: '#b98d5a' }
  ];

  var TYPES = [
    { id: 'wardrobe', name: 'دولاب' },
    { id: 'commode', name: 'كومودينو' },
    { id: 'vanity', name: 'تسريحة' },
    { id: 'bed', name: 'سرير' },
    { id: 'bench', name: 'بانكيت' },
    { id: 'shoe', name: 'جزامة' },
    { id: 'kitchen', name: 'مطبخ' },
    { id: 'niche', name: 'نيش' },
    { id: 'corner', name: 'ركنة' },
    { id: 'custom', name: 'قطعة بأي مقاس' }
  ];

  function n(v) { var x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function r1(x) { return Math.round(x * 10) / 10; }

  function cfgDefaults() {
    return {
      thick: 2.7,        /* سمك الجوانب الداخلية (كبس بوجهين) */
      back: 0.3,         /* أبلكاش الظهر */
      frameW: 3,         /* عرض شريط الموسكي في الكبس */
      railGap: 15,       /* المسافة بين عوارض الكبس */
      gapDoor: 0.2,      /* خلوص الباب */
      doorOverlap: 2,    /* تراكب أبواب الجرار */
      trackGap: 5,       /* مسافة التراك فوق الباب الجرار */
      drawerH: 20,       /* ارتفاع واجهة الدرج */
      minOffcut: 30,     /* أصغر قصاصة تنفع (سم) */
      faces: 2,          /* عدد أوجه الأبلكاش للوح الكبس */
      kabs: true,        /* كبس: اللوح = وجهين + عارضة موسكي */
      edging: true,      /* حساب شريط الحواف */
      directMat: 'mdf18' /* خامة اللوح لما الكبس مقفول */
    };
  }

  function pieceDefaults(type) {
    var b = { type: type, name: '', w: 200, h: 240, d: 60, shelves: 3, doors: 2, drawers: 0, rods: 0,
      doorType: 'hinged', t: '', back: '', drawerH: '', mat: 'ply3', faceMat: '', note: '', grain: 'L' };
    if (type === 'wardrobe') { b.w = 260; b.h = 240; b.d = 60; b.shelves = 4; b.doors = 3; b.doorType = 'sliding'; b.rods = 2; b.name = 'دولاب'; }
    else if (type === 'commode') { b.w = 120; b.h = 80; b.d = 45; b.shelves = 2; b.doors = 0; b.drawers = 3; b.name = 'كومودينو'; }
    else if (type === 'vanity') { b.w = 120; b.h = 80; b.d = 45; b.shelves = 2; b.doors = 0; b.drawers = 1; b.name = 'تسريحة'; }
    else if (type === 'bench') { b.w = 120; b.h = 45; b.d = 45; b.shelves = 0; b.doors = 0; b.drawers = 2; b.name = 'بانكيت'; }
    else if (type === 'shoe') { b.w = 100; b.h = 120; b.d = 35; b.shelves = 4; b.doors = 2; b.name = 'جزامة'; }
    else if (type === 'kitchen') { b.w = 180; b.h = 85; b.d = 60; b.shelves = 1; b.doors = 2; b.drawers = 3; b.name = 'مطبخ'; }
    else if (type === 'niche') { b.w = 120; b.h = 220; b.d = 35; b.shelves = 4; b.doors = 0; b.name = 'نيش'; }
    else if (type === 'bed') { return { type: 'bed', name: 'سرير', l: 200, w: 160, h: 110, sideH: 30, slats: 12, t: '', mat: 'ply3', note: '', grain: 'L' }; }
    else if (type === 'corner') { return { type: 'corner', name: 'ركنة', l: 240, w: 90, h: 90, seatH: 40, segs: 3, t: '', mat: 'ply3', note: '', grain: 'L' }; }
    else if (type === 'custom') { b.name = 'قطعة'; b.w = 100; b.h = 100; b.d = 40; b.shelves = 0; b.doors = 1; b.drawers = 0; }
    return b;
  }

  /* ---------- قطع كل نوع ---------- */
  /* كل قطعة: { part, L, W, qty, kind: 'panel'|'face'|'strip'|'direct', band } */
  function panelsOf(p, c) {
    var out = [];
    var W = n(p.w), H = n(p.h), D = n(p.d), T = n(p.t) || c.thick;
    var shelves = Math.max(0, Math.round(n(p.shelves)));
    var doors = Math.max(0, Math.round(n(p.doors)));
    var drawers = Math.max(0, Math.round(n(p.drawers)));

    if (p.type === 'bed') {
      var L = n(p.l), BW = n(p.w), S = n(p.sideH) || 30, headH = n(p.h) || 110;
      var slats = Math.max(0, Math.round(n(p.slats)));
      if (!L || !BW || !S) return out;
      out.push({ part: 'جانب السرير', L: L, W: S, qty: 2, kind: 'panel', band: 1 });
      out.push({ part: 'مقدمة السرير', L: BW - 2 * T, W: S, qty: 1, kind: 'panel', band: 1 });
      out.push({ part: 'مؤخرة السرير', L: BW - 2 * T, W: S, qty: 1, kind: 'panel', band: 1 });
      out.push({ part: 'لوحة الرأس', L: headH, W: BW, qty: 1, kind: 'panel', band: 3 });
      if (slats) out.push({ part: 'عوارض التختة (ملل)', L: BW - 4, W: 8, qty: slats, kind: 'strip' });
      return out;
    }
    if (p.type === 'corner') {
      var CL = n(p.l), CW = n(p.w), CH = n(p.h) || 90, segs = Math.max(1, Math.round(n(p.segs) || 3));
      if (!CL || !CW) return out;
      out.push({ part: 'قاعدة الركنة', L: CL, W: CW, qty: 1, kind: 'panel', band: 3 });
      out.push({ part: 'ظهر الركنة', L: CL, W: CH, qty: 1, kind: 'panel', band: 3 });
      out.push({ part: 'ذراع الركنة', L: CW, W: CH, qty: 2, kind: 'panel', band: 3 });
      out.push({ part: 'مخدع', L: r2(CL / segs), W: 20, qty: segs, kind: 'panel', band: 3 });
      out.push({ part: 'عوارض الركنة', L: CW - 4, W: 8, qty: segs * 2, kind: 'strip' });
      return out;
    }

    /* الجسم (دولاب/كومودينو/تسريحة/بانكيت/جزامة/مطبخ/نيش/قطعة) */
    if (!W || !H || !D) return out;
    out.push({ part: 'سقف', L: W, W: D, qty: 1, kind: 'panel', band: 1 });
    out.push({ part: 'جانب يمين', L: H - T, W: D, qty: 1, kind: 'panel', band: 1 });
    out.push({ part: 'جانب شمال', L: H - T, W: D, qty: 1, kind: 'panel', band: 1 });
    out.push({ part: 'أرضية', L: W - 2 * T, W: D, qty: 1, kind: 'panel', band: 1 });
    if (shelves) out.push({ part: 'رف', L: W - 2 * T - 0.2, W: D - c.back - 0.3, qty: shelves, kind: 'panel', band: 1 });
    if (doors) {
      var dh, dw, de;
      if (p.doorType === 'sliding') { dh = H - c.trackGap; dw = (W + (doors - 1) * c.doorOverlap) / doors; de = 2; }
      else { dh = H - 0.4; dw = (W - (doors + 1) * c.gapDoor) / doors; de = 4; }
      out.push({ part: p.doorType === 'sliding' ? 'باب جرار' : 'باب', L: dh, W: dw, qty: doors, kind: 'panel', band: de });
    }
    if (drawers) {
      var dh2 = n(p.drawerH) || c.drawerH;
      out.push({ part: 'واجهة درج', L: dh2, W: W - 2 * T - 0.4, qty: drawers, kind: 'panel', band: 4 });
      out.push({ part: 'قاعدة درج (أبلكاش)', L: W - 2 * T - 2.6, W: D - 3, qty: drawers, kind: 'back', band: 0 });
    }
    out.push({ part: 'ظهر', L: W, W: H, qty: 1, kind: 'back', band: 0 });
    return out;
  }

  /* تحويل اللوح لعناصر قص: أوجه أبلكاش + عوارض موسكي (كبس) أو لوح مباشر */
  function expand(piece, c) {
    var panels = panelsOf(piece, c), items = [];
    var pw = n(piece.w), ph = n(piece.h), pd = n(piece.d);
    var pid = piece.id || '';
    var pname = piece.name || (TYPES.filter(function (t) { return t.id === piece.type; })[0] || {}).name || 'قطعة';

    panels.forEach(function (pn) {
      var L = r2(Math.max(0, pn.L)), W = r2(Math.max(0, pn.W));
      if (!L || !W) return;
      var qty = pn.qty;
      var bandLen = 0;
      if (c.edging && pn.band) bandLen = (pn.band >= 4 ? 2 * (L + W) : pn.band >= 2 ? L + W : L) * qty / 100;
      if (pn.kind === 'strip') {
        items.push({ pieceId: pid, piece: pname, part: pn.part, L: L, W: W, qty: qty, mat: 'mosky', kind: 'strip',
          band: 0, note: '' });
        return;
      }
      if (pn.kind === 'back' || !c.kabs) {
        /* ظهر: وجه أبلكاش واحد — أو لوح مباشر لما الكبس مقفول */
        var m = pn.kind === 'back' ? (piece.mat || 'ply3') : (piece.mat && piece.mat !== 'ply3' ? piece.mat : (c.directMat || 'mdf18'));
        items.push({ pieceId: pid, piece: pname, part: pn.part, L: L, W: W, qty: qty,
          mat: m, kind: 'face', band: r2(bandLen), note: pn.kind === 'back' ? 'وجه واحد' : '' });
        return;
      }
      /* كبس: وجهين + عوارض */
      var fw = c.frameW, faces = c.faces || 2;
      items.push({ pieceId: pid, piece: pname, part: pn.part, L: L, W: W, qty: qty * faces,
        mat: piece.mat || 'ply3', kind: 'face', band: r2(bandLen), note: faces === 2 ? 'وجهين' : 'وجه' });
      /* عوارض: ٢ طول + ٢ عرض + عوارض وسطية */
      var shortL = r2(W - 2 * fw);
      var rails = Math.max(0, Math.round((L - 2 * fw) / c.railGap) - 1);
      var strips = [];
      strips.push({ L: L, qty: 2, lbl: 'عارضة طول' });
      if (shortL > 0) strips.push({ L: shortL, qty: 2 + rails, lbl: 'عارضة عرض' });
      strips.forEach(function (s) {
        if (s.L > 0 && s.qty > 0) items.push({ pieceId: pid, piece: pname, part: pn.part + ' — ' + s.lbl, L: r2(s.L), W: fw,
          qty: s.qty * qty, mat: 'mosky', kind: 'strip', band: 0, note: '' });
      });
    });
    return items;
  }

  function build(order, settings) {
    var c = Object.assign(cfgDefaults(), (settings && settings.cfg) || {});
    var pieces = (order && order.pieces) || [];
    var items = [];
    pieces.forEach(function (p) { items = items.concat(expand(p, c)); });
    /* دمج المتطابق تمامًا (نفس القطعة/الجزء/المقاس/الخامة) */
    var map = {};
    items.forEach(function (it) {
      var k = [it.pieceId, it.part, it.L, it.W, it.mat, it.kind].join('|');
      if (!map[k]) map[k] = Object.assign({}, it);
      else { map[k].qty += it.qty; map[k].band = r2(map[k].band + it.band); }
    });
    var merged = Object.keys(map).map(function (k) { return map[k]; });
    return { items: merged, cfg: c };
  }

  /* ---------- التوزيع على الألواح ---------- */
  function sheetOf(matId, settings) {
    var list = (settings && settings.materials) || MATERIALS;
    var m = list.filter(function (x) { return x.id === matId; })[0] || MATERIALS[0];
    return { id: m.id, name: m.name, w: n(m.w), h: n(m.h), price: n(m.price), color: m.color };
  }

  /* رص الأرفف: كل صف بعرض اللوح (ينفع على منشار اللوح) */
  function packShelf(sheet, items, allowRot) {
    var W = sheet.w, H = sheet.h;
    var rows = [], y = 0, cur = null, failed = [];
    items.forEach(function (it) {
      var w = it.w, h = it.h, rot = false;
      if (w > W + 1e-6 && allowRot && it.h <= W + 1e-6) { var t = w; w = h; h = t; rot = true; }
      if (w > W + 1e-6) { failed.push(it); return; }
      /* يلاقي أي صف فيه مساحة فاضية بنفس الارتفاع أو أكبر */
      for (var ri = rows.length - 1; ri >= 0; ri--) {
        var rr = rows[ri];
        if (rr.used + w <= W + 1e-6 && h <= rr.h + 1e-6) {
          rr.items.push({ x: rr.used, y: rr.y, w: w, h: h, rot: rot, ref: it.ref });
          rr.used += w;
          return;
        }
      }
      if (allowRot && !rot) {
        var w2 = h, h2 = w;
        for (var rj = rows.length - 1; rj >= 0; rj--) {
          var r2r = rows[rj];
          if (w2 <= W + 1e-6 && r2r.used + w2 <= W + 1e-6 && h2 <= r2r.h + 1e-6) {
            r2r.items.push({ x: r2r.used, y: r2r.y, w: w2, h: h2, rot: true, ref: it.ref });
            r2r.used += w2;
            return;
          }
        }
      }
      var ny = cur ? cur.y + cur.h : 0;
      if (allowRot && ny + h > H + 1e-6 && ny + w <= H + 1e-6) { var t2 = w; w = h; h = t2; rot = true; }
      if (ny + h > H + 1e-6) { failed.push(it); return; }
      cur = { y: ny, h: h, used: w, items: [{ x: 0, y: ny, w: w, h: h, rot: rot, ref: it.ref }] };
      rows.push(cur);
    });
    var totalH = 0;
    rows.forEach(function (r) { totalH = Math.max(totalH, r.y + r.h); });
    var offcuts = [];
    rows.forEach(function (r) {
      var right = W - r.used;
      if (right >= 1 && r.h >= 1) offcuts.push({ w: r2(right), h: r2(r.h) });
    });
    var bottom = H - totalH;
    if (bottom >= 1) offcuts.push({ w: r2(W), h: r2(bottom) });
    return { rows: rows, failed: failed, usedH: r2(totalH), offcuts: offcuts };
  }

  function area(list) { return list.reduce(function (s, x) { return s + x.w * x.h; }, 0); }

  /* تقطيع القطعة لو أكبر من اللوح: ترجع الأجزاء وعدد الوصلات */
  function splitForSheet(L, W, sw, sh) {
    function plan(a, b) {
      var n1 = Math.ceil(a / sw - 1e-6) || 1, n2 = Math.ceil(b / sh - 1e-6) || 1;
      return { n1: n1, n2: n2, total: n1 * n2, segL: a / n1, segW: b / n2 };
    }
    if (L <= sw + 1e-6 && W <= sh + 1e-6) return { parts: [{ L: L, W: W }], joints: 0 };
    if (W <= sw + 1e-6 && L <= sh + 1e-6) return { parts: [{ L: W, W: L, rot: true }], joints: 0 };
    var a = plan(L, W), b = plan(W, L);
    var best = a.total <= b.total ? { p: a, rot: false } : { p: b, rot: true };
    var segL = best.rot ? best.p.segW : best.p.segL;
    var segW = best.rot ? best.p.segL : best.p.segW;
    var out = [];
    for (var i = 0; i < best.p.n1; i++) for (var j = 0; j < best.p.n2; j++) out.push({ L: r2(segL), W: r2(segW) });
    return { parts: out, joints: out.length - 1 };
  }

  /* يرص مجموعة قطع على ألواح مقاس واحد: ألواح + هالك + قصاصات + وصلات */
  function nest(items, sheet, settings, offcutsAvail) {
    var c = Object.assign(cfgDefaults(), (settings && settings.cfg) || {});
    var minO = n(c.minOffcut) || 30;
    var expanded = [], splitInfo = {}, fromOffcuts = [];
    items.forEach(function (it, idx) {
      var q = Math.max(0, Math.round(it.qty));
      if (!q) return;
      var sp = splitForSheet(it.L, it.W, sheet.w, sheet.h);
      splitInfo[idx] = { joints: sp.joints, pieces: sp.parts.length };
      for (var i = 0; i < q; i++) {
        sp.parts.forEach(function (pc, pi) {
          var rec = {
            w: pc.L, h: pc.W,
            ref: { item: it, idx: idx, unit: i, part: pi, joints: sp.joints, pieces: sp.parts.length,
              label: it.part + (sp.parts.length > 1 ? ' ' + (pi + 1) + '/' + sp.parts.length : '') }
          };
          /* قصاصة من المخزون؟ */
          if (offcutsAvail && offcutsAvail.length) {
            for (var oi = 0; oi < offcutsAvail.length; oi++) {
              var oc = offcutsAvail[oi];
              if (oc.mat && oc.mat !== sheet.id) continue;
              if (!(oc.qty > 0)) continue;
              if ((pc.L <= n(oc.w) + 1e-6 && pc.W <= n(oc.h) + 1e-6) || (pc.W <= n(oc.w) + 1e-6 && pc.L <= n(oc.h) + 1e-6)) {
                oc.qty = n(oc.qty) - 1;
                fromOffcuts.push({ part: rec.ref.label, piece: it.piece, L: pc.L, W: pc.W, offcut: { w: oc.w, h: oc.h }, id: oc.id });
                rec.skip = true;
                break;
              }
            }
          }
          if (!rec.skip) expanded.push(rec);
        });
      }
    });
    if (!expanded.length) return { sheets: [], count: 0, usedArea: 0, sheetArea: r2(sheet.w * sheet.h), waste: 0, offcuts: [], unplaced: [], splitInfo: splitInfo, fromOffcuts: fromOffcuts };

    var orders = [
      expanded.slice().sort(function (a, b) { return (b.w * b.h) - (a.w * a.h); }),
      expanded.slice().sort(function (a, b) { return Math.max(b.w, b.h) - Math.max(a.w, a.h); }),
      expanded.slice().sort(function (a, b) { return b.h - a.h || b.w - a.w; })
    ];
    var best = null;
    orders.forEach(function (list) {
      var remaining = list.slice(), sheets = [], guard = 0;
      while (remaining.length && guard++ < 300) {
        var res = packShelf(sheet, remaining, true);
        if (!res.rows.length) { sheets.push({ rows: [], items: [], offcuts: [], usedH: 0 }); break; }
        var placedKeys = {};
        res.rows.forEach(function (r) { r.items.forEach(function (x) { placedKeys[x.ref.idx + ':' + x.ref.unit + ':' + x.ref.part] = 1; }); });
        var next = remaining.filter(function (x) { return !placedKeys[x.ref.idx + ':' + x.ref.unit + ':' + x.ref.part]; });
        var sheetItems = [];
        res.rows.forEach(function (r) { r.items.forEach(function (x) { sheetItems.push(x); }); });
        sheets.push({ rows: res.rows, items: sheetItems, offcuts: res.offcuts, usedH: res.usedH });
        if (next.length === remaining.length) break;
        remaining = next;
      }
      if (!best || sheets.length < best.sheets.length ||
        (sheets.length === best.sheets.length && usedArea(sheets) > usedArea(best.sheets))) {
        best = { sheets: sheets, remaining: remaining };
      }
    });

    var used = usedArea(best.sheets);
    var sheetArea = sheet.w * sheet.h;
    var offcuts = [];
    best.sheets.forEach(function (s) {
      (s.offcuts || []).forEach(function (o) { if (o.w >= minO && o.h >= minO) offcuts.push({ w: o.w, h: o.h, mat: sheet.id }); });
    });
    return {
      sheets: best.sheets, count: best.sheets.length, usedArea: r2(used / 10000),
      sheetArea: r2(sheetArea / 10000), waste: best.sheets.length ? r2(Math.max(0, 1 - used / (best.sheets.length * sheetArea)) * 100) : 0,
      offcuts: offcuts, unplaced: best.remaining || [], splitInfo: splitInfo, fromOffcuts: fromOffcuts
    };
  }
  function usedArea(sheets) { var s = 0; sheets.forEach(function (sh) { s += area(sh.items); }); return s; }

  /* ---------- تجميع المقاسات المتطابقة (تشغيل واحد لكل مقاس) ---------- */
  function groupBySize(items) {
    var map = {};
    items.forEach(function (it) {
      var k = [it.mat, it.L, it.W].join('|');
      if (!map[k]) map[k] = { mat: it.mat, L: it.L, W: it.W, qty: 0, parts: {}, pieces: {} };
      map[k].qty += it.qty;
      map[k].parts[it.part] = (map[k].parts[it.part] || 0) + it.qty;
      map[k].pieces[it.piece] = 1;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
      return b.L - a.L || b.W - a.W || (a.mat < b.mat ? -1 : 1);
    });
  }

  function totals(items, settings) {
    var out = {};
    items.forEach(function (it) {
      if (!out[it.mat]) out[it.mat] = { mat: it.mat, qty: 0, area: 0, band: 0, meters: 0 };
      out[it.mat].qty += it.qty;
      if (it.kind === 'strip') out[it.mat].meters += it.L * it.qty / 100;
      else out[it.mat].area += it.L * it.W * it.qty / 10000;
      out[it.mat].band += it.band || 0;
    });
    return Object.keys(out).map(function (k) {
      var o = out[k];
      o.area = r2(o.area); o.meters = r2(o.meters); o.band = r2(o.band);
      var m = ((settings && settings.materials) || MATERIALS).filter(function (x) { return x.id === k; })[0];
      o.name = m ? m.name : k; o.sheet = m ? !!m.sheet : true;
      return o;
    });
  }

  var api = {
    MATERIALS: MATERIALS, TYPES: TYPES, cfgDefaults: cfgDefaults, pieceDefaults: pieceDefaults,
    panelsOf: panelsOf, expand: expand, build: build, nest: nest, groupBySize: groupBySize,
    totals: totals, sheetOf: sheetOf, splitForSheet: splitForSheet, n: n, r2: r2, r1: r1
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CL = api;
})(typeof window !== 'undefined' ? window : globalThis);
