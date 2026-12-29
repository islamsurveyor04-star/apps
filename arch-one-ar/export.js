/* export.js — DXF حقيقي (جدران بسمك + محاور + أبعاد) و PDF فيكتوري */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ArchExport = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function f3(v) { return (Math.round(v * 1000) / 1000).toFixed(3); }
  function f2(v) { return (Math.round(v * 100) / 100).toFixed(2); }

  var ARFORMS = {"ء": [65152, null, null, null], "آ": [65153, 65154, null, null], "أ": [65155, 65156, null, null], "ؤ": [65157, 65158, null, null], "إ": [65159, 65160, null, null], "ئ": [65161, 65162, 65163, 65164], "ا": [65165, 65166, null, null], "ب": [65167, 65168, 65169, 65170], "ة": [65171, 65172, null, null], "ت": [65173, 65174, 65175, 65176], "ث": [65177, 65178, 65179, 65180], "ج": [65181, 65182, 65183, 65184], "ح": [65185, 65186, 65187, 65188], "خ": [65189, 65190, 65191, 65192], "د": [65193, 65194, null, null], "ذ": [65195, 65196, null, null], "ر": [65197, 65198, null, null], "ز": [65199, 65200, null, null], "س": [65201, 65202, 65203, 65204], "ش": [65205, 65206, 65207, 65208], "ص": [65209, 65210, 65211, 65212], "ض": [65213, 65214, 65215, 65216], "ط": [65217, 65218, 65219, 65220], "ظ": [65221, 65222, 65223, 65224], "ع": [65225, 65226, 65227, 65228], "غ": [65229, 65230, 65231, 65232], "ف": [65233, 65234, 65235, 65236], "ق": [65237, 65238, 65239, 65240], "ك": [65241, 65242, 65243, 65244], "ل": [65245, 65246, 65247, 65248], "م": [65249, 65250, 65251, 65252], "ن": [65253, 65254, 65255, 65256], "ه": [65257, 65258, 65259, 65260], "و": [65261, 65262, null, null], "ى": [65263, 65264, null, null], "ي": [65265, 65266, 65267, 65268], "ٱ": [64336, 64337, null, null], "ٻ": [64338, 64339, 64340, 64341], "پ": [64342, 64343, 64344, 64345], "ڀ": [64346, 64347, 64348, 64349], "ٺ": [64350, 64351, 64352, 64353], "ٿ": [64354, 64355, 64356, 64357], "ٹ": [64358, 64359, 64360, 64361], "ڤ": [64362, 64363, 64364, 64365], "ڦ": [64366, 64367, 64368, 64369], "ڄ": [64370, 64371, 64372, 64373], "ڃ": [64374, 64375, 64376, 64377], "چ": [64378, 64379, 64380, 64381], "ڇ": [64382, 64383, 64384, 64385], "ڍ": [64386, 64387, null, null], "ڌ": [64388, 64389, null, null], "ڎ": [64390, 64391, null, null], "ڈ": [64392, 64393, null, null], "ژ": [64394, 64395, null, null], "ڑ": [64396, 64397, null, null], "ک": [64398, 64399, 64400, 64401], "گ": [64402, 64403, 64404, 64405], "ڳ": [64406, 64407, 64408, 64409], "ڱ": [64410, 64411, 64412, 64413], "ں": [64414, 64415, null, null], "ڻ": [64416, 64417, 64418, 64419], "ۀ": [64420, 64421, null, null], "ہ": [64422, 64423, 64424, 64425], "ھ": [64426, 64427, 64428, 64429], "ے": [64430, 64431, null, null], "ۓ": [64432, 64433, null, null], "ڭ": [64467, 64468, 64469, 64470], "ۇ": [64471, 64472, null, null], "ۆ": [64473, 64474, null, null], "ۈ": [64475, 64476, null, null], "ٷ": [64477, null, null, null], "ۋ": [64478, 64479, null, null], "ۅ": [64480, 64481, null, null], "ۉ": [64482, 64483, null, null], "ې": [64484, 64485, 64486, 64487], "ی": [64508, 64509, 64510, 64511]};

  var SHORT = {
    reception: 'RECEPTION', living: 'LIVING', master: 'MASTER BED', bedroom: 'BEDROOM',
    bath: 'BATH', masterBath: 'M.BATH', guestWC: 'G.WC', kitchen: 'KITCHEN',
    entrance: 'ENTRY', corridor: 'HALL', stair: 'STAIR', lightwell: 'SHAFT',
    laundry: 'LAUNDRY', store: 'STORE', shop: 'SHOP', parking: 'PARKING', terrace: 'YARD',
    elevator: 'LIFT'
  };

  /* ===== عربي داخل DXF: تشكيل الحروف (Presentation Forms) + ترتيب بصري ===== */
  var ARFORMS = {"ء":[65152,null,null,null],"آ":[65153,65154,null,null],"أ":[65155,65156,null,null],"ؤ":[65157,65158,null,null],"إ":[65159,65160,null,null],"ئ":[65161,65162,65163,65164],"ا":[65165,65166,null,null],"ب":[65167,65168,65169,65170],"ة":[65171,65172,null,null],"ت":[65173,65174,65175,65176],"ث":[65177,65178,65179,65180],"ج":[65181,65182,65183,65184],"ح":[65185,65186,65187,65188],"خ":[65189,65190,65191,65192],"د":[65193,65194,null,null],"ذ":[65195,65196,null,null],"ر":[65197,65198,null,null],"ز":[65199,65200,null,null],"س":[65201,65202,65203,65204],"ش":[65205,65206,65207,65208],"ص":[65209,65210,65211,65212],"ض":[65213,65214,65215,65216],"ط":[65217,65218,65219,65220],"ظ":[65221,65222,65223,65224],"ع":[65225,65226,65227,65228],"غ":[65229,65230,65231,65232],"ف":[65233,65234,65235,65236],"ق":[65237,65238,65239,65240],"ك":[65241,65242,65243,65244],"ل":[65245,65246,65247,65248],"م":[65249,65250,65251,65252],"ن":[65253,65254,65255,65256],"ه":[65257,65258,65259,65260],"و":[65261,65262,null,null],"ى":[65263,65264,null,null],"ي":[65265,65266,65267,65268],"ٱ":[64336,64337,null,null],"پ":[64342,64343,64344,64345],"چ":[64378,64379,64380,64381],"ژ":[64394,64395,null,null],"ک":[64398,64399,64400,64401],"گ":[64402,64403,64404,64405],"ی":[64508,64509,64510,64511]};
  var ARLIG = {"ا":[65275,65276],"أ":[65271,65272],"إ":[65273,65274],"آ":[65269,65270]};
  var ARMARK = "\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0653\u0654\u0655\u0670";

  function arShape(str) {
    var s = String(str || ''), out = [], i, ch, f, p, prev, joinsBack, n, nx, joinsFwd, idx;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      f = ARFORMS[ch];
      if (!f) { out.push(ch); continue; }
      p = i - 1; while (p >= 0 && ARMARK.indexOf(s.charAt(p)) >= 0) p--;
      prev = p >= 0 ? s.charAt(p) : '';
      joinsBack = !!(ARFORMS[prev] && ARFORMS[prev][2] != null && f[1] != null);
      if (ch === 'ل') {
        n = i + 1; while (n < s.length && ARMARK.indexOf(s.charAt(n)) >= 0) n++;
        nx = s.charAt(n);
        if (ARLIG[nx]) { out.push(String.fromCharCode(ARLIG[nx][joinsBack ? 1 : 0])); i = n; continue; }
      }
      n = i + 1; while (n < s.length && ARMARK.indexOf(s.charAt(n)) >= 0) n++;
      nx = n < s.length ? s.charAt(n) : '';
      joinsFwd = !!(ARFORMS[nx] && ARFORMS[nx][1] != null && f[2] != null);
      idx = (joinsBack && joinsFwd) ? 3 : (joinsBack ? 1 : (joinsFwd ? 2 : 0));
      if (f[idx] == null) idx = 0;
      out.push(String.fromCharCode(f[idx]));
    }
    return out;
  }

  function arVisual(str) {
    var chars = arShape(str), runs = [], cur = null;
    function cls(c) {
      var k = c.charCodeAt(0);
      if (k >= 0x0660 && k <= 0x0669) return 'N';
      if (k >= 0x30 && k <= 0x39) return 'N';
      if ((k >= 0x41 && k <= 0x5A) || (k >= 0x61 && k <= 0x7A)) return 'L';
      if ((k >= 0xFB50 && k <= 0xFEFF) || (k >= 0x0600 && k <= 0x06FF)) return 'R';
      return 'X';
    }
    chars.forEach(function (c) {
      var t = cls(c);
      if (t === 'X') { cur = null; if (!cur) { cur = { k: 'X', c: [] }; runs.push(cur); } cur.c.push(c); return; }
      if (!cur || cur.k !== t) { cur = { k: t, c: [] }; runs.push(cur); }
      cur.c.push(c);
    });
    var res = '';
    for (var i = runs.length - 1; i >= 0; i--) {
      var r = runs[i];
      res += (r.k === 'R') ? r.c.slice().reverse().join('') : r.c.join('');
    }
    return res;
  }

  function arEsc(t) {
    var o = '';
    for (var i = 0; i < t.length; i++) {
      var c = t.charCodeAt(i);
      o += (c < 128) ? t.charAt(i) : ('\\U+' + ('0000' + c.toString(16).toUpperCase()).slice(-4));
    }
    return o;
  }

  function textAr(layer, x, y, h, txt) {
    var t = arEsc(arVisual(txt));
    return '0\nTEXT\n8\n' + layer + '\n7\nAR\n10\n' + f3(x) + '\n20\n' + f3(y) + '\n30\n0.0\n40\n' + f2(h) +
      '\n1\n' + t + '\n50\n0\n72\n1\n11\n' + f3(x) + '\n21\n' + f3(y) + '\n31\n0.0\n';
  }
  function textArRaw(layer, x, y, h, txt) {
    var t = arEsc(String(txt).replace(/[\r\n]/g, ' '));
    return '0\nTEXT\n8\n' + layer + '\n7\nAR\n10\n' + f3(x) + '\n20\n' + f3(y) + '\n30\n0.0\n40\n' + f2(h) +
      '\n1\n' + t + '\n50\n0\n72\n1\n11\n' + f3(x) + '\n21\n' + f3(y) + '\n31\n0.0\n';
  }

  var LAYERS = [
    { name: 'PLOT', color: 8 }, { name: 'SETBACK', color: 9 }, { name: 'WALL_EXT', color: 7 },
    { name: 'WALL_INT', color: 7 }, { name: 'AXIS', color: 1 }, { name: 'DOORS', color: 3 },
    { name: 'WINDOWS', color: 5 }, { name: 'TEXT', color: 2 }, { name: 'TEXT_AR', color: 2 }, { name: 'TEXT_AR_ALT', color: 8, frozen: true }, { name: 'DIM', color: 4 },
    { name: 'STAIR', color: 6 }, { name: 'SHAFT', color: 30 }, { name: 'YARD', color: 92 }
  ];

  function line(layer, x1, y1, x2, y2) {
    return '0\nLINE\n8\n' + layer + '\n10\n' + f3(x1) + '\n20\n' + f3(y1) + '\n30\n0.0\n11\n' + f3(x2) + '\n21\n' + f3(y2) + '\n31\n0.0\n';
  }
  function text(layer, x, y, h, txt, rot) {
    var t = String(txt).replace(/[\r\n]/g, ' ');
    return '0\nTEXT\n8\n' + layer + '\n10\n' + f3(x) + '\n20\n' + f3(y) + '\n30\n0.0\n40\n' + f2(h) +
      '\n1\n' + t + '\n50\n' + (rot || 0) + '\n72\n1\n11\n' + f3(x) + '\n21\n' + f3(y) + '\n31\n0.0\n';
  }
  function uEsc(t) {
    var out = '';
    for (var i = 0; i < t.length; i++) {
      var c = t.charCodeAt(i);
      out += (c < 128) ? t.charAt(i) : '\\U+' + ('0000' + c.toString(16).toUpperCase()).slice(-4);
    }
    return out;
  }
  function mtext(layer, x, y, h, txt, width) {
    return '0\nMTEXT\n8\n' + layer + '\n10\n' + f3(x) + '\n20\n' + f3(y) + '\n30\n0.0\n40\n' + f2(h) +
      '\n41\n' + f2(width || 2.5) + '\n71\n1\n72\n1\n1\n' + uEsc(txt) + '\n';
  }
  function circle(layer, x, y, r) {
    return '0\nCIRCLE\n8\n' + layer + '\n10\n' + f3(x) + '\n20\n' + f3(y) + '\n30\n0.0\n40\n' + f3(r) + '\n';
  }
  function arc(layer, x, y, r, a1, a2) {
    return '0\nARC\n8\n' + layer + '\n10\n' + f3(x) + '\n20\n' + f3(y) + '\n30\n0.0\n40\n' + f3(r) + '\n50\n' + a1 + '\n51\n' + a2 + '\n';
  }

  /* جدار بسمك: مستطيل حول خط المحور */
  function wallRect(layer, x1, y1, x2, y2, t) {
    var h = t / 2;
    if (Math.abs(y2 - y1) < 1e-9) { // أفقي
      return line(layer, x1, y1 - h, x2, y1 - h) + line(layer, x1, y1 + h, x2, y1 + h);
    }
    return line(layer, x1 - h, y1, x1 - h, y2) + line(layer, x1 + h, y1, x1 + h, y2);
  }

  function toDXF(proposal, opts) {
    var g = proposal.geom, rooms = proposal.rooms || [];
    var tExt = (opts && opts.wallExt) || 0.25, tInt = (opts && opts.wallInt) || 0.12;
    var s = '';
    s += '0\nSECTION\n2\nHEADER\n';
    s += '9\n$ACADVER\n1\nAC1015\n9\n$INSUNITS\n70\n6\n9\n$MEASUREMENT\n70\n1\n9\n$DWGCODEPAGE\n3\nANSI_1256\n';
    s += '9\n$EXTMIN\n10\n-2.5\n20\n-2.5\n30\n0.0\n';
    s += '9\n$EXTMAX\n10\n' + f3(g.W + 2.5) + '\n20\n' + f3(g.D + 2.5) + '\n30\n0.0\n';
    s += '0\nENDSEC\n';
    s += '0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLTYPE\n70\n2\n';
    s += '0\nLTYPE\n2\nCONTINUOUS\n70\n0\n3\nSolid line\n72\n65\n73\n0\n40\n0.0\n';
    s += '0\nLTYPE\n2\nDASHED\n70\n0\n3\nDashed\n72\n65\n73\n2\n40\n0.75\n49\n0.5\n49\n-0.25\n';
    s += '0\nENDTAB\n0\nTABLE\n2\nLAYER\n70\n' + LAYERS.length + '\n';
    LAYERS.forEach(function (l) { s += '0\nLAYER\n2\n' + l.name + '\n70\n' + (l.frozen ? 1 : 0) + '\n62\n' + l.color + '\n6\n' + (l.name === 'SETBACK' ? 'DASHED' : 'CONTINUOUS') + '\n'; });
    s += '0\nENDTAB\n';
    s += '0\nTABLE\n2\nSTYLE\n70\n1\n';
    s += '0\nSTYLE\n2\nAR\n70\n0\n40\n0.0\n41\n1.0\n50\n0.0\n71\n0\n42\n0.2\n3\ntahoma.ttf\n4\n\n';
    s += '0\nENDTAB\n0\nENDSEC\n';
    s += '0\nSECTION\n2\nENTITIES\n';

    // حدود الأرض + الارتدادات
    s += line('PLOT', 0, 0, g.W, 0) + line('PLOT', g.W, 0, g.W, g.D) + line('PLOT', g.W, g.D, 0, g.D) + line('PLOT', 0, g.D, 0, 0);
    s += line('SETBACK', g.x0, g.y0, g.x0 + g.bw, g.y0) + line('SETBACK', g.x0 + g.bw, g.y0, g.x0 + g.bw, g.y0 + g.bd) +
         line('SETBACK', g.x0 + g.bw, g.y0 + g.bd, g.x0, g.y0 + g.bd) + line('SETBACK', g.x0, g.y0 + g.bd, g.x0, g.y0);

    // محاور إنشائية: كل حدود الغرف
    var xs = {}, ys = {};
    rooms.forEach(function (r) {
      if (r.type === 'terrace') return;
      xs[Math.round(r.x * 100)] = r.x; xs[Math.round((r.x + r.w) * 100)] = r.x + r.w;
      ys[Math.round(r.y * 100)] = r.y; ys[Math.round((r.y + r.d) * 100)] = r.y + r.d;
    });
    var xArr = Object.keys(xs).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return xs[k]; });
    var yArr = Object.keys(ys).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return ys[k]; });
    xArr.forEach(function (x, i) {
      s += line('AXIS', x, -1.2, x, g.D + 1.2);
      s += circle('AXIS', x, -1.6, 0.35);
      s += text('AXIS', x, -1.72, 0.28, String(i + 1), 0);
      s += circle('AXIS', x, g.D + 1.6, 0.35);
      s += text('AXIS', x, g.D + 1.48, 0.28, String(i + 1), 0);
    });
    yArr.forEach(function (y, i) {
      var letter = String.fromCharCode(65 + (i % 26));
      s += line('AXIS', -1.2, y, g.W + 1.2, y);
      s += circle('AXIS', -1.6, y, 0.35);
      s += text('AXIS', -1.6, y - 0.12, 0.28, letter, 0);
    });

    // الغرف: جدران بسمك
    rooms.forEach(function (r) {
      var layer = r.type === 'stair' ? 'STAIR' : (r.type === 'lightwell' ? 'SHAFT' : (r.type === 'terrace' ? 'YARD' : null));
      var x1 = r.x, y1 = r.y, x2 = r.x + r.w, y2 = r.y + r.d;
      if (layer) {
        s += line(layer, x1, y1, x2, y1) + line(layer, x2, y1, x2, y2) + line(layer, x2, y2, x1, y2) + line(layer, x1, y2, x1, y1);
      } else {
        var onBoundary = Math.abs(x1 - g.x0) < 0.01 || Math.abs(x2 - (g.x0 + g.bw)) < 0.01 || Math.abs(y1 - g.y0) < 0.01 || Math.abs(y2 - (g.y0 + g.bd)) < 0.01;
        var th = onBoundary ? tExt : tInt;
        s += wallRect('WALL_EXT', x1, y1, x2, y1, th) + wallRect('WALL_EXT', x2, y1, x2, y2, th) +
             wallRect('WALL_EXT', x1, y2, x2, y2, th) + wallRect('WALL_EXT', x1, y1, x1, y2, th);
      }
      var area = r.w * r.d;
      s += text('TEXT', r.x + r.w / 2, r.y + r.d / 2 + 0.16, 0.20, SHORT[r.type] || r.type, 0);
      var arName = r.name || (SHORT[r.type] || r.type);
      var arH = Math.min(0.20, Math.max(0.11, (r.w - 0.30) / (Math.max(1, arName.length) * 0.62)));
      s += textAr('TEXT_AR', r.x + r.w / 2, r.y + r.d / 2 + 0.50, arH, arName);
      s += textArRaw('TEXT_AR_ALT', r.x + r.w / 2, r.y + r.d / 2 + 0.50, arH, arName);
      s += text('TEXT', r.x + r.w / 2, r.y + r.d / 2 - 0.22, 0.16, f2(area) + ' m2', 0);
      s += text('DIM', r.x + r.w / 2, r.y + r.d / 2 - 0.55, 0.13, f2(r.w) + ' x ' + f2(r.d), 0);
      if (r.type === 'stair') {
        for (var i = 1; i <= 9; i++) {
          var yy = r.y + (r.d / 10) * i;
          s += line('STAIR', r.x + 0.08, yy, r.x + r.w - 0.08, yy);
        }
      }
    });

    (proposal.doors || []).forEach(function (d) {
      s += line('DOORS', d.x1, d.y1, d.x2, d.y2);
      if (d.axis === 'h') s += arc('DOORS', d.x1, d.y1, d.width, 0, 90);
      else s += arc('DOORS', d.x1, d.y1, d.width, 270, 360);
    });
    (proposal.windows || []).forEach(function (w) { s += line('WINDOWS', w.x1, w.y1, w.x2, w.y2); });

    // أبعاد إجمالية
    s += text('DIM', g.W / 2, -2.6, 0.34, 'PLOT WIDTH ' + f2(g.W) + ' m', 0);
    s += text('DIM', -2.6, g.D / 2, 0.34, 'PLOT DEPTH ' + f2(g.D) + ' m', 90);
    s += text('DIM', g.x0 + g.bw / 2, g.y0 - 0.45, 0.22, 'BUILDING WIDTH ' + f2(g.bw) + ' m', 0);
    s += text('TEXT', g.x0 + g.bw / 2, g.y0 + g.bd + 2.4, 0.34, 'PROPOSAL ' + (proposal.index || 1) + ' - ' + (proposal.name || ''), 0);
    s += text('TEXT', g.x0 + g.bw / 2, g.y0 + g.bd + 1.9, 0.20, 'Meters - indicative design - verify local regulations', 0);
    s += '0\nENDSEC\n0\nEOF\n';
    return s;
  }


  /* ================= PDF فيكتوري مع خط عربي مضمّن ================= */
  var FONT_URL = 'pdf-font.ttf';
  var FONT = { ready: false, cmap: null, adv: null, upem: 1000, bbox: [0, -300, 1000, 900], asc: 800, desc: -250, bytes: null, numGlyphs: 0 };

  function u16(b, o) { return (b[o] << 8) | b[o + 1]; }
  function s16(b, o) { var v = u16(b, o); return v > 0x7fff ? v - 0x10000 : v; }
  function u32(b, o) { return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0; }

  function parseTTF(bytes) {
    var n = u16(bytes, 4), tabs = {};
    for (var i = 0; i < n; i++) {
      var o = 12 + i * 16;
      var tag = String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
      tabs[tag] = { off: u32(bytes, o + 8), len: u32(bytes, o + 12) };
    }
    FONT.upem = u16(bytes, tabs.head.off + 18);
    FONT.bbox = [s16(bytes, tabs.head.off + 36), s16(bytes, tabs.head.off + 38), s16(bytes, tabs.head.off + 40), s16(bytes, tabs.head.off + 42)];
    FONT.numGlyphs = u16(bytes, tabs.maxp.off + 4);
    var nhm = u16(bytes, tabs.hhea.off + 34);
    FONT.asc = s16(bytes, tabs.hhea.off + 4); FONT.desc = s16(bytes, tabs.hhea.off + 6);
    var hm = tabs.hmtx.off, adv = [];
    for (var g = 0; g < FONT.numGlyphs; g++) adv.push(u16(bytes, hm + 4 * Math.min(g, nhm - 1)));
    FONT.adv = adv;
    // cmap
    var co = tabs.cmap.off, nt = u16(bytes, co + 2), best = -1, bestScore = -1;
    for (var t = 0; t < nt; t++) {
      var r = co + 4 + t * 8, pid = u16(bytes, r), eid = u16(bytes, r + 2), off = u32(bytes, r + 4);
      var score = (pid === 3 && eid === 10) ? 5 : (pid === 3 && eid === 1) ? 4 : (pid === 0) ? 3 : 1;
      if (score > bestScore) { bestScore = score; best = co + off; }
    }
    var map = {}, fmt = u16(bytes, best);
    if (fmt === 4) {
      var segX2 = u16(bytes, best + 6), seg = segX2 / 2;
      var endO = best + 14, startO = endO + segX2 + 2, deltaO = startO + segX2, rangeO = deltaO + segX2;
      for (var s = 0; s < seg; s++) {
        var e = u16(bytes, endO + s * 2), st = u16(bytes, startO + s * 2);
        var del = s16(bytes, deltaO + s * 2), ro = u16(bytes, rangeO + s * 2);
        if (st === 0xffff) continue;
        for (var c = st; c <= e && c !== 0xffff; c++) {
          var gid;
          if (ro === 0) gid = (c + del) & 0xffff;
          else {
            var gi = rangeO + s * 2 + ro + (c - st) * 2;
            if (gi + 1 >= bytes.length) continue;
            gid = u16(bytes, gi); if (gid) gid = (gid + del) & 0xffff;
          }
          if (gid) map[c] = gid;
        }
      }
    } else if (fmt === 12) {
      var ng = u32(bytes, best + 12);
      for (var k = 0; k < ng; k++) {
        var go = best + 16 + k * 12;
        var s0 = u32(bytes, go), e0 = u32(bytes, go + 4), g0 = u32(bytes, go + 8);
        for (var c2 = s0; c2 <= e0; c2++) map[c2] = g0 + (c2 - s0);
      }
    }
    FONT.cmap = map;
    FONT.bytes = bytes;
    FONT.ready = true;
  }

  function loadFont() {
    if (FONT.ready) return Promise.resolve(FONT);
    if (typeof fetch !== 'function') return Promise.reject(new Error('no fetch'));
    return fetch(FONT_URL).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      parseTTF(new Uint8Array(buf));
      return FONT;
    });
  }

  /* تشكيل عربي: يحوّل الحروف لأشكالها المتصلة ويرتّبها بصريًا من اليمين لليسار */
  var LAM = 0x0644;
  var LAM_ALEF = { 0x0622: [0xFEF5, 0xFEF6], 0x0623: [0xFEF7, 0xFEF8], 0x0625: [0xFEF9, 0xFEFA], 0x0627: [0xFEFB, 0xFEFC] };

  function isArabicLetter(cp) { return ARFORMS[String.fromCharCode(cp)] !== undefined; }

  function shapeArabic(str) {
    var chars = [];
    for (var i = 0; i < str.length; i++) chars.push(str.charCodeAt(i));
    var out = [], src = [];
    for (var k = 0; k < chars.length; k++) {
      var cp = chars[k];
      var prev = k > 0 ? chars[k - 1] : 0, next = k + 1 < chars.length ? chars[k + 1] : 0;
      var prevConnects = isArabicLetter(prev) && ARFORMS[String.fromCharCode(prev)][2] !== null;
      if (cp === LAM && LAM_ALEF[next]) {
        var lig = LAM_ALEF[next];
        out.push(prevConnects ? lig[1] : lig[0]); src.push([cp, next]); k++;
        continue;
      }
      var f = ARFORMS[String.fromCharCode(cp)];
      if (!f) { out.push(cp); src.push(cp); continue; }
      var nextConnects = isArabicLetter(next);
      var form;
      if (prevConnects && nextConnects && f[2] !== null) form = f[3];
      else if (prevConnects) form = f[1];
      else if (nextConnects && f[2] !== null) form = f[2];
      else form = f[0];
      out.push(form || f[0]); src.push(cp);
    }
    return { cps: out.reverse(), srcs: src.reverse() }; // ترتيب بصري
  }

  function glyphOf(cp) { return FONT.cmap[cp] || FONT.cmap[0x20] || 0; }
  function glyphW(gid) { return (FONT.adv[gid] || 500) * 1000 / FONT.upem; }

  // عرض Helvetica التقريبي (AFM widths, 1000 units)
  var HELV = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  function latinW(ch) { var c = ch.charCodeAt(0); return (c >= 32 && c <= 126) ? HELV[c - 32] : 556; }

  function measure(str, size, font) {
    if (font === 'ar') {
      var g = shapeArabic(str).cps, w = 0;
      for (var i = 0; i < g.length; i++) w += glyphW(glyphOf(g[i]));
      return w * size / 1000;
    }
    var wl = 0;
    for (var k = 0; k < str.length; k++) wl += latinW(str.charAt(k));
    return wl * size / 1000;
  }

  /* نص مختلط عربي/أرقام: بيرص من اليمين للشمال */
  function mixedOps(ops, xRight, y, size, text, color) {
    var runs = [], cur = '', curAr = null;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var ar = isArabicLetter(ch.charCodeAt(0)) || ch === '،' || ch === '؛' || ch === '؟' || ch === '٪' || ch === 'ـ';
      if (curAr === null) { curAr = ar; cur = ch; }
      else if (ar === curAr) cur += ch;
      else { runs.push({ ar: curAr, s: cur }); curAr = ar; cur = ch; }
    }
    if (cur) runs.push({ ar: curAr, s: cur });
    var x = xRight;
    runs.forEach(function (r) {
      var w = measure(r.s, size, r.ar ? 'ar' : 'lat');
      ops.push({ t: 't', x: x, y: y, size: size, txt: r.s, font: r.ar ? 'ar' : 'lat', align: 'right', c: color });
      x -= w;
    });
    return xRight - x;
  }

  function escPdf(t) { return String(t).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }

  var USED_U = {};
  function opsToContent(ops) {
    var content = '';
    ops.forEach(function (o) {
      if (o.t === 'l') {
        content += (o.w || 0.6) + ' w ' + (o.c || '0 0 0') + ' RG ' + f2(o.x1) + ' ' + f2(o.y1) + ' m ' + f2(o.x2) + ' ' + f2(o.y2) + ' l S\n';
      } else if (o.t === 'r') {
        content += (o.w || 0.6) + ' w ' + (o.c || '0 0 0') + ' RG ' + (o.f || '1 1 1') + ' rg ' + f2(o.x) + ' ' + f2(o.y) + ' ' + f2(o.wd) + ' ' + f2(o.ht) + ' re B\n';
      } else if (o.t === 'img') {
        content += 'q ' + f2(o.w) + ' 0 0 ' + f2(o.h) + ' ' + f2(o.x) + ' ' + f2(o.y) + ' cm /Im1 Do Q\n';
      } else if (o.t === 't') {
        var size = o.size || 8;
        if (o.font === 'ar') {
          var sh = shapeArabic(o.txt), g = sh.cps, hex = '';
          for (var i = 0; i < g.length; i++) { var gid = glyphOf(g[i]); hex += ('0000' + gid.toString(16)).slice(-4); if (!(gid in USED_U)) USED_U[gid] = sh.srcs[i]; }
          var w = measure(o.txt, size, 'ar');
          var x0 = o.align === 'right' ? o.x - w : (o.align === 'center' ? o.x - w / 2 : o.x);
          content += 'BT /F2 ' + size + ' Tf ' + (o.c || '0 0 0') + ' rg ' + f2(x0) + ' ' + f2(o.y) + ' Td <' + hex + '> Tj ET\n';
        } else {
          var wl = measure(o.txt, size, 'lat');
          var xl = o.align === 'right' ? o.x - wl : (o.align === 'center' ? o.x - wl / 2 : o.x);
          content += 'BT /F1 ' + size + ' Tf ' + (o.c || '0 0 0') + ' rg ' + f2(xl) + ' ' + f2(o.y) + ' Td (' + escPdf(o.txt) + ') Tj ET\n';
        }
      }
    });
    return content;
  }

  var LOGO_BYTES = null, LOGO_DIM = { w: 440, h: 440 };
  function loadLogo() {
    if (LOGO_BYTES) return true;
    try {
      var uri = (typeof window !== 'undefined' && window.ARCH_LOGO && window.ARCH_LOGO.jpg) ? window.ARCH_LOGO.jpg : null;
      if (!uri) return false;
      var b64 = uri.split(',')[1], bin = atob(b64), s = '';
      for (var i = 0; i < bin.length; i++) s += String.fromCharCode(bin.charCodeAt(i));
      LOGO_BYTES = s;
      return true;
    } catch (err) { return false; }
  }

  function buildPdf(pagesIn, wPt, hPt, title, useArabic) {
    var pages = (Array.isArray(pagesIn) && pagesIn.length && Array.isArray(pagesIn[0])) ? pagesIn : [pagesIn];
    var contents = pages.map(opsToContent);
    var n = contents.length;
    var objs = [];
    objs.push('<< /Type /Catalog /Pages 2 0 R >>');                       // 1
    var pageNums = [], contNums = [];
    for (var k = 0; k < n; k++) { pageNums.push(3 + k); contNums.push(3 + n + k); }
    var f1n = 3 + 2 * n, infoN = f1n + 1;
    var f2n = infoN + 1, cidN = f2n + 1, descN = cidN + 1, fileN = descN + 1, cmapN = fileN + 1;
    var kids = pageNums.map(function (p) { return p + ' 0 R'; }).join(' ');
    objs.push('<< /Type /Pages /Kids [' + kids + '] /Count ' + n + ' >>');  // 2
    var fontRes = '/Font << /F1 ' + f1n + ' 0 R' + (useArabic ? ' /F2 ' + f2n + ' 0 R' : '') + ' >>' + (LOGO_BYTES ? ' /XObject << /Im1 __IMGREF__ 0 R >>' : '');
    for (var q = 0; q < n; q++) {
      objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wPt + ' ' + hPt + '] /Resources << ' + fontRes + ' >> /Contents ' + contNums[q] + ' 0 R >>');
    }
    for (var c = 0; c < n; c++) {
      objs.push('<< /Length ' + contents[c].length + ' >>\nstream\n' + contents[c] + 'endstream');
    }
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); // F1
    objs.push('<< /Title (' + escPdf(title || 'Plan') + ') /Producer (ArchDesign) /Creator (ArchDesign AR) >>');

    if (useArabic) {
      var fb = FONT.bytes, fileStr = '';
      for (var b = 0; b < fb.length; b++) fileStr += String.fromCharCode(fb[b]);
      var wArr = '';
      var usedG = {};
      pages.forEach(function (ops) {
        ops.forEach(function (o) {
          if (o.t === 't' && o.font === 'ar') {
            var gg = shapeArabic(o.txt).cps;
            gg.forEach(function (cc) { usedG[glyphOf(cc)] = 1; });
          }
        });
      });
      Object.keys(usedG).forEach(function (gid) { wArr += gid + ' [' + Math.round(glyphW(+gid)) + '] '; });
      objs.push('<< /Type /Font /Subtype /Type0 /BaseFont /NotoNaskhArabic /Encoding /Identity-H /DescendantFonts [' + cidN + ' 0 R] /ToUnicode ' + cmapN + ' 0 R >>');
      objs.push('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /NotoNaskhArabic /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ' + descN + ' 0 R /DW 1000 /W [' + wArr + '] /CIDToGIDMap /Identity >>');
      objs.push('<< /Type /FontDescriptor /FontName /NotoNaskhArabic /Flags 4 /FontBBox [' + FONT.bbox.join(' ') + '] /ItalicAngle 0 /Ascent ' + FONT.asc + ' /Descent ' + FONT.desc + ' /CapHeight ' + Math.round(FONT.asc * 0.7) + ' /StemV 80 /FontFile2 ' + fileN + ' 0 R >>');
      objs.push('<< /Length ' + fileStr.length + ' /Length1 ' + fb.length + ' >>\nstream\n' + fileStr + '\nendstream');
      var bf = '', nn = 0;
      Object.keys(USED_U).forEach(function (gid) {
        var cp = USED_U[gid];
        var list = (cp instanceof Array) ? cp : [cp];
        var dst = '';
        list.forEach(function (cc) { dst += ('0000' + cc.toString(16)).slice(-4); });
        bf += '<' + ('0000' + (+gid).toString(16)).slice(-4) + '> <' + dst + '>\n';
        nn++;
      });
      var cmap = '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n' +
        nn + ' beginbfchar\n' + bf + 'endbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n';
      objs.push('<< /Length ' + cmap.length + ' >>\nstream\n' + cmap + 'endstream');
    }

    if (LOGO_BYTES) {
      var imgN = objs.length + 1;
      objs.push('<< /Type /XObject /Subtype /Image /Width ' + LOGO_DIM.w + ' /Height ' + LOGO_DIM.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + LOGO_BYTES.length + ' >>\nstream\n' + LOGO_BYTES + '\nendstream');
      objs = objs.map(function (o) { return o.indexOf('__IMGREF__') >= 0 ? o.split('__IMGREF__').join(String(imgN)) : o; });
    }
    var out = '%PDF-1.4\n', offsets = [];
    for (var i2 = 0; i2 < objs.length; i2++) { offsets.push(out.length); out += (i2 + 1) + ' 0 obj\n' + objs[i2] + '\nendobj\n'; }
    var xref = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offsets.forEach(function (o) { out += String(o).padStart(10, '0') + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R /Info ' + infoN + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    return out;
  }

  function runsOf(text) {
    var runs = [], cur = '', curAr = null;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var ar = isArChar(ch.charCodeAt(0));
      if (curAr === null) { curAr = ar; cur = ch; }
      else if (ar === curAr) cur += ch;
      else { runs.push({ ar: curAr, s: cur }); curAr = ar; cur = ch; }
    }
    if (cur) runs.push({ ar: curAr, s: cur });
    return runs;
  }

  function isArChar(cp) {
    return isArabicLetter(cp) || (cp >= 0x0600 && cp <= 0x06FF) || (cp >= 0xFB50 && cp <= 0xFDFF) || cp === 0x20AC;
  }

  function drawText(ops, x, y, size, text, align, color) {
    var runs = runsOf(String(text));
    var total = 0;
    runs.forEach(function (r) { total += measure(r.s, size, r.ar ? 'ar' : 'lat'); });
    var start = align === 'center' ? x + total / 2 : (align === 'right' ? x : x + total);
    var cx = start;
    runs.forEach(function (r) {
      var w = measure(r.s, size, r.ar ? 'ar' : 'lat');
      ops.push({ t: 't', x: cx, y: y, size: size, txt: r.s, font: r.ar ? 'ar' : 'lat', align: 'right', c: color });
      cx -= w;
    });
    return total;
  }

  function pageOps(proposal, inp, pw, ph, opts) {
    var o = opts || {};
    var g = proposal.geom, ops = [];
    var M = 30;
    // ---------- العنوان ----------
    var hdrR = LOGO_BYTES ? (pw - M - 100) - 57 : pw - M;
    var infoY = ph - 71, ruleY = ph - 79;
    var info = 'الأرض ' + f2(g.W) + ' × ' + f2(g.D) + ' م  |  الارتدادات: أمامي ' + f2(inp.setFront) + ' / خلفي ' + f2(inp.setRear) +
      ' / جانبي ' + f2(inp.setSide1) + ' + ' + f2(inp.setSide2) + ' م  |  الشارع: ' + ({ south: 'جنوب', north: 'شمال', east: 'شرق', west: 'غرب', none: 'بدون' }[inp.streetDir] || '') +
      '  |  الأدوار: ' + ((+inp.floorsGround || 0) + (+inp.floorsRepeat || 0));

    // ---------- منطقة المسقط ----------
    var tableW = 232;
    var planX0 = M + 42, planX1 = pw - M - tableW - 14;
    var planY0 = 118, planY1 = ph - 84;
    var street = o.noStreet ? 0 : ((inp.streetDir && inp.streetDir !== 'none') ? 3.0 : 0);
    var streetM = street ? Math.min(street, 6) : 0;
    var s = Math.min((planX1 - planX0) / Math.max(g.W, 1), (planY1 - planY0 - 34) / Math.max(g.D + streetM * 0.55, 1));
    var ox = planX0 + ((planX1 - planX0) - g.W * s) / 2;
    var oy = planY1 - streetM * s * 0.55;
    function X(x) { return ox + x * s; }
    function Y(y) { return oy - y * s; }

    // الشارع
    if (street) {
      ops.push({ t: 'r', x: X(0), y: Y(0), wd: g.W * s, ht: street * s, w: 0.5, c: '0.6 0.65 0.7', f: '0.94 0.96 0.97' });
      drawText(ops, X(g.W / 2), Y(-street * 0.55), 7, 'الشارع ' + f2(inp.streetWidth || 8) + ' م', 'center', '0.3 0.33 0.35');
    }
    // حدود الأرض (بتترسم في الآخر فوق كل حاجة عشان تبان)
    ops.push({ t: 'r', x: X(0), y: Y(g.D), wd: g.W * s, ht: g.D * s, w: 0.3, c: '0.8 0.8 0.8', f: '1 1 1' });
    // حدود البناء (الارتدادات)
    ops.push({ t: 'r', x: X(g.x0), y: Y(g.y0 + g.bd), wd: g.bw * s, ht: g.bd * s, w: 0.6, c: '0.45 0.45 0.45', f: '0.995 0.995 0.995' });

    var FILLS = { reception: '0.90 0.94 1', living: '0.90 0.94 1', master: '0.91 0.96 0.91', bedroom: '0.91 0.96 0.91',
      bath: '0.89 0.95 0.97', masterBath: '0.89 0.95 0.97', guestWC: '0.89 0.95 0.97', kitchen: '1 0.95 0.87',
      entrance: '0.95 0.95 0.95', corridor: '0.97 0.97 0.97', stair: '0.93 0.91 0.98', lightwell: '1 0.99 0.88',
      laundry: '0.95 0.95 0.95', store: '0.95 0.95 0.95', shop: '1 0.92 0.95', parking: '0.93 0.95 0.97', elevator: '0.95 0.93 0.9' };

    proposal.rooms.forEach(function (r) {
      ops.push({ t: 'r', x: X(r.x), y: Y(r.y + r.d), wd: r.w * s, ht: r.d * s, w: 0.7, c: '0.1 0.1 0.1', f: FILLS[r.type] || '0.97 0.97 0.97' });
      var fs = Math.min(7, (r.w * s) / Math.max(4.2, r.name.length * 0.52), (r.d * s) / 3.2);
      // الاسم على سطرين لو الفراغ ضيق
      var nmLines = [r.name];
      if (r.w * s < 62 && r.name.indexOf(' ') > 0) {
        var sg2 = r.name.split(' / ');
        if (sg2.length === 2) nmLines = [sg2[0], sg2[1]];
        else { var w2 = r.name.split(' '); nmLines = [w2[0], w2.slice(1).join(' ')]; }
        fs = Math.min(fs, Math.max(4.6, (r.w * s) / 5.4));
      }
      if (fs >= 4.2) {
        var nmY = Y(r.y + r.d / 2) + fs * 0.35 + (nmLines.length - 1) * fs * 0.55;
        nmLines.forEach(function (t2, li) { drawText(ops, X(r.x + r.w / 2), nmY - li * fs * 1.1, fs, t2, 'center', '0.05 0.05 0.05'); });
        if (r.w * s > 34) drawText(ops, X(r.x + r.w / 2), Y(r.y + r.d / 2) - fs * 0.95 - (nmLines.length - 1) * fs * 0.55, Math.max(3.8, fs * 0.78), f2(r.w * r.d) + ' م²', 'center', '0.3 0.3 0.3');
      } else if (r.w * s > 16) {
        drawText(ops, X(r.x + r.w / 2), Y(r.y + r.d / 2) - 1.4, 3.8, f2(r.w * r.d), 'center', '0.3 0.3 0.3');
      }
      if (r.type === 'stair') {
        for (var i = 1; i <= 9; i++) {
          var yy = Y(r.y + (r.d / 10) * i);
          ops.push({ t: 'l', x1: X(r.x) + 2, y1: yy, x2: X(r.x + r.w) - 2, y2: yy, w: 0.35, c: '0.35 0.3 0.5' });
        }
      }
      if (r.type === 'lightwell') {
        ops.push({ t: 'l', x1: X(r.x) + 2, y1: Y(r.y) - 2, x2: X(r.x + r.w) - 2, y2: Y(r.y + r.d) + 2, w: 0.4, c: '0.6 0.5 0' });
      }
    });
    // الشبابيك
    (proposal.windows || []).forEach(function (w) {
      // فراغ الشباك: خط أبيض سميك ثم خطين رفيعين أخضر — يبان حتى لو على حد الأرض
      ops.push({ t: 'l', x1: X(w.x1), y1: Y(w.y1), x2: X(w.x2), y2: Y(w.y2), w: 3.6, c: '1 1 1' });
      ops.push({ t: 'l', x1: X(w.x1), y1: Y(w.y1), x2: X(w.x2), y2: Y(w.y2), w: 1.5, c: '0.02 0.45 0.32' });
      var off = 1.6;
      if (Math.abs(w.y1 - w.y2) < 0.01) {
        ops.push({ t: 'l', x1: X(w.x1), y1: Y(w.y1) - off, x2: X(w.x2), y2: Y(w.y2) - off, w: 0.5, c: '0.02 0.45 0.32' });
        ops.push({ t: 'l', x1: X(w.x1), y1: Y(w.y1) + off, x2: X(w.x2), y2: Y(w.y2) + off, w: 0.5, c: '0.02 0.45 0.32' });
      } else {
        ops.push({ t: 'l', x1: X(w.x1) - off, y1: Y(w.y1), x2: X(w.x2) - off, y2: Y(w.y2), w: 0.5, c: '0.02 0.45 0.32' });
        ops.push({ t: 'l', x1: X(w.x1) + off, y1: Y(w.y1), x2: X(w.x2) + off, y2: Y(w.y2), w: 0.5, c: '0.02 0.45 0.32' });
      }
    });
    // الأبواب
    (proposal.doors || []).forEach(function (d) {
      ops.push({ t: 'l', x1: X(d.x1), y1: Y(d.y1), x2: X(d.x2), y2: Y(d.y2), w: 0.4, c: '0.55 0.55 0.55' });
      var rad = d.width * s;
      var pts = [], steps = 7;
      for (var a = 0; a <= steps; a++) {
        var ang = (Math.PI / 2) * (a / steps);
        if (d.axis === 'h') pts.push([X(d.x1) + rad * Math.sin(ang), Y(d.y1) + rad * (1 - Math.cos(ang))]);
        else pts.push([X(d.x1) + rad * (1 - Math.cos(ang)), Y(d.y1) + rad * Math.sin(ang)]);
      }
      for (var p2 = 1; p2 < pts.length; p2++) ops.push({ t: 'l', x1: pts[p2 - 1][0], y1: pts[p2 - 1][1], x2: pts[p2][0], y2: pts[p2][1], w: 0.35, c: d.main ? '0.7 0.15 0.12' : '0.55 0.35 0' });
      if (d.main) drawText(ops, X(d.x1), Y(d.y1) - 9, 6, 'المدخل', 'center', '0.7 0.15 0.12');
    });

    // أبعاد
    ops.push({ t: 'l', x1: X(0), y1: Y(g.D) - 12, x2: X(g.W), y2: Y(g.D) - 12, w: 0.5, c: '0.2 0.2 0.2' });
    ops.push({ t: 'l', x1: X(0), y1: Y(g.D) - 15, x2: X(0), y2: Y(g.D) - 9, w: 0.5, c: '0.2 0.2 0.2' });
    ops.push({ t: 'l', x1: X(g.W), y1: Y(g.D) - 15, x2: X(g.W), y2: Y(g.D) - 9, w: 0.5, c: '0.2 0.2 0.2' });
    drawText(ops, X(g.W / 2), Y(g.D) - 26, 7.5, f2(g.W) + ' م', 'center', '0.15 0.15 0.15');
    ops.push({ t: 'l', x1: X(0) - 12, y1: Y(0), x2: X(0) - 12, y2: Y(g.D), w: 0.5, c: '0.2 0.2 0.2' });
    ops.push({ t: 'l', x1: X(0) - 15, y1: Y(0), x2: X(0) - 9, y2: Y(0), w: 0.5, c: '0.2 0.2 0.2' });
    ops.push({ t: 'l', x1: X(0) - 15, y1: Y(g.D), x2: X(0) - 9, y2: Y(g.D), w: 0.5, c: '0.2 0.2 0.2' });
    drawText(ops, X(0) - 26, Y(g.D / 2), 7.5, f2(g.D) + ' م', 'center', '0.15 0.15 0.15');
    // حدود الأرض فوق كل العناصر (خطوط مش مستطيل مملّي) + بيانات الارتدادات
    var px0 = X(0), py0 = Y(0), px1 = X(g.W), py1 = Y(g.D);
    ops.push({ t: 'l', x1: px0, y1: py0, x2: px1, y2: py0, w: 1.6, c: '0.05 0.05 0.05' });
    ops.push({ t: 'l', x1: px1, y1: py0, x2: px1, y2: py1, w: 1.6, c: '0.05 0.05 0.05' });
    ops.push({ t: 'l', x1: px1, y1: py1, x2: px0, y2: py1, w: 1.6, c: '0.05 0.05 0.05' });
    ops.push({ t: 'l', x1: px0, y1: py1, x2: px0, y2: py0, w: 1.6, c: '0.05 0.05 0.05' });
    if (g.s2 > 0.05) drawText(ops, X(g.x0 + g.bw) + (g.s2 * s) / 2, Y(g.D / 2), 6.2, 'ارتداد ' + f2(g.s2), 'center', '0.45 0.45 0.45');
    if (g.s1 > 0.05) drawText(ops, X(g.s1) / 2, Y(g.D / 2), 6.2, 'ارتداد ' + f2(g.s1), 'center', '0.45 0.45 0.45');
    if (g.sr > 0.05) drawText(ops, X(g.W / 2), Y(g.D - g.sr / 2), 6.2, 'ارتداد ' + f2(g.sr), 'center', '0.45 0.45 0.45');
    if (g.sf > 0.05) drawText(ops, X(g.W / 2), Y(g.sf / 2), 6.2, 'ارتداد ' + f2(g.sf), 'center', '0.45 0.45 0.45');

    // الشمال (الشارع جنوبًا ⇒ الشمال لأعلى الصفحة)
    var nx = planX1 - 16, ny = planY1 - 12;
    ops.push({ t: 'l', x1: nx, y1: ny, x2: nx, y2: ny - 16, w: 1.1, c: '0 0 0' });
    ops.push({ t: 'l', x1: nx - 4, y1: ny - 11, x2: nx, y2: ny - 16, w: 1.1, c: '0 0 0' });
    ops.push({ t: 'l', x1: nx + 4, y1: ny - 11, x2: nx, y2: ny - 16, w: 1.1, c: '0 0 0' });
    drawText(ops, nx, ny + 3, 8, 'ش', 'center', '0 0 0');

    // مقياس الرسم
    var bar = 5 * s;
    ops.push({ t: 'r', x: M, y: 96, wd: bar, ht: 4, w: 0.5, c: '0 0 0', f: '0 0 0' });
    ops.push({ t: 'r', x: M, y: 96, wd: bar / 2, ht: 4, w: 0.5, c: '0 0 0', f: '1 1 1' });
    drawText(ops, M, 88, 6.5, '٠', 'left', '0.2 0.2 0.2');
    drawText(ops, M + bar, 88, 6.5, '٥ م', 'center', '0.2 0.2 0.2');
    var scaleDen = Math.round(2834.6 / s);
    drawText(ops, M + bar + 12, 88, 6.5, 'المقياس التقريبي 1 : ' + scaleDen + ' (A4)', 'left', '0.35 0.35 0.35');
    // الرأس يُرسم في الآخر فوق كل حاجة
    var LOGO_W = 100, LOGO_X = pw - M - LOGO_W, LOGO_Y = ph - 14 - LOGO_W;
    if (LOGO_BYTES) ops.push({ t: 'img', x: LOGO_X, y: LOGO_Y, w: LOGO_W, h: LOGO_W });
    hdrR = LOGO_BYTES ? LOGO_X - 57 : pw - M;      // ٢٠ مم فاضي على يمين أي نص في الرأس
    var hdrAvail = hdrR - M;
    ops.push({ t: 'r', x: M - 4, y: ph - 100, wd: hdrAvail + 10, ht: 84, w: 0.1, c: '1 1 1', f: '1 1 1' });
    drawText(ops, hdrR, infoY, 8, info, 'right', '0.25 0.25 0.25');
    ops.push({ t: 'l', x1: M, y1: ruleY, x2: hdrR, y2: ruleY, w: 0.8, c: '0.1 0.4 0.3' });
    var l1 = 'مكتب إسلام عبدالرازق', l2 = 'للأعمال المساحية والهندسية والتشطيبات';
    var l3 = (o.title || 'مسقط الدور الأرضي') + '، ' + (proposal.label || '') + (proposal.fromPattern ? '، نمط ' + proposal.fromPattern : '');
    var hSize = 17;
    while (hSize > 11 && measure(l1, hSize, 'ar') > hdrAvail) hSize -= 0.5;
    drawText(ops, hdrR, ph - 30, hSize, l1, 'right', '0.05 0.2 0.62');
    var s2 = 10;
    while (s2 > 7 && measure(l2, s2, 'ar') > hdrAvail) s2 -= 0.5;
    drawText(ops, hdrR, ph - 45, s2, l2, 'right', '0.25 0.3 0.45');
    var s3 = 8.6;
    while (s3 > 6 && measure(l3, s3, 'ar') > hdrAvail) s3 -= 0.4;
    drawText(ops, hdrR, ph - 58, s3, l3, 'right', '0.35 0.35 0.35');
    if (proposal.patternName) {

    }
    return { ops: ops, scale: s, scaleDen: scaleDen, tableX: pw - M - tableW, tableY: ph - (LOGO_BYTES ? 128 : 90) };
  }

  function tablesOps(ops, proposal, inp, tx, ty, tableW) {
    var st = proposal.stats;
    var xr = tx + tableW;
    drawText(ops, xr, ty, 9, 'جدول المساحات', 'right', '0.04 0.35 0.26');
    var y = ty - 13;
    drawText(ops, xr, y, 6.6, 'الفراغ', 'right', '0.35 0.35 0.35');
    drawText(ops, xr - 104, y, 6.6, 'الأبعاد (م)', 'right', '0.35 0.35 0.35');
    drawText(ops, xr - 162, y, 6.6, 'م²', 'right', '0.35 0.35 0.35');
    y -= 4;
    ops.push({ t: 'l', x1: tx, y1: y, x2: xr, y2: y, w: 0.4, c: '0.6 0.6 0.6' });
    y -= 9;
    proposal.rooms.filter(function (r) { return r.type !== 'corridor'; }).forEach(function (r) {
      drawText(ops, xr, y, 6.4, r.name, 'right', '0.1 0.1 0.1');
      drawText(ops, xr - 104, y, 6.2, f2(r.w) + ' × ' + f2(r.d), 'right', '0.3 0.3 0.3');
      drawText(ops, xr - 162, y, 6.4, f2(r.w * r.d), 'right', '0.1 0.1 0.1');
      y -= 9.6;
    });
    ops.push({ t: 'l', x1: tx, y1: y + 4, x2: xr, y2: y + 4, w: 0.4, c: '0.6 0.6 0.6' });
    y -= 3;
    // الإجماليات
    var lines = [
      ['إجمالي المبنى', f2(st.footprint) + ' م²'],
      ['صافي الفراغات', f2(st.netArea) + ' م²'],
      ['حركة (طرق وسلم)', f2(st.circulationArea) + ' م²'],
      ['مناور', f2(st.shaftArea) + ' م²'],
      ['كفاءة داخلية (صافي ÷ مبنى)', st.efficiency + '٪'],
      ['استغلال الأرض (مبنى ÷ أرض)', st.landUse + '٪'],
      ['كفاءة كلية (صافي ÷ أرض)', st.overall + '٪'],
      ['مساحة غير مستغلة', f2(st.unused) + ' م²']
    ];
    lines.forEach(function (l) {
      drawText(ops, xr, y, 6.6, l[0], 'right', '0.15 0.15 0.15');
      drawText(ops, tx + 20, y, 6.6, l[1], 'left', '0.15 0.15 0.15');
      y -= 9.6;
    });
    y -= 4;
    drawText(ops, xr, y, 8.2, 'مطابقة الطلب', 'right', '0.04 0.35 0.26');
    y -= 11;
    var comp = proposal.compliance || [];
    var miss = comp.filter(function (c) { return c.status === 'missing' || c.status === 'partial'; });
    if (!miss.length) {
      drawText(ops, xr, y, 6.8, '✔ كل الفراغات المطلوبة موجودة', 'right', '0.04 0.4 0.28');
      y -= 9.6;
    } else {
      miss.forEach(function (c) {
        drawText(ops, xr, y, 6.6, '✖ ' + c.name + ' — مطلوب ' + c.requested + ' / موجود ' + c.provided, 'right', '0.7 0.15 0.12');
        y -= 9.2;
      });
    }
    var extra = comp.filter(function (c) { return c.status === 'extra'; });
    if (extra.length) {
      drawText(ops, xr, y, 6.2, 'زيادة (مش مطلوبة): ' + extra.map(function (c) { return c.name; }).join('، '), 'right', '0.45 0.35 0.1');
      y -= 9;
    }
    return y;
  }

  function upperPage(proposal, inp, pw, ph) {
    var ur = proposal.upper.rooms || [];
    var ub = 0, uba = 0, uco = 0;
    ur.forEach(function (r) {
      if (/^(master|bedroom)$/.test(r.type)) ub++;
      if (/bath|guestWC/.test(r.type)) uba++;
      if (r.type === 'corridor') uco += r.w * r.d;
    });
    var upName = ub + ' غرفة نوم + ' + uba + ' حمام' + (uco > 0.1 ? ' + طرقة ' + f2(uco) + ' م²' : '') + ' — الدور الأول';
    var up = { rooms: ur, doors: proposal.upper.doors || [], windows: proposal.upper.windows || [],
      geom: proposal.geom, name: upName, patternName: proposal.name || '', label: proposal.label };
    var page = pageOps(up, inp, pw, ph, { title: 'مسقط الدور الأول', noStreet: true });
    var tx = page.tableX + 232, ty = page.tableY;
    drawText(page.ops, tx, ty, 10, 'الدور الأول — الفراغات', 'right', '0.04 0.35 0.26');
    var yy = ty - 16;
    proposal.upper.rooms.forEach(function (r) {
      drawText(page.ops, tx, yy, 7.8, r.name + '   ' + f2(r.w) + '×' + f2(r.d) + ' = ' + f2(r.w * r.d) + ' م²', 'right', '0.1 0.1 0.1');
      yy -= 11.5;
    });
    yy -= 6;
    drawText(page.ops, tx, yy, 7.8, proposal.upper.accessOk ? 'الوصول: كل غرفة بابها على الطرقة (من بسط السلّم) ✓' : 'تحذير: ' + (proposal.upper.accessIssues || []).join(' '), 'right', proposal.upper.accessOk ? '0.04 0.4 0.2' : '0.7 0.15 0.1');
    yy -= 14;
    if (proposal.upper.note) {
      var nl = [], cur = '';
      String(proposal.upper.note).split(' ').forEach(function (w) {
        if ((cur + ' ' + w).trim().length > 50) { if (cur.trim()) nl.push(cur.trim()); cur = w; }
        else { cur = cur + ' ' + w; }
      });
      if (cur.trim()) nl.push(cur.trim());
      nl.forEach(function (ln) { drawText(page.ops, tx, yy, 6.8, ln, 'right', '0.7 0.15 0.1'); yy -= 10.5; });
      yy -= 3;
    }
    if (proposal.upper.stairType === 'external') {
      drawText(page.ops, tx, yy, 7.4, 'السلّم خارجي: يصعد من الفناء للطرقة مباشرة (الواجهة الخلفية).', 'right', '0.15 0.25 0.5');
      yy -= 13;
    }
    drawText(page.ops, tx, yy, 7.2, 'الدور الأول بيرسم بفرض نفس سماكات الحوائط ونفس حدود الدور الأرضي.', 'right', '0.4 0.4 0.4');
    return page;
  }

  function footerOps(ops, pw, pageNo, dateStr) {
    drawText(ops, pw - 30, 30, 6.4, 'أرقام استرشادية للتصميم المبدئي — يتأكد من الاشتراطات المحلية قبل التنفيذ', 'right', '0.45 0.45 0.45');
    drawText(ops, pw / 2, 30, 6.4, 'صفحة ' + pageNo, 'center', '0.45 0.45 0.45');
    drawText(ops, 30, 58, 6.4, dateStr, 'left', '0.55 0.55 0.55');
    drawText(ops, 30, 44, 8.4, 'تصميم المهندس إسلام عبدالغني، المدير التنفيذي', 'left', '0.05 0.2 0.62');
    drawText(ops, 30, 32, 7.4, '01014865447', 'left', '0.3 0.3 0.3');
  }

  function toPDF(proposal, inp) {
    var pw = 842, ph = 595;
    loadLogo();
    return loadFont().then(function () {
      var page = pageOps(proposal, inp, pw, ph);
      var ops = page.ops;
      tablesOps(ops, proposal, inp, page.tableX, page.tableY, 232);
      var d = new Date();
      var dateStr = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '  |  ArchDesign AR';
      footerOps(ops, pw, 1, dateStr);
      var pages = [ops];
      if (proposal.upper && proposal.upper.rooms && proposal.upper.rooms.length) {
        var p2 = upperPage(proposal, inp, pw, ph);
        footerOps(p2.ops, pw, 2, dateStr);
        pages.push(p2.ops);
      }
      return buildPdf(pages, pw, ph, 'Plan ' + (proposal.index || 1), true);
    }).catch(function () {
      var page = pageOps(proposal, inp, pw, ph);
      tablesOps(page.ops, proposal, inp, page.tableX, page.tableY, 232);
      var pages2 = [page.ops];
      if (proposal.upper && proposal.upper.rooms && proposal.upper.rooms.length) {
        pages2.push(upperPage(proposal, inp, pw, ph).ops);
      }
      return buildPdf(pages2, pw, ph, 'Plan ' + (proposal.index || 1), false);
    });
  }

  return { toDXF: toDXF, toPDF: toPDF, SHORT: SHORT, LAYERS: LAYERS, loadFont: loadFont };
});
