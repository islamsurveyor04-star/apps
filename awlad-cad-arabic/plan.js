/* ============================================================
   ARB — أوامر أوتوكاد بالعربي
   Arabic command parser -> drawing model (millimetres) -> AutoLISP file.
   Works in the browser (window.ARB) and in Node (module.exports) for tests.
   ============================================================ */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; }
  else { root.ARB = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var WALL = '01-wall', DOOR = '02-door', WIN = '03-window', FURN = '04-furniture',
      TEXT = '05-text', DIM = '06-dimension', SHEET = '07-sheet';

  var LAYERS = [
    { name: WALL,  color: 7, desc: 'الحيطان' },
    { name: DOOR,  color: 4, desc: 'الأبواب' },
    { name: WIN,   color: 5, desc: 'الشبابيك' },
    { name: FURN,  color: 8, desc: 'الفرش' },
    { name: TEXT,  color: 7, desc: 'أسماء الأوض' },
    { name: DIM,   color: 3, desc: 'الأبعاد (أخضر)' },
    { name: SHEET, color: 7, desc: 'الشيت والكارتوش' }
  ];

  var DIM_TEXT_H = 200;      // mm, dimension numbers
  var ROOM_TEXT_H = 250;     // mm, room name
  var AREA_TEXT_H = 170;     // mm, room area
  var SHEET_TEXT_H = 3.2;    // mm on paper, multiplied by scale
  var SHEET_SMALL_H = 2.4;   // mm on paper

  /* ---------- text helpers ---------- */

  var DIGITS = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9'
  };

  function normalize(s) {
    s = String(s == null ? '' : s);
    s = s.replace(/\u066B/g, '.').replace(/\u066C/g, '').replace(/\u060C/g, ' ');
    s = s.replace(/[٠-٩۰-۹]/g, function (c) { return DIGITS[c]; });
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
    s = s.replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647');
    s = s.replace(/[\u00D7\u2715\u2716*]/g, 'x');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function key(tok) {
    tok = String(tok || '');
    if (tok.length > 2 && tok.slice(0, 2) === '\u0627\u0644') { tok = tok.slice(2); }
    return tok;
  }

  function num(tok) {
    if (tok == null) { return null; }
    var m = /^(-?\d+(?:\.\d+)?)$/.exec(String(tok));
    return m ? parseFloat(m[1]) : null;
  }

  /* a length in metres; values of 20 and up are read as centimetres */
  function metres(tok, nextTok) {
    var v = num(tok);
    if (v === null) { return null; }
    var u = String(nextTok || '').toLowerCase();
    if (u === 'سم' || u === 'cm' || u === 'سنتيمتر' || u === 'سمم') { return v / 100; }
    if (u === 'م' || u === 'متر' || u === 'm') { return v; }
    return v >= 20 ? v / 100 : v;
  }

  var WALLS = {
    'شمال': 'n', 'شمالي': 'n', 'north': 'n', 'n': 'n',
    'جنوب': 's', 'جنوبي': 's', 'south': 's', 's': 's',
    'شرق': 'e', 'شرقي': 'e', 'east': 'e', 'e': 'e',
    'غرب': 'w', 'غربي': 'w', 'west': 'w', 'w': 'w'
  };

  var CMD = {
    walls: ['حوايط', 'حوائط', 'حيطان', 'حيطه', 'حوطه', 'اوضه', 'اوض', 'غرفه', 'شقه', 'بلان', 'مخطط'],
    door:  ['باب', 'بيبان', 'ابواب'],
    win:   ['شباك', 'شبابيك', 'نافذه', 'نوافذ'],
    furn:  ['فرش', 'فرشه', 'اثاث', 'عفش'],
    dim:   ['ابعاد', 'مقاسات', 'قياسات', 'ديمنشن'],
    sheet: ['شيتات', 'شيت', 'شيته', 'لوحه', 'لوحات', 'برواز', 'اطار'],
    scale: ['مقياس', 'سكيل'],
    thick: ['سمك', 'تخانه'],
    name:  ['اسم'],
    clear: ['مسح', 'حذف', 'جديد', 'امسح', 'تفريغ']
  };

  function has(list, tok) { return list.indexOf(tok) !== -1; }

  function which(group, tok) {
    var g = CMD[group];
    for (var i = 0; i < g.length; i++) { if (g[i] === tok) { return true; } }
    return false;
  }

  /* ---------- command parsing ---------- */

  function parseLine(raw, lineNo) {
    var line = normalize(raw);
    if (!line) { return null; }
    var toks = line.split(' ').filter(Boolean);
    var k = toks.map(key);
    var first = k[0];

    /* scale: مقياس 1:50 / مقياس 50 / مقياس ١:١٠٠ */
    if (which('scale', first)) {
      var rest = line.slice(toks[0].length).trim();
      var m = /(\d+)\s*[:/]\s*(\d+)/.exec(rest);
      var val = null;
      if (m) { val = parseInt(m[2], 10) / parseInt(m[1], 10); }
      else {
        var n0 = num(toks[1]);
        if (n0) { val = n0; }
      }
      if (!val || val <= 0) { return { error: 'المقياس مش مفهوم. اكتب: مقياس 1:50' }; }
      return { kind: 'scale', value: Math.round(val) };
    }

    /* wall thickness: سمك 20 / سمك 0.25 */
    if (which('thick', first)) {
      var tv = metres(toks[1], toks[2]);
      if (tv === null) { return { error: 'اكتب سمك الحيطة بالأرقام. مثال: سمك 20' }; }
      if (tv < 0.05 || tv > 1) { return { error: 'سمك الحيطة لازم يكون بين 5 سم و 100 سم' }; }
      return { kind: 'thick', value: tv };
    }

    if (which('clear', first)) { return { kind: 'clear' }; }

    if (which('walls', first)) {
      var nums = [];
      for (var i = 1; i < toks.length; i++) {
        var v = metres(toks[i], toks[i + 1]);
        if (v !== null) {
          nums.push(v);
          if (num(toks[i + 1]) === null && /^(سم|cm|سنتيمتر|سمم|م|متر|m)$/i.test(toks[i + 1] || '')) { i++; }
        }
      }
      if (nums.length < 2) {
        return { error: 'الحيطان محتاجة مقاسين. مثال: حوايط 4 في 3.5' };
      }
      if (nums[0] < 1 || nums[1] < 1 || nums[0] > 60 || nums[1] > 60) {
        return { error: 'مقاس الأوضة مش منطقي (' + nums[0] + ' في ' + nums[1] + '). اكتبه بالمتر زي 4 في 3.5' };
      }
      var nameWords = [];
      for (var j = 1; j < toks.length; j++) {
        if (metres(toks[j], null) !== null) { continue; }
        if (/^(سم|cm|سنتيمتر|سمم|م|متر|m|x|في)$/i.test(toks[j])) { continue; }
        if (which('walls', key(toks[j]))) { continue; }
        nameWords.push(toks[j]);
      }
      return { kind: 'walls', w: nums[0], d: nums[1], name: nameWords.join(' ') };
    }

    if (which('door', first) || which('win', first)) {
      var kind = which('door', first) ? 'door' : 'window';
      var width = null, wall = null, offset = null, wantOffset = false;
      for (var q = 1; q < toks.length; q++) {
        var tk = key(toks[q]);
        if (tk === 'علي' || tk === 'على' || tk === 'بعد' || tk === 'من') { wantOffset = true; continue; }
        if (WALLS[tk]) { wall = WALLS[tk]; continue; }
        var wv = metres(toks[q], toks[q + 1]);
        if (wv !== null) {
          if (width === null && !wantOffset) { width = wv; }
          else if (offset === null) { offset = wv * 1000; }
          continue;
        }
      }
      if (width === null) {
        return { error: (kind === 'door' ? 'الباب' : 'الشباك') + ' محتاج مقاس. مثال: ' + (kind === 'door' ? 'باب 0.9 في الشمال' : 'شباك 1.2 في الشرق') };
      }
      if (!wall) {
        return { error: 'قول على أي حيطة: شمال / جنوب / شرق / غرب. مثال: ' + (kind === 'door' ? 'باب 0.9 في الشمال' : 'شباك 1.2 في الشرق') };
      }
      if (width < 0.3 || width > 6) {
        return { error: 'مقاس ' + (kind === 'door' ? 'الباب' : 'الشباك') + ' مش منطقي (' + width + ' م)' };
      }
      return { kind: kind, width: width * 1000, wall: wall, offset: offset };
    }

    if (which('furn', first)) { return { kind: 'furn' }; }
    if (which('dim', first)) { return { kind: 'dim', all: k.indexOf('الكل') !== -1 || k.indexOf('كل') !== -1 }; }
    if (which('sheet', first)) { return { kind: 'sheet' }; }

    if (which('name', first)) {
      var nm = toks.slice(1).join(' ');
      if (!nm) { return { error: 'اكتب الاسم بعد كلمة اسم. مثال: اسم نوم' }; }
      return { kind: 'name', value: nm };
    }

    return { error: 'مش فاهم السطر ده: «' + raw.trim() + '». الأوامر: حوايط / باب / شباك / فرش / أبعاد / شيتات' };
  }

  function parse(text) {
    var lines = String(text == null ? '' : text).split(/\r?\n/);
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var r = parseLine(lines[i], i + 1);
      if (!r) { continue; }
      r.line = i + 1;
      out.push(r);
    }
    return out;
  }

  /* ---------- geometry ---------- */

  function ln(layer, x1, y1, x2, y2) { return { t: 'line', l: layer, x1: x1, y1: y1, x2: x2, y2: y2 }; }

  function rect(layer, x1, y1, x2, y2, out) {
    out.push(ln(layer, x1, y1, x2, y1));
    out.push(ln(layer, x2, y1, x2, y2));
    out.push(ln(layer, x2, y2, x1, y2));
    out.push(ln(layer, x1, y2, x1, y1));
  }

  function splitIntervals(a, b, ops) {
    var list = ops.slice().sort(function (p, q) { return p.s - q.s; });
    var res = [], cur = a;
    for (var i = 0; i < list.length; i++) {
      var s = Math.max(a, Math.min(b, list[i].s));
      var e = Math.max(a, Math.min(b, list[i].e));
      if (e <= s) { continue; }
      if (s > cur + 0.001) { res.push([cur, s]); }
      if (e > cur) { cur = e; }
    }
    if (cur < b - 0.001) { res.push([cur, b]); }
    return res;
  }

  function hBand(xa, xb, yLow, yHigh, ops, out) {
    splitIntervals(xa, xb, ops).forEach(function (s) { rect(WALL, s[0], yLow, s[1], yHigh, out); });
  }

  function vBand(ya, yb, xLow, xHigh, ops, out) {
    splitIntervals(ya, yb, ops).forEach(function (s) { rect(WALL, xLow, s[0], xHigh, s[1], out); });
  }

  function openingSpan(room, op, t) {
    var a, L;
    if (op.wall === 'n' || op.wall === 's') { a = room.x0; L = room.x1 - room.x0; }
    else { a = room.y0 + t; L = (room.y1 - room.y0) - 2 * t; }
    var w = Math.min(op.width, L);
    var off = (op.offset == null) ? (L - w) / 2 : op.offset;
    if (off < 0) { off = 0; }
    if (off + w > L) { off = L - w; }
    return { s: a + off, e: a + off + w, w: w, moved: off !== (op.offset == null ? (L - op.width) / 2 : op.offset) };
  }

  function doorGeom(room, op, t, out) {
    var sp = op.span, w = sp.w, hinge, tip, a1, a2;
    if (op.wall === 'n') { hinge = [sp.s, room.y1 - t]; tip = [sp.s, room.y1 - t - w]; a1 = 270; a2 = 360; }
    else if (op.wall === 's') { hinge = [sp.s, room.y0 + t]; tip = [sp.s, room.y0 + t + w]; a1 = 0; a2 = 90; }
    else if (op.wall === 'w') { hinge = [room.x0 + t, sp.s]; tip = [room.x0 + t + w, sp.s]; a1 = 0; a2 = 90; }
    else { hinge = [room.x1 - t, sp.s]; tip = [room.x1 - t - w, sp.s]; a1 = 90; a2 = 180; }
    out.push(ln(DOOR, hinge[0], hinge[1], tip[0], tip[1]));
    out.push({ t: 'arc', l: DOOR, cx: hinge[0], cy: hinge[1], r: w, a1: a1, a2: a2 });
  }

  function windowGeom(room, op, t, out) {
    var sp = op.span;
    if (op.wall === 'n' || op.wall === 's') {
      var yA = op.wall === 'n' ? room.y1 - t / 3 : room.y0 + t / 3;
      var yB = op.wall === 'n' ? room.y1 - 2 * t / 3 : room.y0 + 2 * t / 3;
      out.push(ln(WIN, sp.s, yA, sp.e, yA));
      out.push(ln(WIN, sp.s, yB, sp.e, yB));
    } else {
      var xA = op.wall === 'w' ? room.x0 + t / 3 : room.x1 - t / 3;
      var xB = op.wall === 'w' ? room.x0 + 2 * t / 3 : room.x1 - 2 * t / 3;
      out.push(ln(WIN, xA, sp.s, xA, sp.e));
      out.push(ln(WIN, xB, sp.s, xB, sp.e));
    }
  }

  function overlap(a, b, gap) {
    return !(a.x2 + gap <= b.x1 || b.x2 + gap <= a.x1 || a.y2 + gap <= b.y1 || b.y2 + gap <= a.y1);
  }

  function furniture(room, out, skipped) {
    var placed = [];
    var ix0 = room.x0 + room.t, iy0 = room.y0 + room.t,
        ix1 = room.x1 - room.t, iy1 = room.y1 - room.t;
    var iw = ix1 - ix0, ih = iy1 - iy0;

    function add(item, x1, y1, w, h) {
      var c = { x1: x1, y1: y1, x2: x1 + w, y2: y1 + h, item: item };
      if (c.x1 < ix0 - 0.5 || c.x2 > ix1 + 0.5 || c.y1 < iy0 - 0.5 || c.y2 > iy1 + 0.5) {
        skipped.push(item + ' (مش داخل في الأوضة)');
        return null;
      }
      for (var i = 0; i < placed.length; i++) {
        if (overlap(c, placed[i], 100)) { skipped.push(item + ' (متعارض مع ' + placed[i].item + ')'); return null; }
      }
      placed.push(c);
      return c;
    }

    /* bed 1.60 x 2.00, head against the south wall, centred */
    var bed = add('سرير 1.6×2.0', ix0 + Math.max(0, (iw - 1600) / 2), iy0, 1600, 2000);
    if (bed) {
      rect(FURN, bed.x1, bed.y1, bed.x2, bed.y2, out);
      rect(FURN, bed.x1 + 60, bed.y1 + 80, bed.x2 - 60, bed.y1 + 480, out);      /* pillow */
      out.push(ln(FURN, bed.x1 + 60, bed.y1 + 900, bed.x2 - 60, bed.y1 + 900));  /* blanket */
    }

    /* wardrobe 2.00 x 0.60: north wall first, then the east wall */
    var wr = add('دولاب 2.0×0.6 (شمال)', ix1 - 2000, iy1 - 600, 2000, 600);
    var vert = false;
    if (!wr) {
      wr = add('دولاب 0.6×2.0 (شرق)', ix1 - 600, iy1 - 2000, 600, 2000);
      vert = !!wr;
    }
    if (wr) {
      rect(FURN, wr.x1, wr.y1, wr.x2, wr.y2, out);
      if (vert) {
        out.push(ln(FURN, wr.x1, wr.y1 + 2000 / 3, wr.x2, wr.y1 + 2000 / 3));
        out.push(ln(FURN, wr.x1, wr.y1 + 4000 / 3, wr.x2, wr.y1 + 4000 / 3));
        out.push(ln(FURN, wr.x1 + 100, wr.y1, wr.x1 + 100, wr.y2));
      } else {
        out.push(ln(FURN, wr.x1 + 2000 / 3, wr.y1, wr.x1 + 2000 / 3, wr.y2));
        out.push(ln(FURN, wr.x1 + 4000 / 3, wr.y1, wr.x1 + 4000 / 3, wr.y2));
        out.push(ln(FURN, wr.x1, wr.y1 + 100, wr.x2, wr.y1 + 100));
      }
    }

    /* two nightstands beside the bed head */
    if (bed) {
      [bed.x1 - 550, bed.x2 + 100].forEach(function (nx) {
        var ns = add('كومودينو', nx, iy0, 450, 450);
        if (ns) {
          rect(FURN, ns.x1, ns.y1, ns.x2, ns.y2, out);
          out.push(ln(FURN, ns.x1, ns.y1 + 225, ns.x2, ns.y1 + 225));
        }
      });
    }
    return placed;
  }

  function dimH(x1, x2, yBase, yDim, txt, out) {
    out.push(ln(DIM, x1, yBase, x1, yDim + 150));
    out.push(ln(DIM, x2, yBase, x2, yDim + 150));
    out.push(ln(DIM, x1, yDim, x2, yDim));
    out.push(ln(DIM, x1 - 80, yDim - 80, x1 + 80, yDim + 80));
    out.push(ln(DIM, x2 - 80, yDim - 80, x2 + 80, yDim + 80));
    out.push({ t: 'text', l: DIM, x: (x1 + x2) / 2, y: yDim + 150, h: DIM_TEXT_H, s: txt, rot: 0, align: 'center' });
  }

  function dimV(y1, y2, xBase, xDim, txt, out) {
    out.push(ln(DIM, xBase, y1, xDim - 150, y1));
    out.push(ln(DIM, xBase, y2, xDim - 150, y2));
    out.push(ln(DIM, xDim, y1, xDim, y2));
    out.push(ln(DIM, xDim - 80, y1 - 80, xDim + 80, y1 + 80));
    out.push(ln(DIM, xDim - 80, y2 - 80, xDim + 80, y2 + 80));
    out.push({ t: 'text', l: DIM, x: xDim - 150, y: (y1 + y2) / 2, h: DIM_TEXT_H, s: txt, rot: 90, align: 'center' });
  }

  function m2(v) { return (v / 1000).toFixed(2); }

  /* ---------- build ---------- */

  function build(text, opts) {
    opts = opts || {};
    var t = (opts.thickness && opts.thickness > 0 ? opts.thickness : 0.20) * 1000;
    var wantArabic = opts.arabic !== false;
    var project = (opts.project || 'بلان أوض').trim();
    var forcedScale = opts.scale || 0;

    var cmds = parse(text);
    var rooms = [], warnings = [], errors = [], scaleSet = false;
    var sheetOn = false, thickSet = false;

    cmds.forEach(function (c) {
      if (c.error) { errors.push('سطر ' + c.line + ': ' + c.error); return; }
      if (c.kind === 'clear') { rooms = []; return; }
      if (c.kind === 'scale') { forcedScale = c.value; scaleSet = true; return; }
      if (c.kind === 'thick') {
        t = c.value * 1000; thickSet = true;
        if (rooms.length) { warnings.push('السمك اتغير بعد ما كتبت الأوض؛ بيتطبق على الرسم كله.'); }
        return;
      }
      if (c.kind === 'walls') {
        rooms.push({ w: c.w, d: c.d, name: c.name || '', openings: [], furn: false, dim: false });
        return;
      }
      if (c.kind === 'name') {
        if (!rooms.length) { errors.push('سطر ' + c.line + ': مفيش أوضة تاخد الاسم. اكتب حوايط الأول.'); return; }
        rooms[rooms.length - 1].name = c.value;
        return;
      }
      if (c.kind === 'door' || c.kind === 'window') {
        if (!rooms.length) { errors.push('سطر ' + c.line + ': مفيش حيطة. اكتب حوايط الأول.'); return; }
        rooms[rooms.length - 1].openings.push({ kind: c.kind, width: c.width, wall: c.wall, offset: c.offset });
        return;
      }
      if (c.kind === 'furn') {
        if (!rooms.length) { errors.push('سطر ' + c.line + ': مفيش أوضة للفرش.'); return; }
        rooms[rooms.length - 1].furn = true;
        return;
      }
      if (c.kind === 'dim') {
        if (!rooms.length) { errors.push('سطر ' + c.line + ': مفيش أوضة للأبعاد.'); return; }
        if (c.all) { rooms.forEach(function (r) { r.dim = true; }); }
        else { rooms[rooms.length - 1].dim = true; }
        return;
      }
      if (c.kind === 'sheet') { sheetOn = true; return; }
    });

    if (!rooms.length) {
      return { ok: false, errors: errors.concat(['مفيش ولا أوضة. اكتب أول سطر: حوايط 4 في 3.5']), warnings: warnings, entities: [], rooms: [], meta: {} };
    }

    /* every room must fit its walls */
    rooms.forEach(function (r, i) {
      r.index = i;
      r.t = t;
      if (r.w * 1000 <= 2 * t + 600 || r.d * 1000 <= 2 * t + 600) {
        errors.push('الأوضة ' + (i + 1) + ' صغيرة أوي على سمك الحيطة ' + (t / 10) + ' سم');
      }
      if (!r.name) { r.name = 'أوضة ' + (i + 1); }
    });
    if (errors.length) {
      return { ok: false, errors: errors, warnings: warnings, entities: [], rooms: rooms, meta: {} };
    }

    /* place rooms side by side */
    var xcur = 0;
    rooms.forEach(function (r) {
      r.x0 = xcur; r.x1 = xcur + r.w * 1000; r.y0 = 0; r.y1 = r.d * 1000;
      xcur = r.x1;
    });

    var ents = [], skipped = [];

    rooms.forEach(function (r) {
      var nOps = [], sOps = [], eOps = [], wOps = [];
      r.openings.forEach(function (op) {
        op.span = openingSpan(r, op, t);
        if (op.span.moved) {
          warnings.push('الأوضة ' + (r.index + 1) + ': ' + (op.kind === 'door' ? 'الباب' : 'الشباك') + ' اتزح مكانه جوه الحيطة عشان كان خارج الحدود');
        }
        var sp = { s: op.span.s, e: op.span.e };
        if (op.wall === 'n') { nOps.push(sp); }
        else if (op.wall === 's') { sOps.push(sp); }
        else if (op.wall === 'w') { wOps.push(sp); }
        else { eOps.push(sp); }
      });

      hBand(r.x0, r.x1, r.y1 - t, r.y1, nOps, ents);
      hBand(r.x0, r.x1, r.y0, r.y0 + t, sOps, ents);
      vBand(r.y0 + t, r.y1 - t, r.x0, r.x0 + t, wOps, ents);
      vBand(r.y0 + t, r.y1 - t, r.x1 - t, r.x1, eOps, ents);

      r.openings.forEach(function (op) {
        if (op.kind === 'door') { doorGeom(r, op, t, ents); }
        else { windowGeom(r, op, t, ents); }
      });

      if (r.furn) { furniture(r, ents, skipped); }

      if (r.dim) {
        dimH(r.x0, r.x1, r.y0, r.y0 - 900, m2(r.w * 1000), ents);
        dimV(r.y0, r.y1, r.x0, r.x0 - 900, m2(r.d * 1000), ents);
      }

      var label = wantArabic ? r.name : 'ROOM ' + (r.index + 1);
      var cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
      ents.push({ t: 'text', l: TEXT, x: cx, y: cy + 250, h: ROOM_TEXT_H, s: label, rot: 0, align: 'center' });
      ents.push({ t: 'text', l: TEXT, x: cx, y: cy - 350, h: AREA_TEXT_H, s: (r.w * r.d).toFixed(2) + ' m2', rot: 0, align: 'center' });
    });

    if (skipped.length) { warnings = warnings.concat(skipped.map(function (s) { return 'الفرش: ' + s; })); }

    /* bounding box of the drawing so far */
    var bb = bbox(ents);

    /* sheets */
    var usedScale = 0, sheets = 0;
    if (sheetOn) {
      usedScale = forcedScale || pickScale(bb);
      if (forcedScale && !fits(bb, forcedScale)) {
        warnings.push('المقياس 1:' + forcedScale + ' ضيّق على الرسم. المقاس الأنسب 1:' + pickScale(bb));
      }
      drawSheet(bb, usedScale, project, wantArabic, rooms, ents);
      sheets = 1;
    }

    var stats = {
      rooms: rooms.length,
      doors: rooms.reduce(function (n, r) { return n + r.openings.filter(function (o) { return o.kind === 'door'; }).length; }, 0),
      windows: rooms.reduce(function (n, r) { return n + r.openings.filter(function (o) { return o.kind === 'window'; }).length; }, 0),
      entities: ents.length,
      scale: usedScale,
      sheet: sheets
    };

    return {
      ok: true,
      errors: errors,
      warnings: warnings,
      entities: ents,
      rooms: rooms,
      bbox: bbox(ents),
      meta: {
        stats: stats,
        thickness: t,
        arabic: wantArabic,
        project: project,
        scale: usedScale,
        scaleForced: scaleSet,
        date: (opts.date || todayISO())
      }
    };
  }

  function todayISO() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function bbox(ents) {
    var x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    ents.forEach(function (e) {
      var pts = [];
      if (e.t === 'line') { pts = [[e.x1, e.y1], [e.x2, e.y2]]; }
      else if (e.t === 'arc') { pts = [[e.cx - e.r, e.cy - e.r], [e.cx + e.r, e.cy + e.r]]; }
      else if (e.t === 'text') {
        var w = (e.s || '').length * e.h * 0.6;
        pts = [[e.x - w / 2, e.y - e.h], [e.x + w / 2, e.y + e.h]];
      }
      pts.forEach(function (p) {
        if (p[0] < x1) { x1 = p[0]; }
        if (p[1] < y1) { y1 = p[1]; }
        if (p[0] > x2) { x2 = p[0]; }
        if (p[1] > y2) { y2 = p[1]; }
      });
    });
    if (!isFinite(x1)) { return { x1: 0, y1: 0, x2: 0, y2: 0 }; }
    return { x1: x1, y1: y1, x2: x2, y2: y2 };
  }

  function fits(bb, s) {
    var W = 420 * s, H = 297 * s;
    var w = bb.x2 - bb.x1, h = bb.y2 - bb.y1;
    return w <= W - 60 * s && h <= H - 130 * s;
  }

  function pickScale(bb) {
    var list = [20, 25, 50, 100, 200, 500];
    for (var i = 0; i < list.length; i++) { if (fits(bb, list[i])) { return list[i]; } }
    return 500;
  }

  function drawSheet(bb, s, project, wantArabic, rooms, out) {
    var W = 420 * s, H = 297 * s;
    var cx = (bb.x1 + bb.x2) / 2, cy = (bb.y1 + bb.y2) / 2;
    var fx1 = cx - W / 2, fy1 = cy - H / 2, fx2 = fx1 + W, fy2 = fy1 + H;

    rect(SHEET, fx1, fy1, fx2, fy2, out);
    rect(SHEET, fx1 + 10 * s, fy1 + 10 * s, fx2 - 10 * s, fy2 - 10 * s, out);

    var cw = 180 * s, ch = 40 * s;
    var ax = fx2 - 10 * s - cw, ay = fy1 + 10 * s;
    rect(SHEET, ax, ay, ax + cw, ay + ch, out);
    out.push(ln(SHEET, ax, ay + ch / 2, ax + cw, ay + ch / 2));
    out.push(ln(SHEET, ax, ay + ch / 4, ax + cw, ay + ch / 4));
    out.push(ln(SHEET, ax, ay + (3 * ch) / 4, ax + cw, ay + (3 * ch) / 4));
    out.push(ln(SHEET, ax + cw * 0.62, ay, ax + cw * 0.62, ay + ch));

    var h1 = SHEET_TEXT_H * s, h2 = SHEET_SMALL_H * s;
    var right = ax + cw * 0.81, midY = [ay + ch * 0.875, ay + ch * 0.625, ay + ch * 0.375, ay + ch * 0.125];

    function txt(x, y, h, str, rot) {
      out.push({ t: 'text', l: SHEET, x: x, y: y, h: h, s: str, rot: rot || 0, align: 'center' });
    }

    txt(ax + cw * 0.31, midY[0], h1, wantArabic ? 'مشروع: ' + project : 'PROJECT: ' + project);
    txt(right, midY[0], h2, 'A3');
    txt(ax + cw * 0.31, midY[1], h2, wantArabic ? 'مسقط أفقي — بلان أوض' : 'FLOOR PLAN');
    txt(right, midY[1], h2, '1:' + s);
    txt(ax + cw * 0.31, midY[2], h2, wantArabic ? 'عدد الأوض: ' + rooms.length : 'ROOMS: ' + rooms.length);
    txt(right, midY[2], h2, todayISO());
    txt(ax + cw * 0.31, midY[3], h2, wantArabic ? 'الرسام: م/إسلام عبدالغني' : 'DRAWN BY: Islam Abdelghany');
    txt(right, midY[3], h2, wantArabic ? 'لوحة 1 من 1' : 'SHEET 1/1');

    /* scale bar */
    var bx = fx1 + 20 * s, by = fy1 + 18 * s, unit = 1000;
    out.push(ln(SHEET, bx, by, bx + 5 * unit, by));
    for (var i = 0; i <= 5; i++) {
      out.push(ln(SHEET, bx + i * unit, by - 6 * s, bx + i * unit, by + 6 * s));
    }
    txt(bx + 2.5 * unit, by + 12 * s, h2, wantArabic ? 'مقياس الرسم 1:' + s : 'SCALE 1:' + s);
  }

  /* ---------- AutoLISP output ---------- */

  function esc(str) {
    /* ASCII-only: every non-ASCII char becomes an AutoLISP \U+XXXX escape */
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 128) {
        if (str[i] === '\\') { out += '\\\\'; }
        else if (str[i] === '"') { out += '\\"'; }
        else { out += str[i]; }
      } else {
        out += '\\U+' + ('000' + c.toString(16).toUpperCase()).slice(-4);
      }
    }
    return out;
  }

  function f(n) {
    if (!isFinite(n)) { n = 0; }
    return (Math.round(n * 1000) / 1000).toFixed(3);
  }

  function emit(model) {
    if (!model || !model.ok) { return null; }
    var L = [];
    var st = model.meta.stats;

    L.push(';;; ==========================================================');
    L.push(';;;  ARB - Arabic command floor plan for AutoCAD');
    L.push(';;;  Generated by the Arabic CAD commands page');
    L.push(';;;  Date: ' + model.meta.date + '   Rooms: ' + st.rooms + '   Entities: ' + st.entities);
    L.push(';;;  How to run: APPLOAD this file (or drag it into AutoCAD),');
    L.push(';;;  then type ARB at the command line.  Units: millimetres.');
    L.push(';;;  Layers: 01-wall 02-door 03-window 04-furniture 05-text');
    L.push(';;;          06-dimension (green) 07-sheet');
    L.push(';;; ==========================================================');
    L.push('(setq *ARB-STYLE* (getvar "TEXTSTYLE"))');
    L.push('');
    L.push('(defun arb:lyr (nm cl)');
    L.push('  (if (not (tblsearch "LAYER" nm))');
    L.push('    (entmake (list (list (quote 0) "LAYER") (cons 2 nm) (list (quote 70) 0)');
    L.push('                   (cons 62 cl) (cons 6 "Continuous")))');
    L.push('  )');
    L.push(')');
    L.push('');
    L.push('(defun arb:mkstyle ()');
    L.push('  (if (not (tblsearch "STYLE" "AR-TXT"))');
    L.push('    (entmake (list (list (quote 0) "STYLE") (cons 2 "AR-TXT") (list (quote 70) 0)');
    L.push('                   (list (quote 40) 0.0) (list (quote 41) 1.0) (list (quote 50) 0.0)');
    L.push('                   (list (quote 71) 0) (list (quote 42) 2.5) (cons 3 "arial.ttf") (list (quote 4) "")))');
    L.push('  )');
    L.push('  (if (tblsearch "STYLE" "AR-TXT")');
    L.push('    (setq *ARB-STYLE* "AR-TXT")');
    L.push('    (setq *ARB-STYLE* (getvar "TEXTSTYLE"))');
    L.push('  )');
    L.push(')');
    L.push('');
    L.push('(defun arb:line (ly x1 y1 x2 y2)');
    L.push('  (entmake (list (list (quote 0) "LINE") (cons 8 ly)');
    L.push('                 (cons 10 (list x1 y1 0.0)) (cons 11 (list x2 y2 0.0))))');
    L.push(')');
    L.push('');
    L.push('(defun arb:arc (ly cx cy r a1 a2)');
    L.push('  (entmake (list (list (quote 0) "ARC") (cons 8 ly) (cons 10 (list cx cy 0.0))');
    L.push('                 (cons 40 r) (cons 50 a1) (cons 51 a2)))');
    L.push(')');
    L.push('');
    L.push('(defun arb:txt (ly x y h s rot)');
    L.push('  (entmake (list (list (quote 0) "TEXT") (cons 8 ly) (cons 10 (list x y 0.0))');
    L.push('                 (cons 40 h) (cons 1 s) (cons 7 *ARB-STYLE*) (cons 50 rot)');
    L.push('                 (list (quote 72) 1) (list (quote 73) 2) (cons 11 (list x y 0.0))))');
    L.push(')');
    L.push('');
    L.push('(defun c:ARB (/ *error* o-os o-cm o-cl)');
    L.push('  (setq o-os (getvar "OSMODE") o-cm (getvar "CMDECHO") o-cl (getvar "CLAYER"))');
    L.push('  (defun *error* (msg)');
    L.push('    (setvar "OSMODE" o-os) (setvar "CMDECHO" o-cm) (setvar "CLAYER" o-cl)');
    L.push('    (princ (strcat "\\nARB stopped: " msg)) (princ)');
    L.push('  )');
    L.push('  (setvar "CMDECHO" 0) (setvar "OSMODE" 0)');
    L.push('  (arb:mkstyle)');
    LAYERS.forEach(function (l) { L.push('  (arb:lyr "' + l.name + '" ' + l.color + ')'); });

    /* entity calls */
    var cur = null;
    model.entities.forEach(function (e) {
      if (e.l !== cur) { cur = e.l; L.push('  (setvar "CLAYER" "' + cur + '")'); }
      if (e.t === 'line') {
        L.push('  (arb:line "' + e.l + '" ' + f(e.x1) + ' ' + f(e.y1) + ' ' + f(e.x2) + ' ' + f(e.y2) + ')');
      } else if (e.t === 'arc') {
        L.push('  (arb:arc "' + e.l + '" ' + f(e.cx) + ' ' + f(e.cy) + ' ' + f(e.r) + ' ' + f(e.a1) + ' ' + f(e.a2) + ')');
      } else if (e.t === 'text') {
        L.push('  (arb:txt "' + e.l + '" ' + f(e.x) + ' ' + f(e.y) + ' ' + f(e.h) + ' "' + esc(e.s) + '" ' + f(e.rot || 0) + ')');
      }
    });

    L.push('  (setvar "CLAYER" o-cl)');
    L.push('  (setvar "OSMODE" o-os)');
    L.push('  (setvar "CMDECHO" o-cm)');
    L.push('  (command "_.ZOOM" "_E")');
    L.push('  (princ (strcat "\\nARB done: ' + st.entities + ' objects on layers 01-wall .. 07-sheet."))');
    L.push('  (princ)');
    L.push(')');
    L.push('');
    L.push('(princ "\\nARB loaded. Type ARB to draw the plan.")');
    L.push('(princ)');
    L.push('');
    return L.join('\r\n') + '\r\n';
  }

  return {
    LAYERS: LAYERS,
    normalize: normalize,
    parse: parse,
    build: build,
    emit: emit,
    bbox: bbox,
    esc: esc,
    todayISO: todayISO
  };
});
