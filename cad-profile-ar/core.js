/* CAD Profile AR — core: DXF in -> stations/elevations -> LandXML / CSV / DXF out */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CadProfile = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function num(v, d) { var n = parseFloat(v); return isFinite(n) ? n : (d === undefined ? 0 : d); }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function r6(v) { return Math.round(v * 1e6) / 1e6; }

  /* ---------------- DXF parsing ---------------- */

  function parseDxf(text) {
    if (!text || text.length < 20) throw new Error('الملف فاضي أو مش ملف DXF.');
    if (text.slice(0, 40).indexOf('AutoCAD Binary DXF') !== -1) {
      throw new Error('ده DXF ثنائي (Binary). افتحه في الأوتوكاد واحفظه تاني بصيغة DXF نصية (ASCII).');
    }
    var lines = text.split(/\r\n|\r|\n/);
    var pairs = [];
    for (var i = 0; i < lines.length; i++) {
      var code = parseInt(lines[i].trim(), 10);
      if (!isFinite(code)) continue;
      var val = (i + 1 < lines.length) ? lines[i + 1] : '';
      pairs.push([code, val]);
      i++;
    }

    var entities = [];
    var section = null, wantSection = false, cur = null;
    function push() { if (cur) { entities.push(cur); cur = null; } }
    for (var k = 0; k < pairs.length; k++) {
      var c = pairs[k][0], v = String(pairs[k][1]).trim();
      if (c === 0) {
        var t = v.toUpperCase();
        if (t === 'SECTION') { wantSection = true; push(); continue; }
        if (t === 'ENDSEC') { push(); section = null; continue; }
        if (t === 'EOF') break;
        if (section === 'ENTITIES') {
          push();
          cur = { type: t, data: {} };
        }
        continue;
      }
      if (wantSection && c === 2) { section = v.toUpperCase(); wantSection = false; continue; }
      if (section === 'ENTITIES' && cur) {
        (cur.data[c] || (cur.data[c] = [])).push(v);
      }
    }
    push();

    /* assemble entities with geometry */
    var out = [], warnings = [];
    var i2 = 0;
    while (i2 < entities.length) {
      var e = entities[i2];
      var d = e.data;
      var layer = (d[8] && d[8][0]) || '0';
      if (e.type === 'LWPOLYLINE') {
        var xs = d[10] || [], ys = d[20] || [], z = num((d[38] || ['0'])[0], 0);
        var pts = [];
        for (var j = 0; j < Math.min(xs.length, ys.length); j++) pts.push({ x: num(xs[j]), y: num(ys[j]), z: z });
        var flags = num((d[70] || ['0'])[0], 0);
        if (pts.length >= 2) out.push({ type: 'POLYLINE', layer: layer, points: pts, closed: !!(flags & 1) });
        i2++; continue;
      }
      if (e.type === 'POLYLINE') {
        var flagsP = num((d[70] || ['0'])[0], 0);
        var ptsP = [], k2 = i2 + 1;
        while (k2 < entities.length && entities[k2].type === 'VERTEX') {
          var vd = entities[k2].data;
          ptsP.push({ x: num((vd[10] || ['0'])[0]), y: num((vd[20] || ['0'])[0]), z: num((vd[30] || ['0'])[0]) });
          k2++;
        }
        if (k2 < entities.length && entities[k2].type === 'SEQEND') k2++;
        if (ptsP.length >= 2) out.push({ type: (flagsP & 8) ? 'POLYLINE3D' : 'POLYLINE', layer: layer, points: ptsP, closed: !!(flagsP & 1) });
        i2 = k2; continue;
      }
      if (e.type === 'LINE') {
        var p1 = { x: num((d[10] || ['0'])[0]), y: num((d[20] || ['0'])[0]) };
        var p2 = { x: num((d[11] || ['0'])[0]), y: num((d[21] || ['0'])[0]) };
        out.push({ type: 'LINE', layer: layer, points: [p1, p2], closed: false });
        i2++; continue;
      }
      if (e.type === 'POINT') {
        out.push({ type: 'POINT', layer: layer, points: [{ x: num((d[10] || ['0'])[0]), y: num((d[20] || ['0'])[0]) }], closed: false });
        i2++; continue;
      }
      if (e.type === 'INSERT') {
        warnings.push('فيه بلوكات (INSERT) على اللاير ' + layer + ' — البروفايل جوّا البلوك مش بيتقرا. اعمل Explode للبلوك الأول.');
      }
      i2++;
    }
    if (!out.length) {
      throw new Error('مالقيتش أي خطوط أو بوليلاين في الملف. اتأكد إن البروفايل مرسوم بـ LINE أو LWPOLYLINE أو POLYLINE.');
    }
    return { entities: out, warnings: warnings };
  }

  /* chain loose LINE / POINT entities per layer into one candidate */
  function chainByLayer(entities) {
    var byLayer = {};
    entities.forEach(function (e) {
      (byLayer[e.layer] || (byLayer[e.layer] = [])).push(e);
    });
    var cands = [];
    Object.keys(byLayer).forEach(function (layer) {
      var list = byLayer[layer];
      var polys = list.filter(function (e) { return e.type === 'POLYLINE' || e.type === 'POLYLINE3D'; });
      polys.forEach(function (p, idx) {
        cands.push({
          id: layer + '#p' + idx, label: layer + ' — بوليلاين', layer: layer,
          kind: p.type, points: p.points.slice(), closed: p.closed
        });
      });
      var lines = list.filter(function (e) { return e.type === 'LINE'; });
      if (lines.length) {
        var chains = chainLines(lines);
        chains.forEach(function (ch, idx) {
          if (ch.length >= 2) {
            cands.push({
              id: layer + '#l' + idx,
              label: layer + ' — ' + (lines.length > 1 ? 'خطوط متصلة' : 'خط'),
              layer: layer, kind: 'LINE', points: ch, closed: false
            });
          }
        });
      }
      var pts = list.filter(function (e) { return e.type === 'POINT'; });
      if (pts.length >= 2) {
        var arr = pts.map(function (p) { return p.points[0]; }).sort(function (a, b) { return a.x - b.x; });
        cands.push({ id: layer + '#pt', label: layer + ' — نقاط', layer: layer, kind: 'POINT', points: arr, closed: false });
      }
    });
    return cands;
  }

  function samePt(a, b, tol) {
    return Math.abs(a.x - b.x) <= tol && Math.abs(a.y - b.y) <= tol;
  }

  function chainLines(lines) {
    var tol = 0.001;
    var pool = lines.slice();
    var chains = [];
    while (pool.length) {
      var cur = pool.shift();
      var pts = [cur.points[0], cur.points[1]];
      var grew = true;
      while (grew) {
        grew = false;
        for (var i = 0; i < pool.length; i++) {
          var L = pool[i];
          if (samePt(pts[pts.length - 1], L.points[0], tol)) { pts.push(L.points[1]); pool.splice(i, 1); grew = true; break; }
          if (samePt(pts[pts.length - 1], L.points[1], tol)) { pts.push(L.points[0]); pool.splice(i, 1); grew = true; break; }
          if (samePt(pts[0], L.points[1], tol)) { pts.unshift(L.points[0]); pool.splice(i, 1); grew = true; break; }
          if (samePt(pts[0], L.points[0], tol)) { pts.unshift(L.points[1]); pool.splice(i, 1); grew = true; break; }
        }
      }
      chains.push(pts);
    }
    return chains;
  }

  function buildCandidates(parsed) {
    return chainByLayer(parsed.entities).filter(function (c) { return c.points.length >= 2; });
  }

  /* ---------------- extraction ---------------- */

  /* opts: {staStart, staScale, vScale, yOrigin, absoluteX, dedupe} */
  function extract(points, opts) {
    opts = opts || {};
    var staStart = num(opts.staStart, 0);
    var staScale = num(opts.staScale, 1) || 1;
    var vScale = num(opts.vScale, 1) || 1;
    var yOrigin = num(opts.yOrigin, 0);
    var dedupe = opts.dedupe !== false;

    var pts = points.map(function (p) { return { x: num(p.x), y: num(p.y) }; });
    if (pts.length < 2) throw new Error('الخط فيه أقل من نقطتين.');
    pts.sort(function (a, b) { return a.x - b.x; });

    var x0 = pts[0].x;
    var out = pts.map(function (p) {
      var sta = opts.absoluteX ? (p.x * staScale) : ((p.x - x0) * staScale + staStart);
      var elev = yOrigin + (p.y - yOrigin) / vScale;
      return { sta: r3(sta), elev: r3(elev) };
    });

    var dropped = 0;
    if (dedupe) {
      var clean = [];
      for (var i = 0; i < out.length; i++) {
        if (clean.length && Math.abs(out[i].sta - clean[clean.length - 1].sta) < 0.0005) {
          clean[clean.length - 1] = out[i];
          dropped++;
        } else clean.push(out[i]);
      }
      out = clean;
    }
    if (out.length < 2) throw new Error('بعد التنضيف فضلت نقطة واحدة — البروفايل مش صالح.');
    return { points: out, dropped: dropped };
  }

  function parsePairs(text) {
    var rows = String(text || '').split(/\r?\n/);
    var pts = [];
    rows.forEach(function (line) {
      var l = line.trim();
      if (!l) return;
      l = l.replace(/[٠-٩]/g, function (ch) { return String(ch.charCodeAt(0) - 0x0660); })
           .replace(/[۰-۹]/g, function (ch) { return String(ch.charCodeAt(0) - 0x06F0); });
      var parts = l.split(/[,;\t ]+/).filter(Boolean);
      if (parts.length < 2) return;
      var a = parseFloat(parts[0].replace(',', '.')), b = parseFloat(parts[1].replace(',', '.'));
      if (!isFinite(a) || !isFinite(b)) return;
      pts.push({ sta: a, elev: b });
    });
    pts.sort(function (p, q) { return p.sta - q.sta; });
    if (pts.length < 2) throw new Error('محتاج سطرين على الأقل بالشكل: محطة, منسوب');
    return pts;
  }

  function stats(points) {
    var length = points[points.length - 1].sta - points[0].sta;
    var minE = Infinity, maxE = -Infinity, maxG = 0, maxGAt = null, minG = 0, minGAt = null;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (p.elev < minE) minE = p.elev;
      if (p.elev > maxE) maxE = p.elev;
      if (i > 0) {
        var d = p.sta - points[i - 1].sta;
        if (d > 0.0005) {
          var g = (p.elev - points[i - 1].elev) / d * 100;
          if (g > maxG) { maxG = g; maxGAt = p.sta; }
          if (g < minG) { minG = g; minGAt = p.sta; }
        }
      }
    }
    return {
      count: points.length, length: r3(length),
      staStart: points[0].sta, staEnd: points[points.length - 1].sta,
      minElev: r3(minE), maxElev: r3(maxE),
      rise: r3(points[points.length - 1].elev - points[0].elev),
      maxGrade: Math.round(maxG * 100) / 100, maxGradeAt: maxGAt,
      minGrade: Math.round(minG * 100) / 100, minGradeAt: minGAt
    };
  }

  /* ---------------- outputs ---------------- */

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function safeName(s, fallback) {
    var t = String(s || '').replace(/[\\\/:*?"<>|&<>\r\n\t]/g, '-').replace(/\s+/g, ' ').trim();
    return t || fallback;
  }
  function f3(v) { return (Math.round(v * 1000) / 1000).toFixed(3); }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function toLandXml(points, opts) {
    opts = opts || {};
    var profileName = safeName(opts.name, 'Profile-1');
    var alignName = safeName(opts.alignmentName, 'Alignment-1');
    var desc = opts.desc ? String(opts.desc).slice(0, 200) : '';
    var staStart = points[0].sta;
    var length = points[points.length - 1].sta - staStart;
    var d = new Date();
    var date = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    var time = pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());

    var pvi = points.map(function (p) {
      return '          <PVI>' + f3(p.sta) + ' ' + f3(p.elev) + '</PVI>';
    }).join('\n');

    var surf = '';
    if (opts.includeProfSurf) {
      var list = points.map(function (p) { return f3(p.sta) + ' ' + f3(p.elev); }).join(' ');
      surf = '        <ProfSurf name="' + esc(profileName) + '-Surface"' + (desc ? ' desc="' + esc(desc) + '"' : '') + '>\n' +
             '          <PntList2D>' + list + '</PntList2D>\n' +
             '        </ProfSurf>\n';
    }

    return '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<LandXML xmlns="http://www.landxml.org/schema/LandXML-1.2" version="1.2" date="' + date + '" time="' + time + '" language="English" readOnly="false">\n' +
      '  <Units>\n' +
      '    <Metric linearUnit="meter" areaUnit="squareMeter" volumeUnit="cubicMeter" temperatureUnit="celsius" pressureUnit="milliBars" angularUnit="decimal degrees" directionUnit="decimal degrees"/>\n' +
      '  </Units>\n' +
      '  <Application name="CAD Profile AR" desc="AutoCAD profile to LandXML profile converter" manufacturer="Instinct" version="1.0"/>\n' +
      '  <Alignments name="Alignments">\n' +
      '    <Alignment name="' + esc(alignName) + '" length="' + f3(length) + '" staStart="' + f3(staStart) + '"' + (desc ? ' desc="' + esc(desc) + '"' : '') + '>\n' +
      '      <CoordGeom>\n' +
      '        <Line><Start>0.000 0.000</Start><End>0.000 ' + f3(length) + '</End></Line>\n' +
      '      </CoordGeom>\n' +
      '      <Profile name="' + esc(profileName) + '" staStart="' + f3(staStart) + '"' + (desc ? ' desc="' + esc(desc) + '"' : '') + '>\n' +
      surf +
      '        <ProfAlign name="' + esc(profileName) + '-Align">\n' +
      pvi + '\n' +
      '        </ProfAlign>\n' +
      '      </Profile>\n' +
      '    </Alignment>\n' +
      '  </Alignments>\n' +
      '</LandXML>\n';
  }

  function toCsv(points, opts) {
    opts = opts || {};
    var lines = ['Station,Elevation'];
    if (opts.withGrade) lines[0] += ',Grade(%)';
    points.forEach(function (p, i) {
      var row = f3(p.sta) + ',' + f3(p.elev);
      if (opts.withGrade) {
        var g = '';
        if (i > 0) {
          var d = p.sta - points[i - 1].sta;
          if (d > 0.0005) g = ((p.elev - points[i - 1].elev) / d * 100).toFixed(3);
        }
        row += ',' + g;
      }
      lines.push(row);
    });
    return lines.join('\r\n') + '\r\n';
  }

  /* Civil 3D "Create Profile From File" format: "station elevation" per line,
     space separated, no header, no blank lines, ascending stations, no '+' signs */
  function toProfileTxt(points) {
    return points.map(function (p) { return f3(p.sta) + ' ' + f3(p.elev); }).join('\r\n') + '\r\n';
  }

  /* R12 DXF of the profile, drawn to scale (1 unit = 1 m), optional vertical exaggeration */
  function toDxf(points, opts) {
    opts = opts || {};
    var ve = num(opts.ve, 1) || 1;
    var base = points[0].sta;
    var x0 = points[0].sta, x1 = points[points.length - 1].sta;
    var y0 = Math.min.apply(null, points.map(function (p) { return p.elev; }));
    var y1 = Math.max.apply(null, points.map(function (p) { return p.elev; }));
    var out = [];
    function L() { out.push(Array.prototype.join.call(arguments, '\r\n')); }

    /* HEADER */
    L('0', 'SECTION', '2', 'HEADER',
      '9', '$ACADVER', '1', 'AC1009',
      '9', '$INSUNITS', '70', '6',
      '9', '$EXTMIN', '10', x0.toFixed(3), '20', y0.toFixed(3), '30', '0.0',
      '9', '$EXTMAX', '10', x1.toFixed(3), '20', (y0 + (y1 - y0) * ve).toFixed(3), '30', '0.0',
      '0', 'ENDSEC');

    /* TABLES + LAYERS */
    L('0', 'SECTION', '2', 'TABLES',
      '0', 'TABLE', '2', 'LAYER', '70', '4',
      '0', 'LAYER', '2', 'PROFILE', '70', '0', '62', '5', '6', 'CONTINUOUS',
      '0', 'LAYER', '2', 'GRID', '70', '0', '62', '8', '6', 'CONTINUOUS',
      '0', 'LAYER', '2', 'LABELS', '70', '0', '62', '2', '6', 'CONTINUOUS',
      '0', 'ENDTAB',
      '0', 'ENDSEC');

    var ents = [];
    function E() { ents.push(Array.prototype.join.call(arguments, '\r\n')); }

    /* absolute elevation on Y (so the DXF keeps real levels); exaggeration pivots on the lowest point */
    function yOf(e) { return y0 + (e - y0) * ve; }

    /* profile polyline */
    E('0', 'POLYLINE', '8', 'PROFILE', '66', '1', '70', '0',
      '10', '0.0', '20', '0.0', '30', '0.0');
    points.forEach(function (p) {
      E('0', 'VERTEX', '8', 'PROFILE', '10', (p.sta - base).toFixed(3), '20', yOf(p.elev).toFixed(3), '30', '0.0');
    });
    E('0', 'SEQEND', '8', 'PROFILE');

    /* grid: station lines every step, elevation lines every step */
    var span = Math.max(x1 - x0, 1);
    var staStep = niceStep(span / 10);
    var elevStep = niceStep((y1 - y0) / 5) || 1;
    for (var s = Math.ceil(x0 / staStep) * staStep; s <= x1 + 1e-6; s += staStep) {
      E('0', 'LINE', '8', 'GRID', '10', (s - base).toFixed(3), '20', yOf(y0).toFixed(3), '30', '0.0',
        '11', (s - base).toFixed(3), '21', yOf(y1).toFixed(3), '31', '0.0');
    }
    for (var e = Math.ceil(y0 / elevStep) * elevStep; e <= y1 + 1e-6; e += elevStep) {
      E('0', 'LINE', '8', 'GRID', '10', '0.0', '20', yOf(e).toFixed(3), '30', '0.0',
        '11', (x1 - base).toFixed(3), '21', yOf(e).toFixed(3), '31', '0.0');
    }

    /* labels */
    var h = Math.max((y1 - y0) * ve / 30, 0.25);
    for (var s2 = Math.ceil(x0 / staStep) * staStep; s2 <= x1 + 1e-6; s2 += staStep) {
      E('0', 'TEXT', '8', 'LABELS', '10', (s2 - base).toFixed(3), '20', (yOf(y0) - h * 2).toFixed(3), '30', '0.0',
        '40', h.toFixed(3), '1', staLabel(s2));
    }
    for (var e2 = Math.ceil(y0 / elevStep) * elevStep; e2 <= y1 + 1e-6; e2 += elevStep) {
      E('0', 'TEXT', '8', 'LABELS', '10', (-h * 6).toFixed(3), '20', yOf(e2).toFixed(3), '30', '0.0',
        '40', h.toFixed(3), '1', e2.toFixed(2));
    }

    L('0', 'SECTION', '2', 'ENTITIES');
    out = out.concat(ents);
    L('0', 'ENDSEC', '0', 'EOF');
    return out.join('\r\n') + '\r\n';
  }

  function niceStep(raw) {
    if (!(raw > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var n = raw / p;
    var m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return m * p;
  }

  function staLabel(sta) {
    var km = Math.floor(sta / 1000);
    var m = sta - km * 1000;
    return km + '+' + (m < 100 ? (m < 10 ? '00' : '0') : '') + m.toFixed(0);
  }

  function fmtSta(sta) { return staLabel(sta); }

  return {
    parseDxf: parseDxf,
    buildCandidates: buildCandidates,
    extract: extract,
    parsePairs: parsePairs,
    stats: stats,
    toLandXml: toLandXml,
    toCsv: toCsv,
    toProfileTxt: toProfileTxt,
    toDxf: toDxf,
    fmtSta: fmtSta,
    version: '1.0.0'
  };
});
