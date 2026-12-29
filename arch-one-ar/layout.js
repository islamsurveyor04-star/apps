/* layout.js — محرّك توزيع الفراغات + التحقق المنطقي (نسخة ٢) */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ArchLayout = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* مساحات مرجعية: area = المساحة المستهدفة، hardA = أدنى مساحة صالحة، maxA = أقصى مساحة منطقية */
  var SPEC = {
    reception:  { name: 'ريسبشن / صالة ضيوف', short: 'RECEPTION', area: 20, maxA: 28, minW: 3.6, minD: 4.0, hardW: 3.0, hardD: 3.4, hardA: 12.0, habitable: true },
    living:     { name: 'معيشة وسفرة', short: 'LIVING', area: 18, maxA: 26, minW: 3.4, minD: 3.6, hardW: 2.9, hardD: 3.2, hardA: 10.0, habitable: true },
    master:     { name: 'غرفة نوم رئيسية', short: 'MASTER', area: 15, maxA: 22, minW: 3.2, minD: 3.4, hardW: 2.8, hardD: 3.2, hardA: 10.0, habitable: true },
    bedroom:    { name: 'غرفة نوم', short: 'BEDROOM', area: 12, maxA: 18, minW: 3.0, minD: 3.2, hardW: 2.7, hardD: 3.0, hardA: 8.5, habitable: true },
    bath:       { name: 'حمام', short: 'BATH', area: 3.8, maxA: 6.0, minW: 1.6, minD: 2.1, hardW: 1.4, hardD: 1.8, hardA: 2.6, wet: true },
    masterBath: { name: 'حمام رئيسي', short: 'M.BATH', area: 4.2, maxA: 7.0, minW: 1.7, minD: 2.2, hardW: 1.5, hardD: 1.9, hardA: 2.9, wet: true },
    guestWC:    { name: 'حمام ضيوف', short: 'G.WC', area: 2.4, maxA: 4.0, minW: 1.3, minD: 1.8, hardW: 1.15, hardD: 1.6, hardA: 1.8, wet: true },
    kitchen:    { name: 'مطبخ', short: 'KITCHEN', area: 9, maxA: 13.0, minW: 2.4, minD: 2.6, hardW: 2.0, hardD: 2.4, hardA: 4.8, wet: true },
    entrance:   { name: 'مدخل / فويه', short: 'ENTRY', area: 2.2, maxA: 4.5, minW: 1.3, minD: 1.6, hardW: 1.15, hardD: 1.3, hardA: 1.5 },
    corridor:   { name: 'طرقة', short: 'HALL', area: 0, minW: 0, minD: 0, hardW: 0, hardD: 0, hardA: 0 },
    stair:      { name: 'سلم', short: 'STAIR', area: 9.5, maxA: 13.0, minW: 1.6, minD: 2.9, hardW: 1.10, hardD: 2.60, hardA: 3.0 },
    lightwell:  { name: 'منور', short: 'SHAFT', area: 7.5, maxA: 12.0, minW: 2.5, minD: 3.0, hardW: 1.20, hardD: 2.40, hardA: 3.0 },
    laundry:    { name: 'غسيل', short: 'LAUNDRY', area: 3.0, maxA: 5.0, minW: 1.5, minD: 1.8, hardW: 1.2, hardD: 1.5, hardA: 1.8 },
    store:      { name: 'مخزن', short: 'STORE', area: 2.5, maxA: 4.5, minW: 1.25, minD: 1.7, hardW: 1.0, hardD: 1.4, hardA: 1.4 },
    shop:       { name: 'محل', short: 'SHOP', area: 22, maxA: 34, minW: 3.5, minD: 4.0, hardW: 3.0, hardD: 3.5, hardA: 10.5 },
    parking:    { name: 'مدخل سيارة', short: 'PARKING', area: 16, maxA: 22, minW: 2.6, minD: 5.0, hardW: 2.5, hardD: 5.0, hardA: 12.5 },
    elevator:   { name: 'مصعد', short: 'LIFT', area: 3.0, maxA: 4.5, minW: 1.6, minD: 1.8, hardW: 1.4, hardD: 1.5, hardA: 2.1 },
    terrace:    { name: 'فناء / توسعة', short: 'YARD', area: 0, minW: 0, minD: 0, hardW: 0, hardD: 0, hardA: 0 }
  };

  var SPEC_CODE = JSON.parse(JSON.stringify(SPEC));   // الحدود الأصلية للكود — البوابة بتفحص عليها مش على المقاسات المضغوطة
  var AR = ['', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١', '١٢'];
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sm(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function arN(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function f2(v) { return (Math.round(v * 100) / 100).toFixed(2); }

  function defaults() {
    return {
      plotW: 9.10, plotD: 15.10, streetDir: 'south', streetWidth: 8, streetOnPlot: true,
      setFront: 2.0, setRear: 1.0, setSide1: 1.0, setSide2: 1.0,
      floorsGround: 1, floorsRepeat: 2,
      beds: 3, baths: 2, kitchens: 1,
      reception: true, living: true, guestWC: true,
      entranceMode: 'separate', ensuite: false, stairs: true, lightwell: true, laundry: true, store: true,
      elevator: false, elevatorW: 1.6, elevatorD: 1.8,
      shop: false, parking: false,
      corridorW: 1.2, wallExt: 0.25, wallInt: 0.12, floorHeight: 3.0
    };
  }

  function plotGeom(inp) {
    var W = +inp.plotW, D = +inp.plotD;
    var errs = [];
    if (!isFinite(W) || !isFinite(D)) errs.push('أبعاد الأرض لازم تكون أرقام.');
    if (isFinite(W) && W <= 0) errs.push('عرض الأرض لازم يكون أكبر من صفر (المُدخل: ' + W + ' م).');
    if (isFinite(D) && D <= 0) errs.push('عمق الأرض لازم يكون أكبر من صفر (المُدخل: ' + D + ' م).');
    var sf = Math.max(0, +inp.setFront || 0), sr = Math.max(0, +inp.setRear || 0);
    var s1 = Math.max(0, +inp.setSide1 || 0), s2 = Math.max(0, +inp.setSide2 || 0);
    var x0 = s1, y0 = sf, bw = W - s1 - s2, bd = D - sf - sr;
    if (!errs.length && W > 0 && D > 0 && W * D < 20) {
      errs.push('الأرض ' + f2(W) + '×' + f2(D) + ' = ' + f2(W * D) + ' م²، مساحة أصغر من إنها تشيل وحدة سكنية.');
    }
    if (!errs.length) {
      if (s1 + s2 >= W) errs.push('مجموع الارتدادين الجانبيين (' + f2(s1 + s2) + ' م) أكبر من عرض الأرض (' + f2(W) + ' م).');
      if (sf + sr >= D) errs.push('مجموع الارتداد الأمامي والخلفي (' + f2(sf + sr) + ' م) أكبر من عمق الأرض (' + f2(D) + ' م).');
    }
    return {
      W: W, D: D, x0: x0, y0: y0, bw: Math.max(0, bw), bd: Math.max(0, bd),
      s1: s1, s2: s2, sf: sf, sr: sr,
      plotArea: (W > 0 && D > 0) ? W * D : 0, buildArea: Math.max(0, bw) * Math.max(0, bd),
      errors: errs
    };
  }

  /* ---------- البرنامج المطلوب ---------- */
  function programRooms(inp) {
    var list = [];
    if (inp.shop) list.push('shop');
    if (inp.parking) list.push('parking');
    if (inp.reception) list.push('reception');
    if (inp.living) list.push('living');
    var beds = clamp(Math.round(+inp.beds || 0), 0, 10);
    if (beds >= 1) list.push('master');
    for (var i = 2; i <= beds; i++) list.push('bedroom');
    var baths = clamp(Math.round(+inp.baths || 0), 0, 8);
    if (baths >= 1 && beds >= 1 && inp.ensuite) list.push('masterBath');
    for (var b = inp.ensuite ? 2 : 1; b <= baths; b++) list.push('bath');
    if (inp.guestWC) list.push('guestWC');
    var k = clamp(Math.round(+inp.kitchens || 0), 0, 4);
    for (var j = 0; j < k; j++) list.push('kitchen');
    if (inp.stairs && inp.stairPos !== 'outside') list.push('stair');
    if (inp.elevator) list.push('elevator');
    if (inp.laundry) list.push('laundry');
    if (inp.store) list.push('store');
    if (inp.lightwell) list.push('lightwell');
    return list;
  }

  function minArea(t) { var s = SPEC[t]; return (s.hardA || 2); }

  function feasibility(inp, geom) {
    var rooms = programRooms(inp);
    var needMin = sm(rooms.map(minArea)) + (inp.corridorW || 1.2) * Math.max(geom.bw, 1);
    var have = geom.buildArea;
    var ok = have >= needMin && geom.bw >= 3.0 && geom.bd >= 4.0;
    return { ok: ok, needMin: r2(needMin), have: r2(have), rooms: rooms };
  }

  function maxBedrooms(inp, geom) {
    var best = 0;
    for (var n = 1; n <= 10; n++) {
      var test = Object.assign({}, inp, { beds: n, baths: Math.min(Math.max(1, +inp.baths || 1), n + 1) });
      if (feasibility(test, geom).ok) best = n; else break;
    }
    return best;
  }

  /* ---------- حساب الأبعاد ---------- */
  function rowMinDepth(types, bw) {
    var d = 0;
    types.forEach(function (t) {
      var s = SPEC[t];
      var mw = Math.min(bw, Math.max(s.hardW || 1.0, 0.9));
      d = Math.max(d, s.hardD || 1.4, (s.hardA || 2) / mw);
    });
    return d;
  }

  /* توزيع عرض الصف على فراغاته بحيث يمتلئ عرض المبنى بالكامل */
  function fitRowWidths(types, d, bw, fixedMin) {
    var n = types.length, w = [], hard = [], cap = [];
    var sumHard = 0;
    for (var i = 0; i < n; i++) {
      var s = SPEC[types[i]];
      var hw = Math.max(s.hardW || 0.9, (fixedMin && fixedMin[types[i]]) || 0);
      hard.push(hw); sumHard += hw;
      cap.push(Math.max(hw, (s.maxA || (s.area * 2.4)) / Math.max(d, 0.1)));
    }
    if (sumHard > bw + 1e-6) {
      // سماحية صغيرة (٦٪): ضغط بسيط بدل ما الصف يتقسم ويستهلك طرقة زيادة
      if (sumHard <= bw * 1.06) {
        var kk = bw / sumHard;
        hard = hard.map(function (h) { return h * kk; });
        sumHard = bw;
      } else return null;
    }
    for (var j = 0; j < n; j++) {
      var sp = SPEC[types[j]];
      w.push(clamp(sp.area / Math.max(d, 0.1), hard[j], cap[j]));
    }
    for (var it = 0; it < 300; it++) {
      var sum = sm(w), diff = bw - sum;
      if (Math.abs(diff) < 1e-7) break;
      if (diff > 0) {
        var head = w.map(function (x, k) { return Math.max(0, cap[k] - x); });
        var hs = sm(head);
        if (hs < 1e-9) { w = w.map(function (x) { return x + diff / n; }); break; }
        var take = Math.min(diff, hs);
        w = w.map(function (x, k) { return x + take * head[k] / hs; });
      } else {
        var head2 = w.map(function (x, k) { return Math.max(0, x - hard[k]); });
        var hs2 = sm(head2);
        if (hs2 < 1e-9) return null;
        var give = Math.min(-diff, hs2);
        w = w.map(function (x, k) { return x - give * head2[k] / hs2; });
      }
    }
    var s2 = sm(w);
    if (Math.abs(s2 - bw) > 1e-6) w[n - 1] += bw - s2;
    if (w[n - 1] < hard[n - 1] - 1e-6) return null;
    return w;
  }

  function allocDepths(rows, avail) {
    var free = [], fixedSum = 0;
    rows.forEach(function (r) {
      if (r.kind === 'corridor') { fixedSum += r.d; } else free.push(r);
    });
    var availFree = avail - fixedSum;
    if (availFree <= 0.5) return null;
    var minD = free.map(function (r) { return rowMinDepth(r.types, r.bw); });
    if (sm(minD) > availFree + 1e-6) return null;
    var des = free.map(function (r) {
      var a = sm(r.types.map(function (t) { return SPEC[t].area; }));
      return Math.max(minD[free.indexOf(r)], a / r.bw);
    });
    var maxD = free.map(function (r, i) {
      var capA = 1e9;
      r.types.forEach(function (t) {
        var sp = SPEC[t];
        if (sp.maxA) capA = Math.min(capA, sp.maxA / Math.max(sp.hardW || 1, 0.8));
      });
      return Math.max(minD[i], Math.min(des[i] * 1.8, capA));
    });
    var d = des.map(function (x, i) { return clamp(x, minD[i], maxD[i]); });
    for (var it = 0; it < 400; it++) {
      var sum = sm(d), diff = availFree - sum;
      if (Math.abs(diff) < 1e-7) break;
      if (diff > 0) {
        var head = d.map(function (x, i) { return Math.max(0, maxD[i] - x); });
        var hs = sm(head);
        if (hs < 1e-9) { d = d.map(function (x) { return x + diff / d.length; }); break; }
        var take = Math.min(diff, hs);
        d = d.map(function (x, i) { return x + take * head[i] / hs; });
      } else {
        var head2 = d.map(function (x, i) { return Math.max(0, x - minD[i]); });
        var hs2 = sm(head2);
        if (hs2 < 1e-9) return null;
        var give = Math.min(-diff, hs2);
        d = d.map(function (x, i) { return x - give * head2[i] / hs2; });
      }
    }
    var out = {}, fi = 0;
    rows.forEach(function (r) { if (r.kind !== 'corridor') { out[rows.indexOf(r)] = d[fi]; fi++; } else { out[rows.indexOf(r)] = r.d; } });
    return out;
  }

  /* تقسيم مجموعة فراغات لصفوف بحيث كل صف يدخل في عرض المبنى */
  function splitBand(types, bw) {
    if (!types.length) return [];
    var rows = [], cur = [], curW = 0;
    types.forEach(function (t) {
      var hw = SPEC[t].hardW || 0.9;
      if (hw > bw + 1e-6) return;
      if (cur.length && curW + hw > bw * 1.06 + 1e-6) { rows.push(cur); cur = []; curW = 0; }
      cur.push(t); curW += hw;
    });
    if (cur.length) rows.push(cur);
    return rows;
  }

  /* كل صف فيه فراغ مبلول لازم يبقى فيه منور يخدمه */
  function ensureLightwells(rows, bw, inp) {
    if (!inp.lightwell) return rows;
    var hasLW = function (row) { return row.indexOf('lightwell') >= 0; };
    var wetIn = function (row) { return row.some(function (t) { return SPEC[t].wet; }); };
    // صفوف فيها حمامات/مطبخ من غير منور: نضيف منور لو العرض يسمح
    rows.forEach(function (row, i) {
      if (!wetIn(row) || hasLW(row)) return;
      var need = SPEC.lightwell.hardW || 1.2;
      var wsum = sm(row.map(function (t) { return SPEC[t].hardW || 0.9; }));
      if (wsum + need <= bw + 1e-6) {
        var pos = Math.ceil(row.length / 2);
        row.splice(pos, 0, 'lightwell');
      } else {
        // نبدّل فراغ غير مبلول بالمنور
        for (var k = 0; k < row.length; k++) {
          if (!SPEC[row[k]].wet && row[k] !== 'stair' && row[k] !== 'elevator') {
            rows[i] = row.slice(); rows[i][k] = 'lightwell'; break;
          }
        }
      }
    });
    return rows;
  }

  /* ---------- أفكار التوزيع ---------- */
  function schemeList(inp) {
    var beds = clamp(Math.round(+inp.beds || 0), 0, 10);
    var baths = clamp(Math.round(+inp.baths || 0), 0, 8);
    var extraBeds = []; for (var i = 2; i <= beds; i++) extraBeds.push('bedroom');
    var extraBaths = []; for (var b = 2; b <= baths; b++) extraBaths.push('bath');
    var hasMB = inp.ensuite && beds >= 1 && baths >= 1;
    var bedTypes = ['master'].concat(extraBeds);
    var bathTypes = (hasMB ? ['masterBath'] : []).concat(extraBaths);
    if (!hasMB && baths >= 1) bathTypes = ['bath'].concat(extraBaths);
    var K = inp.kitchens > 0 ? ['kitchen'] : [];
    var LW = inp.lightwell ? ['lightwell'] : [];
    var LA = inp.laundry ? ['laundry'] : [];
    var ST = inp.store ? ['store'] : [];
    var GW = inp.guestWC ? ['guestWC'] : [];
    var SG = (inp.stairs ? ['stair'] : []).concat(inp.elevator ? ['elevator'] : []);
    var RC = inp.reception ? ['reception'] : [];
    var LV = inp.living ? ['living'] : [];
    var SH = inp.shop ? ['shop'] : [];
    var PK = inp.parking ? ['parking'] : [];
    var frontWet = bathTypes.filter(function (t) { return t === 'masterBath'; });
    var otherBaths = bathTypes.filter(function (t) { return t !== 'masterBath'; });

    return [
      { key: 'front-reception', name: 'ريسبشن على الشارع وخدمة في الوسط',
        idea: 'الضيوف يدخلون على الريسبشن من الشارع، والخدمة (حمامات ومطبخ ومنور) في قلب المبنى، وغرف النوم في الخلف بعيدًا عن الشارع.',
        front: SH.concat(['entrance'], RC, LV), mid: GW.concat(otherBaths, K, LA, ST, LW), rear: bedTypes.concat(frontWet, SG) },
      { key: 'rear-living', name: 'نوم أمامي ومعيشة خلفية',
        idea: 'غرف النوم على الشارع بعيدًا عن ضوضاء البيت، والمعيشة والريسبشن في الخلف على الفناء.',
        front: SH.concat(['entrance'], bedTypes.slice(0, 2)), mid: GW.concat(otherBaths, K, LA, ST, LW), rear: bedTypes.slice(2).concat(frontWet, LV, RC, SG) },
      { key: 'core-light', name: 'منور في القلب وخدمة مجمّعة',
        idea: 'منور واحد كبير في منتصف المبنى تغذّي منه كل الحمامات والمطبخ، والغرف حواليه.',
        front: SH.concat(['entrance'], RC), mid: GW.concat(otherBaths, K, LA, LW), rear: bedTypes.concat(frontWet, ST, SG, LV) },
      { key: 'living-front', name: 'معيشة على الشارع وريسبشن داخلي',
        idea: 'المعيشة العائلية تاخد واجهة الشارع، والريسبشن للضيوف جوّه بعيد عن الباب.',
        front: SH.concat(['entrance'], LV), mid: GW.concat(otherBaths, K, LA, ST, LW), rear: RC.concat(bedTypes, frontWet, SG) },
      { key: 'stair-front', name: 'سلم قريب من المدخل',
        idea: 'السلم ملاصق للمدخل لتقصير مسار الصعود وتسهيل دخول الأثاث، والخدمة في الوسط والنوم في الخلف.',
        front: SH.concat(['entrance'], SG, RC), mid: GW.concat(otherBaths, K, LA, ST, LW), rear: bedTypes.concat(frontWet, LV) },
      { key: 'kitchen-front', name: 'مطبخ على الشارع للتوصيل',
        idea: 'المطبخ على الشارع لسهولة توصيل الغاز والمشتريات، والحمامات على منور في الوسط، والنوم في الخلف.',
        front: SH.concat(['entrance'], K, RC), mid: GW.concat(otherBaths, LA, ST, LW), rear: bedTypes.concat(frontWet, LV, SG) },
      { key: 'parking-front', name: 'مدخل سيارة أمامي',
        idea: 'مدخل السيارة والمدخل البشري من الشارع جنب بعض، والخدمة في الوسط والنوم في الخلف.',
        front: PK.concat(['entrance'], RC), mid: GW.concat(otherBaths, K, LA, ST, LW), rear: bedTypes.concat(frontWet, LV, SG) }
    ];
  }

  /* ---------- ترتيب فراغات الصف ---------- */
  function arrangeRow(types, ctx) {
    var head = [], day = [], light = [], other = [];
    types.forEach(function (t) {
      var s = SPEC[t];
      if (t === 'entrance') head.push(t);
      else if (t === 'lightwell') light.push(t);
      else if (s.habitable || s.wet) day.push(t);
      else other.push(t);
    });
    // الحمام الرئيسي يجي بعد الغرفة الرئيسية مباشرة
    var mb = day.indexOf('masterBath');
    if (mb >= 0) {
      day.splice(mb, 1);
      var mi = day.indexOf('master');
      if (mi >= 0) day.splice(mi + 1, 0, 'masterBath'); else day.push('masterBath');
    }
    var seq = head.slice();
    // منور قبل كل فراغين محتاجين نور: [منور][أ][ب][منور][ج][د] — كل فراغ ملاصق لمنور
    var lw = light.slice(), i = 0;
    while (i < day.length) {
      if (lw.length) seq.push(lw.shift());
      seq.push(day[i]);
      if (i + 1 < day.length) seq.push(day[i + 1]);
      i += 2;
    }
    if (lw.length) seq = seq.concat(lw);
    seq = seq.concat(other);
    return seq;
  }

  /* ---------- بناء التوزيع: صفوف غرف وبينها طرق ---------- */
  function buildPlan(inp, geom, sch) {
    var bw = geom.bw, bd = geom.bd;
    var cw = clamp(+inp.corridorW || 1.2, 0.9, 2.0);
    var bands = [];
    splitBand(sch.front, bw).forEach(function (r) { bands.push({ types: r.slice(), zone: 'front' }); });
    splitBand(sch.mid, bw).forEach(function (r) { bands.push({ types: r.slice(), zone: 'mid' }); });
    splitBand(sch.rear, bw).forEach(function (r) { bands.push({ types: r.slice(), zone: 'rear' }); });
    if (!bands.length) return { infeasible: true, reason: 'مفيش فراغات.' };

    // كل صف في النص لازم كل فراغ محتاج نور فيه يبقى ملاصق لمنور
    bands.forEach(function (b, bi) {
      var midRow = bi > 0 && bi < bands.length - 1;
      var day = b.types.filter(function (t) { return SPEC[t].habitable || SPEC[t].wet; }).length;
      var lwCount = b.types.filter(function (t) { return t === 'lightwell'; }).length;
      if (!inp.lightwell) return;
      var need = Math.ceil(day / 2) + (day > 0 && day % 2 === 0 ? 1 : 0);
      if (!midRow && !b.types.some(function (t) { return SPEC[t].wet; })) need = 0;
      while (lwCount < need) {
        var wsum = sm(b.types.map(function (t) { return SPEC[t].hardW || 0.9; }));
        if (wsum + (SPEC.lightwell.hardW || 2.5) + 0.6 > bw + 1e-6) break;
        b.types.splice(Math.min(b.types.length, 2), 0, 'lightwell');
        lwCount++;
      }
    });

    var rows = [];
    bands.forEach(function (b, i) {
      rows.push({ kind: 'rooms', types: b.types.slice(), zone: b.zone });
      if (i < bands.length - 1) rows.push({ kind: 'corridor', d: cw });
    });
    rows.forEach(function (r) { if (r.kind === 'rooms') r.bw = bw; });

    var depths = allocDepths(rows, bd);
    if (!depths) {
      var rowsMin = sm(rows.map(function (r) { return r.kind === 'corridor' ? 0 : rowMinDepth(r.types, r.bw); }));
      var corrMin = sm(rows.map(function (r) { return r.kind === 'corridor' ? r.d : 0; }));
      return { infeasible: true, reason: 'العمق المتاح ' + f2(bd) + ' م، والصفوف محتاجة ' + f2(rowsMin) + ' م + ' + f2(corrMin) + ' م طرق = ' + f2(rowsMin + corrMin) + ' م (' + bands.length + ' صفوف).' };
    }

    var rooms = [], y = geom.y0;
    for (var ri = 0; ri < rows.length; ri++) {
      var row = rows[ri], d = depths[ri];
      if (row.kind === 'corridor') {
        rooms.push({ type: 'corridor', name: 'طرقة', x: geom.x0, y: y, w: bw, d: d, index: 0, main: ri === 1 });
        y += d; continue;
      }
      var types = row.types.slice();
      var fixedMin = types.indexOf('entrance') >= 0 ? { entrance: cw } : null;
      var widths = fitRowWidths(types, d, bw, fixedMin);
      if (!widths) return { infeasible: true, reason: 'عرض المبنى ' + f2(bw) + ' م ما يكفيش صف «' + types.map(function (t) { return SPEC[t].name; }).join('، ') + '».' };
      var isFront = Math.abs(y - geom.y0) < 0.02;
      var isRear = Math.abs((y + d) - (geom.y0 + bd)) < 0.02;
      var ordered = arrangeRow(types, { isFront: isFront, isRear: isRear });
      var wmap = {}, used = {};
      types.forEach(function (t, i) { wmap[t] = widths[i]; });
      var x = geom.x0;
      ordered.forEach(function (t) {
        var w = wmap[t] || 1;
        var nm = SPEC[t].name;
        rooms.push({ type: t, name: nm, x: x, y: y, w: w, d: d, index: 0 });
        x += w;
      });
      y += d;
    }
    // تسمية متسلسلة للغرف المتكررة
    var bedN = 0, bathN = 0, kitN = 0, lwN = 0;
    rooms.forEach(function (r) {
      if (r.type === 'bedroom') { bedN++; r.name = 'غرفة نوم ' + (AR[bedN] || bedN); }
      if (r.type === 'bath') { bathN++; r.name = 'حمام ' + (AR[bathN] || bathN); }
      if (r.type === 'kitchen') { kitN++; if (kitN > 1) r.name = 'مطبخ ' + (AR[kitN] || kitN); }
      if (r.type === 'lightwell') { lwN++; if (lwN > 1) r.name = 'منور ' + (AR[lwN] || lwN); }
    });

    // فويه: المدخل عمقه ١٫٤ والباقي طرقة داخلية
    var ent = rooms.filter(function (r) { return r.type === 'entrance'; })[0];
    if (ent && ent.d > 1.9 && ent.w >= cw - 0.01) {
      var fd = 1.4;
      if (ent.d - fd >= 1.2) {
        rooms.push({ type: 'corridor', name: 'طرقة', x: ent.x, y: ent.y + fd, w: ent.w, d: ent.d - fd, index: 0, vertical: true });
        ent.d = fd;
      }
    }
    return { rooms: rooms, dropped: [], corridorW: cw, bands: bands.length };
  }

  /* ---------- الأبواب والنوافذ ---------- */
  function sharedEdge(a, b) {
    var tol = 0.04;
    if (Math.abs((a.x + a.w) - b.x) < tol || Math.abs((b.x + b.w) - a.x) < tol) {
      var y1 = Math.max(a.y, b.y), y2 = Math.min(a.y + a.d, b.y + b.d);
      if (y2 - y1 > 0.8) return { axis: 'v', x: Math.abs((a.x + a.w) - b.x) < tol ? a.x + a.w : a.x, y1: y1, y2: y2 };
    }
    if (Math.abs((a.y + a.d) - b.y) < tol || Math.abs((b.y + b.d) - a.y) < tol) {
      var x1 = Math.max(a.x, b.x), x2 = Math.min(a.x + a.w, b.x + b.w);
      if (x2 - x1 > 0.8) return { axis: 'h', y: Math.abs((a.y + a.d) - b.y) < tol ? a.y + a.d : a.y, x1: x1, x2: x2 };
    }
    return null;
  }

  function doorsAndWindows(rooms, geom, inp) {
    var doors = [], windows = [];
    var corrs = rooms.filter(function (r) { return r.type === 'corridor'; });
    var ents = rooms.filter(function (r) { return r.type === 'entrance'; });
    var pubs = rooms.filter(function (r) { return r.type === 'reception' || r.type === 'living'; });
    var masters = rooms.filter(function (r) { return r.type === 'master'; });

    function addDoor(room, nb, dw) {
      var e = sharedEdge(room, nb);
      if (!e) return false;
      dw = Math.max(0.6, Math.min(dw, (e.axis === 'v' ? (e.y2 - e.y1) : (e.x2 - e.x1)) - 0.2));
      if (e.axis === 'v') {
        if (e.y2 - e.y1 < dw + 0.2) return false;
        var my = (e.y1 + e.y2) / 2;
        doors.push({ x1: e.x, y1: my - dw / 2, x2: e.x, y2: my + dw / 2, axis: 'v', width: dw, to: nb.type, toName: nb.name, room: room.name });
      } else {
        if (e.x2 - e.x1 < dw + 0.2) return false;
        var mx = (e.x1 + e.x2) / 2;
        doors.push({ x1: mx - dw / 2, y1: e.y, x2: mx + dw / 2, y2: e.y, axis: 'h', width: dw, to: nb.type, toName: nb.name, room: room.name });
      }
      room.doorTo = nb.type; room.doorToName = nb.name;
      room.doorCount = (room.doorCount || 0) + 1;
      return true;
    }

    rooms.forEach(function (room) {
      if (room.type === 'corridor' || room.type === 'lightwell') return;
      var dw = SPEC[room.type].wet ? 0.75 : 0.9;
      if (room.type === 'masterBath') {
        for (var m = 0; m < masters.length; m++) if (addDoor(room, masters[m], dw)) return;
        return;
      }
      if (room.type === 'store' || room.type === 'laundry') {
        // الطرقة الأول (R34)، وبعدها الخدمة الملاصقة
        for (var cS = 0; cS < corrs.length; cS++) if (addDoor(room, corrs[cS], 0.8)) return;
        var wets = rooms.filter(function (x) { return /^(bath|masterBath|guestWC|kitchen)$/.test(x.type); });
        for (var wI = 0; wI < wets.length; wI++) if (addDoor(room, wets[wI], 0.8)) return;
      }
      if (room.type === 'entrance') {
        for (var c = 0; c < corrs.length; c++) addDoor(room, corrs[c], 1.0);
        for (var p = 0; p < pubs.length; p++) if (sharedEdge(room, pubs[p])) addDoor(room, pubs[p], 1.0);
        return;
      }
      if (room.type === 'reception' || room.type === 'living') {
        for (var c2 = 0; c2 < corrs.length; c2++) if (addDoor(room, corrs[c2], 0.9)) return;
        for (var e2 = 0; e2 < ents.length; e2++) if (addDoor(room, ents[e2], 0.9)) return;
        return;
      }
      for (var c3 = 0; c3 < corrs.length; c3++) if (addDoor(room, corrs[c3], dw)) return;
      // بعد الطرقة: الباب من الريسبشن أو المعيشة (فراغ عام) قبل الفويه — الفويه مش ممر لأوضة
      for (var p3 = 0; p3 < pubs.length; p3++) if (addDoor(room, pubs[p3], dw)) return;
      for (var e3 = 0; e3 < ents.length; e3++) if (addDoor(room, ents[e3], dw)) return;
      // آخر حل: باب على أي فراغ ملاصق (بيفضل المدخل/الصالة، وبعده الفراغات الجافة، وأخيرًا الأوض والمطبخ)
      var nb2 = rooms.filter(function (o) {
        if (o === room || o.type === 'lightwell' || o.type === 'corridor' || !sharedEdge(room, o)) return false;
        if (/^(bath|masterBath|guestWC)$/.test(o.type) && !/^(bath|masterBath|guestWC|store|laundry)$/.test(room.type)) return false;
        if (o.type === 'terrace' && room.type !== 'reception' && room.type !== 'living') return false;
        return true;
      });
      nb2.sort(function (a, b) {
        function pri(o) {
          if (o.type === 'reception' || o.type === 'living' || o.type === 'entrance') return 0;
          if (SPEC[o.type].wet) return 2;
          if (o.type === 'bedroom' || o.type === 'master' || o.type === 'kitchen') return 3;
          return 1;
        }
        return pri(a) - pri(b);
      });
      for (var q = 0; q < nb2.length; q++) if (addDoor(room, nb2[q], dw)) { room.doorVia = nb2[q].type; return; }
    });

    // باب الشارع
    var ent = ents[0];
    if (ent && Math.abs(ent.y - geom.y0) < 0.05) {
      var cx = ent.x + ent.w / 2;
      doors.push({ x1: cx - 0.5, y1: geom.y0, x2: cx + 0.5, y2: geom.y0, axis: 'h', width: 1.0, to: 'street', toName: 'الشارع', room: ent.name, main: true });
    }

    var shafts = rooms.filter(function (r) { return r.type === 'lightwell'; });
    var bx1 = geom.x0, by1 = geom.y0, bx2 = geom.x0 + geom.bw, by2 = geom.y0 + geom.bd;
    rooms.forEach(function (room) {
      if (room.type === 'corridor') return;
      var got = false;
      // شباك واحد أو اتنين حسب مساحة الفراغ وطول الواجهة (م96: ١/٨ مساحة الأرضية)
      function addWin(room, axis, span, at, fixed) {
        var need = room.w * room.d * 0.08;                 // مطلوب بالكود (١/٨) ≈ 8٪ كحد أدنى آمن
        var maxW = Math.max(0.9, Math.min(2.60, span - 0.3));
        var one = maxW * 1.35;
        var n = (need > one && span >= 4.6) ? 2 : 1;
        var w = n === 2 ? Math.max(0.9, Math.min(1.60, (span - 0.5) / 2)) : maxW;
        for (var k = 0; k < n; k++) {
          var off = (span - (n * w + (n - 1) * 0.3)) / 2 + k * (w + 0.3);
          if (axis === 'h') windows.push({ x1: room.x + off, y1: at, x2: room.x + off + w, y2: at, axis: 'h', width: w, room: room.name });
          else windows.push({ x1: at, y1: room.y + off, x2: at, y2: room.y + off + w, axis: 'v', width: w, room: room.name });
        }
        got = true;
      }
      if (Math.abs(room.y - by1) < 0.05) addWin(room, 'h', room.w, by1);
      if (Math.abs((room.y + room.d) - by2) < 0.05) addWin(room, 'h', room.w, by2);
      if (Math.abs(room.x - bx1) < 0.05 && geom.s1 > 0.05) addWin(room, 'v', room.d, bx1);
      if (Math.abs((room.x + room.w) - bx2) < 0.05 && geom.s2 > 0.05) addWin(room, 'v', room.d, bx2);
      if (!got) {
        shafts.forEach(function (lw) {
          if (got) return;
          var e = sharedEdge(room, lw);
          if (!e) return;
          var half = Math.min(0.9, (e.axis === 'v' ? (e.y2 - e.y1) : (e.x2 - e.x1)) / 2 - 0.05);
          if (e.axis === 'v') windows.push({ x1: e.x, y1: (e.y1 + e.y2) / 2 - half, x2: e.x, y2: (e.y1 + e.y2) / 2 + half, axis: 'v', width: half * 2, room: room.name });
          else windows.push({ x1: (e.x1 + e.x2) / 2 - half, y1: e.y, x2: (e.x1 + e.x2) / 2 + half, y2: e.y, axis: 'h', width: half * 2, room: room.name });
          got = true;
        });
      }
      room.hasWindow = got;
    });
    return { doors: doors, windows: windows };
  }

  /* ---------- مسار الوصول: كل فراغ يوصل من المدخل من غير ما يعدّي على فراغ خاص ---------- */
  var PUBLIC_T = { corridor: 1, reception: 1, living: 1 };
  function accessViolations(rooms, doors) {
    var edges = {};
    function add(a, b) { if (!a || !b) return; (edges[a] = edges[a] || {})[b] = 1; (edges[b] = edges[b] || {})[a] = 1; }
    (doors || []).forEach(function (d) { add(d.room, d.toName); });
    var byName = {};
    rooms.forEach(function (r) { byName[r.name] = r; });
    var start = rooms.filter(function (r) { return r.type === 'entrance'; }).map(function (r) { return r.name; });
    var seen = {}, q = start.slice();
    start.forEach(function (s) { seen[s] = 1; });
    while (q.length) {
      var cur = q.shift(), nb = edges[cur] || {};
      Object.keys(nb).forEach(function (n) {
        if (seen[n]) return;
        var r = byName[n];
        if (r && PUBLIC_T[r.type]) { seen[n] = 1; q.push(n); }
      });
    }
    var bad = [];
    rooms.forEach(function (r) {
      if (r.type === 'lightwell' || r.type === 'corridor') return;
      if (PUBLIC_T[r.type]) {
        if (!seen[r.name]) bad.push('«' + r.name + '» مش موصول بالمدخل عن طريق صالة/طرقة.');
        return;
      }
      if (r.type === 'entrance') return;
      var nb2 = edges[r.name] || {};
      var ok = Object.keys(nb2).some(function (n) {
        var o = byName[n];
        return o && (PUBLIC_T[o.type] || o.type === 'entrance') && (o.type !== 'entrance' || r.type === 'reception');
      });
      if (!ok && (r.type === 'store' || r.type === 'laundry')) {
        ok = Object.keys(nb2).some(function (n) { var o = byName[n]; return o && !/^(master|bedroom)$/.test(o.type); });
      }
      if (!ok) {
        var to = (doors || []).filter(function (d) { return d.room === r.name; }).map(function (d) { return d.toName || d.to; });
        bad.push('«' + r.name + '» بابها على ' + (to.length ? to.join('، ') : 'ولا حاجة') + ' — لازم تفتح على صالة أو طرقة، مش على فراغ خاص.');
      }
    });
    return bad;
  }

  /* ---------- مراجعة القواعد ---------- */
  function pair(a, b) { return a <= b ? [a, b] : [b, a]; }

  function review(rooms, geom, inp, doors) {
    var hard = [], soft = [], cons = [], net = 0, circ = 0, shaft = 0, habitable = 0, lit = 0, footprint = 0;
    var loose = !!inp._loose;
    var doorCount = {};
    (doors || []).forEach(function (d) { doorCount[d.room] = (doorCount[d.room] || 0) + 1; });
    accessViolations(rooms, doors).forEach(function (v) { hard.push('وصول غير صحيح: ' + v); });
    // هندسة السلم (م100): عرض 1.10 · نائمة 0.27 · قائمة 0.17 · 14 درجة · ارتفاع صافي 2.10
    rooms.filter(function (r) { return r.type === 'stair'; }).forEach(function (st) {
      var riser = 0.17, tread = 0.27, fh = +inp.floorHeight || 3.0;
      var risers = Math.ceil(fh / riser), flights = Math.ceil(risers / 14);
      var needD = flights > 1 ? 3.0 : 1.9;
      if (st.w < 1.10 - 0.01) hard.push('السلم عرضه ' + f2(st.w) + ' م أقل من 1.10 م (م100).');
      if (st.d < 2.6) hard.push('السلم عمقه ' + f2(st.d) + ' م، ودور ' + f2(fh) + ' م + قائمة ' + f2(riser) + ' = ' + risers + ' قائمة فيحتاج درجتين بينهما صدفة (عمق 2.90-3.00 م).');
      else if (st.d < needD - 0.01) soft.push('السلم عمقه ' + f2(st.d) + ' م — ' + risers + ' قائمة تحتاج صدفة 4 نوائم، فالعمق المريح 3.00 م (م100: 14 درجة كحد أقصى).');
    });
    rooms.forEach(function (r) {
      var area = r.w * r.d;
      footprint += area;
      if (r.type === 'corridor' || r.type === 'stair') circ += area;
      else if (r.type === 'lightwell') shaft += area;
      else net += area;
      var s = SPEC[r.type];
      if (s.habitable) { habitable++; if (r.hasWindow) lit++; }
      var rr = pair(r.w, r.d), hr = pair(s.hardW || 1, s.hardD || 1), pr = pair(s.minW || 1, s.minD || 1);
      if (r.type !== 'corridor' && !r.pocket) {
        if (rr[0] < hr[0] - 0.06 || rr[1] < hr[1] - 0.06 || area < (s.hardA || 2) - 0.15) {
          var szMsg = '«' + r.name + '» ' + f2(r.w) + '×' + f2(r.d) + ' م (' + f2(area) + ' م²) أصغر من الحد الصالح للاستخدام ' + f2(hr[0]) + '×' + f2(hr[1]) + ' م / ' + f2(s.hardA || 2) + ' م².';
          if (loose) cons.push(szMsg); else hard.push(szMsg);
        }
        if (rr[0] < pr[0] - 0.06 || rr[1] < pr[1] - 0.06) {
          soft.push('«' + r.name + '» ' + f2(r.w) + '×' + f2(r.d) + ' م أقل من المقاس المريح ' + f2(pr[0]) + '×' + f2(pr[1]) + ' م.');
        }
        if (s.habitable && !r.hasWindow) {
          hard.push('«' + r.name + '» بدون نافذة على واجهة أو منور — مخالف: لازم إضاءة وتهوية طبيعية.');
        } else if (s.wet && !r.hasWindow) {
          soft.push('«' + r.name + '» بدون نافذة — تهوية ميكانيكية (مقبولة للحمام/المطبخ).');
        }
        if (inp.structure === 'bearing') {
          var span = Math.max(r.w, r.d);
          if (span > 5.2) {
            var bMsg = '«' + r.name + '» بحر ' + f2(span) + ' م — الحيطة الحاملة (سويسي) بدون أعمدة مش بتسمح ببحر أكبر من ٥ م تقريبًا؛ يحتاج كمرة أو عمود.';
            if (loose) cons.push(bMsg); else soft.push(bMsg);
          }
        }
        if (s.maxA && area > s.maxA + 0.05) {
          soft.push('«' + r.name + '» ' + f2(area) + ' م² أكبر من الحد المنطقي (' + f2(s.maxA) + ' م²).');
        }
        var ar = Math.max(r.w, r.d) / Math.max(0.1, Math.min(r.w, r.d));
        var arMax = s.wet ? 2.2 : 2.0;
        if (ar > arMax + 0.01) soft.push('«' + r.name + '» نسبة أبعادها ' + f2(ar) + ':١ (طويلة وضيقة) والمسموح ' + arMax + ':١.');
        if (!doorCount[r.name] && r.type !== 'lightwell' && r.type !== 'terrace') hard.push('«' + r.name + '» بدون باب على طرقة أو فراغ مشترك.');
        if (doorCount[r.name] > 1 && ['entrance', 'reception', 'living'].indexOf(r.type) < 0) {
          soft.push('«' + r.name + '» ليها ' + doorCount[r.name] + ' أبواب — باب زيادة على فراغ خاص (الوصول لسه متحقق من الطرقة).');
        }
      }
    });

    // تداخل
    for (var i = 0; i < rooms.length; i++) {
      for (var j = i + 1; j < rooms.length; j++) {
        var a = rooms[i], b = rooms[j];
        var ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
        var iy = Math.max(0, Math.min(a.y + a.d, b.y + b.d) - Math.max(a.y, b.y));
        if (ix * iy > 0.05) hard.push('«' + a.name + '» و«' + b.name + '» متداخلين (' + f2(ix * iy) + ' م²) — مرفوض.');
      }
    }

    // حمام رئيسي مربوط بالغرفة الرئيسية
    var mb = rooms.filter(function (r) { return r.type === 'masterBath'; })[0];
    var mr = rooms.filter(function (r) { return r.type === 'master'; })[0];
    if (mb) {
      if (!mr) hard.push('«' + mb.name + '» موجود من غير غرفة نوم رئيسية — مرفوض.');
      else if (!sharedEdge(mb, mr)) hard.push('«' + mb.name + '» مش ملاصق للغرفة الرئيسية — مرفوض.');
      else if (mb.doorTo !== 'master') hard.push('«' + mb.name + '» بابها مش من جوه الغرفة الرئيسية — مرفوض.');
      if (mb.w * mb.d < 2.5) hard.push('«' + mb.name + '» أصغر من ٢٫٥ م².');
    }
    rooms.forEach(function (r) {
      if (r.type === 'bath' || r.type === 'guestWC') {
        if (r.w * r.d > 6.05) soft.push('«' + r.name + '» ' + f2(r.w * r.d) + ' م² أكبر من الحد المنطقي ٦ م² — الزيادة أولى بيها الغرف.');
        if (r.w * r.d < 2.4) hard.push('«' + r.name + '» أصغر من الحد الأدنى ٢٫٤ م².');
        if (r.doorTo === 'reception' || r.doorTo === 'living') {
          soft.push('«' + r.name + '» بابها يفتح على الريسبشن مباشرة — يُفضّل طرقة (مش مخالفة كود).');
        }
      }
    });
    rooms.filter(function (r) { return r.type === 'kitchen'; }).forEach(function (k) {
      rooms.forEach(function (b) {
        if ((b.type === 'bath' || b.type === 'guestWC' || b.type === 'masterBath') && sharedEdge(k, b)) {
          soft.push('«' + k.name + '» ملاصق لـ«' + b.name + '» من غير فاصل؛ يُفضّل فاصل أو تهوية مستقلة.');
        }
      });
    });

    // عرض الطرقة قيد صلب
    var want = clamp(+inp.corridorW || 1.2, 0.9, 2.0);
    rooms.filter(function (r) { return r.type === 'corridor'; }).forEach(function (c) {
      var w = Math.min(c.w, c.d);
      if (w < want - 0.05) hard.push('عرض الطرقة ' + f2(w) + ' م أقل من المطلوب ' + f2(want) + ' م (تخفيض غير معلن) — مرفوض.');
    });

    if ((+inp.floorsRepeat || 0) > 0 && !inp._extStair && !rooms.some(function (r) { return r.type === 'stair'; })) hard.push('المبنى أكثر من دور ومافيش سلم.');
    if (((+inp.floorsGround || 0) + (+inp.floorsRepeat || 0)) >= 3 && !rooms.some(function (r) { return r.type === 'elevator'; })) {
      soft.push('المبنى ' + ((+inp.floorsGround || 0) + (+inp.floorsRepeat || 0)) + ' أدوار من غير مصعد — يُفضّل مصعد (فعّل خيار المصعد).');
    }

    var buildArea = geom.buildArea || 0, plotArea = geom.plotArea || 0;
    var unused = Math.max(0, buildArea - footprint);
    var unusedPct = buildArea ? (unused / buildArea) * 100 : 0;
    if (unusedPct > 5) soft.push('مساحة غير مستغلة ' + f2(unused) + ' م² (' + Math.round(unusedPct) + '٪ من مساحة البناء المتاحة) — عيب في التقييم.');

    var stats = {
      footprint: r2(footprint), netArea: r2(net), circulationArea: r2(circ), shaftArea: r2(shaft),
      buildArea: r2(buildArea), plotArea: r2(plotArea), unused: r2(unused), unusedPct: Math.round(unusedPct * 10) / 10,
      coverage: plotArea ? Math.round((footprint / plotArea) * 1000) / 10 : 0,
      efficiency: footprint ? Math.round((net / footprint) * 1000) / 10 : 0,
      landUse: plotArea ? Math.round((footprint / plotArea) * 1000) / 10 : 0,
      overall: plotArea ? Math.round((net / plotArea) * 1000) / 10 : 0,
      habitable: habitable, lit: lit, hardCount: hard.length, softCount: soft.length
    };
    return { hard: hard, soft: soft, stats: stats, concessions: cons };
  }

  /* ---------- جدول مطابقة الطلب ---------- */
  function compliance(inp, rooms, dropped, deficit) {
    var want = programRooms(inp);
    var counts = {};
    want.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    var have = {};
    rooms.forEach(function (r) { have[r.type] = (have[r.type] || 0) + 1; });
    var out = [];
    Object.keys(counts).forEach(function (t) {
      var got = have[t] || 0;
      var miss = Math.max(0, counts[t] - got);
      var reason = '';
      if (miss > 0) {
        var wasDropped = (dropped || []).indexOf(t) >= 0 || (dropped || []).indexOf(SPEC[t].name) >= 0;
        reason = wasDropped
          ? 'اتشال في التخفيض المرتب: المساحة الصافية المتاحة ما استوعبتوش.'
          : 'مفيش صف بيستوعبه بعرض ومقاسات صالحة على المساحة دي' + (deficit ? ' (عجز ≈ ' + f2(deficit) + ' م²)' : '') + '.';
      }
      var status = miss === 0 ? 'ok' : (got > 0 ? 'partial' : 'missing');
      if (t === 'living' && miss > 0 && !have['living']) {
        var rc = rooms.filter(function (r) { return r.type === 'reception'; })[0];
        var narrow = rooms.length && Math.max.apply(null, rooms.map(function (r) { return r.x + r.w; })) - Math.min.apply(null, rooms.map(function (r) { return r.x; })) < 8.0;
        if (rc && rc.w * rc.d >= (narrow ? 14.5 : 19.5)) {
          status = 'ok';
          reason = 'المعيشة مدمجة في الريسبشن (' + f2(rc.w * rc.d) + ' م²) — عُرف الأراضي الضيقة، ومش فراغ ناقص.';
          miss = 0;
        }
      }
      if (t === 'lightwell' && miss > 0) {
        var darkRoom = rooms.some(function (r) { return SPEC[r.type].habitable && !r.hasWindow; });
        if (!darkRoom) { status = 'ok'; reason = 'مش محتاج منور: كل الفراغات المأهولة والرطبة على واجهة أو على منور جيب.'; miss = 0; }
      }
      out.push({
        type: t, name: SPEC[t].name, requested: counts[t], provided: got, missing: miss,
        status: status, reason: reason
      });
    });
    Object.keys(have).forEach(function (t) {
      if (!counts[t] && t !== 'corridor' && t !== 'lightwell' && t !== 'terrace' && t !== 'entrance') {
        var fromBath = rooms.some(function (r) { return r.fromBath && r.type === t; });
        out.push({
          type: t, name: SPEC[t].name, requested: 0, provided: have[t], missing: 0,
          status: fromBath ? 'part' : 'extra',
          reason: fromBath ? 'جزء من فصل الحمام: الحمام ٢٫٦٠ م على الطرقة والمخزن ناحية الواجهة — مش فراغ زيادة.' : ''
        });
      }
    });
    return out;
  }

  /* ---------- توزيع بطرقة وسطية طولية (للأراضي الضيقة) ---------- */
  function buildVerticalPlan(inp, geom, sch) {
    var bw = geom.bw, bd = geom.bd;
    var cw = clamp(+inp.corridorW || 1.2, 0.9, 2.0);
    var colW = (bw - cw) / 2;
    if (colW < 2.1) return { infeasible: true, reason: 'عرض المبنى ' + f2(bw) + ' م ما يكفيش طرقة وسطية وعمودين (' + f2(colW) + ' م لكل عمود).' };
    var foyer = 1.5;
    if (bd - foyer < 6) return { infeasible: true, reason: 'عمق المبنى ' + f2(bd) + ' م صغير على الطرقة الطولية.' };
    var types = [];
    (sch.front || []).forEach(function (t) { types.push(t); });
    (sch.mid || []).forEach(function (t) { types.push(t); });
    (sch.rear || []).forEach(function (t) { types.push(t); });
    types = types.filter(function (t) { return t !== 'parking' && t !== 'entrance'; });
    var lwCount = types.filter(function (t) { return t === 'lightwell'; }).length;
    types = types.filter(function (t) { return t !== 'lightwell'; });
    // وزّع الفراغات على عمودين: الأكبر أولًا للعمود الأقل امتلاءً
    var cols = [[], []], used = [0, 0];
    types.slice().sort(function (a, b) { return SPEC[b].area - SPEC[a].area; }).forEach(function (t) {
      var d0 = Math.max(SPEC[t].hardD || 2.0, (SPEC[t].hardA || 2) / colW);
      var i = used[0] <= used[1] ? 0 : 1;
      cols[i].push({ type: t, d: d0 }); used[i] += d0;
    });
    var avail = bd - foyer;
    if (Math.max(used[0], used[1]) > avail + 1e-6) {
      return { infeasible: true, reason: 'البرنامج محتاج ' + f2(Math.max(used[0], used[1])) + ' م طول في العمود والمتاح ' + f2(avail) + ' م.' };
    }
    var rooms = [], shaftPlan = [];
    [0, 1].forEach(function (ci) {
      var arr = cols[ci].slice();
      var extra = avail - used[ci];
      // الزيادة تتوزع على الفراغات المسموح لها تكبر
      var guard = 0;
      while (extra > 0.02 && guard++ < 40) {
        var grew = false;
        for (var q = 0; q < arr.length && extra > 0.02; q++) {
          var sp = SPEC[arr[q].type];
          var curA = arr[q].d * colW;
          var cap = sp.maxA || curA * 1.6;
          var add = Math.min(extra, Math.max(0, (cap - curA) / colW));
          if (add > 0.02) { arr[q].d += add; extra -= add; grew = true; }
        }
        if (!grew) break;
      }
      var y = geom.y0 + foyer;
      var x = ci === 0 ? geom.x0 : geom.x0 + colW + cw;
      arr.forEach(function (r) {
        rooms.push({ type: r.type, name: SPEC[r.type].name, x: x, y: y, w: colW, d: r.d, index: 0 });
        y += r.d;
      });
      // منور صغير عند الطرقة للفراغات اللي مش على واجهة
      arr.forEach(function (r, ri) {
        var room = rooms.filter(function (z) { return z.y > geom.y0 + foyer - 0.01 && z.x === x && z.type === r.type && Math.abs(z.d - r.d) < 0.001; });
      });
    });
    // المدخل في رأس الطرقة
    rooms.push({ type: 'entrance', name: 'مدخل / فويه', x: geom.x0 + colW, y: geom.y0, w: cw, d: foyer, index: 0 });
    rooms.push({ type: 'corridor', name: 'طرقة', x: geom.x0 + colW, y: geom.y0 + foyer, w: cw, d: avail, index: 0, main: true });
    // مناور: عند الطرقة جنب أي فراغ محتاج نور ومش على واجهة
    var frontY = geom.y0 + foyer, rearY = geom.y0 + bd;
    var needShaft = rooms.filter(function (r) {
      var s = SPEC[r.type];
      if (!(s.habitable || s.wet)) return false;
      var onFront = Math.abs(r.y - frontY) < 0.02, onRear = Math.abs(r.y + r.d - rearY) < 0.02;
      var onSide = (Math.abs(r.x - geom.x0) < 0.02 && geom.s1 > 0.05) || (Math.abs(r.x + r.w - (geom.x0 + bw)) < 0.02 && geom.s2 > 0.05);
      return !(onFront || onRear || onSide);
    });
    needShaft.forEach(function (r) {
      var sw = 1.1, sd = Math.min(1.4, r.d - 0.6);
      if (r.d - sd < 1.6) return;
      var left = Math.abs(r.x - geom.x0) < 0.02;
      var sx = left ? (r.x + r.w - sw) : r.x;
      rooms.push({ type: 'lightwell', name: 'منور', x: sx, y: r.y + 0.3, w: sw, d: sd, index: 0, small: true });
      if (left) { r.w -= sw; } else { r.x += sw; r.w -= sw; }
    });
    var bedN = 0, bathN = 0, kitN = 0, lwN = 0;
    rooms.forEach(function (r) {
      if (r.type === 'bedroom') { bedN++; r.name = 'غرفة نوم ' + (AR[bedN] || bedN); }
      if (r.type === 'bath') { bathN++; r.name = 'حمام ' + (AR[bathN] || bathN); }
      if (r.type === 'kitchen') { kitN++; if (kitN > 1) r.name = 'مطبخ ' + (AR[kitN] || kitN); }
      if (r.type === 'lightwell') { lwN++; if (lwN > 1) r.name = 'منور ' + (AR[lwN] || lwN); }
    });
    return { rooms: rooms, dropped: [], corridorW: cw, vertical: true };
  }

  /* ---------- توزيع T: صف قدامي + طرقة + منطقة خلفية بأعمدة وطرق طولية ---------- */
  function buildTPlan(inp, geom, sch) {
    var bw = geom.bw, bd = geom.bd;
    var cw = clamp(+inp.corridorW || 1.2, 0.9, 2.0);
    var front = (sch.front || []).slice();
    var rest = (sch.mid || []).concat(sch.rear || []).filter(function (t) { return t !== 'lightwell'; });
    if (!front.length || !rest.length) return { infeasible: true, reason: 'البرنامج مش مناسب لتوزيع T.' };
    var frontW = sm(front.map(function (t) { return SPEC[t].hardW || 0.9; }));
    if (frontW > bw * 1.06) return { infeasible: true, reason: 'الصف الأمامي محتاج ' + f2(frontW) + ' م والمتاح ' + f2(bw) + ' م.' };
    var dFmin = rowMinDepth(front, bw);
    var dFdes = Math.max(dFmin, sm(front.map(function (t) { return SPEC[t].area; })) / bw);
    var dF = clamp(dFdes, dFmin, Math.max(dFmin, Math.min(dFdes * 1.5, bd * 0.42)));
    var dR = bd - dF - cw;
    if (dR < 3.0) return { infeasible: true, reason: 'المنطقة الخلفية عمقها ' + f2(dR) + ' م بس بعد الصف الأمامي والطرقة.' };
    var lastReason = '';
    for (var nCols = 3; nCols >= 2; nCols--) {
      var colW = (bw - (nCols - 1) * cw) / nCols;
      if (colW < 2.35) { lastReason = 'عرض العمود ' + f2(colW) + ' م صغير على ' + nCols + ' أعمدة.'; continue; }
      var cols = [], used = [];
      for (var ci0 = 0; ci0 < nCols; ci0++) { cols.push([]); used.push(0); }
      rest.slice().sort(function (a, b) { return SPEC[b].area - SPEC[a].area; }).forEach(function (t) {
        var d0 = Math.max(SPEC[t].hardD || 2.0, (SPEC[t].hardA || 2) / colW);
        var best = 0;
        for (var k = 1; k < nCols; k++) if (used[k] < used[best]) best = k;
        cols[best].push({ type: t, d: d0 }); used[best] += d0;
      });
      // منور كفراغ مستقل في كل عمود فيه حمام/مطبخ (بدل ما نقتطع من مساحة الغرف)
      if (inp.lightwell) {
        cols.forEach(function (arr) {
          var wetIdx = -1;
          arr.forEach(function (r, i) { if (wetIdx < 0 && SPEC[r.type].wet) wetIdx = i; });
          if (wetIdx >= 0) { arr.splice(wetIdx + 1, 0, { type: 'lightwell', d: 1.25 }); }
        });
      }
      var worst = Math.max.apply(null, used);
      if (worst > dR + 1e-6) { lastReason = 'المنطقة الخلفية محتاجة ' + f2(worst) + ' م عمق في العمود والمتاح ' + f2(dR) + ' م (' + nCols + ' أعمدة).'; continue; }
      // رتّب: الفراغات الصغيرة في النص؟ لا — نرتّب حسب الحاجة للنور
      var rooms = [];
      var fw = fitRowWidths(front, dF, bw);
      if (!fw) { lastReason = 'عرض الصف الأمامي مش داخل.'; continue; }
      var orderedF = arrangeRow(front, {});
      var wmap = {}; front.forEach(function (t, i) { wmap[t] = fw[i]; });
      var x = geom.x0;
      orderedF.forEach(function (t) { rooms.push({ type: t, name: SPEC[t].name, x: x, y: geom.y0, w: wmap[t], d: dF, index: 0 }); x += wmap[t]; });
      rooms.push({ type: 'corridor', name: 'طرقة', x: geom.x0, y: geom.y0 + dF, w: bw, d: cw, index: 0, main: true });
      var zy = geom.y0 + dF + cw;
      for (var ci = 0; ci < nCols; ci++) {
        var arr = cols[ci].slice();
        var extra = dR - used[ci], guard = 0;
        while (extra > 0.02 && guard++ < 40) {
          var grew = false;
          for (var q = 0; q < arr.length && extra > 0.02; q++) {
            var sp = SPEC[arr[q].type];
            var curA = arr[q].d * colW;
            var cap = sp.maxA || curA * 1.6;
            var add = Math.min(extra, Math.max(0, (cap - curA) / colW));
            if (add > 0.02) { arr[q].d += add; extra -= add; grew = true; }
          }
          if (!grew) break;
        }
        var yy = zy, cx = geom.x0 + ci * (colW + cw);
        arr.forEach(function (r) {
          rooms.push({ type: r.type, name: SPEC[r.type].name, x: cx, y: yy, w: colW, d: r.d, index: 0 });
          yy += r.d;
        });
      }
      for (var cj = 0; cj < nCols - 1; cj++) {
        rooms.push({ type: 'corridor', name: 'طرقة', x: geom.x0 + (cj + 1) * colW + cj * cw, y: zy, w: cw, d: dR, index: 0, vertical: true });
      }
      var bedN = 0, bathN = 0, kitN = 0, lwN = 0;
      rooms.forEach(function (r) {
        if (r.type === 'bedroom') { bedN++; r.name = 'غرفة نوم ' + (AR[bedN] || bedN); }
        if (r.type === 'bath') { bathN++; r.name = 'حمام ' + (AR[bathN] || bathN); }
        if (r.type === 'kitchen') { kitN++; if (kitN > 1) r.name = 'مطبخ ' + (AR[kitN] || kitN); }
        if (r.type === 'lightwell') { lwN++; if (lwN > 1) r.name = 'منور ' + (AR[lwN] || lwN); }
      });
      return { rooms: rooms, dropped: [], corridorW: cw, tPlan: true, cols: nCols };
    }
    return { infeasible: true, reason: lastReason || 'توزيع T مش ممكن.' };
  }

  /* ---------- توزيع «الرسمة»: ريسبشن قدامي + فويه وسلم يمين + طرقة طولية + نوم خلفي ---------- */
  /* نفس منطق المسقط اللي المستخدم بعته: باب واحد من الشارع، الريسبشن على الواجهة،
     الفويه والسلم في عمود الخدمة يمين، طرقة واحدة طولية بدل طرق بين كل صف،
     المعيشة في الوسط على منور، وغرف النوم والمطبخ في الخلف. */
  function mirrorRooms(rooms, geom) {
    var x0 = geom.x0, bw = geom.bw;
    rooms.forEach(function (r) { r.x = x0 + bw - (r.x - x0) - r.w; });
    return rooms;
  }

  function buildDrawingPlan(inp, geom) {
    var bw = geom.bw, bd = geom.bd, x0 = geom.x0, y0 = geom.y0;
    var cw = Math.max(1.20, clamp(+inp.corridorW || 1.2, 1.10, 1.45));
    var cwR = clamp(bw * 0.25, 2.10, 3.20);
    var L = bw - cw - cwR;
    if (L < 2.90) return { infeasible: true, reason: 'عرض المبنى ' + f2(bw) + ' م ما يكفيش عمود خدمة ' + f2(cwR) + ' + طرقة ' + f2(cw) + ' + صالة ' + f2(L) + ' م.' };
    var dF = clamp(bd * 0.40, 3.95, 4.90);              // فويه ١٫٣٠ + سلم ٢٫٦٠ على الأقل
    var foyerD = clamp(dF - 2.65, 1.30, 1.70);
    var stairD = dF - foyerD;
    if (stairD < 2.60) return { infeasible: true, reason: 'الصف الأمامي ' + f2(dF) + ' م ما يكفيش سلم (' + f2(stairD) + ' م).' };
    var R = bd - dF;
    var dBath = clamp(R * 0.30, 1.90, 2.35);
    var dLaundry = inp.laundry ? clamp(R * 0.22, 1.50, 1.90) : 0;
    var dKit = R - dBath - dLaundry;
    if (dKit < 2.40) { dLaundry = Math.max(0, R - dBath - 2.40); dKit = R - dBath - dLaundry; }
    if (dLaundry > 0 && dLaundry < 1.50) { dKit += dLaundry; dLaundry = 0; }   // مساحة مش صالحة لغسيل
    if (dKit < 2.40) return { infeasible: true, reason: 'عمق الخلف ' + f2(R) + ' م ما يكفيش حمام + مطبخ.' };
    var dLiv = 0;
    if (inp.living) {
      dLiv = clamp(R * 0.45, 3.20, 4.60);
      var maxLiv = R - 3.00;
      if (dLiv > maxLiv) dLiv = maxLiv;
      if (dLiv < 3.00) dLiv = 0;
    }
    var dBed = R - dLiv;
    if (dBed < 3.00) return { infeasible: true, reason: 'عمق غرف النوم ' + f2(dBed) + ' م أقل من الصالح (٣٫٠٠ م).' };
    var beds = clamp(Math.round(+inp.beds || 0), 0, 10);
    var nBeds = Math.max(1, Math.min(beds, Math.floor((L + 0.01) / 2.70)));
    while (nBeds > 1 && L / nBeds < 2.78) nBeds--;      // الرئيسية ٢٫٨٠ م على الأقل
    // المعيشة في الوسط: محتاجة منور على الضلع الأعمى (1.35) + 2.95 عرض صالح
    var shaftW = 0;
    if (dLiv > 0) {
      // الضلع الشمال من غير ارتداد: المعيشة مش هتلاقي نور غير من منور جيب (م99)
      var needShaft = (geom.s1 <= 0.05) ? 1.35 : 0;
      if (L - needShaft >= 2.95) { shaftW = needShaft > 0 ? clamp(L * 0.21, 1.35, 1.60) : 0; if (L - shaftW < 2.95) shaftW = 0; }
      else { dLiv = 0; shaftW = 0; }          // مفيش عرض: المعيشة تندمج في الريسبشن
    }
    var dBed2 = R - dLiv;
    if (dBed2 < 3.20 && dLiv > 0) {
      var need2 = 3.20 - dBed2;
      if (dLiv - need2 >= 3.20) { dLiv -= need2; dBed2 = 3.20; }
      else { dLiv = 0; shaftW = 0; dBed2 = R; }        // الأوض أولى من معيشة ضيقة
    }
    if (dBed2 < 3.09) return { infeasible: true, reason: 'عمق الأوض المتاح ' + f2(dBed2) + ' م أقل من الصالح (٣٫١٠ م).' };
    dBed = dBed2;
    var rooms = [];
    var xH = x0 + L, xR = x0 + L + cw;
    rooms.push({ type: 'reception', name: SPEC.reception.name, x: x0, y: y0, w: L, d: dF });
    rooms.push({ type: 'entrance', name: 'مدخل / فويه', x: xR, y: y0, w: cwR, d: foyerD });
    rooms.push({ type: 'stair', name: SPEC.stair.name, x: xR, y: y0 + foyerD, w: cwR, d: stairD });
    var hallD = bd, gwPlaced = false;
    if (inp.guestWC && bd - 2.0 >= dF + 3.20) {
      rooms.push({ type: 'guestWC', name: SPEC.guestWC.name, x: xH, y: y0 + bd - 2.0, w: cw, d: 2.0 });
      hallD = bd - 2.0; gwPlaced = true;
    }
    rooms.push({ type: 'corridor', name: 'طرقة', x: xH, y: y0, w: cw, d: hallD, main: true });
    var yM = y0 + dF;
    if (dLiv > 0) {
      if (shaftW > 0) rooms.push({ type: 'lightwell', name: 'منور جيب', x: x0, y: yM, w: shaftW, d: dLiv, pocket: true, small: true });
      rooms.push({ type: 'living', name: SPEC.living.name, x: x0 + shaftW, y: yM, w: L - shaftW, d: dLiv });
    }
    var yS = y0 + dF;
    var svcShaft = (geom.s2 <= 0.05 && inp.lightwell) ? clamp(cwR * 0.42, 1.10, 1.30) : 0;
    if (svcShaft > 0 && cwR - svcShaft < 1.40) svcShaft = 0;      // لازم يفضل حمام بعرض 1.40
    var cwSvc = cwR - svcShaft;
    var nBaths = Math.max(1, Math.min(clamp(Math.round(+inp.baths || 0), 0, 4), 2));
    if (nBaths === 2 && cwSvc / 2 >= 1.42) {
      rooms.push({ type: 'bath', name: SPEC.bath.name, x: xR, y: yS, w: cwSvc / 2, d: dBath });
      rooms.push({ type: 'bath', name: SPEC.bath.name, x: xR + cwSvc / 2, y: yS, w: cwSvc / 2, d: dBath });
    } else {
      rooms.push({ type: 'bath', name: SPEC.bath.name, x: xR, y: yS, w: cwSvc, d: dBath });
    }
    if (svcShaft > 0) rooms.push({ type: 'lightwell', name: 'منور خدمة', x: xR + cwSvc, y: yS, w: svcShaft, d: dBath + (dLaundry || 0), pocket: true, small: true });
    yS += dBath;
    if (dLaundry > 0) { rooms.push({ type: 'laundry', name: SPEC.laundry.name, x: xR, y: yS, w: cwSvc, d: dLaundry }); yS += dLaundry; }
    // مخزن تحت/جنب المطبخ في عمود الخدمة (لو مطلوب والعمق يسمح)
    if (inp.guestWC && !gwPlaced && dKit - 1.60 >= 2.40) {
      rooms.push({ type: 'guestWC', name: SPEC.guestWC.name, x: xR, y: yS, w: cwR, d: 1.60 });
      yS += 1.60; dKit -= 1.60; gwPlaced = true;
    }
    if (inp.store && dKit - 1.40 >= 2.40) {
      rooms.push({ type: 'store', name: SPEC.store.name, x: xR, y: yS, w: cwR, d: 1.40 });
      yS += 1.40; dKit -= 1.40;
    }
    rooms.push({ type: 'kitchen', name: SPEC.kitchen.name, x: xR, y: yS, w: cwR, d: Math.max(0.5, dKit) });
    // الخلف: أوض على الواجهة البحرية جنب بعض
    var yB = y0 + dF + dLiv, bwid = L / Math.max(1, nBeds), bx = x0;
    var courtyard = 0;
    if (dBed > 6.5 && !inp._noCourt) { courtyard = dBed - 5.40; dBed = 5.40; }   // حوش داخلي يدي نور ويقصّر الأوضة
    for (var i = 0; i < nBeds; i++) {
      var t = i === 0 ? 'master' : 'bedroom';
      rooms.push({ type: t, name: SPEC[t].name, x: bx, y: yB + courtyard, w: bwid, d: dBed });
      bx += bwid;
    }
    if (courtyard > 0.9) rooms.push({ type: 'terrace', name: 'حوش داخلي', x: x0, y: yB, w: L, d: courtyard, court: true });
    var bedN = 0, bathN = 0, lwN = 0;
    rooms.forEach(function (r) {
      if (r.type === 'bedroom') { bedN++; r.name = 'غرفة نوم ' + (AR[bedN + 1] || bedN + 1); }
      if (r.type === 'master') r.name = SPEC.master.name;
      if (r.type === 'bath') { bathN++; r.name = bathN > 1 ? 'حمام ' + (AR[bathN] || bathN) : SPEC.bath.name; }
      if (r.type === 'lightwell') { lwN++; if (lwN > 1) r.name = 'منور ' + (AR[lwN] || lwN); }
    });
    if (inp._mirror) mirrorRooms(rooms, geom);
    return { rooms: rooms, dropped: [], corridorW: cw, drawing: true, bedsPlaced: nBeds, serviceW: cwR, frontD: dF, mirrored: !!inp._mirror };
  }

  /* أرض ضحلة (عمق ≤6.5): صف واحد ورا طرقة على الشارع — الفراغات جنب بعض */
  function buildOneRowPlan(inp, geom) {
    var bw = geom.bw, bd = geom.bd, x0 = geom.x0, y0 = geom.y0;
    var cw = 1.30;
    var roomD = bd - cw;
    if (roomD < 3.20) return { infeasible: true, reason: 'عمق الأرض ' + f2(bd) + ' م ما يكفيش طرقة ١٫٣٠ + صف فراغات ٣٫٢٠ م.' };
    var rooms = [];
    var entW = 1.40;
    rooms.push({ type: 'entrance', name: 'مدخل / فويه', x: x0, y: y0, w: entW, d: cw });
    rooms.push({ type: 'corridor', name: 'طرقة', x: x0 + entW, y: y0, w: bw - entW, d: cw, main: true });
    var want = [];
    if (inp.reception) want.push({ t: 'reception', w: 3.00 });
    want.push({ t: 'stair', w: 1.30 });
    if (+inp.baths > 0) want.push({ t: 'bath', w: 1.40 });
    if (+inp.kitchens > 0) want.push({ t: 'kitchen', w: 2.00 });
    if (inp.store) want.push({ t: 'store', w: 1.00 });
    if (inp.laundry) want.push({ t: 'laundry', w: 1.20 });
    var sum = 0; want.forEach(function (o) { sum += o.w; });
    if (sum > bw + 0.01) {
      var dropOrder = ['store', 'laundry', 'reception'];
      for (var k = 0; k < dropOrder.length && sum > bw + 0.01; k++) {
        for (var i = want.length - 1; i >= 0; i--) {
          if (want[i].t === dropOrder[k]) { sum -= want[i].w; want.splice(i, 1); break; }
        }
      }
    }
    if (sum > bw + 0.01) return { infeasible: true, reason: 'عرض المبنى ' + f2(bw) + ' م ما يكفيش صف الفراغات (' + f2(sum) + ' م).' };
    var extra = bw - sum, x = x0;
    want.forEach(function (o) {
      var w = o.w + extra * (o.w / sum);
      if (o.t === 'stair') {
        rooms.push({ type: 'stair', name: SPEC.stair.name, x: x, y: y0 + cw, w: w, d: Math.min(2.60, roomD) });
        if (roomD > 2.75) rooms.push({ type: 'store', name: 'مخزن', x: x, y: y0 + cw + 2.60, w: w, d: roomD - 2.60, fromBath: true });
      } else {
        rooms.push({ type: o.t, name: SPEC[o.t].name, x: x, y: y0 + cw, w: w, d: roomD });
      }
      x += w;
    });
    var bedN = 0, bathN = 0;
    rooms.forEach(function (r) {
      if (r.type === 'bedroom') { bedN++; r.name = 'غرفة نوم ' + (AR[bedN] || bedN); }
      if (r.type === 'bath') { bathN++; r.name = bathN > 1 ? 'حمام ' + (AR[bathN] || bathN) : 'حمام'; }
    });
    if (inp._mirror) mirrorRooms(rooms, geom);
    return { rooms: rooms, dropped: [], corridorW: cw, oneRow: true };
  }

  function buildUpperOneRow(inp, geom) {
    var bw = geom.bw, bd = geom.bd, x0 = geom.x0, y0 = geom.y0;
    var cw = 1.30, roomD = bd - cw;
    if (roomD < 3.10) return { infeasible: true, reason: 'عمق الدور الأول ما يكفيش.' };
    var rooms = [];
    var beds = clamp(Math.round(+inp.beds || 0), 1, 4);
    var bathW = 1.50, stairW = 1.30;
    var avail = bw - bathW - stairW;
    var nBeds = Math.max(1, Math.min(beds, Math.floor(avail / 2.70)));
    var bedW = avail / nBeds, x = x0;
    rooms.push({ type: 'corridor', name: 'طرقة', x: x0, y: y0, w: bw, d: cw, main: true, upperHall: true });
    for (var i = 0; i < nBeds; i++) {
      var bt = (i === 0) ? 'master' : 'bedroom';
      rooms.push({ type: bt, name: bt === 'master' ? SPEC.master.name : 'غرفة نوم ' + (AR[i + 1] || i + 1), x: x, y: y0 + cw, w: bedW, d: roomD });
      x += bedW;
    }
    rooms.push({ type: 'bath', name: 'حمام', x: x, y: y0 + cw, w: bathW, d: Math.min(2.60, roomD) });
    x += bathW;
    rooms.push({ type: 'stair', name: SPEC.stair.name, x: x, y: y0 + cw, w: stairW, d: Math.min(2.60, roomD) });
    if (inp._mirror) mirrorRooms(rooms, geom);
    return { rooms: rooms, dropped: [], corridorW: cw, bedsPlaced: nBeds };
  }

  /* الدور الأول للرسمة: سلم في نفس مكانه الأرضي + أوض على الواجهتين + حمام على الطرقة */
  function buildUpperDrawing(inp, geom, gplan) {
    var bw = geom.bw, bd = geom.bd, x0 = geom.x0, y0 = geom.y0;
    var cw = (gplan && gplan.corridorW) || (bw < 7.2 ? 1.10 : 1.20);
    var cwR = (gplan && gplan.serviceW) || clamp(bw * 0.25, 2.10, 3.20);
    var L = bw - cw - cwR;
    if (L < 2.70) return { infeasible: true, reason: 'عرض الدور الأول ' + f2(L) + ' م ما يكفيش أوضة على الطرقة.' };
    var rooms = [], xH = x0 + L, xR = x0 + L + cw;
    // ما نكررش اللي موجود تحت (حمام ضيوف/غسيل/مخزن)
    var gRooms = (gplan && gplan.rooms) || [];
    function gHas(t) { return gRooms.some(function (r) { return r.type === t; }); }
    var stairD = Math.min(3.0, Math.max(2.6, bd - 3.6));
    rooms.push({ type: 'stair', name: SPEC.stair.name, x: xR, y: y0, w: cwR, d: stairD });
    var rest = bd - stairD;
    var bathD = Math.min(2.35, Math.max(1.90, rest * 0.34));
    if (rest - bathD < 1.5) bathD = Math.max(1.90, rest - 1.5);
    if (bathD > rest) return { infeasible: true, reason: 'عمق الدور الأول ' + f2(bd) + ' م ما يكفيش سلم + حمام.' };
    rooms.push({ type: 'bath', name: 'حمام', x: xR, y: y0 + stairD, w: cwR, d: bathD });
    var rest2 = rest - bathD;
    if (rest2 >= 1.6 && inp.store && !gHas('store') && !rooms.some(function (r) { return r.type === 'store'; })) {
      var dS = Math.min(1.60, rest2);
      rooms.push({ type: 'store', name: SPEC.store.name, x: xR, y: y0 + stairD + bathD, w: cwR, d: dS });
      rest2 -= dS;
    }
    if (rest2 >= 1.6 && inp.guestWC && !gHas('guestWC') && !rooms.some(function (r) { return r.type === 'guestWC'; })) {
      rooms.push({ type: 'guestWC', name: SPEC.guestWC.name, x: xR, y: y0 + stairD + bathD, w: cwR, d: Math.min(1.70, rest2) });
      rest2 -= Math.min(1.70, rest2);
    }
    if (rest2 >= 1.6 && inp.laundry && !gHas('laundry') && !rooms.some(function (r) { return r.type === 'laundry'; })) {
      rooms.push({ type: 'laundry', name: SPEC.laundry.name, x: xR, y: y0 + stairD + bathD, w: cwR, d: Math.min(1.80, rest2) });
      rest2 -= Math.min(1.80, rest2);
    }
    if (rest2 >= 1.6) {
      var dStore = Math.min(2.20, rest2);
      rooms.push({ type: 'store', name: 'مخزن', x: xR, y: y0 + stairD + bathD, w: cwR, d: dStore });
      if (rest2 - dStore >= 1.6) rooms.push({ type: 'terrace', name: 'تراس', x: xR, y: y0 + stairD + bathD + dStore, w: cwR, d: rest2 - dStore });
      else rooms[rooms.length - 1].d += Math.max(0, rest2 - dStore);
    }
    else if (rest2 > 0.1) rooms[rooms.length - 1].d += rest2;
    rooms.push({ type: 'corridor', name: 'طرقة', x: xH, y: y0, w: cw, d: bd, main: true, upperHall: true });
    var beds = clamp(Math.round(+inp.beds || 0), 0, 10);
    var groundMaster = !!(gplan && (gplan.rooms || []).some(function (r) { return r.type === 'master'; }));
    var nBeds = Math.max(1, Math.min(beds, 2, Math.floor(bd / 3.10)));
    var shaftD = (nBeds === 2 && bd >= 11.0) ? Math.min(2.20, bd - 8.0) : 0;
    var dEach = (bd - shaftD) / nBeds;
    for (var i = 0; i < nBeds; i++) {
      var t = (i === 0 && !groundMaster) ? 'master' : 'bedroom';
      rooms.push({ type: t, name: SPEC[t].name, x: x0, y: y0 + i * dEach, w: L, d: dEach });
    }
    if (shaftD > 0) rooms.push({ type: 'lightwell', name: 'منور', x: x0, y: y0 + dEach, w: L, d: shaftD, pocket: true, small: true });
    var bedN = 0, bathN = 0;
    rooms.forEach(function (r) {
      if (r.type === 'bedroom') { bedN++; r.name = 'غرفة نوم ' + (AR[bedN + 1] || bedN + 1); }
      if (r.type === 'master') r.name = SPEC.master.name;
      if (r.type === 'bath') { bathN++; r.name = bathN > 1 ? 'حمام ' + (AR[bathN] || bathN) : 'حمام'; }
    });
    if (inp._mirror) mirrorRooms(rooms, geom);
    return { rooms: rooms, dropped: [], corridorW: cw, bedsPlaced: nBeds };
  }

  /* تركيب الدور الأول على المقترح: أبواب ونوافذ + الحمام على الطرقة + فحص الوصول */
  function attachUpper(pc, upRooms, inp, geom, stairType) {
    var updw = doorsAndWindows(upRooms, geom, inp);
    var upBath = upRooms.filter(function (r) { return r.type === 'bath' || r.type === 'masterBath'; })[0];
    var upCorr = upRooms.filter(function (r) { return r.type === 'corridor'; })[0];
    if (upBath && upCorr) {
      var wrong = (updw.doors || []).filter(function (d) { return d.room === upBath.name && d.to !== 'corridor'; });
      if (wrong.length) {
        updw.doors = (updw.doors || []).filter(function (d) { return wrong.indexOf(d) < 0; });
        var yy1 = Math.max(upBath.y, upCorr.y), yy2 = Math.min(upBath.y + upBath.d, upCorr.y + upCorr.d);
        if (yy2 - yy1 > 0.5) updw.doors.push({ x1: upBath.x, y1: yy1, x2: upBath.x, y2: yy2, axis: 'v', width: Math.min(0.8, yy2 - yy1), to: 'corridor', toName: 'طرقة', room: upBath.name });
      }
    }
    var badDoors = (updw.doors || []).filter(function (d) { return d.to && d.to !== 'corridor' && d.to !== 'stair' && d.to !== 'terrace'; });
    pc.upper = {
      rooms: upRooms, doors: updw.doors || [], windows: updw.windows || [], stairType: stairType || 'internal',
      accessOk: badDoors.length === 0,
      accessIssues: badDoors.map(function (d) { return '«' + d.room + '» بابها على «' + d.toName + '» مش على الطرقة.'; })
    };
    pc.warnings = (badDoors.length
      ? ['الدور الأول: ' + badDoors.length + ' فراغ مش موصول بالطرقة/السلّم مباشرة.']
      : ['الدور الأول: كل الأوض بابها على الطرقة (وصول مباشر من بسط السلّم).']).concat(pc.warnings || []);
    return pc;
  }

  /* ---------- توزيع «ضيق-عريض»: فراغات جنب بعض على طرقة واحدة موازية للشارع ---------- */
  function shallowProgram(inp) {
    var beds = clamp(Math.round(+inp.beds || 0), 0, 10);
    var extraBeds = []; for (var i = 2; i <= beds; i++) extraBeds.push('bedroom');
    var bedTypes = (beds >= 1 ? ['master'] : []).concat(extraBeds);
    var baths = clamp(Math.round(+inp.baths || 0), 0, 8);
    var hasMB = inp.ensuite && beds >= 1 && baths >= 1;
    var bathTypes = [];
    if (hasMB) bathTypes.push('masterBath');
    for (var b = hasMB ? 2 : 1; b <= baths; b++) bathTypes.push('bath');
    var K = inp.kitchens > 0 ? ['kitchen'] : [];
    var SG = (inp.stairs ? ['stair'] : []).concat(inp.elevator ? ['elevator'] : []);
    var LA = inp.laundry ? ['laundry'] : [], ST = inp.store ? ['store'] : [], GW = inp.guestWC ? ['guestWC'] : [];
    var RC = inp.reception ? ['reception'] : [], LV = inp.living ? ['living'] : [];
    var SH = inp.shop ? ['shop'] : [], PK = inp.parking ? ['parking'] : [];
    var LW = inp.lightwell ? ['lightwell'] : [];
    return {
      bedTypes: bedTypes, bathTypes: bathTypes,
      day: SH.concat(PK, RC, LV),
      service: SG.concat(GW, K, LA, ST),
      LW: LW
    };
  }

  /* أقل عمق لصف: بيحسب العرض المتاح لكل فراغ الأول، فالفراغ العريض ممكن يكون أقل عمق */
  function rowNeedDepth(types, bw, fixedMin) {
    var d = 0;
    types.forEach(function (t) { d = Math.max(d, SPEC[t].hardD || 1.4); });
    for (var it = 0; it < 5; it++) {
      var ws = fitRowWidths(types, d, bw, fixedMin);
      if (!ws) return null;
      var need = d;
      types.forEach(function (t, i) {
        var sp = SPEC[t];
        need = Math.max(need, sp.hardD || 1.4, (sp.hardA || 2) / Math.max(ws[i], 0.1));
      });
      if (need <= d + 1e-6) break;
      d = need;
    }
    return d;
  }

  function pinEnd(ordered, inp) {
    if (inp.pinStairEnd !== 'left' && inp.pinStairEnd !== 'right') return ordered;
    var pin = ['entrance', 'stair'].filter(function (t) { return ordered.indexOf(t) >= 0; });
    if (!pin.length) return ordered;
    pin.forEach(function (t) { ordered.splice(ordered.indexOf(t), 1); });
    return inp.pinStairEnd === 'left' ? pin.concat(ordered) : ordered.concat(pin);
  }

  function buildShallowPlan(inp, geom) {
    var bw = geom.bw, bd = geom.bd;
    var cw = clamp(+inp.corridorW || 1.2, 0.9, 2.0);
    var P = shallowProgram(inp);
    if (!P.bedTypes.length && !P.day.length) return { infeasible: true, reason: 'البرنامج مش مناسب للتوزيع الضيق-العريض.' };
    var splits = [
      { front: ['entrance'].concat(P.day, P.service), rear: P.bedTypes.concat(P.bathTypes, P.LW) },
      { front: ['entrance'].concat(P.day), rear: P.bedTypes.concat(P.bathTypes, P.service, P.LW) },
      { front: ['entrance'].concat(P.service), rear: P.day.concat(P.bedTypes, P.bathTypes, P.LW) },
      { front: ['entrance'].concat(P.day.slice(0, 1), P.service), rear: P.bedTypes.concat(P.bathTypes, P.LW) },
      { front: ['entrance'].concat(P.day.slice(0, 1), P.service.slice(0, 1)), rear: P.bedTypes.concat(P.bathTypes, P.service.slice(1), P.LW) }
    ];
    var lastReason = '', closest = null;
    for (var si = 0; si < splits.length; si++) {
      var front = splits[si].front.slice(), rear = splits[si].rear.slice();
      if (!front.length || !rear.length) continue;
      var needF = rowNeedDepth(front, bw, { entrance: cw });
      var needR = rowNeedDepth(rear, bw, null);
      if (needF == null || needR == null) { lastReason = 'عرض المبنى ' + f2(bw) + ' م ما يكفيش فراغات الصف بمقاسات صالحة.'; continue; }
      var need = needF + cw + needR;
      if (bd < need - 0.05) {
        var gap = need - bd;
        if (!closest || gap < closest.gap) {
          closest = { gap: gap, text: 'العمق المتاح ' + f2(bd) + ' م، وأقل عمق يقبل البرنامج ده في صفّين وطرقة واحدة ' + f2(need) + ' م (صف قدامي ' + f2(needF) + ' م + طرقة ' + f2(cw) + ' م + صف خلفي ' + f2(needR) + ' م) — ناقص ' + f2(gap) + ' م في العمق.' };
        }
        lastReason = closest.text;
        continue;
      }
      // توزيع العمق الزايد على الصفّين بحيث كل واحد يقرب من مساحته المستهدفة
      var avail = bd - cw;
      var dF = needF, dR = needR;
      var desF = sm(front.map(function (t) { return SPEC[t].area; })) / Math.max(bw, 0.1);
      var desR = sm(rear.map(function (t) { return SPEC[t].area; })) / Math.max(bw, 0.1);
      var extra = avail - dF - dR;
      var wantF = Math.max(0, desF - dF), wantR = Math.max(0, desR - dR), wantSum = wantF + wantR;
      if (wantSum > 1e-6) {
        var give = Math.min(extra, wantSum);
        dF += give * wantF / wantSum; dR += give * wantR / wantSum; extra -= give;
      }
      if (extra > 1e-6) { dF += extra / 2; dR += extra / 2; }
      var wF = fitRowWidths(front, dF, bw, { entrance: cw });
      var wR = fitRowWidths(rear, dR, bw, null);
      if (!wF || !wR) {
        var worst = !wF ? front : rear;
        lastReason = 'عرض المبنى ' + f2(bw) + ' م ما يكفيش صف «' + worst.map(function (t) { return SPEC[t].name; }).join('، ') + '» بمقاسات صالحة.';
        continue;
      }
      var rooms = [], y = geom.y0;
      var bands = [{ types: front, ws: wF, d: dF }, { types: rear, ws: wR, d: dR }];
      bands.forEach(function (band, bi) {
        var items = band.types.map(function (t, i) { return { type: t, w: band.ws[i] }; });
        var ordered = pinEnd(arrangeRow(band.types.slice(), { isFront: bi === 0, isRear: bi === 1 }), inp);
        var x = geom.x0;
        ordered.forEach(function (t) {
          var k = -1;
          for (var q = 0; q < items.length; q++) { if (items[q].type === t) { k = q; break; } }
          if (k < 0) return;
          var it = items.splice(k, 1)[0];
          rooms.push({ type: it.type, name: SPEC[it.type].name, x: x, y: y, w: it.w, d: band.d, index: 0 });
          x += it.w;
        });
        items.forEach(function (it) {
          rooms.push({ type: it.type, name: SPEC[it.type].name, x: x, y: y, w: it.w, d: band.d, index: 0 });
          x += it.w;
        });
        y += band.d + (bi === 0 ? cw : 0);
      });
      rooms.push({ type: 'corridor', name: 'طرقة', x: geom.x0, y: geom.y0 + dF, w: bw, d: cw, index: 0, main: true });
      if (rooms.filter(function (r) { return r.type !== 'corridor'; }).length !== front.length + rear.length) {
        lastReason = 'التوزيع الضيق-العريض ما قدرش يحط كل الفراغات على العرض ده.';
        continue;
      }
      var bedN = 0, bathN = 0, kitN = 0, lwN = 0;
      rooms.forEach(function (r) {
        if (r.type === 'bedroom') { bedN++; r.name = 'غرفة نوم ' + (AR[bedN + 1] || bedN + 1); }
        if (r.type === 'bath') { bathN++; r.name = bathN > 1 ? 'حمام ' + (AR[bathN] || bathN) : SPEC.bath.name; }
        if (r.type === 'kitchen') { kitN++; if (kitN > 1) r.name = 'مطبخ ' + (AR[kitN] || kitN); }
        if (r.type === 'lightwell') { lwN++; if (lwN > 1) r.name = 'منور ' + (AR[lwN] || lwN); }
      });
      return { rooms: rooms, dropped: [], corridorW: cw, shallow: true, splitIndex: si };
    }
    return { infeasible: true, reason: lastReason || 'التوزيع الضيق-العريض مش ممكن على المساحة دي.' };
  }

  /* ---------- توزيع حرّ (صالة توزّع / بدون طرقة) ---------- */
  function allocWidthsLoose(types, d, bw, fixedMin) {
    var n = types.length, hard = [], cap = [];
    types.forEach(function (t) {
      var sp = SPEC[t];
      hard.push(Math.max(sp.hardW || 0.9, (fixedMin && fixedMin[t]) || 0));
      cap.push(Math.max(sp.hardW || 0.9, (sp.maxA || (sp.area * 2.4)) / Math.max(d, 0.1)));
    });
    var sumH = sm(hard);
    if (sumH > bw) { var k = bw / sumH; hard = hard.map(function (h) { return h * k; }); }
    var w = [];
    for (var i = 0; i < n; i++) w.push(clamp(SPEC[types[i]].area / Math.max(d, 0.1), hard[i], Math.max(hard[i], cap[i])));
    for (var it = 0; it < 300; it++) {
      var sum = sm(w), diff = bw - sum;
      if (Math.abs(diff) < 1e-7) break;
      if (diff > 0) {
        var head = w.map(function (x, k2) { return Math.max(0, cap[k2] - x); }), hs = sm(head);
        if (hs < 1e-9) break;
        var take = Math.min(diff, hs);
        w = w.map(function (x, k3) { return x + take * head[k3] / hs; });
      } else {
        var head2 = w.map(function (x, k2) { return Math.max(0, x - hard[k2]); }), hs2 = sm(head2);
        if (hs2 < 1e-9) break;
        var give = Math.min(-diff, hs2);
        w = w.map(function (x, k3) { return x - give * head2[k3] / hs2; });
      }
    }
    var s2 = sm(w);
    if (Math.abs(s2 - bw) > 1e-6) w[n - 1] += bw - s2;
    return w;
  }

  /* اقتطاع مطبخ من فراغ قائم: بيقول الفاقد من أنهي أوضة وهل الحيطة حاملة */
  function carveKitchenInto(inp, plan, donorType) {
    var rooms = plan.rooms || [];
    var donor = null;
    for (var i = 0; i < rooms.length; i++) if (rooms[i].type === donorType) { donor = rooms[i]; break; }
    if (!donor) return { ok: false, reason: 'مفيش «' + (SPEC[donorType] || {}).name + '» في التوزيع ده يقتطع منه مطبخ.' };
    var kw = 2.0;
    if (donor.w - kw < 2.4) return { ok: false, reason: '«' + donor.name + '» عرضه ' + f2(donor.w) + ' م — لو اتقطع منه ٢٫٠٠ م للمطبخ يفضل ' + f2(donor.w - kw) + ' م، أقل من ٢٫٤٠ م. مفيش فراغ يكفي للاقتطاع.' };
    var before = donor.w * donor.d;
    var kitchen = { type: 'kitchen', name: 'مطبخ', x: donor.x + donor.w - kw, y: donor.y, w: kw, d: donor.d, index: 0, carved: true, carvedFrom: donor.name };
    donor.w -= kw;
    var after = donor.w * donor.d;
    rooms.push(kitchen);
    var cons = ['المطبخ مقتطع من «' + donor.name + '»: ' + f2(before) + ' م² → ' + f2(after) + ' م² (الفاقد ' + f2(before - after) + ' م²)، والمطبخ ' + f2(kw) + '×' + f2(kitchen.d) + ' = ' + f2(kw * kitchen.d) + ' م².'];
    if (inp.structure === 'bearing') cons.push('الحيطة بين المطبخ و«' + donor.name + '» حاملة (سويسي) — فتحة الباب والاقتطاع محتاجين كمرة/عتب فوق الفتحة، ومينفعش تتشال.');
    else cons.push('الحيطة بين المطبخ و«' + donor.name + '» مش حاملة (أعمدة) — الفتحة ممكن تتوسّع بكمرة عادية.');
    plan.concessions = (plan.concessions || []).concat(cons);
    return { ok: true, kitchen: kitchen, donor: donor };
  }

  function freeVariants(inp) {
    var beds = clamp(Math.round(+inp.beds || 0), 0, 10);
    var extraBeds = []; for (var i = 2; i <= beds; i++) extraBeds.push('bedroom');
    var bedTypes = (beds >= 1 ? ['master'] : []).concat(extraBeds);
    var baths = clamp(Math.round(+inp.baths || 0), 0, 8);
    var hasMB = inp.ensuite && beds >= 1 && baths >= 1;
    var bathTypes = [];
    if (hasMB) bathTypes.push('masterBath');
    for (var b = hasMB ? 2 : 1; b <= baths; b++) bathTypes.push('bath');
    var K = inp.kitchens > 0 ? ['kitchen'] : [];
    var SG = (inp.stairs ? ['stair'] : []).concat(inp.elevator ? ['elevator'] : []);
    var LA = inp.laundry ? ['laundry'] : [], ST = inp.store ? ['store'] : [], GW = inp.guestWC ? ['guestWC'] : [];
    var RC = inp.reception ? ['reception'] : [], LV = inp.living ? ['living'] : [];
    var SH = inp.shop ? ['shop'] : [], PK = inp.parking ? ['parking'] : [];
    var LW = inp.lightwell ? ['lightwell'] : [];
    var svc = K.concat(bathTypes, GW, LA, ST, SG);
    var list = [
      { key: 'free-hub', name: 'صالة توزّع في النص (بدون طرقة)', idea: 'الصالة في قلب البيت توزّع على الأوض والحمام والمطبخ والسلّم — مفيش طرقة خالص، وده التوزيع الواقعي في البيوت الضيقة-العريضة.',
        f: ['entrance'].concat(RC, LV.slice(0, 1), bedTypes.slice(0, 1)), r: bedTypes.slice(1).concat(K, bathTypes, GW, SG, LA, ST, LW) },
      { key: 'free-beds-front', name: 'نوم على الشارع وصالة توزّع جوّه', idea: 'غرف النوم تاخد واجهة الشارع (نور وهدوء أقل)، والصالة في النص توزّع على المطبخ والحمام والسلّم بدون طرقة.',
        f: ['entrance'].concat(bedTypes, SH, PK), r: RC.concat(LV, K, bathTypes, GW, SG, LA, ST, LW) },
      { key: 'free-stair-core', name: 'سلّم في القلب وصالة على الشارع', idea: 'السلّم في نص البيت جنب الصالة، والأوض والمطبخ حواليه — أقصر مسافة للسلّم وأقل مساحة ضايعة بدون طرقة.',
        f: ['entrance'].concat(RC, LV.slice(0, 1), SG), r: bedTypes.concat(K, bathTypes, GW, LA, ST, LW) },
      { key: 'free-kitchen-front', name: 'مطبخ على الشارع وصالة توزّع', idea: 'المطبخ على الواجهة لسهولة التوصيل والتهوية، والصالة توزّع على الأوض والحمام والسلّم بدون طرقة.',
        f: ['entrance'].concat(K, RC, LV.slice(0, 1), SH, PK), r: bedTypes.concat(bathTypes, SG, GW, LA, ST, LW) },
      { key: 'free-split', name: 'أوضة على كل واجهة وصالة بينهم', idea: 'الصالة في نص العمق، وأوضة على الشارع وأوضة على الحد الخلفي، والحمام والسلّم والمطبخ على جنب — استغلال أقصى للعمق القليل.',
        f: ['entrance'].concat(bedTypes.slice(0, 1), RC, LV.slice(0, 1), SH, PK), r: bedTypes.slice(1).concat(K, bathTypes, GW, SG, LA, ST, LW) }
    ];
    return list.filter(function (v) { return v.f.length > 1 && v.r.length > 0; });
  }

  function buildFreePlan(inp, geom, v) {
    var bw = geom.bw, bd = geom.bd;
    var front = v.f.slice(), rear = v.r.slice();
    var minF = 0, minR = 0;
    front.forEach(function (t) { minF = Math.max(minF, SPEC[t].hardD || 1.4); });
    rear.forEach(function (t) { minR = Math.max(minR, SPEC[t].hardD || 1.4); });
    var concessions = [];
    var dF = minF, dR = minR;
    if (minF + minR > bd) {
      var k = bd / (minF + minR);
      dF = minF * k; dR = minR * k;
      concessions.push('العمق قليل على صفّين كاملين، فالعمق اتقسم بنسبة ' + Math.round(k * 100) + '٪ من المقاس المطلوب.');
    } else {
      var extra = bd - minF - minR;
      var aF = sm(front.map(function (t) { return SPEC[t].area; })) / Math.max(bw, 0.1);
      var aR = sm(rear.map(function (t) { return SPEC[t].area; })) / Math.max(bw, 0.1);
      var wF = Math.max(0, aF - dF), wR = Math.max(0, aR - dR), ws = wF + wR;
      if (ws > 1e-6) { var g = Math.min(extra, ws); dF += g * wF / ws; dR += g * wR / ws; extra -= g; }
      if (extra > 1e-6) { dF += extra / 2; dR += extra / 2; }
    }
    var W = { reception: 3.2, living: 3.0, master: 3.0, bedroom: 2.7, kitchen: 2.2, bath: 1.3, masterBath: 1.5,
      guestWC: 1.2, stair: 2.2, elevator: 1.5, laundry: 1.5, store: 1.2, lightwell: 1.2, entrance: 1.1, shop: 3.2, parking: 2.6 };
    function weightWidths(types) {
      var wts = types.map(function (t) { return W[t] || 2.0; });
      var sum = sm(wts);
      return wts.map(function (x) { return x * bw / sum; });
    }
    var wf = weightWidths(front), wr = weightWidths(rear);
    var rooms = [], y = geom.y0;
    [{ types: front, ws: wf, d: dF }, { types: rear, ws: wr, d: dR }].forEach(function (band) {
      var items = band.types.map(function (t, i) { return { type: t, w: band.ws[i] }; });
      var ordered = pinEnd(arrangeRow(band.types.slice(), {}), inp);
      var x = geom.x0;
      ordered.forEach(function (t) {
        var k2 = -1;
        for (var q = 0; q < items.length; q++) { if (items[q].type === t) { k2 = q; break; } }
        if (k2 < 0) return;
        var it = items.splice(k2, 1)[0];
        rooms.push({ type: it.type, name: SPEC[it.type].name, x: x, y: y, w: it.w, d: band.d, index: 0 });
        x += it.w;
      });
      items.forEach(function (it) { rooms.push({ type: it.type, name: SPEC[it.type].name, x: x, y: y, w: it.w, d: band.d, index: 0 }); x += it.w; });
      y += band.d;
    });
    if (rooms.filter(function (r) { return r.type !== 'corridor'; }).length !== front.length + rear.length) {
      return { infeasible: true, reason: 'التوزيع الحرّ ما قدرش يحط كل الفراغات.' };
    }
    var bedN = 0, bathN = 0, kitN = 0, lwN = 0;
    rooms.forEach(function (r) {
      if (r.type === 'bedroom') { bedN++; r.name = 'غرفة نوم ' + (AR[bedN + 1] || bedN + 1); }
      if (r.type === 'bath') { bathN++; r.name = bathN > 1 ? 'حمام ' + (AR[bathN] || bathN) : SPEC.bath.name; }
      if (r.type === 'kitchen') { kitN++; if (kitN > 1) r.name = 'مطبخ ' + (AR[kitN] || kitN); }
      if (r.type === 'lightwell') { lwN++; if (lwN > 1) r.name = 'منور ' + (AR[lwN] || lwN); }
    });
    return { rooms: rooms, dropped: [], corridorW: 0, free: true, concessions: concessions };
  }

  /* ---------- تكوين الاقتراح ---------- */
  function makeCandidate(inp, geom, sch) {
    var plan = buildPlan(inp, geom, sch);
    if (!plan || plan.infeasible) {
      return { infeasible: true, key: sch.key, name: sch.name, idea: sch.idea, reason: (plan && plan.reason) || 'التوزيع مش ممكن على المساحة دي.' };
    }
    return finishCandidate(inp, geom, sch, plan);
  }


  /* حمام أعمق من ٣٫٢٠ م: يفضل حمام ٢٫٦٠ على الطرقة + مخزن/غسيل في الجزء الأمامي */
  function fixWetDepth(rooms, geom) {
    var corrs = rooms.filter(function (r) { return r.type === 'corridor'; });
    var extra = [];
    function ov(a, b, c, d) { return Math.max(0, Math.min(b, d) - Math.max(a, c)); }
    rooms.slice().forEach(function (r) {
      if (!/^(bath|masterBath|guestWC)$/.test(r.type)) return;
      if (r.d <= 3.4) return;
      var keep = 2.60, leftover = r.d - keep;
      if (leftover < 1.45) return;
      var corrAbove = corrs.some(function (c) { return Math.abs(c.y - (r.y + r.d)) < 0.12 && ov(c.x, c.x + c.w, r.x, r.x + r.w) > 0.4; });
      var corrBelow = corrs.some(function (c) { return Math.abs((c.y + c.d) - r.y) < 0.12 && ov(c.x, c.x + c.w, r.x, r.x + r.w) > 0.4; });
      if (!corrAbove && !corrBelow) return;
      if (corrAbove) {
        var y0 = r.y; r.y = r.y + leftover; r.d = keep;
        extra.push({ type: 'store', name: 'مخزن', x: r.x, y: y0, w: r.w, d: leftover, fromBath: r.name });
      } else {
        r.d = keep;
        extra.push({ type: 'store', name: 'مخزن', x: r.x, y: r.y + keep, w: r.w, d: leftover, fromBath: r.name });
      }
    });
    extra.forEach(function (s, i) { s.name = 'مخزن' + (extra.length > 1 ? ' ' + (i + 1) : ''); rooms.push(s); });
    return extra;
  }

  function finishCandidate(inp, geom, sch, plan) {
    var rooms = plan.rooms;
    // حمام رئيسي من غير غرفة رئيسية ⇒ يتحول لحمام عادي
    var hasMaster = rooms.some(function (r) { return r.type === 'master'; });
    rooms.forEach(function (r) {
      if (r.type === 'masterBath' && !hasMaster) { r.type = 'bath'; r.name = 'حمام'; r.demotedMaster = true; }
    });
    fixWetDepth(rooms, geom);
    var dw = doorsAndWindows(rooms, geom, inp);
    // أي فراغ محتاج نور ومالوش واجهة ولا منور: نقتطع منور صغير من ضلعه
    var carved = 0;
    rooms.slice().forEach(function (r) {
      if (r.hasWindow || !(SPEC[r.type].wet || SPEC[r.type].habitable)) return;
      if (r.w < 2.7 || r.d < 2.3) return;
      var sw = 1.2, sd = 2.4;   // منور جيب (م99): العمق ≤ ضعف العرض
      var spR = SPEC[r.type] || {};
      if (r.w - sw < (spR.hardW || 1.6) || r.d - sd < (spR.hardD || 1.5)) return;   // ما ينزلش تحت حد الكود
      rooms.push({ type: 'lightwell', name: 'منور جيب', x: r.x + r.w - sw, y: r.y, w: sw, d: sd, index: 0, small: true, pocket: true });
      r.w -= sw; carved++;
    });
    if (carved) dw = doorsAndWindows(rooms, geom, inp);
    // حمام رئيسي بابه مش من جوه الغرفة الرئيسية ⇒ حمام عادي
    rooms.forEach(function (r) {
      if (r.type === 'masterBath' && r.doorTo !== 'master') {
        var old = r.name;
        r.type = 'bath'; r.name = 'حمام'; r.demotedMaster = true;
        dw.doors.forEach(function (d) { if (d.room === old) d.room = r.name; });
      }
    });
    var rev = review(rooms, geom, inp, dw.doors);
    var allCons = (plan.concessions || []).concat(rev.concessions || []);
    if (plan.free) {
      rooms.forEach(function (r) {
        if (r.type === 'corridor' || r.type === 'lightwell' || !r.doorTo) return;
        if (['bedroom', 'master', 'kitchen'].indexOf(r.doorTo) >= 0) {
          allCons.push('«' + r.name + '» بابها على «' + r.doorToName + '» مش على صالة أو طرقة — تنازل.');
        }
      });
    }
    var comp = compliance(inp, rooms, plan.dropped, 0);
    var missing = comp.filter(function (c) { return c.status === 'missing' || c.status === 'partial'; });
    var score = rev.stats.efficiency * 0.45 + rev.stats.landUse * 0.45 +
      (rev.stats.lit / Math.max(1, rev.stats.habitable)) * 10 -
      rev.hard.length * 30 - rev.soft.length * 0.6 - missing.length * 25 - Math.min(15, rev.stats.unusedPct * 0.5) -
      allCons.length * 6;
    var warns = (inp._labels || []).slice().concat(rev.soft.slice());
    warns.push('كل الأرقام استرشادية للتصميم المبدئي، وأي اشتراط قانوني: يتأكد من الاشتراطات المحلية.');
    return {
      key: sch.key, name: sch.name, idea: sch.idea, rooms: rooms, doors: dw.doors, windows: dw.windows,
      hard: rev.hard, soft: rev.soft, warnings: warns, stats: rev.stats, geom: geom, input: inp,
      concessions: allCons,
      compliance: comp, missing: missing, incomplete: missing.length > 0,
      dropped: plan.dropped || [], score: Math.round(score * 10) / 10, corridorW: plan.corridorW
    };
  }


  /* ---------- البوابة الصارمة: أي مقترح يفشل في قاعدة واحدة يتشال من العرض ---------- */
  function overlapLen(a1, a2, b1, b2) { return Math.max(0, Math.min(a2, b2) - Math.max(a1, b1)); }

  function gate(proposal, geom, inp) {
    var fails = [], rooms = proposal.rooms || [], doors = proposal.doors || [], wins = proposal.windows || [];
    var eps = 0.08, gx = geom.x0, gy = geom.y0, gx2 = geom.x0 + geom.bw, gy2 = geom.y0 + geom.bd;
    function ar(r) { return r.w * r.d; }
    function add(code, text) { fails.push({ code: code, text: text }); }
    var byName = {}; rooms.forEach(function (r) { byName[r.name] = r; });
    var soft = [];   // ملاحظات: مش مخالفة كود، مابتشيلش المقترح

    // 1) المدخل
    var ent = rooms.filter(function (r) { return r.type === 'entrance'; })[0];
    if (!ent) add('entrance', 'مفيش مدخل مستقل عن الصالة.');
    else if (!doors.some(function (d) { return d.room === ent.name; })) add('entrance', 'المدخل من غير باب.');

    // 2) الحمامات على حيطة واحدة (حيطة صرف مشتركة)
    var baths = rooms.filter(function (r) { return /bath|guestWC/.test(r.type); });
    function shareWall(a, b) {
      if (Math.abs(a.x + a.w - b.x) < eps || Math.abs(b.x + b.w - a.x) < eps) return overlapLen(a.y, a.y + a.d, b.y, b.y + b.d) > 0.5;
      if (Math.abs(a.y + a.d - b.y) < eps || Math.abs(b.y + b.d - a.y) < eps) return overlapLen(a.x, a.x + a.w, b.x, b.x + b.w) > 0.5;
      return false;
    }
    if (baths.length > 1) {
      var linked = [baths[0]], rest = baths.slice(1), grew = true;
      while (grew && rest.length) {
        grew = false;
        for (var i = rest.length - 1; i >= 0; i--) {
          if (linked.some(function (l) { return shareWall(l, rest[i]); })) { linked.push(rest[i]); rest.splice(i, 1); grew = true; }
        }
      }
      if (rest.length) soft.push('الحمامات (' + baths.length + ') مش على حيطة واحدة — الأفضل حيطة صرف واحدة.');
    }

    // 3) السلم
    var floors = (+inp.floorsGround || 0) + (+inp.floorsRepeat || 0);
    var needStair = (proposal.patStair && proposal.patStair !== 'none' && proposal.patStair !== 'external') || floors > 1 || !!(proposal.upper && (proposal.upper.rooms || []).length);
    if (needStair && proposal.patStair !== 'external') {
      var st = rooms.filter(function (r) { return r.type === 'stair'; })[0];
      if (!st) add('stair', 'مفيش سلم جوّه البيت والبناء متعدد الأدوار.');
      else {
        // م100: عرض السلم ≥1.10 م، والعمق ≥2.60 م لدور 3.00 م
        if (Math.min(st.w, st.d) < 1.10 - 0.02) add('stair', 'السلم ' + f2(st.w) + '×' + f2(st.d) + ' م — عرضه أقل من ١٫١٠ م (م100).');
        else if (Math.max(st.w, st.d) < 2.60 - 0.02) add('stair', 'السلم ' + f2(st.w) + '×' + f2(st.d) + ' م — عمقه أقل من ٢٫٦٠ م (م100).');
        if (!doors.some(function (d) { return d.room === st.name; })) add('stair', 'السلم من غير باب.');
      }
    }

    // 4) أقل مساحة + أقل عرض + تناسب الفراغ
    rooms.forEach(function (r) {
      if (r.type === 'corridor' || r.type === 'lightwell') return;
      var s = SPEC_CODE[r.type] || SPEC[r.type] || {};
      var dmin = { w: s.hardW || 0, d: s.hardD || 0 };
      if (s.hardA && ar(r) < s.hardA - 0.02) add('minArea', '«' + r.name + '» ' + f2(ar(r)) + ' م² أقل من الحد ' + f2(s.hardA) + ' م².');
      var wet = /bath|guestWC/.test(r.type);
      if (dmin && r.w < dmin.w - 0.02) {
        add('minDim', '«' + r.name + '» عرضه ' + f2(r.w) + ' م أصغر من الحد ' + f2(dmin.w) + ' م.');
      }
      if (dmin && !wet && r.d < dmin.d - 0.02) {
        add('minDim', '«' + r.name + '» عمقه ' + f2(r.d) + ' م أصغر من الحد ' + f2(dmin.d) + ' م.');
      }
      var ratio = Math.max(r.w, r.d) / Math.max(0.01, Math.min(r.w, r.d));
      if (!(r.w > 0.5 && r.d > 0.5) || ar(r) < 0.5) add('impossible', '«' + r.name + '» ' + f2(r.w) + '×' + f2(r.d) + ' م — فراغ مستحيل، مرفوض.');
      var circ = /^(entrance|corridor|store|laundry|lightwell|terrace|stair|elevator)$/.test(r.type);
      if (!wet && !circ && SPEC[r.type] && SPEC[r.type].habitable && ratio > 3.0) add('shape', '«' + r.name + '» نسبة الأبعاد ' + ratio.toFixed(1) + ':1 — فراغ مأهول ممدود مش صالح للسكن.');
      if (wet && (Math.max(r.w, r.d) > 3.4 || ratio > 2.5)) soft.push('«' + r.name + '» ' + f2(r.w) + '×' + f2(r.d) + ' م — الحمام ممدود؛ الأفضل ١٫٤٠–١٫٧٠ × ٢٫٠٠–٢٫٦٠ م.');
      if (!wet && !circ && SPEC[r.type] && !SPEC[r.type].habitable && ratio > 2.6) soft.push('«' + r.name + '» نسبة الأبعاد ' + ratio.toFixed(1) + ':1 — ممدود شوية.');
    });

    // 5) مفيش فراغ جوّه فراغ
    function contains(a, b) { return a.x <= b.x + eps && a.y <= b.y + eps && a.x + a.w >= b.x + b.w - eps && a.y + a.d >= b.y + b.d - eps; }
    for (var i = 0; i < rooms.length; i++) {
      for (var j = i + 1; j < rooms.length; j++) {
        var a = rooms[i], b = rooms[j];
        if (a.type === 'lightwell' || b.type === 'lightwell') continue;
        if (contains(a, b)) add('nested', '«' + b.name + '» جوّه «' + a.name + '».');
        else if (contains(b, a)) add('nested', '«' + a.name + '» جوّه «' + b.name + '».');
      }
    }

    // 6) مفيش فراغ بابه على فراغ خاص
    (accessViolations(rooms, doors) || []).forEach(function (v) { add('access', v); });

    // 7) النوافذ على الواجهات + كل فراغ مأهول له نافذة
    var shaftsG = rooms.filter(function (r) { return r.type === 'lightwell'; });
    var onFacade = function (w) {
      var v = w.axis === 'v';
      var x = w.x1, y = w.y1;
      if (v) return Math.abs(x - gx) < eps || Math.abs(x - gx2) < eps;
      return Math.abs(y - gy) < eps || Math.abs(y - gy2) < eps;
    };
    var onShaft = function (w) {
      return shaftsG.some(function (lw) {
        var ly1 = lw.y, ly2 = lw.y + lw.d, lx1 = lw.x, lx2 = lw.x + lw.w;
        if (w.axis === 'v') {
          if (Math.abs(w.x1 - lx1) > eps && Math.abs(w.x1 - lx2) > eps) return false;
          return overlapLen(w.y1, w.y2, ly1, ly2) > 0.3;
        }
        if (Math.abs(w.y1 - ly1) > eps && Math.abs(w.y1 - ly2) > eps) return false;
        return overlapLen(w.x1, w.x2, lx1, lx2) > 0.3;
      });
    };
    wins.forEach(function (w) { if (!onFacade(w) && !onShaft(w)) add('window', 'شباك «' + (w.room || '') + '» مش على واجهة ولا على منور.'); });
    var HAB = { master: 1, bedroom: 1, reception: 1, living: 1, kitchen: 1 };
    rooms.forEach(function (r) {
      if (!HAB[r.type]) return;
      if (!wins.some(function (w) { return w.room === r.name; })) add('window', '«' + r.name + '» من غير شباك على واجهة.');
    });
    rooms.forEach(function (r) {
      if (!/bath|guestWC/.test(r.type)) return;
      if (!wins.some(function (w) { return w.room === r.name; })) soft.push('«' + r.name + '» بتهوية ميكانيكية (مفيش شباك على واجهة).');
    });

    // 7ب) قواعد ميوز (لائحة 119): عرض الأبواب + فتحة الشباك
    doors.forEach(function (d) {
      var isWet = /bath|guestWC|kitchen/.test(d.room === undefined ? '' : String(d.to || ''));
      var need = (String(d.to || '') === 'corridor' || String(d.to || '') === 'entrance') ? 0.70 : 0.80;
      var minW = /حمام|مطبخ|دورة/.test(String(d.room || '')) ? 0.70 : 0.80;
      if (d.width && d.width < minW - 0.02) add('doorWidth', 'باب «' + (d.room || '') + '» عرضه ' + f2(d.width) + ' م أقل من ' + f2(minW) + ' م (م97).');
    });
    rooms.forEach(function (r) {
      var wetR = /bath|guestWC/.test(r.type);
      var needRatio = wetR ? 0.10 : 0.08;
      var ws2 = wins.filter(function (w) { return w.room === r.name; });
      if (!ws2.length) return;
      var winArea = ws2.reduce(function (s, w) { return s + (w.width || 0) * 1.30; }, 0);
      var shortTxt = 'فتحة «' + r.name + '» ' + f2(winArea) + ' م² أقل من ' + Math.round(needRatio * 100) + '٪ من الأرضية (م96).';
      if (winArea < ar(r) * needRatio - 0.01) { if (wetR) soft.push(shortTxt + ' التهوية الميكانيكية مقبولة للحمام.'); else add('windowArea', shortTxt); }
      ws2.forEach(function (w) {
        if ((w.width || 0) >= 0.90 - 0.02) return;
        if (wetR || SPEC[r.type].habitable !== true) soft.push('شباك «' + r.name + '» عرضه ' + f2(w.width) + ' م أقل من ٠٫٩٠ م (م96) — حمام/خدمة، مقبول.');
        else add('windowWidth', 'شباك «' + r.name + '» عرضه ' + f2(w.width) + ' م أقل من ٠٫٩٠ م (م96).');
      });
    });

    // 7ج) تداخل أو خروج عن مساحة البناء = رفض صلب
    for (var ii = 0; ii < rooms.length; ii++) {
      var ra = rooms[ii];
      if (ra.x < gx - eps || ra.y < gy - eps || ra.x + ra.w > gx2 + eps || ra.y + ra.d > gy2 + eps) {
        add('bounds', '«' + ra.name + '» خارج مساحة البناء.');
      }
      for (var jj = ii + 1; jj < rooms.length; jj++) {
        var rb = rooms[jj];
        var ix2 = Math.max(0, Math.min(ra.x + ra.w, rb.x + rb.w) - Math.max(ra.x, rb.x));
        var iy2 = Math.max(0, Math.min(ra.y + ra.d, rb.y + rb.d) - Math.max(ra.y, rb.y));
        if (ix2 * iy2 > 0.05) add('overlap', '«' + ra.name + '» و«' + rb.name + '» متداخلين ' + f2(ix2 * iy2) + ' م².');
      }
    }

    // 7هـ) قواعد الأنماط الحقيقية (S18/S19): الطرقة توزّع + الواجهة للمأهول + حمام الضيف
    var corrsG = rooms.filter(function (r) { return r.type === 'corridor'; });
    function touches(r, o) { return !!sharedEdge(r, o); }
    // R34: أي فراغ ملاصق لطرقة يبقى بابه عليها
    rooms.forEach(function (r) {
      if (r.type === 'corridor' || r.type === 'lightwell' || r.type === 'terrace' || r.type === 'entrance') return;
      var nearCorr = corrsG.some(function (c) { return touches(r, c); });
      if (!nearCorr) return;
      var door = (doors || []).filter(function (d) { return d.room === r.name; })[0];
      if (door && door.to !== 'corridor') add('doorOnCorridor', '«' + r.name + '» بابها على «' + (door.toName || door.to) + '» وفي طرقة ملاصقة — الطرقة هي اللي توزّع (R34).');
    });
    // R35: السلم/الحمام/المخزن ما ياخدوش واجهة الشارع لو فيه فراغ مأهول من غير شباك
    var frontY = gy;
    var onFront = function (r) { return Math.abs(r.y - frontY) < 0.05; };
    var habNoWin = rooms.some(function (r) { return SPEC[r.type] && SPEC[r.type].habitable && !r.hasWindow; });
    rooms.forEach(function (r) {
      if (!onFront(r)) return;
      if (!/^(stair|bath|masterBath|guestWC|store|parking)$/.test(r.type)) return;
      if (habNoWin) add('facadePriority', '«' + r.name + '» واخد واجهة الشارع وفيه فراغ مأهول من غير شباك — متر الواجهة أغلى (R35).');
      else soft.push('«' + r.name + '» على واجهة الشارع — الأفضل فراغ مأهول ياخدها (R35).');
    });
    // R32: حمام الضيف جنب الاستقبال ومش من جوه غرفة
    var gw = rooms.filter(function (r) { return r.type === 'guestWC'; })[0];
    if (gw) {
      var gd = (doors || []).filter(function (d) { return d.room === gw.name; })[0];
      if (gd && /^(master|bedroom)$/.test(String(gd.to || ''))) add('guestWC', 'حمام الضيف بابه على «' + (gd.toName || gd.to) + '» — لازم من الفويه/الطرقة (R32).');
      var rec = rooms.filter(function (r) { return r.type === 'reception' || r.type === 'entrance'; });
      if (!rec.some(function (x) { return touches(gw, x); })) soft.push('حمام الضيف مش ملاصق للاستقبال/الفويه (R32).');
    }
    // R36: أرض ناصية — السلم ما يبقاش على واجهة الشارع
    if (inp.corner && rooms.some(function (r) { return r.type === 'stair' && onFront(r); })) {
      add('cornerStair', 'الأرض ناصية والسلم على واجهة الشارع — لازم في الركن الداخلي بين الجيران (R36).');
    }

    // 7د) نوع المبنى: ممنوع محل/جراج من غير طلب
    var hasShop = rooms.some(function (r) { return r.type === 'shop'; });
    var hasPark = rooms.some(function (r) { return r.type === 'parking'; });
    if (hasShop && !inp.shop) add('useType', 'المقترح فيه «محل» والمستخدم طالب بيت سكني — مرفوض.');
    if (hasPark && !inp.parking) add('useType', 'المقترح فيه «مدخل سيارة» والمستخدم مش طالبه — مرفوض.');
    if (inp.shop && !hasShop) add('useType', 'المستخدم طالب محل ومفيش محل في المقترح.');

    // 7و) الأعمدة والبحور (C01–C10)
    var cc = columnCheck(proposal, geom, inp);
    proposal.columns = cc;
    if (cc.maxSpan > cc.limit + 0.01) {
      if (cc.system === 'bearing') {
        // حوائط حاملة مفيها أعمدة أصلاً: البحر الكبير بيتعالج بكمرة/عمود مخفي — ملاحظة مش رفض
        soft.push('البحر ' + f2(cc.maxSpan) + ' م في «' + cc.spanRoom + '» في حوائط حاملة — يحتاج كمرة (أو عمود مخفي) فوق الفراغ، ومش رفض (C10).');
      } else {
        add('columnSpan', 'البحر ' + f2(cc.maxSpan) + ' م في «' + cc.spanRoom + '» أكبر من المسموح ' + f2(cc.limit) +
          ' م (' + (cc.system === 'flat' ? 'فلات سلاب' : 'كمرات وبلاطات') + ') — محتاج عمود أو كمرة في النص (C02/C03).');
      }
    } else if (cc.maxSpan > (cc.system === 'frames' ? 6.0 : cc.limit - 0.5)) {
      soft.push('البحر ' + f2(cc.maxSpan) + ' م — فوق النطاق المريح، هيزوّد سُمك البلاطة (' + f2(cc.slabThk) + ' م) والتسليح.');
    }
    // محاور الأعمدة معنىها في الهيكل بس — في الحوائط الحاملة دي تقاطعات حوائط مش أعمدة
    if (cc.system !== 'bearing' && (cc.maxGapX > cc.limit + 0.01 || cc.maxGapY > cc.limit + 0.01)) {
      add('columnGrid', 'المسافة بين محاور الأعمدة ' + f2(Math.max(cc.maxGapX, cc.maxGapY)) + ' م أكبر من ' + f2(cc.limit) + ' م (C02) — زوّد عمود.');
    }

    // 8) مخالفات الكود الموجودة في المراجعة (شباك الحمام بتهوية ميكانيكية مش رفض)
    (proposal.hard || []).forEach(function (h) {
      var t = typeof h === 'string' ? h : (h.text || h.name || 'مخالفة كود.');
      if (/بدون نافذة/.test(t) && /حمام/.test(t)) { soft.push(t + ' — تهوية ميكانيكية.'); return; }
      add('code', t);
    });

    return { pass: fails.length === 0, fails: fails, soft: soft };
  }

  /* ---------- طبقة الأعمدة: شبكة من أركان الفراغات + البحر + سُمك البلاطة (C01–C10) ---------- */
  function columnCheck(proposal, geom, inp) {
    var rooms = (proposal.rooms || []).filter(function (r) { return r.type !== 'lightwell'; });
    var sys = inp.structure === 'bearing' ? 'bearing' : (inp.slab === 'flat' ? 'flat' : 'frames');
    // البحر اللي البلاطة بتقطعه = البعد الأصغر للفراغ (البلاطة بتشتغل في الاتجاه القصير)
    var maxSpan = 0, spanRoom = '';
    rooms.forEach(function (r) {
      if (r.type === 'corridor' || r.type === 'terrace') return;
      var sp = Math.min(r.w, r.d);
      if (sp > maxSpan) { maxSpan = sp; spanRoom = r.name; }
    });
    // شبكة الأعمدة: كل أركان الفراغات (تقاطعات الحوائط) ماعدا المكرر
    var pts = [];
    rooms.forEach(function (r) {
      [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.d], [r.x + r.w, r.y + r.d]].forEach(function (pt) {
        if (!pts.some(function (q) { return Math.abs(q[0] - pt[0]) < 0.06 && Math.abs(q[1] - pt[1]) < 0.06; })) pts.push(pt);
      });
    });
    var xs = [], ys = [];
    pts.forEach(function (pt) { if (xs.indexOf(r2(pt[0])) < 0) xs.push(r2(pt[0])); if (ys.indexOf(r2(pt[1])) < 0) ys.push(r2(pt[1])); });
    xs.sort(function (a, b) { return a - b; }); ys.sort(function (a, b) { return a - b; });
    var maxGapX = 0, maxGapY = 0;
    for (var i = 1; i < xs.length; i++) maxGapX = Math.max(maxGapX, xs[i] - xs[i - 1]);
    for (var k = 1; k < ys.length; k++) maxGapY = Math.max(maxGapY, ys[k] - ys[k - 1]);
    var limit = sys === 'bearing' ? 5.0 : (sys === 'flat' ? 9.0 : 7.0);
    var slabThk = sys === 'flat' ? Math.max(0.15, maxSpan / 33) : Math.max(0.12, maxSpan / 30);
    var minCol = sys === 'flat' ? 0.30 : 0.25;
    return {
      system: sys, maxSpan: r2(maxSpan), spanRoom: spanRoom, limit: limit,
      maxGapX: r2(maxGapX), maxGapY: r2(maxGapY), columns: pts.length,
      slabThk: Math.round(slabThk * 100) / 100, minColumn: minCol,
      gridX: xs.length, gridY: ys.length
    };
  }

  function patternFit(geom, inp) {
    var ps = (typeof ARCH_DB !== 'undefined' && ARCH_DB && ARCH_DB.patterns) || [];
    var fit = [], near = [];
    ps.forEach(function (pat) {
      var fr = pat.frontage || [0, 99], dp = pat.depth || [0, 99];
      var okW = geom.bw >= fr[0] - 0.01 && geom.bw <= fr[1] + 0.01;
      var okD = geom.bd >= dp[0] - 0.01 && geom.bd <= dp[1] + 0.01;
      var rec = { id: pat.id, name: pat.name, minW: fr[0], minD: dp[0], maxW: fr[1], maxD: dp[1], beds: pat.beds || 0, stair: pat.stair || 'none' };
      if (okW && okD) fit.push(rec);
      else {
        rec.gapW = Math.max(0, fr[0] - geom.bw);
        rec.gapD = Math.max(0, dp[0] - geom.bd);
        rec.gap = rec.gapW + rec.gapD;
        rec.tooBig = (geom.bw > fr[1] + 0.01) || (geom.bd > dp[1] + 0.01);
        near.push(rec);
      }
    });
    near.sort(function (a, b) { return a.gap - b.gap; });
    return { total: ps.length, fit: fit, near: near.slice(0, 5) };
  }

  function generate(inp) {
    var _labels = [];
    // قاعدة القرى: أرض ≤175 م² تُبنى 100% بدون ردود (م.س5) — قابلة للإطفاء من الإعدادات
    if (inp.villageRule !== false && !inp.setbacksManual && (+inp.plotW * +inp.plotD) > 0 && (+inp.plotW * +inp.plotD) <= 175 &&
        ((+inp.setFront || 0) + (+inp.setRear || 0) + (+inp.setSide1 || 0) + (+inp.setSide2 || 0)) > 0.01) {
      inp = Object.assign({}, inp, { setFront: 0, setRear: 0, setSide1: 0, setSide2: 0 });
      _labels.push('قاعدة القرى: الأرض ≤175 م² فاتحسب البناء 100% بدون ردود (قانون 119 — اشتراطات القرى). تقدر تطفّيها من الإعدادات.');
    }
    // إرجاع مقاسات الأوض للافتراضي في كل مرة (البرنامج بيشتغل من غير إعادة تحميل)
    SPEC.bedroom.hardW = 2.7; SPEC.bedroom.hardD = 3.0; SPEC.bedroom.hardA = 8.5;
    if (inp.codeMin) {
      SPEC.bedroom.hardW = 2.5; SPEC.bedroom.hardD = 3.0; SPEC.bedroom.hardA = 7.5;
      _labels.push('مقاسات الكود: عرض أوضة النوم 2.50 م (الحد الأدنى م94) بدل 2.70 م.');
    }
    inp._labels = _labels;
    // بئر المصعد قابل للتعديل من المدخلات
    var ew = clamp(+inp.elevatorW || 1.6, 1.1, 2.5), ed = clamp(+inp.elevatorD || 1.8, 1.2, 3.0);
    SPEC.elevator.minW = ew; SPEC.elevator.hardW = ew; SPEC.elevator.minD = ed; SPEC.elevator.hardD = ed;
    SPEC.elevator.area = Math.round(ew * ed * 100) / 100; SPEC.elevator.hardA = Math.round(ew * ed * 0.9 * 100) / 100;
    SPEC.elevator.maxA = Math.round(ew * ed * 1.25 * 100) / 100;
    var geom = plotGeom(inp);
    // المنور الداخلي 2.5×3.0 (م98/99) محتاج عرض صف كافي؛ على الواجهات الضيقة بنستبدله بمنور جيب على الواجهة (م99)
    if (inp.lightwell && geom.bw > 0 && geom.bw < 9.0) {
      inp = Object.assign({}, inp, { lightwell: false });
      _labels.push('من غير منور داخلي: المنور 2.5×3.0 (م98/99) مش داخل في عرض ' + geom.bw.toFixed(2) + ' م، فاتعوّض بمنور جيب على الواجهة (م99: العمق ≤ ضعف العرض).');
    }
    if (geom.errors.length) return { geom: geom, proposals: [], valid: [], invalid: [], incomplete: [], droppedFromRequest: [], error: geom.errors.join(' ') };

    var feas = feasibility(inp, geom);
    var cur = Object.assign({}, inp), drops = [], extraWarn = [];
    if (inp.stairPos === 'outside') {
      var yard = Math.max(geom.s1, geom.s2, geom.sr, geom.sf);
      if (yard < 1.2) {
        cur = Object.assign({}, cur, { stairPos: 'inside' });
        extraWarn.push('السلّم بره محتاج فناء أو ارتداد ١٫٢٠ م على الأقل، وأقصى ارتداد في الأرض دي ' + f2(yard) + ' م — فاتحسب السلّم جوّه البيت.');
      }
    }
    var cands = [];
    function runAll(ii) {
      cands = [];
      var schemes = schemeList(ii);
      schemes.forEach(function (sch) {
        try { cands.push(makeCandidate(ii, geom, sch)); } catch (e) { cands.push({ infeasible: true, key: sch.key, name: sch.name, idea: sch.idea, reason: 'خطأ: ' + e.message }); }
      });
      // أنماط قاعدة البيانات (arch-db.js): توزيعات جاهزة بارامترية بدل البناء من الصفر
      try {
        if (typeof ArchPatterns !== 'undefined') {
          ArchPatterns.schemes(ii, geom, SPEC).forEach(function (ps) {
            try {
              var pp = ArchPatterns.buildPlan(ii, geom, ps.pattern, SPEC);
              if (pp && !pp.infeasible) {
                var pcInp = pp.externalStair ? Object.assign({}, ii, { _extStair: true }) : ii;
                var relax = ii.codeMin && JSON.stringify(ps.pattern.spec || {}).indexOf('@code') >= 0;
                var bk = { w: SPEC.bedroom.hardW, d: SPEC.bedroom.hardD, a: SPEC.bedroom.hardA };
                if (relax) { SPEC.bedroom.hardW = 2.5; SPEC.bedroom.hardD = 3.0; SPEC.bedroom.hardA = 7.5; }
                var pc = finishCandidate(pcInp, geom, ps, pp);
                if (relax) { SPEC.bedroom.hardW = bk.w; SPEC.bedroom.hardD = bk.d; SPEC.bedroom.hardA = bk.a; }
                if (relax) pc.warnings = ['أوض النمط ' + ps.pattern.id + ' بعرض 2.50 م — ده حد الكود (م94) مش المقاس العملي 2.70.'].concat(pc.warnings || []);
                // الدور الأول: أبواب ونوافذ وفحص وصول من بسط السلّم
                if (pp.upper && pp.upper.rooms && pp.upper.rooms.length) {
                  var upRooms = pp.upper.rooms;
                  var updw = doorsAndWindows(upRooms, geom, pcInp);
                  // الحمام لازم بابه على الطرقة، مش على أوضة
                  var upBath = upRooms.filter(function (r) { return r.type === 'bath' || r.type === 'masterBath'; })[0];
                  var upCorr = upRooms.filter(function (r) { return r.type === 'corridor'; })[0];
                  if (upBath && upCorr) {
                    var wrong = (updw.doors || []).filter(function (d) { return d.room === upBath.name && d.to !== 'corridor'; });
                    if (wrong.length) {
                      updw.doors = (updw.doors || []).filter(function (d) { return wrong.indexOf(d) < 0; });
                      var yy1 = Math.max(upBath.y, upCorr.y), yy2 = Math.min(upBath.y + upBath.d, upCorr.y + upCorr.d);
                      if (yy2 - yy1 > 0.5) {
                        updw.doors.push({ x1: upBath.x, y1: yy1, x2: upBath.x, y2: yy2, axis: 'v', width: Math.min(0.8, yy2 - yy1), to: 'corridor', toName: 'طرقة', room: upBath.name });
                      }
                    }
                  }
                  var badDoors = (updw.doors || []).filter(function (d) { return d.to && d.to !== 'corridor' && d.to !== 'stair' && d.to !== 'terrace'; });
                  pc.upper = {
                    rooms: upRooms, doors: updw.doors || [], windows: updw.windows || [], stairType: ps.pattern.stair,
                    accessOk: badDoors.length === 0,
                    accessIssues: badDoors.map(function (d) { return '«' + d.room + '» بابها على «' + d.toName + '» مش على الطرقة.'; }),
                    note: updw.note || ((function () {
                      var ub = upRooms.filter(function (r) { return r.type === 'bedroom'; }).length;
                      var want = (inp && inp.beds) ? inp.beds : 0;
                      if (want && ub < want) return 'الدور الأول اترسم بـ' + ub + ' أوض + حمام على الطرقة، مش ' + want + ' أوض: ' + want + ' أوض + حمام محتاجين واجهة 10.20 م (2.50+3.00+3.00+1.40+0.30) أو عمق قطعة 6.50 م يحط الحمام في صف تاني. الأوضة الناقصة تنزل الأرضي أو تتوسع الواجهة.';
                      return '';
                    })())
                  };
                  pc.warnings = (badDoors.length
                    ? ['الدور الأول: ' + badDoors.length + ' أوضة مش موصولة بالطرقة/السلّم مباشرة — راجع التوزيع.']
                    : ['الدور الأول: كل الأوض بابها على الطرقة (وصول مباشر من بسط السلّم).']
                  ).concat(updw.note ? [updw.note] : []).concat(pc.warnings || []);
                }
                pc.fromPattern = ps.pattern.id;
                pc.patFloors = ps.pattern.floors; pc.patStair = ps.pattern.stair; pc.patBeds = ps.pattern.beds;
                if (pp.externalStair) pc.warnings = ['السلم خارجي (نمط ' + ps.pattern.id + ') — بيتحسب في الفناء أو الارتداد، مش جوّه المساحة.'].concat(pc.warnings || []);
                pc.warnings = ['توزيع من نمط ' + ps.pattern.id + ' في قاعدة الأنماط (مصادره: ' + (ps.pattern.sources || []).join('، ') + ').'].concat(pc.warnings || []);
                cands.push(pc);
              }
            } catch (ep) { }
          });
        }
      } catch (ep2) { }
      // أرض ضحلة: صف واحد ورا طرقة على الشارع
      try {
        if (geom.bd <= 6.5) {
          [{ tag: '', mir: false }, { tag: 'm', mir: true }].forEach(function (ov) {
            var oinp = ov.mir ? Object.assign({}, ii, { _mirror: true }) : ii;
            var op = buildOneRowPlan(oinp, geom);
            if (op && !op.infeasible) {
              var osch = { key: 'one-row' + (ov.mir ? '-m' : ''), name: 'صف واحد ورا طرقة على الشارع' + (ov.mir ? ' (معكوس)' : ''), idea: 'الأرض ضحلة (عمق ≤٦٫٥٠ م)، فمفيش صفّين ورا بعض: طرقة على الشارع والفراغات صف واحد ورا بعضها على الواجهة البحرية، والنوم فوق.' };
              var opc = finishCandidate(oinp, geom, osch, op);
              opc.patFloors = 2;
              var oup = buildUpperOneRow(oinp, geom);
              if (oup && !oup.infeasible) { opc.upperPlan = oup; attachUpper(opc, oup.rooms, oinp, geom, 'internal'); }
              cands.push(opc);
            } else if (op) {
              cands.push({ infeasible: true, key: 'one-row' + (ov.mir ? '-m' : ''), name: 'صف واحد ورا طرقة', idea: '', reason: op.reason });
            }
          });
        }
      } catch (e6) { }
      // توزيع «الرسمة»: ريسبشن قدامي + طرقة طولية واحدة + نوم خلفي (أقرب حاجة للمسقط اللي المستخدم بعته)
      try {
        var dsch = { key: 'drawing', name: 'الرسمة: ريسبشن على الشارع ونوم في الخلف', idea: 'باب واحد من الشارع على فويه صغيرة، الريسبشن على الواجهة، السلم في عمود الخدمة يمين، وطرقة واحدة طولية بدل طرق بين كل صف — فالمساحة بتتكسب ١٫٢٠ م عمق. المعيشة في الوسط على منور، والنوم والمطبخ والحمام في الخلف.' };
        var drawVariants = [
          { tag: '', inp: ii, sch: dsch },
          { tag: 'mirror', inp: Object.assign({}, ii, { _mirror: true }), sch: { key: 'drawing-m', name: 'الرسمة (معكوسة): الخدمة على الشمال', idea: dsch.idea + ' — نسخة معكوسة: عمود الخدمة والسلّم على الشمال والريسبشن على اليمين، للبيوت اللي مدخلها من الجهة التانية.' } },
          { tag: 'nocourt', inp: Object.assign({}, ii, { _noCourt: true }), sch: { key: 'drawing-nc', name: 'الرسمة من غير حوش: أوضة رئيسية أعمق', idea: 'نفس التوزيع بس من غير حوش داخلي — العمق كله للأوضة الرئيسية (أوضة واسعة تقدر تعملها أوضة + مكتب/جلسة).' } }
        ];
        drawVariants.forEach(function (dv) {
          var dpp = buildDrawingPlan(dv.inp, geom);
          if (dpp && !dpp.infeasible) {
            var dpc = finishCandidate(dv.inp, geom, dv.sch, dpp);
            dpc.patFloors = 2;
            var dup = buildUpperDrawing(dv.inp, geom, dpp);
            if (dup && !dup.infeasible) { dpc.upperPlan = dup; attachUpper(dpc, dup.rooms, dv.inp, geom, 'internal'); }
            cands.push(dpc);
          } else if (dpp && dv.tag === '') {
            cands.push({ infeasible: true, key: dsch.key, name: dsch.name, idea: dsch.idea, reason: dpp.reason });
          }
        });
      } catch (e4) { }
      // توزيع ضيق-عريض: فراغات جنب بعض على طرقة واحدة موازية للشارع
      try {
        var ssch = { key: 'shallow', name: 'أوض جنب بعض على طرقة واحدة موازية للشارع', idea: 'الأرض عريضة وقليلة العمق، فالصفوف المتراكبة في العمق مش بتنفع. الفراغات بتتصف جنب بعض في صفّين (صف قدامي على الشارع وصف خلفي على الحد الخلفي) وبينهم طرقة واحدة موازية للشارع — فكل فراغ بياخد نور من الشارع أو من الخلف، والعمق اللي كان بيتاكل في طرق بين الصفوف بيتوفر.' };
        var sp = buildShallowPlan(ii, geom);
        if (sp && !sp.infeasible) cands.push(finishCandidate(ii, geom, ssch, sp));
        else if (sp) cands.push({ infeasible: true, key: ssch.key, name: ssch.name, idea: ssch.idea, reason: sp.reason });
      } catch (e5) { }
      // توزيع حرّ: الصالة نفسها توزّع، بدون طرقة (الحالة الواقعية في الأراضي الضحلة)
      try {
        var freeList = (geom.bd <= 9.0) ? freeVariants(ii) : [];
        freeList.forEach(function (fv) {
          try {
            var fp = buildFreePlan(ii, geom, fv);
            if (fp && !fp.infeasible) {
              var fInp = Object.assign({}, ii, { _loose: true });
              cands.push(finishCandidate(fInp, geom, fv, fp));
            } else if (fp) {
              cands.push({ infeasible: true, key: fv.key, name: fv.name, idea: fv.idea, reason: fp.reason });
            }
          } catch (e7) { }
        });
      } catch (e8) { }
      // مطبخ مقتطع من فراغ قائم (اختياري)
      try {
        var carveFrom = inp.carveKitchen;
        if (carveFrom && carveFrom !== 'none' && carveFrom !== 'auto') {
          var cv = freeVariants(ii).filter(function (v) { return v.key === 'free-hub'; })[0];
          if (cv) {
            var f2v = { key: 'carve-kitchen', name: 'مطبخ مقتطع من «' + (SPEC[carveFrom] || {}).name + '»',
              idea: 'مفيش مكان مستقل للمطبخ، فبيتقطع من فراغ قائم ويبقى جوّه البيت — مع بيان الفاقد من الفراغ الأصلي وهل الحيطة حاملة.',
              f: cv.f.filter(function (t) { return t !== 'kitchen'; }), r: cv.r.filter(function (t) { return t !== 'kitchen'; }) };
            var cp = buildFreePlan(ii, geom, f2v);
            if (cp && !cp.infeasible) {
              var carved = carveKitchenInto(ii, cp, carveFrom);
              if (carved.ok) cands.push(finishCandidate(Object.assign({}, ii, { _loose: true }), geom, f2v, cp));
              else cands.push({ infeasible: true, key: f2v.key, name: f2v.name, idea: f2v.idea, reason: carved.reason });
            } else if (cp) cands.push({ infeasible: true, key: f2v.key, name: f2v.name, idea: f2v.idea, reason: cp.reason });
          }
        }
      } catch (e9) { }
      // توزيع T: صف قدامي + طرقة + عمودين بطرقة طولية
      try {
        var tsch = { key: 't-plan', name: 'صف قدامي وطرقة وعمودين', idea: 'الريسبشن والمعيشة في صف قدامي على الشارع، وبعده طرقة، وبعدها منطقة النوم والخدمة في عمودين بينهم طرقة طولية.' };
        var tp = buildTPlan(ii, geom, schemes[0]);
        if (tp && !tp.infeasible) cands.push(finishCandidate(ii, geom, tsch, tp));
        else if (tp) cands.push({ infeasible: true, key: tsch.key, name: tsch.name, idea: tsch.idea, reason: tp.reason });
      } catch (e3) { }
      // توزيع بطرقة طولية وسطية (مناسب للأراضي الضيقة)
      try {
        var vsch = { key: 'vertical-hall', name: 'طرقة طولية في الوسط', idea: 'طرقة من المدخل لآخر البناء والفراغات على جنبيها، فكل فراغ بابها على الطرقة مباشرة.' };
        var vp = buildVerticalPlan(ii, geom, schemes[0]);
        if (vp && !vp.infeasible) cands.push(finishCandidate(ii, geom, vsch, vp));
        else if (vp) cands.push({ infeasible: true, key: vsch.key, name: vsch.name, idea: vsch.idea, reason: vp.reason });
      } catch (e2) { }
      return cands.filter(function (c) { return !c.infeasible; });
    }
    // الدور الأول المرسوم يغطي الناقص من البرنامج الأرضي (نوم/حمام/مخزن/غسيل/حمام ضيوف)
    function upperCovers(c) {
      if (!c.upper || !(c.upper.rooms || []).length) return false;
      var up = {};
      c.upper.rooms.forEach(function (r) { up[r.type] = (up[r.type] || 0) + 1; });
      var miss = (c.missing || []);
      if (!miss.length) return true;
      return miss.every(function (m) { return (up[m.type] || 0) >= (m.missing || 1); });
    }
    // «قابل للعرض» = يعدّي البوابة الصارمة وكامل البرنامج. لو مفيش، السلم بينزل درجة برنامج.
    function usable() {
      return cands.filter(function (c) {
        if (c.infeasible) return false;
        if (!c.gate) c.gate = gate(c, geom, cur);
        return c.gate.pass && (!c.incomplete || upperCovers(c));
      });
    }
    var ok = runAll(cur);

    // ١) البرنامج كامل بمقاسات مضغوطة (بدون حذف أي فراغ) قبل أي تخفيض
    var compact = false, specBackup = null;
    if (!usable().length && !inp._noLadder) {
      var backup0 = JSON.stringify(SPEC);
      specBackup = backup0;
      Object.keys(SPEC).forEach(function (k) {
        var sp = SPEC[k];
        ['hardA', 'hardW', 'hardD', 'minW', 'minD'].forEach(function (f) {
          if (typeof sp[f] === 'number' && sp[f] > 0) sp[f] = Math.round(sp[f] * 0.88 * 100) / 100;
        });
      });
      var okc = runAll(cur);
      if (usable().length) {
        compact = true;
        cands.forEach(function (c) { if (!c.infeasible) c.compact = true; });
      } else { SPEC = JSON.parse(backup0); compact = false; }
    }

    // لو المنور (2.5×3.0 حسب م98/99) مش داخل في عرض الصفوف: جرّب من غيره مع مناور جيب على الواجهة
    var completeNow = function () {
      return cands.filter(function (c) {
        if (c.infeasible) return false;
        if (!c.gate) c.gate = gate(c, geom, cur);
        return c.gate.pass && (!c.incomplete || upperCovers(c));
      }).length;
    };
    if (!completeNow() && cur.lightwell) {
      var savedLW = cands;
      var noLW = Object.assign({}, cur, { lightwell: false });
      var okn = runAll(noLW);
      if (completeNow()) {
        cur = noLW;
        cands.forEach(function (c) { if (!c.infeasible) c.warnings = ['من غير منور داخلي: المنور 2.5×3.0 (م98/99) مش داخل في عرض الصف، فاتعوّض بمنور جيب على الواجهة (م99).'].concat(c.warnings || []); });
      } else {
        cands = savedLW;    // النسخة اللي فيها منور أفضل — نرجّعها
      }
    }

    // مفيش أي حل: نجرب حذف فراغ واحد بس من كل نوع (أنضف من الحذف التراكمي)
    var dropOrder = ['store', 'laundry', 'guestWC', 'living', 'parking', 'shop', 'lightwell'];
    if (!usable().length && !inp._noLadder) {
      for (var si = 0; si < dropOrder.length; si++) {
        var kk = dropOrder[si];
        if (!inp[kk]) continue;
        var trial = Object.assign({}, inp); trial[kk] = false;
        var saved = cands;
        var okT = runAll(trial);
        if (usable().length) { cur = trial; drops = [SPEC[kk].name]; ok = okT; break; }
        cands = saved;
      }
    }

    // مفيش أي حل: تخفيضات مرتبة ومعلنة
    var guard = 0;
    while (!usable().length && !inp._noLadder && guard++ < 12) {
      var next = null;
      for (var i = 0; i < dropOrder.length; i++) { if (cur[dropOrder[i]]) { next = dropOrder[i]; break; } }
      if (!next) {
        if ((+cur.beds || 0) > 1) { cur = Object.assign({}, cur, { beds: (+cur.beds || 0) - 1 }); drops.push('غرفة نوم'); }
        else break;
      } else { cur = Object.assign({}, cur, {}); cur[next] = false; drops.push(SPEC[next].name); }
      ok = runAll(cur);
    }


    var deficit = Math.max(0, r2(feas.needMin - geom.buildArea));
    // تنازل مقبول (فراغ ثانوي: مخزن/غسيل/حمام ضيوف/جراج/محل/منور) ≠ تنازل جوهري (معيشة/أوضة/مطبخ/حمام/سلم)
    var SECONDARY_DROP = { store: 1, laundry: 1, guestWC: 1, parking: 1, shop: 1, lightwell: 1 };
    function nmOf(k) { return (SPEC[k] && SPEC[k].name) || k; }
    // جدول المطابقة بيتحسب دايمًا على الطلب الأصلي
    cands.forEach(function (c) {
      if (c.infeasible) return;
      if (c.compact) {
        c.soft = (c.soft || []).concat(['المقاسات هنا أقل من الحد الصالح للاستخدام (حل مضغوط تقريبي) — لازم تكبير الأرض أو تقليل البرنامج.']);
        c.stats.softCount = c.soft.length;
      }
      c.compliance = compliance(cur, c.rooms, drops, deficit);
      c.softDrops = []; c.coreDrops = [];
      if (drops && drops.length) {
        var dk = drops.map(function (nm) {
          var f = null;
          Object.keys(SPEC).forEach(function (kk) { if (SPEC[kk] && SPEC[kk].name === nm) f = kk; });
          return f || nm;
        });
        c.softDrops = dk.filter(function (k) { return !!SECONDARY_DROP[k]; });
        c.coreDrops = dk.filter(function (k) { return !SECONDARY_DROP[k]; });
        if (c.coreDrops.length) c.concessions = (c.concessions || []).concat(['تنازل جوهري عن: ' + c.coreDrops.map(nmOf).join('، ') + ' — البرنامج الأساسي مش كامل.']);
        if (c.softDrops.length) c.concessions = (c.concessions || []).concat(['برنامج مخفّض: ' + c.softDrops.map(nmOf).join('، ') + ' — فراغ ثانوي مش داخل على المساحة دي، والبرنامج الأساسي (مدخل + معيشة + أوض + مطبخ + حمام + سلم) كامل.']);
      }
      // «الرسمة» دور أرضي: الناقص من النوم/الحمامات بيتبني في الدور الأول (المتكرر) — مانسميهوش محذوف
      if (c.key === 'drawing' || c.patFloors === 2) {
        var up = [];
        c.compliance.forEach(function (x) {
          if ((x.status === 'missing' || x.status === 'partial') && ['master', 'bedroom', 'bath', 'masterBath', 'store', 'laundry', 'guestWC'].indexOf(x.type) >= 0) {
            x.status = 'upper';
            x.reason = c.fromPattern ? ('الدور الأرضي حسب النمط ' + c.fromPattern + ' — الفراغ ده في الدور الأول المتكرر.') : 'مش في الدور الأرضي (الرسمة فيها ٢ نوم + حمام + غسيل): بيتحط في الدور الأول المتكرر. البرنامج بيرسم الدور المتكرر بنفس البرنامج.';
            up.push(x.name);
          }
        });
        if (c.patStair === 'external') {
          c.compliance.forEach(function (x) {
            if (x.type === 'stair' && (x.status === 'missing' || x.status === 'partial')) {
              x.status = 'upper'; x.reason = 'السلم خارجي في النمط ' + c.fromPattern + ' — مش جوّه المساحة.';
            }
          });
        }
        c.upstairs = up;
        // لازم الدور الأول المرسوم يكون فيه الفراغات دي فعلاً — مش مجرد وعد
        var upCount = {};
        ((c.upper && c.upper.rooms) || []).forEach(function (r) { upCount[r.type] = (upCount[r.type] || 0) + 1; });
        c.compliance.forEach(function (x) {
          if (x.status !== 'upper') return;
          if ((upCount[x.type] || 0) > 0) { upCount[x.type]--; return; }
          x.status = 'missing';
          x.reason = 'مش في الدور الأرضي ولا في الدور الأول المرسوم — لازم دور تاني أو توسيع.';
        });
        up = c.compliance.filter(function (x) { return x.status === 'upper'; }).map(function (x) { return x.name; });
        c.upstairs = up;
        if (up.length) {
          c.warnings = (c.warnings || []).concat(['الدور الأرضي: ' + up.join('، ') + ' في الدور الأول المرسوم — مش محذوفين.']);
        }
      }
      c.missing = c.compliance.filter(function (x) { return x.status === 'missing' || x.status === 'partial'; });
      c.incomplete = c.missing.length > 0;
      var sc = c.stats.efficiency * 0.45 + c.stats.landUse * 0.45 +
        (c.stats.lit / Math.max(1, c.stats.habitable)) * 10 -
        c.hard.length * 30 - c.soft.length * 0.6 - c.missing.length * 25 - Math.min(15, c.stats.unusedPct * 0.5) -
        ((c.concessions || []).length * 6);
      c.score = Math.round(sc * 10) / 10;
    });

    var live = cands.filter(function (c) { return !c.infeasible; });
    live.forEach(function (c) { c.gate = gate(c, geom, inp); });
    var passed = live.filter(function (c) { return c.gate.pass; });
    // «كامل» = يعدّي البوابة + البرنامج الأساسي كامل + مفيش حل مضغوط تحت الكود + مفيش تنازل هندسي.
    // حذف فراغ ثانوي (مخزن/غسيل/حمام ضيوف) بيتكتب في المقترح لكنه مش بيرجّعه «ناقص».
    function geoCons(c) { return (c.concessions || []).filter(function (x) { return x.indexOf('تنازل جوهري') !== 0 && x.indexOf('برنامج مخفّض') !== 0; }); }
    var valid = passed.filter(function (c) { return !c.incomplete && !c.compact && !(c.coreDrops || []).length && !geoCons(c).length; }).sort(function (a, b) { return b.score - a.score; });
    var realistic = passed.filter(function (c) { return !c.incomplete && (c.compact || (c.coreDrops || []).length || geoCons(c).length); }).sort(function (a, b) { return b.score - a.score; });
    var incomplete = passed.filter(function (c) { return c.incomplete; }).sort(function (a, b) { return b.score - a.score; });
    var bad = live.filter(function (c) { return !c.gate.pass; }).sort(function (a, b) { return a.gate.fails.length - b.gate.fails.length || b.score - a.score; });

    function whyLine(p) {
      var allRooms = (p.rooms || []).concat((p.upper && p.upper.rooms) ? p.upper.rooms : []);
      var beds = allRooms.filter(function (r) { return /^(master|bedroom)$/.test(r.type); }).length;
      var baths = allRooms.filter(function (r) { return /bath/.test(r.type) && r.type !== 'guestWC'; }).length;
      var gwc = allRooms.filter(function (r) { return r.type === 'guestWC'; }).length;
      var bits = [arN(beds) + ' أوض + ' + arN(baths) + ' حمام' + (gwc ? ' + حمام ضيوف' : '')];
      if (p.fromPattern) bits.push('مبني على النمط ' + p.fromPattern);
      bits.push('استغلال ' + f2(p.stats.landUse) + '٪');
      if (p.stats.unusedPct > 0.5) bits.push('فراغ ميت ' + f2(p.stats.unusedPct) + '٪');
      else bits.push('مفيش فراغ ميت');
      bits.push(p.stats.lit >= p.stats.habitable ? 'كل الفراغات المأهولة لها نور' : (p.stats.lit + ' من ' + p.stats.habitable + ' مأهول له نور'));
      if (p.upper && (p.upper.rooms || []).length) bits.push('دور أول مرسوم');
      if (p.gate && p.gate.soft && p.gate.soft.length) bits.push('ملاحظة: ' + p.gate.soft[0]);
      return bits.join(' · ');
    }
    valid.forEach(function (p, i) { p.index = i + 1; p.label = 'اقتراح ' + (AR[i + 1] || i + 1); p.status = 'valid'; p.why = whyLine(p); });
    realistic.forEach(function (p, i) { p.index = valid.length + i + 1; p.label = 'واقعي ' + (AR[i + 1] || i + 1); p.status = 'realistic'; p.why = whyLine(p); });
    incomplete.forEach(function (p, i) { p.index = i + 1; p.label = 'ناقص ' + (AR[i + 1] || i + 1); p.status = 'incomplete'; p.why = whyLine(p); });
    bad.forEach(function (p, i) { p.index = i + 1; p.label = 'مرفوض ' + (AR[i + 1] || i + 1); p.status = 'rejected'; });

    var err = null;
    if (!valid.length && !realistic.length) {
      var nearest = incomplete[0];
      var geo = '';
      var shInf = cands.filter(function (c) { return c.infeasible && c.key === 'shallow'; })[0];
      var inf0 = shInf || cands.filter(function (c) { return c.infeasible && c.key !== 't-plan' && c.key !== 'vertical-hall'; })[0];
      if (inf0) geo = ' أقرب توزيع هندسي' + (drops.length ? ' (بعد التخفيضات)' : '') + ': ' + inf0.reason;
      err = 'المساحة المتاحة للبناء ' + f2(geom.buildArea) + ' م² (' + f2(geom.bw) + ' × ' + f2(geom.bd) + ' م).' + geo +
        (nearest ? ' أقرب حل ناقص: «' + nearest.name + '» — المحذوف: ' + nearest.missing.map(function (m) { return m.name + (m.missing > 1 ? ' ×' + m.missing : ''); }).join('، ') + '.' : '') +
        ' التخفيضات المرتبة: المخزن ← الغسيل ← حمام الضيوف ← المعيشة ← غرفة نوم.';
    }

    var suggestions = [];
    if (!valid.length && !realistic.length && !inp.lightwell && (+inp.setSide1 || 0) < 0.05 && (+inp.setSide2 || 0) < 0.05) {
      suggestions.push({ key: 'lightwell', text: 'الارتدادات الجانبية صفر، فأي حمام أو مطبخ في وسط المبنى مش هيلاقي نور غير من منور. فعّل «منور» وتقدر تطلع حل كامل.', apply: { lightwell: true } });
    }
    if (!valid.length && ((+inp.setFront || 0) > 0.55 || (+inp.setRear || 0) > 0.55 || (+inp.setSide1 || 0) > 0.55 || (+inp.setSide2 || 0) > 0.55)) {
      var trials = [0.5, 0.25, 0];
      for (var ti = 0; ti < trials.length; ti++) {
        var t = trials[ti];
        var lo = Object.assign({}, inp, {
          setFront: Math.min(+inp.setFront || 0, t), setRear: Math.min(+inp.setRear || 0, t),
          setSide1: Math.min(+inp.setSide1 || 0, t), setSide2: Math.min(+inp.setSide2 || 0, t), _noSuggest: true
        });
        var g2 = plotGeom(lo);
        var rr2 = generate(lo);
        if (rr2.valid.length) {
          suggestions.push({
            key: 'setback',
            text: 'الارتدادات الحالية مضيعة مساحة: لو قلّلتها لـ' + f2(t) + ' م (يتأكد من الاشتراطات المحلية) مساحة البناء تزيد من ' +
              f2(geom.buildArea) + ' لـ' + f2(g2.buildArea) + ' م² (+' + f2(g2.buildArea - geom.buildArea) + ' م²) ويطلع ' + rr2.valid.length + ' اقتراح كامل. البرنامج مش هيغيّر الارتداد لوحده.',
            apply: { setFront: lo.setFront, setRear: lo.setRear, setSide1: lo.setSide1, setSide2: lo.setSide2 }
          });
          break;
        }
      }
    }
    // مفيش حل كامل: اقترح تقليل غرفة نوم واحدة لو ده بيحل المشكلة
    if (!valid.length && (+inp.beds || 0) > 1) {
      for (var bd1 = (+inp.beds || 0) - 1; bd1 >= 1; bd1--) {
        var tb = Object.assign({}, inp, { beds: bd1, _noSuggest: true });
        var rb = generate(tb);
        if (rb.valid.length) {
          suggestions.push({
            key: 'beds', text: 'عرض البناء ' + f2(geom.bw) + ' م ما شالش ' + (+inp.beds) + ' غرف نوم بمقاسات صالحة. لو خلّيتها ' + bd1 + ' غرفة يطلع ' + rb.valid.length + ' اقتراح كامل. البرنامج مش هيقلل الغرف لوحده.',
            apply: { beds: bd1 }
          });
          break;
        }
      }
    }
    if (!inp.elevator && ((+inp.floorsGround || 0) + (+inp.floorsRepeat || 0)) >= 3) {
      suggestions.push({ key: 'elevator', text: 'المبنى ' + arN((+inp.floorsGround || 0) + (+inp.floorsRepeat || 0)) + ' أدوار ومفيش مصعد. فعّل المصعد (بئر ١٫٦٠×١٫٨٠ م افتراضيًا).', apply: { elevator: true } });
    }

    if (extraWarn.length) {
      cands.forEach(function (c) { if (!c.infeasible) c.warnings = (c.warnings || []).concat(extraWarn); });
    }
    // المقاسات المضغوطة مؤقتة: لازم ترجع لأصلها قبل أي تشغيل تاني
    if (compact && specBackup) { SPEC = JSON.parse(specBackup); }

    return {
      geom: geom, feasibility: feas, needMin: feas.needMin, deficit: deficit, compact: compact,
      suggestions: suggestions,
      proposals: valid.concat(realistic).concat(incomplete), valid: valid, realistic: realistic, incomplete: incomplete, invalid: [], rejected: bad,
      rejectedCount: bad.length, patternFit: patternFit(geom, inp),
      infeasible: cands.filter(function (c) { return c.infeasible; }),
      input: inp, reducedInput: cur, droppedFromRequest: drops, error: err
    };
  }

  function manifest(proposal, inp) {
    return {
      app: 'arch-design', version: 4,
      proposal: { index: proposal.index, name: proposal.name, key: proposal.key, status: proposal.status || 'valid', score: proposal.score },
      plot: { width: +inp.plotW, depth: +inp.plotD, street: inp.streetDir, streetWidth: inp.streetWidth,
              setbacks: { front: +inp.setFront, rear: +inp.setRear, left: +inp.setSide1, right: +inp.setSide2 } },
      buildRect: { x: +proposal.geom.x0.toFixed(3), y: +proposal.geom.y0.toFixed(3), w: +proposal.geom.bw.toFixed(3), d: +proposal.geom.bd.toFixed(3) },
      rooms: (proposal.rooms || []).map(function (r) {
        return { name: r.name, type: r.type, x: +r.x.toFixed(3), y: +r.y.toFixed(3), w: +r.w.toFixed(3), d: +r.d.toFixed(3),
                 area: +(r.w * r.d).toFixed(2), hasWindow: !!r.hasWindow, doorFrom: r.doorTo || null, doorFromName: r.doorToName || null };
      }),
      doors: (proposal.doors || []).map(function (d) {
        return { room: d.room, to: d.to, toName: d.toName || null, axis: d.axis, width: d.width,
                 x1: +d.x1.toFixed(3), y1: +d.y1.toFixed(3), x2: +d.x2.toFixed(3), y2: +d.y2.toFixed(3), main: !!d.main };
      }),
      windows: (proposal.windows || []).map(function (w) {
        return { room: w.room, width: +(w.width || 0).toFixed(2), x1: +w.x1.toFixed(3), y1: +w.y1.toFixed(3), x2: +w.x2.toFixed(3), y2: +w.y2.toFixed(3) };
      }),
      compliance: proposal.compliance || [], stats: proposal.stats,
      hardViolations: proposal.hard || [], warnings: proposal.warnings || []
    };
  }

  function variantsFor(inp) {
    var list = [];
    if (!inp.lightwell) list.push({ tag: 'مع منور', patch: { lightwell: true } });
    if (!inp.living) list.push({ tag: 'مع معيشة منفصلة', patch: { living: true } });
    if (!inp.guestWC) list.push({ tag: 'مع حمام ضيوف', patch: { guestWC: true } });
    if (!inp.shop) list.push({ tag: 'مع محل على الشارع', patch: { shop: true } });
    return list;
  }

  function suggestProgram(inp, geom) {
    var order = ['store', 'laundry', 'guestWC', 'living', 'lightwell', 'parking', 'shop'];
    var test = Object.assign({}, inp), drops = [];
    if (feasibility(test, geom).ok) return { ok: true, drops: drops, input: test };
    for (var i = 0; i < order.length; i++) {
      var k = order[i];
      if (!test[k]) continue;
      test[k] = false; drops.push(SPEC[k].name);
      if (feasibility(test, geom).ok) return { ok: true, drops: drops, input: test };
    }
    while ((+test.beds || 0) > 1) {
      test.beds = (+test.beds || 0) - 1; drops.push('غرفة نوم');
      if (feasibility(test, geom).ok) return { ok: true, drops: drops, input: test };
    }
    return { ok: false, drops: drops, input: test };
  }

  return {
    SPEC: SPEC, defaults: defaults, generate: generate, plotGeom: plotGeom, feasibility: feasibility,
    maxBedrooms: maxBedrooms, f2: f2, r2: r2, programRooms: programRooms, variantsFor: variantsFor,
    suggestProgram: suggestProgram, manifest: manifest, compliance: compliance, review: review,
    _dbg: { buildDrawingPlan: buildDrawingPlan, buildShallowPlan: buildShallowPlan, finishCandidate: finishCandidate, doorsAndWindows: doorsAndWindows, gate: gate }
  };
});
