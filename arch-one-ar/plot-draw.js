/* رسم القطعة جوه التطبيق — وحدة مستقلة: بترسم أضلاع القطعة وتكتب المقاسات في خانات التطبيق */
(function () {
  'use strict';
  if (window.__plotDrawInit) return;
  window.__plotDrawInit = true;
  var anchor = document.getElementById('sidesBox');
  if (!anchor) return;

  var NS = 'http://www.w3.org/2000/svg';
  var css = [
    '#pdWrap{border:2px solid #d7e3dd;border-radius:14px;background:#fff;padding:8px;margin:0 0 12px}',
    '#pdWrap .pdHead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}',
    '#pdWrap .pdT{font-weight:800;font-size:14.5px;color:#0d1512}',
    '#pdWrap .pdChips{display:flex;gap:6px;flex-wrap:wrap}',
    '#pdWrap .pdChip{background:#f2f8f5;border:1px solid #d7e3dd;border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:800;color:#0b6b4f}',
    '#pdWrap .pdCanvas{position:relative;background:#fff;border-radius:12px;touch-action:none}',
    '#pdWrap svg{width:100%;height:auto;display:block;touch-action:none}',
    '#pdWrap .pdEdge{stroke:#0b6b4f;stroke-width:5;stroke-linecap:round;fill:none}',
    '#pdWrap .pdEdge.sel{stroke:#c2410c;stroke-width:7}',
    '#pdWrap .pdHit{stroke:transparent;stroke-width:34;cursor:pointer;pointer-events:stroke}',
    '#pdWrap .pdLbl{font-weight:800;font-family:Tahoma,sans-serif;fill:#0d1512;paint-order:stroke;stroke:#fff;cursor:pointer}',
    '#pdWrap .pdLbl.sel{fill:#c2410c}',
    '#pdWrap .pdV{fill:#fff;stroke:#0b6b4f;stroke-width:3}',
    '#pdWrap .pdGridL{stroke:#eef3f0;stroke-width:1}',
    '#pdWrap .pdClose{stroke:#0b6b4f;stroke-width:3;stroke-dasharray:7 6;fill:none;opacity:.6}',
    '#pdWrap .pdTools{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px}',
    '#pdWrap .pdTools button{font-family:inherit;font-size:14px;font-weight:800;min-height:48px;border-radius:10px;border:2px solid #d7e3dd;background:#fff;color:#0d1512;cursor:pointer}',
    '#pdWrap .pdTools button.on{background:#0b6b4f;color:#fff;border-color:#0b6b4f}',
    '#pdWrap .pdTools button:disabled{opacity:.4}',
    '#pdWrap .pdEdit{display:none;gap:6px;margin-top:8px;align-items:center}',
    '#pdWrap .pdEdit.on{display:flex}',
    '#pdWrap .pdEdit input{flex:1;min-width:0;font:800 20px Tahoma;text-align:center;padding:8px;border:2px solid #d7e3dd;border-radius:10px;min-height:48px}',
    '#pdWrap .pdEdit button{font:800 15px Tahoma;border-radius:10px;border:0;min-height:48px;padding:0 14px;cursor:pointer}',
    '#pdWrap .pdOk{background:#0b6b4f;color:#fff}',
    '#pdWrap .pdCancel{background:#eef2f0;color:#0d1512}',
    '#pdWrap .pdHint{font-size:12.5px;color:#5b6b65;margin-top:6px;min-height:18px}',
    '#pdWrap .pdHint.bad{color:#b3261e;font-weight:800}',
    '@media(max-width:430px){#pdWrap .pdHead{flex-direction:column;align-items:flex-start;gap:4px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var wrap = document.createElement('div');
  wrap.id = 'pdWrap';
  wrap.innerHTML =
    '<div class="pdHead"><div class="pdT">ارسم القطعة</div><div class="pdChips">' +
    '<span class="pdChip" id="pdArea">—</span><span class="pdChip" id="pdPeri">—</span></div></div>' +
    '<div class="pdCanvas"><svg id="pdSvg" viewBox="0 0 100 80" preserveAspectRatio="xMidYMid meet">' +
    '<g id="pdGrid"></g><g id="pdShape"></g><g id="pdLabels"></g></svg></div>' +
    '<div class="pdTools">' +
    '<button id="pdDraw" class="on">ارسم</button>' +
    '<button id="pdClose">اقفل الشكل</button>' +
    '<button id="pdClear">مسح</button>' +
    '<button id="pdUndo" disabled>تراجع</button>' +
    '<button id="pdRedo" disabled>إعادة</button>' +
    '<button id="pdRight" class="on">زوايا قائمة</button>' +
    '</div>' +
    '<div class="pdEdit" id="pdEdit"><span id="pdEditLbl" style="font-size:12.5px;font-weight:800;color:#5b6b65">المقاس</span>' +
    '<input id="pdVal" type="number" inputmode="decimal" step="0.05" min="1">' +
    '<button class="pdOk" id="pdOk">تم</button><button class="pdCancel" id="pdCancel">إلغاء</button></div>' +
    '<div class="pdHint" id="pdHint">دوس على الشاشة تحط أركان القطعة، ودوس على أي ضلع تعدّل مقاسه.</div>';
  anchor.parentNode.insertBefore(wrap, anchor);

  var $ = function (id) { return document.getElementById(id); };
  var pts = [], closed = false, drawing = true, sel = -1, rightAngles = true, frame = null;
  var undoStack = [], redoStack = [], editing = -1, syncing = false;

  function vw() { var r = $('pdSvg').getBoundingClientRect(); return { w: r.width || 340, h: r.height || 260 }; }
  function centroidOf(list) { var c = { x: 0, y: 0 }; list.forEach(function (q) { c.x += q.x; c.y += q.y; }); c.x /= list.length; c.y /= list.length; return c; }
  function areaPoly(list) { var A = 0; for (var i = 0; i < list.length; i++) { var q = list[(i + 1) % list.length]; A += list[i].x * q.y - q.x * list[i].y; } return Math.abs(A / 2); }
  function edges() {
    var out = [], n = pts.length, lim = closed ? n : n - 1;
    for (var i = 0; i < lim; i++) { var A = pts[i], B = pts[(i + 1) % n]; out.push({ i: i, A: A, B: B, len: Math.hypot(B.x - A.x, B.y - A.y) }); }
    return out;
  }
  function bbox() {
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var w = Math.max(maxX - minX, 1), h = Math.max(maxY - minY, 1), pad = Math.max(w, h) * 0.10 + 1.1;
    return { x: minX - pad * 1.45, y: minY - pad * 1.15, w: w + pad * 2.9, h: h + pad * 2.3, pad: pad };
  }
  function fitAspect(f) {
    var v = vw(), ar = v.w / v.h, w = f.w, h = f.h;
    if (w / h > ar) h = w / ar; else w = h * ar;
    var cx = f.x + f.w / 2, cy = f.y + f.h / 2;
    return { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
  }
  function ensureFrame() {
    if (!frame) { var v0 = vw(); frame = { x: -1, y: -1, w: 12, h: 12 * v0.h / v0.w }; }
    if (pts.length) {
      var b0 = bbox();
      var x0 = Math.min(frame.x, b0.x), y0 = Math.min(frame.y, b0.y);
      var x1 = Math.max(frame.x + frame.w, b0.x + b0.w), y1 = Math.max(frame.y + frame.h, b0.y + b0.h);
      if (x0 !== frame.x || y0 !== frame.y || x1 !== frame.x + frame.w || y1 !== frame.y + frame.h) frame = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    frame = fitAspect(frame);
    return frame;
  }
  function toM(px, py) { var f = ensureFrame(), v = vw(); return { x: f.x + px * (f.w / v.w), y: f.y + py * (f.h / v.h) }; }

  function snapshot() { undoStack.push(JSON.stringify({ p: pts, c: closed })); if (undoStack.length > 40) undoStack.shift(); redoStack.length = 0; upd(); }
  function restore(s) { var o = JSON.parse(s); pts = o.p.map(function (q) { return { x: q.x, y: q.y }; }); closed = o.c; drawing = !closed; sel = -1; }
  function upd() { $('pdUndo').disabled = !undoStack.length; $('pdRedo').disabled = !redoStack.length; $('pdClose').disabled = !(drawing && pts.length > 2); }

  function selfIntersects() {
    if (pts.length < 4) return false;
    var n = pts.length, E = [];
    for (var i = 0; i < n; i++) E.push([pts[i], pts[(i + 1) % n]]);
    function cross(a, b, c, d) { function ccw(p, q, r) { return (r.y - p.y) * (q.x - p.x) - (q.y - p.y) * (r.x - p.x); } return ccw(a, b, c) * ccw(a, b, d) < 0 && ccw(c, d, a) * ccw(c, d, b) < 0; }
    for (var i2 = 0; i2 < n; i2++) for (var j = i2 + 1; j < n; j++) {
      if (j === i2 || (j + 1) % n === i2 || (i2 + 1) % n === j) continue;
      if (cross(E[i2][0], E[i2][1], E[j][0], E[j][1])) return true;
    }
    return false;
  }

  function render() {
    var gG = $('pdGrid'), gS = $('pdShape'), gL = $('pdLabels');
    gG.innerHTML = ''; gS.innerHTML = ''; gL.innerHTML = '';
    var bb = ensureFrame();
    var svg = $('pdSvg');
    svg.setAttribute('viewBox', bb.x.toFixed(3) + ' ' + bb.y.toFixed(3) + ' ' + bb.w.toFixed(3) + ' ' + bb.h.toFixed(3));
    var pbb = pts.length ? bbox() : { pad: 1.5 };
    var LAB = Math.max(0.22, pbb.pad * 0.34);

    var gx0 = Math.floor(bb.x), gx1 = Math.ceil(bb.x + bb.w), gy0 = Math.floor(bb.y), gy1 = Math.ceil(bb.y + bb.h);
    for (var gx = gx0; gx <= gx1; gx++) { var l = document.createElementNS(NS, 'line'); l.setAttribute('x1', gx); l.setAttribute('y1', bb.y); l.setAttribute('x2', gx); l.setAttribute('y2', bb.y + bb.h); l.setAttribute('class', 'pdGridL'); l.setAttribute('vector-effect', 'non-scaling-stroke'); gG.appendChild(l); }
    for (var gy = gy0; gy <= gy1; gy++) { var l2 = document.createElementNS(NS, 'line'); l2.setAttribute('x1', bb.x); l2.setAttribute('y1', gy); l2.setAttribute('x2', bb.x + bb.w); l2.setAttribute('y2', gy); l2.setAttribute('class', 'pdGridL'); l2.setAttribute('vector-effect', 'non-scaling-stroke'); gG.appendChild(l2); }

    if (pts.length > 1) {
      var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(2) + ' ' + p.y.toFixed(2); }).join(' ');
      if (closed) d += ' Z';
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d); path.setAttribute('fill', closed ? 'rgba(11,107,79,.07)' : 'none'); path.setAttribute('stroke', 'none');
      gS.appendChild(path);
    }
    if (!closed && pts.length > 2) {
      var cl = document.createElementNS(NS, 'line');
      cl.setAttribute('x1', pts[pts.length - 1].x); cl.setAttribute('y1', pts[pts.length - 1].y);
      cl.setAttribute('x2', pts[0].x); cl.setAttribute('y2', pts[0].y);
      cl.setAttribute('class', 'pdClose'); cl.setAttribute('vector-effect', 'non-scaling-stroke'); gS.appendChild(cl);
    }
    var c0 = pts.length ? centroidOf(pts) : { x: 0, y: 0 };
    edges().forEach(function (e) {
      var ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', e.A.x); ln.setAttribute('y1', e.A.y); ln.setAttribute('x2', e.B.x); ln.setAttribute('y2', e.B.y);
      ln.setAttribute('class', 'pdEdge' + (sel === e.i ? ' sel' : '')); ln.setAttribute('vector-effect', 'non-scaling-stroke'); gS.appendChild(ln);
      var hit = document.createElementNS(NS, 'line');
      hit.setAttribute('x1', e.A.x); hit.setAttribute('y1', e.A.y); hit.setAttribute('x2', e.B.x); hit.setAttribute('y2', e.B.y);
      hit.setAttribute('class', 'pdHit'); hit.setAttribute('vector-effect', 'non-scaling-stroke');
      hit.addEventListener('click', function (ev) { ev.stopPropagation(); if (!drawing) openEdit(e.i); });
      gS.appendChild(hit);

      var mx = (e.A.x + e.B.x) / 2, my = (e.A.y + e.B.y) / 2;
      var ex = e.B.x - e.A.x, ey = e.B.y - e.A.y, el = Math.hypot(ex, ey) || 1;
      var nx = -ey / el, ny = ex / el;
      if ((mx - c0.x) * nx + (my - c0.y) * ny < 0) { nx = -nx; ny = -ny; }
      var off = pbb.pad * 0.75;
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', mx + nx * off); t.setAttribute('y', my + ny * off);
      t.setAttribute('font-size', LAB.toFixed(3));
      t.style.strokeWidth = (LAB * 0.18).toFixed(3) + 'px';
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'middle');
      t.setAttribute('class', 'pdLbl' + (sel === e.i ? ' sel' : ''));
      t.textContent = e.len.toFixed(2) + ' م';
      t.addEventListener('click', function (ev) { ev.stopPropagation(); if (!drawing) openEdit(e.i); });
      gL.appendChild(t);
    });
    pts.forEach(function (p) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', (LAB * 0.22).toFixed(3));
      c.setAttribute('class', 'pdV'); c.setAttribute('vector-effect', 'non-scaling-stroke'); gS.appendChild(c);
    });

    var a = (closed && pts.length > 2) ? areaPoly(pts) : 0;
    $('pdArea').textContent = a ? 'المساحة ' + a.toFixed(2) + ' م²' : 'المساحة —';
    $('pdPeri').textContent = pts.length > 1 ? 'المحيط ' + edges().reduce(function (t, e) { return t + e.len; }, 0).toFixed(2) + ' م' : 'المحيط —';

    var bad = '';
    if (pts.length > 1 && edges().some(function (e) { return e.len < 0.05; })) bad = 'فيه ضلع طوله صفر — احذفه أو عدّله.';
    else if (selfIntersects()) bad = 'الأضلاع بتتقاطع — الشكل مش صحيح.';
    $('pdHint').classList.toggle('bad', !!bad);
    if (bad) $('pdHint').textContent = bad;

    upd();
    syncToApp();
  }

  function setField(id, val) {
    var e = document.getElementById(id);
    if (!e) return false;
    var s = String(val);
    if (String(e.value) === s) return true;
    e.value = s;
    e.dispatchEvent(new Event('input', { bubbles: true }));
    e.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  function sideOfEdge(A, B) {
    var dx = Math.abs(B.x - A.x), dy = Math.abs(B.y - A.y);
    if (dx < 0.05) return (B.y > A.y ? 'S' : 'N');
    if (dy < 0.05) return (B.x > A.x ? 'E' : 'W');
    return null;
  }
  function syncToApp() {
    if (syncing || !closed || pts.length !== 4) return;
    var s = { S: null, E: null, N: null, W: null };
    for (var i = 0; i < 4; i++) {
      var A = pts[i], B = pts[(i + 1) % 4], k = sideOfEdge(A, B);
      if (!k || s[k] !== null) return;
      s[k] = Math.hypot(B.x - A.x, B.y - A.y);
    }
    var ms = document.getElementById('modeSides');
    if (ms && document.getElementById('modeSides').classList.contains('on') === false) ms.click();
    syncing = true;
    setField('sideS', s.S.toFixed(2)); setField('sideE', s.E.toFixed(2));
    setField('sideN', s.N.toFixed(2)); setField('sideW', s.W.toFixed(2));
    syncing = false;
    $('pdHint').classList.remove('bad');
    $('pdHint').textContent = 'المقاسات اتكتبت في الخانات تحت — الشكل والمقترح بيتحدثوا لوحدهم.';
  }

  function addPoint(ev) {
    if (!drawing) return;
    var svg = $('pdSvg'), r = svg.getBoundingClientRect();
    var px = (ev.clientX != null ? ev.clientX : (ev.touches && ev.touches[0].clientX)) - r.left;
    var py = (ev.clientY != null ? ev.clientY : (ev.touches && ev.touches[0].clientY)) - r.top;
    var m = toM(px, py);
    if (pts.length > 2 && Math.hypot(m.x - pts[0].x, m.y - pts[0].y) < 0.45) { closeShape(); return; }
    if (pts.length > 0) {
      var L = pts[pts.length - 1];
      if (rightAngles && pts.length > 1) {
        var A = pts[pts.length - 2], dx = L.x - A.x, dy = L.y - A.y, dl = Math.hypot(dx, dy) || 1;
        var ux = dx / dl, uy = dy / dl, pxn = -uy, pyn = ux;
        var t = (m.x - L.x) * pxn + (m.y - L.y) * pyn;
        if (Math.abs(t) < 0.3) t = (t < 0 ? -0.3 : 0.3);
        m = { x: L.x + pxn * t, y: L.y + pyn * t };
      }
      m.x = Math.round(m.x * 10) / 10; m.y = Math.round(m.y * 10) / 10;
    }
    snapshot();
    pts.push({ x: Math.round(m.x * 100) / 100, y: Math.round(m.y * 100) / 100 });
    render();
  }
  function closeShape() {
    if (pts.length < 3) return;
    snapshot(); closed = true; drawing = false; render();
  }
  function openEdit(i) {
    editing = i; sel = i; render();
    var e = edges()[i];
    $('pdEditLbl').textContent = 'الضلع ' + (i + 1) + ' (م)';
    $('pdVal').value = (Math.round(e.len * 100) / 100);
    $('pdEdit').classList.add('on');
    setTimeout(function () { $('pdVal').focus(); $('pdVal').select(); }, 80);
  }
  function closeEdit() { editing = -1; sel = -1; $('pdEdit').classList.remove('on'); render(); }
  function applyEdit() {
    var v = parseFloat($('pdVal').value);
    if (!isFinite(v) || v < 1 || v > 300) { $('pdHint').classList.add('bad'); $('pdHint').textContent = 'اكتب مقاس بين ١ و٣٠٠ متر.'; return; }
    var i = editing; if (i < 0) return;
    snapshot();
    var e = edges()[i], old = e.len;
    if (old > 1e-6) {
      var ux = (e.B.x - e.A.x) / old, uy = (e.B.y - e.A.y) / old, delta = v - old, n = pts.length;
      if (!closed) { e.B.x += ux * delta; e.B.y += uy * delta; }
      else if (n % 2 === 0) {
        var j = (i + n / 2) % n, k = (i + 1) % n;
        while (true) { pts[k].x += ux * delta; pts[k].y += uy * delta; if (k === j) break; k = (k + 1) % n; }
      } else {
        for (var q = 1; q < n; q++) { var kk = (i + q) % n; pts[kk].x += ux * delta; pts[kk].y += uy * delta; }
      }
    }
    closeEdit();
  }

  $('pdSvg').addEventListener('click', addPoint);
  $('pdDraw').addEventListener('click', function () { drawing = true; closed = false; $('pdDraw').classList.add('on'); render(); });
  $('pdClose').addEventListener('click', closeShape);
  $('pdClear').addEventListener('click', function () { snapshot(); pts = []; closed = false; drawing = true; sel = -1; frame = null; $('pdHint').classList.remove('bad'); $('pdHint').textContent = 'دوس على الشاشة تحط أول ركن.'; render(); });
  $('pdUndo').addEventListener('click', function () { if (!undoStack.length) return; redoStack.push(JSON.stringify({ p: pts, c: closed })); restore(undoStack.pop()); render(); });
  $('pdRedo').addEventListener('click', function () { if (!redoStack.length) return; undoStack.push(JSON.stringify({ p: pts, c: closed })); restore(redoStack.pop()); render(); });
  $('pdRight').addEventListener('click', function () { rightAngles = !rightAngles; $('pdRight').classList.toggle('on', rightAngles); });
  $('pdOk').addEventListener('click', applyEdit);
  $('pdCancel').addEventListener('click', closeEdit);
  $('pdVal').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') applyEdit(); });

  // البداية: خد مقاسات الخانات اللي فوق لو موجودة
  function seedFromFields() {
    var s = parseFloat((document.getElementById('sideS') || {}).value) || 12.5;
    var d = parseFloat((document.getElementById('sideE') || {}).value) || 12.5;
    pts = [{ x: 0, y: 0 }, { x: s, y: 0 }, { x: s, y: d }, { x: 0, y: d }];
    closed = true; drawing = false; frame = null;
  }
  seedFromFields();
  setTimeout(function () { render(); }, 60);
  window.addEventListener('resize', function () { frame = null; render(); });
})();
