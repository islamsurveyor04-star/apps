/* app.js — واجهة التطبيق والرسم */
(function () {
  'use strict';
  var L = window.ArchLayout, E = window.ArchExport;
  var state = { input: null, result: null, proposals: [], current: 0, view: '2d', mode: 'sides' };

  function $(id) { return document.getElementById(id); }
  // أي عنصر مش موجود في الصفحة بيرجع القيمة الافتراضية — عشان app.js يشتغل مع أي HTML قديم من غير ما يقع
  function num(id, dflt) { var el = $(id); if (!el) return dflt; var v = parseFloat(el.value); return isFinite(v) ? v : dflt; }
  function chk(id) { var el = $(id); return !!(el && el.checked); }
  function sel(id, dflt) { var el = $(id); return (el && el.value) ? el.value : dflt; }

  /* ---------- إدخال الأرض بالأضلاع ---------- */
  function sideVals() {
    return {
      S: { k: 'S', name: 'القبلي', len: num('sideS', 9.1), sb: num('sbS', 0) },
      E: { k: 'E', name: 'اليمين', len: num('sideE', 15.1), sb: num('sbE', 0) },
      N: { k: 'N', name: 'البحري', len: num('sideN', 9.1), sb: num('sbN', 0) },
      W: { k: 'W', name: 'الشمال', len: num('sideW', 15.1), sb: num('sbW', 0) }
    };
  }

  function ringOf(v, street) {
    var order = ['S', 'E', 'N', 'W'];
    var i = order.indexOf(street);
    if (i < 0) i = 0;
    var rot = order.slice(i).concat(order.slice(0, i));
    return rot.map(function (k) { return v[k]; });
  }

  function derive() {
    var v = sideVals(), street = $('streetSide').value;
    var r = ringOf(v, street);           // 0 أمامي (الشارع) 1 يمين 2 خلفي 3 شمال
    var front = r[0], right = r[1], rear = r[2], left = r[3];
    var width = Math.min(front.len, rear.len);
    var off = Math.abs(front.len - rear.len) / 2;
    var avgSide = (right.len + left.len) / 2;
    var depth = Math.sqrt(Math.max(0.04, avgSide * avgSide - off * off));
    return {
      front: front, right: right, rear: rear, left: left, street: street,
      width: width, depth: depth, off: off, avgSide: avgSide,
      plotW: width, plotD: depth, buildW: Math.max(0.5, width - left.sb - right.sb), buildD: Math.max(0.5, depth - front.sb - rear.sb)
    };
  }

  function syncSides() {
    if (state.mode !== 'sides') return null;
    var d = derive();
    $('plotW').value = d.plotW.toFixed(2);
    $('plotD').value = d.plotD.toFixed(2);
    $('setFront').value = d.front.sb.toFixed(2);
    $('setRear').value = d.rear.sb.toFixed(2);
    // setSide1 = الجانب الشمال (غرب) = يسار المسقط، setSide2 = اليمين (شرق) = يمين المسقط
    $('setSide1').value = d.left.sb.toFixed(2);
    $('setSide2').value = d.right.sb.toFixed(2);
    $('streetDir').value = ({ S: 'south', N: 'north', E: 'east', W: 'west' })[d.street] || 'south';
    var note = 'المقاسات: الضلع الأمامي (الشارع) ' + fmt(d.front.len) + ' م، اليمين ' + fmt(d.right.len) +
      ' م، الخلفي ' + fmt(d.rear.len) + ' م، الشمال ' + fmt(d.left.len) + ' م. ' +
      'الأرض: ' + fmt(d.width) + ' × ' + fmt(d.depth) + ' م (' + fmt(d.width * d.depth) + ' م²)' +
      (Math.abs(d.front.len - d.rear.len) > 0.01 ? ' — الأرض مش مستطيلة، فالتوزيع جوّه أكبر مستطيل جواها.' : '.') +
      ' بعد الارتدادات: مساحة بناء ' + fmt(d.buildW) + ' × ' + fmt(d.buildD) + ' = ' + fmt(d.buildW * d.buildD) + ' م².';
    var el = $('shapeNote'); if (el) el.textContent = note;
    return d;
  }

  function drawSketch() {
    var cv = $('sketch'); if (!cv) return;
    var ctx = cv.getContext('2d');
    var W = cv.width, H = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    drawLogo(ctx, W, 8);
    if (state.mode !== 'sides') return;
    var d = derive();
    var a = d.front.len, c = d.rear.len, h = d.depth;
    var pad = 90;
    var s = Math.min((W - pad * 2) / Math.max(a, c, 1), (H - pad * 2) / Math.max(h, 1));
    s = Math.min(s, 120);
    var ox = (W - a * s) / 2, oy = H - pad;
    function X(x) { return ox + x * s; }
    function Y(y) { return oy - y * s; }
    // الشارع
    ctx.fillStyle = '#eef2f5';
    ctx.fillRect(X(0) - 10, Y(0), a * s + 20, 46);
    ctx.fillStyle = '#4a5450'; ctx.font = 'bold 20px Tahoma'; ctx.textAlign = 'center';
    ctx.fillText('الشارع', X(a / 2), Y(0) + 30);
    // الأرض (شبه منحرف متماثل)
    var x0 = 0, x1 = a, x2 = (a + c) / 2, x3 = (a - c) / 2;
    ctx.beginPath();
    ctx.moveTo(X(x0), Y(0)); ctx.lineTo(X(x1), Y(0)); ctx.lineTo(X(x2), Y(h)); ctx.lineTo(X(x3), Y(h)); ctx.closePath();
    ctx.fillStyle = '#f4faf7'; ctx.fill();
    ctx.strokeStyle = '#0b6b4f'; ctx.lineWidth = 3; ctx.stroke();
    // مساحة البناء
    var bx = (a - d.width) / 2 + d.left.sb, by = d.front.sb;
    ctx.setLineDash([8, 6]); ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 2;
    ctx.strokeRect(X(bx), Y(by + d.buildD), d.buildW * s, d.buildD * s);
    ctx.setLineDash([]);
    ctx.fillStyle = '#b3261e'; ctx.font = 'bold 16px Tahoma';
    ctx.fillText('مساحة البناء', X(bx + d.buildW / 2), Y(by + d.buildD / 2) - 4);
    ctx.font = 'bold 18px Tahoma';
    ctx.fillText(fmt(d.buildW * d.buildD) + ' م²', X(bx + d.buildW / 2), Y(by + d.buildD / 2) + 20);
    // الأطوال
    ctx.fillStyle = '#0d0f0e'; ctx.font = 'bold 17px Tahoma';
    ctx.fillText('القبلي ' + fmt(a) + ' م', X(a / 2), Y(0) + 70);
    ctx.fillText('الخلفي ' + fmt(c) + ' م', X((x2 + x3) / 2), Y(h) - 22);
    ctx.save(); ctx.translate(X(a) + 34, (Y(0) + Y(h)) / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText('اليمين ' + fmt(d.right.len) + ' م', 0, 0); ctx.restore();
    ctx.save(); ctx.translate(X(0) - 34, (Y(0) + Y(h)) / 2); ctx.rotate(Math.PI / 2);
    ctx.fillText('الشمال ' + fmt(d.left.len) + ' م', 0, 0); ctx.restore();
    // الارتدادات (تظهر بس لو أكبر من صفر)
    ctx.fillStyle = '#8a5a00'; ctx.font = '14px Tahoma';
    if (d.front.sb > 0.01) ctx.fillText('ارتداد ' + fmt(d.front.sb), X(a / 2) + 60, Y(d.front.sb / 2) + 5);
    if (d.rear.sb > 0.01) ctx.fillText('ارتداد ' + fmt(d.rear.sb), X((x2 + x3) / 2) + 60, Y(h) + 16);
    if (d.right.sb > 0.01) ctx.fillText('ارتداد ' + fmt(d.right.sb), X(a) - 46, (Y(0) + Y(h)) / 2);
    if (d.left.sb > 0.01) ctx.fillText('ارتداد ' + fmt(d.left.sb), X(0) + 46, (Y(0) + Y(h)) / 2);
  }

  function setMode(m) {
    state.mode = m;
    $('sidesBox').classList.toggle('hidden', m !== 'sides');
    $('quickBox').classList.toggle('hidden', m === 'sides');
    $('modeSides').className = 'small' + (m === 'sides' ? '' : ' ghost');
    $('modeQuick').className = 'small' + (m === 'quick' ? '' : ' ghost');
    if (m === 'sides') { syncSides(); drawSketch(); }
  }

  function readInput() {
    if (state.mode === 'sides') syncSides();
    var inp = L.defaults();
    inp.plotW = num('plotW', 0); inp.plotD = num('plotD', 0);
    inp.streetDir = sel('streetDir', 'south');
    inp.entranceMode = sel('entranceMode', 'separate'); inp.streetWidth = num('streetWidth', 8);
    inp.structure = ($('structure') || {}).value || 'bearing';
    inp.stairPos = ($('stairPos') || {}).value || 'inside';
    inp.villageRule = !($('villageRule') && $('villageRule').value === 'off');
    inp.codeMin = !!($('codeMin') && $('codeMin').value === 'on');
    inp.pinStairEnd = ($('pinStairEnd') || {}).value || 'none';
    inp.setFront = num('setFront', 0); inp.setRear = num('setRear', 0);
    inp.setSide1 = num('setSide1', 0); inp.setSide2 = num('setSide2', 0);
    inp.floorsGround = num('floorsGround', 1); inp.floorsRepeat = num('floorsRepeat', 0);
    inp.beds = num('beds', 0); inp.baths = num('baths', 0); inp.kitchens = num('kitchens', 1);
    inp.corridorW = num('corridorW', 1.2);
    inp.elevator = chk('elevator'); inp.ensuite = chk('ensuite');
    inp.elevatorW = num('elevatorW', 1.6); inp.elevatorD = num('elevatorD', 1.8);
    inp.reception = chk('reception'); inp.living = chk('living'); inp.guestWC = chk('guestWC');
    inp.stairs = chk('stairs'); inp.lightwell = chk('lightwell'); inp.laundry = chk('laundry');
    inp.store = chk('store'); inp.shop = chk('shop'); inp.parking = chk('parking');
    inp.corner = chk('corner');   // أرض ناصية: السلم ما يبقاش على واجهة الشارع (R36)
    inp.streetOnPlot = inp.streetDir !== 'none';
    if (!inp.streetOnPlot) { inp.shop = false; }
    return inp;
  }

  function writeInput(inp) {
    ['plotW','plotD','setFront','setRear','setSide1','setSide2','floorsGround','floorsRepeat','beds','baths','kitchens','corridorW','streetWidth','elevatorW','elevatorD'].forEach(function (k) {
      if (inp[k] !== undefined) $(k).value = inp[k];
    });
    $('streetDir').value = inp.streetDir;
    if (inp.structure && $('structure')) $('structure').value = inp.structure;
    if (inp.stairPos && $('stairPos')) $('stairPos').value = inp.stairPos;
    if (inp.pinStairEnd && $('pinStairEnd')) $('pinStairEnd').value = inp.pinStairEnd;
    if (inp.entranceMode) $('entranceMode').value = inp.entranceMode;
    ['reception','living','guestWC','stairs','lightwell','laundry','store','shop','parking','elevator','ensuite'].forEach(function (k) {
      if (inp[k] !== undefined) $(k).checked = !!inp[k];
    });
    syncChips();
    if (state.mode === 'sides') {
      var w = +inp.plotW || 9.1, dd = +inp.plotD || 15.1;
      var f = +inp.setFront || 0, r = +inp.setRear || 0, s1 = +inp.setSide1 || 0, s2 = +inp.setSide2 || 0;
      var wi = Math.max(1, w), di = Math.max(1, dd);
      var sd = { south: 'S', north: 'N', east: 'E', west: 'W' }[inp.streetDir] || 'S';
      $('streetSide').value = sd;
      $('sideS').value = wi.toFixed(2);
      $('sideN').value = wi.toFixed(2);
      $('sideE').value = di.toFixed(2);
      $('sideW').value = di.toFixed(2);
      $('sbS').value = (sd === 'N' ? r : f).toFixed(2);
      $('sbN').value = (sd === 'N' ? f : r).toFixed(2);
      $('sbE').value = s1.toFixed(2);
      $('sbW').value = s2.toFixed(2);
      syncSides(); drawSketch();
    }
  }

  function syncChips() {
    Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (c) {
      var i = c.querySelector('input');
      c.classList.toggle('on', i.checked);
    });
  }

  function showMsg(html, kind) {
    $('msg').innerHTML = html ? '<div class="card ' + (kind === 'err' ? 'err' : 'okbox') + '">' + html + '</div>' : '';
  }

  function run() {
    var inp = readInput();
    var res;
    try { res = L.generate(inp); }
    catch (e) { showMsg('حصل خطأ غير متوقع في التوليد: ' + e.message, 'err'); return; }
    state.input = inp; state.result = res;
    state.proposals = (res.proposals || []).slice();
    state.current = 0;

    if (!(res.proposals || []).length) {
      $('results').classList.add('hidden');
      var extra = '';
      if (res.invalid && res.invalid.length) {
        extra = '<div style="margin-top:10px;font-weight:700">أقرب بدائل (مخالفة، مش بنسلّمها كحل):</div><ul class="warn">' +
          res.invalid.slice(0, 3).map(function (p) { return '<li class="warn-hard">' + p.name + ': ' + p.hard.join(' | ') + '</li>'; }).join('') + '</ul>';
      }
      showMsg('<b>مفيش حل منطقي للطلب ده:</b><br>' + (res.error || '') + extra, 'err');
      return;
    }
    var realCount0 = (res.realistic || []).length;
    if (!(res.valid || []).length && realCount0) {
      var realTxt = '<b style="color:#8a6d3b">مفيش حل بمقاسات مريحة على المساحة دي، لكن فيه ' + realCount0 + ' مقترح واقعي قابل للتنفيذ بتنازلات مكتوبة.</b>' +
        '<div class="hint">كل مقترح تحت مكتوب فيه مقاساته وصافي مساحاته، وتحت الجدول قايمة التنازلات اللي فيه (أوضة أضيق من المريح، صالة أصغر، باب على غير صالة…). مفيش فراغ مطلوب محذوف في أي منهم.</div>';
      if (res.error) realTxt += '<div class="hint">' + res.error + '</div>';
      showMsg(realTxt, 'ok');
    } else if (!(res.valid || []).length) {
      // مفيش اقتراح كامل: نعرض أقرب حل ناقص بالرسم والجدول، مع السبب الرقمي
      var near = (res.incomplete || [])[0] || (res.invalid || [])[0];
      var missTxt = near && near.missing && near.missing.length
        ? ' — المحذوف في أقرب حل: ' + near.missing.map(function (m) { return m.name + (m.missing > 1 ? ' ×' + m.missing : ''); }).join('، ')
        : '';
      showMsg('<b style="color:#b3261e">مفيش اقتراح مكتمل على المساحة دي.</b><br>' + (res.error || '') + missTxt +
        '<div class="hint">الاقتراحات اللي تحت كلها «ناقصة» أو «مخالفة» — بنعرضها بالرسم عشان تشوف أقرب حل، مش بنسلّمها كحل كامل.</div>', 'err');
    }
    // العدّاد بيتحسب من الاقتراحات المعروضة نفسها — عشان الرقم فوق يطابق التابات اللي تحت
    var okCount = state.proposals.filter(function (p) { return p.status === 'valid'; }).length;
    var realCount = state.proposals.filter(function (p) { return p.status === 'realistic'; }).length;
    var incCount = state.proposals.filter(function (p) { return p.status === 'incomplete'; }).length;
    var badCount = res.rejectedCount || (res.invalid || []).length;
    var note = '<b>طلعنا ' + arNum(okCount) + ' اقتراح' + (okCount === 1 ? '' : 'ات') + ' مكتمل' + (okCount === 1 ? '' : 'ة') + ' بتعدّي قواعد التصميم' + (realCount ? ' + ' + arNum(realCount) + ' مقترح واقعي بتنازلات مكتوبة' : '') + '.</b>' +
      (incCount ? ' وفيه ' + arNum(incCount) + ' اقتراح ناقص (فراغ أو أكتر مطلوب مش موجود — مكتوب في جدول المطابقة).' : '');
    var drops = (res.droppedFromRequest || []);
    if (drops.length) {
      var onlySecondary = okCount > 0;
      note += '<br><b style="color:' + (onlySecondary ? '#8a6d3b' : '#b3261e') + '">' + (onlySecondary ? 'برنامج مخفّض (الاقتراحات لسه كاملة):' : 'البرنامج الكامل مش داخل على المساحة دي، فاتشال:') + '</b> ' + drops.join('، ') +
        ' <button class="small" id="btnApplyReduced" style="margin-inline-start:8px">طبّق البرنامج المخفّض على المدخلات</button>' +
        '<div class="hint">' + (res.error || ('المتاح ' + fmt(res.geom.buildArea) + ' م².')) +
        (onlySecondary ? ' الفراغات اللي اتشالت ثانوية (مخزن/غسيل/حمام ضيوف) — البرنامج الأساسي كامل ومفيش فراغ صفر ولا فراغ مستحيل.' : '') + '</div>';
    }
    if ((res.suggestions || []).length) {
      res.suggestions.forEach(function (sg, si) {
        note += '<div style="margin-top:8px;padding:8px;border:1px dashed #8a6d3b;border-radius:8px">' +
          '<b>اقتراح اختياري:</b> ' + sg.text +
          ' <button class="small" id="btnSug' + si + '">جرّب الاقتراح ده</button></div>';
      });
    }
    if (badCount) note += '<div class="hint" style="margin-top:6px">' + arNum(badCount) + ' بديل تاني ما اتعرضش خالص لأنه كسر قاعدة صارمة (مدخل أو حمام على حيطة واحدة، سلم، أقل مساحة، باب على فراغ، نوافذ على الواجهات) — الاقتراحات اللي فوق كلها عدّت البوابة.</div>';
    note += ' <span class="hint">' + (inp.streetDir === 'none' ? 'الأرض بدون واجهة على شارع: المدخل من حد الأرض، يتأكد من حق المرور والارتفاق. ' : '') + '</span>';
    showMsg(note, 'ok');
    (res.suggestions || []).forEach(function (sg, si) {
      var b2 = document.getElementById('btnSug' + si);
      if (b2) b2.onclick = function () {
        writeInput(Object.assign({}, state.input, sg.apply || {}));
        state.input = readInput(); run();
      };
    });
    var ab = document.getElementById('btnApplyReduced');
    if (ab) ab.onclick = function () {
      writeInput(res.reducedInput);
      state.input = readInput();
      run();
    };
    $('results').classList.remove('hidden');
    renderTabs();
    try { $('results').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    render();
  }

  function renderTabs() {
    var t = $('tabs'); t.innerHTML = '';
    state.proposals.forEach(function (p, i) {
      var b = document.createElement('button');
      b.className = 'tab' + (i === state.current ? ' on' : '');
      b.textContent = (p.label || ('اقتراح ' + (i + 1))) + (p.key === 'drawing' ? ' ★ الرسمة' : '') + (p.score ? ' — ' + p.score : '');
      b.onclick = function () { state.current = i; renderTabs(); render(); };
      t.appendChild(b);
    });
  }

  function fmt(v) { return (Math.round(v * 100) / 100).toFixed(2); }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function render() {
    var p = state.proposals[state.current];
    if (!p) return;
    var inp = state.input;
    var st = p.stats;
    $('stats').innerHTML =
      stat(fmt(st.footprint), 'إجمالي المبنى (م²)') +
      stat(fmt(st.netArea), 'صافي الفراغات (م²)') +
      stat(fmt(st.circulationArea), 'حركة: طرق وسلم (م²)') +
      stat(fmt(st.shaftArea), 'مناور (م²)') +
      stat(st.efficiency + '٪', 'كفاءة داخلية = صافي ÷ مبنى') +
      stat(st.landUse + '٪', 'استغلال الأرض = مبنى ÷ أرض') +
      stat(st.overall + '٪', 'كفاءة كلية = صافي ÷ أرض') +
      stat(fmt(st.unused) + ' م²', 'مساحة غير مستغلة') +
      stat(st.lit + '/' + st.habitable, 'فراغات ليها نافذة') +
      stat(p.score, 'تقييم الاقتراح');
    $('defs').innerHTML = '<b>تعريف صافي المساحات (قابل للتتبع):</b> ' +
      'إجمالي المبنى ' + fmt(st.footprint) + ' م² = صافي الفراغات ' + fmt(st.netArea) + ' م² + حركة (طرق وسلم) ' + fmt(st.circulationArea) + ' م² + مناور ' + fmt(st.shaftArea) + ' م². ' +
      'المجموع = ' + fmt(st.netArea + st.circulationArea + st.shaftArea) + ' م². ' +
      'الصافي بيشمل الغرف والحمامات والمطبخ والمخزن والغسيل والمدخل، ومش بيشمل الطرقة ولا السلم ولا المنور. ' +
      'الجدران محسوبة داخل حدود الفراغات (تقديري، من غير خصم سمك الحوائط). ' +
      'المساحة المتاحة للبناء ' + fmt(st.buildArea) + ' م²، منها ' + fmt(st.footprint) + ' م² مبنية و' + fmt(st.unused) + ' م² غير مستغلة.';

    var rows = p.rooms.filter(function (r) { return r.type !== 'corridor'; });
    var html = '<tr><th>الفراغ</th><th>العرض (م)</th><th>العمق (م)</th><th>المساحة (م²)</th><th>نافذة</th></tr>';
    rows.forEach(function (r) {
      html += '<tr><td>' + r.name + '</td><td>' + fmt(r.w) + '</td><td>' + fmt(r.d) + '</td><td>' + fmt(r.w * r.d) + '</td><td>' + (r.hasWindow ? '✔' : (r.type === 'corridor' ? '-' : '—')) + '</td></tr>';
    });
    $('areaTable').innerHTML = html;

    var comp = p.compliance || [];
    var chtml = '<tr><th>الفراغ المطلوب</th><th>مطلوب</th><th>موجود</th><th>الحالة</th><th>السبب / الملاحظة</th></tr>';
    comp.forEach(function (c) {
      var stt = c.status === 'part' ? '◆ جزء من الحمام'
        : c.status === 'ok' ? '✔ متوفر'
        : (c.status === 'upper' ? '↥ الدور الأول'
        : (c.status === 'partial' ? '⚠ ناقص ' + c.missing
        : (c.status === 'missing' ? '✖ محذوف' : '＋ زيادة')));
      chtml += '<tr><td>' + c.name + '</td><td>' + c.requested + '</td><td>' + c.provided + '</td><td>' + stt + '</td><td style="font-size:13px;color:#4a5450">' + (c.reason || (c.status === 'extra' ? 'مش مطلوب في المدخلات' : '—')) + '</td></tr>';
    });
    $('compTable').innerHTML = chtml;
    var miss = (p.missing || []);
    var stBadge = p.status === 'realistic' ? '<span style="color:#8a6d3b">⚠ واقعي بتنازلات — كل الفراغات موجودة و' + ((p.concessions || []).length) + ' تنازل مكتوب تحت</span>'
      : p.status === 'valid' ? '<span style="color:#0b6b4f">✔ مكتمل — كل الفراغات المطلوبة موجودة</span>'
      : (p.status === 'incomplete' ? '<span style="color:#b3261e">✖ ناقص — محذوف: ' + miss.map(function (m) { return m.name + (m.missing > 1 ? ' ×' + m.missing : ''); }).join('، ') + '</span>'
      : '<span style="color:#b3261e">✖ مخالف قواعد (' + (p.hard || []).length + ' ملاحظة صلبة)</span>');
    (function () {
      var gn = $('gateNote'); if (!gn) return;
      var res = state.result || {};
      var pf = res.patternFit || { total: 0, fit: [], near: [] };
      var html = '';
      if (!state.proposals.length) {
        html += '<div class="warn-red" style="margin:6px 0"><b>مفيش نمط مطابق للأرض دي.</b> البرنامج مش بيخترع تخطيط من الصفر — دي أقرب الأنماط والفرق بالسنتيمتر:</div>';
        (pf.near || []).slice(0, 5).forEach(function (n) {
          var dw = Math.round((n.gapW || 0) * 100), dd = Math.round((n.gapD || 0) * 100);
          var bits = [];
          if (dw) bits.push('عرض ناقص ' + dw + ' سم');
          if (dd) bits.push('عمق ناقص ' + dd + ' سم');
          if (!bits.length) bits.push('برنامج مختلف (أوض/حمامات أكتر)');
          html += '<div>• ' + n.id + ' — ' + n.name + ' (يبدأ من ' + n.minW + '×' + n.minD + ' م): ' + bits.join(' و ') + '</div>';
        });
      }
      gn.innerHTML = html;
    })();
    if ($('whyLine')) $('whyLine').textContent = p.why ? ('ليه مناسب: ' + p.why) : '';
    $('matchStatus').innerHTML = 'الاقتراح الحالي: <b>' + (p.label || '') + '</b>' + (p.key === 'drawing' ? ' <span class="badge">مطابق للرسمة اللي بعتها</span>' : '') + ' — ' + stBadge + ' — تقييم ' + p.score;
    var upEl = $('upNote');
    if (upEl) upEl.innerHTML = (p.upstairs && p.upstairs.length)
      ? '<b>الدور الأرضي زي الرسمة، والناقص منها في الدور الأول المتكرر:</b> ' + p.upstairs.join('، ') + '. مش محذوف — البرنامج بيرسم الدور المتكرر بنفس البرنامج فوق.'
      : '';
    var wl = '';
    if ((p.concessions || []).length) {
      var hasCore = (p.concessions || []).some(function (x) { return x.indexOf('تنازل جوهري') === 0; });
      wl += '<li class="warn-soft"><b>' + (hasCore ? 'تنازلات في الاقتراح ده' : 'تخفيض في البرنامج (الاقتراح لسه كامل)') + ' (' + arNum(p.concessions.length) + '):</b></li>';
      p.concessions.forEach(function (c) { wl += '<li class="warn-soft">• ' + c + '</li>'; });
    }
    (p.hard || []).forEach(function (w) { wl += '<li class="warn-hard">' + w + '</li>'; });
    (p.warnings || []).forEach(function (w) { wl += '<li class="warn-soft">' + w + '</li>'; });
    if (!wl) wl = '<li>مفيش تحذيرات.</li>';
    $('warnList').innerHTML = wl;

    var lg = $('legend'); lg.innerHTML = legendHtml();
    if (state.view === '3d') draw3D(); else { drawPlan(); drawUpperPlan(); }
  }

  function stat(v, label) { return '<div class="stat"><b>' + v + '</b><span>' + label + '</span></div>'; }

  function legendHtml() {
    var map = [['ريسبشن/معيشة', '#e6f0ff'], ['غرف نوم', '#e8f7ea'], ['حمامات', '#e2f5f8'], ['مطبخ', '#fff1dd'], ['مدخل/طرقة', '#f1f1f1'], ['سلم', '#efe7ff'], ['منور', '#fffbe0'], ['فناء', '#eef7e2']];
    return map.map(function (m) { return '<span><i style="background:' + m[1] + '"></i>' + m[0] + '</span>'; }).join('');
  }


  /* ================= رسم المسقط 2D ================= */
  var FILL = {
    reception: '#e6f0ff', living: '#e6f0ff', master: '#e8f7ea', bedroom: '#e8f7ea',
    bath: '#e2f5f8', masterBath: '#e2f5f8', guestWC: '#e2f5f8', kitchen: '#fff1dd',
    entrance: '#f1f1f1', corridor: '#f7f7f7', stair: '#efe7ff', lightwell: '#fffbe0',
    laundry: '#f3f3f3', store: '#f3f3f3', shop: '#ffe9f1', parking: '#eef2f7', terrace: '#eef7e2'
  };

  function drawUpperPlan() {
    var p = state.proposals[state.current];
    var wrap = $('upperWrap');
    if (!wrap) return;
    if (!p || !p.upper || !p.upper.rooms || !p.upper.rooms.length) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    var note = $('upperNote');
    if (note) note.innerHTML = p.upper.accessOk
      ? 'كل غرفة بابها على الطرقة مباشرة من بسط السلّم ✓'
      : '⚠ ' + (p.upper.accessIssues || []).join(' ');
    var wr = $('upperWarn');
    if (wr) {
      if (p.upper.note) { wr.textContent = '⚠ ' + p.upper.note; wr.classList.remove('hidden'); }
      else { wr.textContent = ''; wr.classList.add('hidden'); }
    }
    var pp = Object.assign({}, p, { rooms: p.upper.rooms, doors: p.upper.doors || [], windows: p.upper.windows || [] });
    var keep = state.proposals[state.current];
    state.proposals[state.current] = pp;
    try { drawPlan({ canvas: $('planUpper'), noStreet: true, upper: true }); } finally { state.proposals[state.current] = keep; }
  }

  var LOGO_IMG = (typeof Image !== 'undefined') ? new Image() : null;
  if (LOGO_IMG) {
    LOGO_IMG.onload = function () { try { if (state && state.input) render(); } catch (e) {} };
    LOGO_IMG.src = (typeof window !== 'undefined' && window.ARCH_LOGO && window.ARCH_LOGO.png) ? window.ARCH_LOGO.png : 'logo.png';
  }
  function drawLogo(ctx, W, top) {
    if (!LOGO_IMG || !LOGO_IMG.complete || !LOGO_IMG.naturalWidth) return 0;
    var size = Math.round(W * 0.13);
    var x = W - 18 - size, y = (top == null ? 10 : top);
    ctx.drawImage(LOGO_IMG, x, y, size, size);
    return size;
  }

  function drawPlan(opt) {
    var cv = opt && opt.canvas ? opt.canvas : $('plan');
    var p = state.proposals[state.current], inp = state.input;
    var ctx = cv.getContext('2d');
    var W = cv.width, H = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    var g = p.geom;
    var street = (opt && opt.noStreet) ? 0 : (inp.streetOnPlot ? Math.max(2.5, inp.streetWidth || 8) : 0);
    var margin = 70;
    var s = Math.min((W - margin * 2) / Math.max(g.W, 1), (H - margin * 2 - 70) / Math.max(g.D + street * 0.8, 1));
    s = Math.min(s, 200);
    var ox = margin + (W - margin * 2 - g.W * s) / 2;
    var oy = margin + 52 + street * s * 0.55;
    var X = function (x) { return ox + x * s; };
    var Y = function (y) { return oy + y * s; };

    // الشارع
    if (street) {
      ctx.fillStyle = '#e9eef3';
      ctx.fillRect(X(0), Y(-street), g.W * s, street * s);
      ctx.strokeStyle = '#9aa7b2'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(g.W), Y(0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#4a5450'; ctx.font = 'bold ' + Math.max(14, s * 0.55) + 'px Tahoma'; ctx.textAlign = 'center';
      ctx.fillText('شارع ' + fmt(inp.streetWidth || 8) + ' م', X(g.W / 2), Y(-street / 2) + 6);
    } else {
      ctx.strokeStyle = '#b9c4bf'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
      ctx.strokeRect(X(0), Y(0), g.W * s, g.D * s); ctx.setLineDash([]);
      ctx.fillStyle = '#4a5450'; ctx.font = 'bold ' + Math.max(13, s * 0.45) + 'px Tahoma'; ctx.textAlign = 'center';
      ctx.fillText((opt && opt.noStreet) ? 'الدور الأول (فوق الأرضي)' : 'بدون واجهة على شارع', X(g.W / 2), Y(-0.6));
    }

    // حدود الأرض
    ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
    ctx.strokeRect(X(0), Y(0), g.W * s, g.D * s);
    // حدود البناء
    ctx.strokeStyle = '#0b6b4f'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
    ctx.strokeRect(X(g.x0), Y(g.y0), g.bw * s, g.bd * s); ctx.setLineDash([]);

    // الغرف
    p.rooms.forEach(function (r) {
      ctx.fillStyle = FILL[r.type] || '#f4f4f4';
      ctx.fillRect(X(r.x), Y(r.y), r.w * s, r.d * s);
      ctx.strokeStyle = r.yard ? '#6b8f5e' : '#1a1a1a';
      ctx.lineWidth = r.yard ? 2 : 3;
      if (r.yard) ctx.setLineDash([7, 5]);
      ctx.strokeRect(X(r.x), Y(r.y), r.w * s, r.d * s);
      ctx.setLineDash([]);
      // الاسم
      var cx = X(r.x + r.w / 2), cy = Y(r.y + r.d / 2);
      var fs = Math.max(10, Math.min(s * 0.34, (r.w * s) / 7.4, (r.d * s) / 4.6));
      ctx.fillStyle = '#0d0f0e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold ' + fs + 'px Tahoma';
      var innerW = Math.max(12, r.w * s - 12);
      // الاسم: نصغّره الأول، ولو لسه مش داخل نقسمه سطرين
      var nameLines = [r.name];
      var tw = ctx.measureText(r.name).width;
      if (tw > innerW) {
        var shrunk = fs * innerW / tw;
        if (shrunk >= Math.max(8.5, fs * 0.62)) { fs = shrunk; ctx.font = 'bold ' + fs + 'px Tahoma'; }
        else {
          var seg = r.name.split(' / ');
          if (seg.length === 2) nameLines = [seg[0], seg[1]];
          else { var sp2 = r.name.split(' '); if (sp2.length > 1) nameLines = [sp2[0], sp2.slice(1).join(' ')]; }
          var widest = 0;
          nameLines.forEach(function (t) { widest = Math.max(widest, ctx.measureText(t).width); });
          if (widest > innerW) { fs = Math.max(7.5, fs * innerW / widest); ctx.font = 'bold ' + fs + 'px Tahoma'; }
        }
      }
      var lineH = fs * 1.18;
      var nameTop = cy - ((nameLines.length - 1) * lineH) / 2 - fs * 0.78;
      nameLines.forEach(function (t, li) { ctx.fillText(t, cx, nameTop + li * lineH); });
      var extra = (nameLines.length - 1) * lineH;
      if (r.doorToName && r.d * s > 34) {
        ctx.font = (fs * 0.62) + 'px Tahoma'; ctx.fillStyle = '#7a4b00';
        var dl = 'باب: ' + r.doorToName;
        if (ctx.measureText(dl).width > innerW) dl = r.doorToName;
        if (ctx.measureText(dl).width <= innerW) ctx.fillText(dl, cx, cy + extra * 0.55 + fs * 1.75);
      }
      if (r.w > 1.7 && r.d > 1.9) {
        ctx.font = (fs * 0.82) + 'px Tahoma'; ctx.fillStyle = '#333';
        ctx.fillText(fmt(r.w * r.d) + ' م²', cx, cy + fs * 0.15 + extra * 0.55);
        if (r.w > 2.2 && r.d > 2.6) ctx.fillText(fmt(r.w) + ' × ' + fmt(r.d), cx, cy + fs * 0.95 + extra * 0.55);
      }
      // سلم: درجات
      if (r.type === 'stair') {
        ctx.strokeStyle = '#5b4b8a'; ctx.lineWidth = 1.5;
        for (var i = 1; i <= 9; i++) {
          var yy = Y(r.y + (r.d / 10) * i);
          ctx.beginPath(); ctx.moveTo(X(r.x) + 4, yy); ctx.lineTo(X(r.x + r.w) - 4, yy); ctx.stroke();
        }
      }
      if (r.type === 'lightwell') {
        ctx.strokeStyle = '#b8a400'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(X(r.x) + 4, Y(r.y) + 4); ctx.lineTo(X(r.x + r.w) - 4, Y(r.y + r.d) - 4); ctx.stroke();
      }
    });

    // النوافذ: نفتح فتحة في الحائط ونرسم خطين
    p.windows.forEach(function (w) {
      ctx.strokeStyle = '#0b6b4f'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(X(w.x1), Y(w.y1)); ctx.lineTo(X(w.x2), Y(w.y2)); ctx.stroke();
      ctx.strokeStyle = '#0b6b4f'; ctx.lineWidth = 1.5;
      if (w.axis === 'h') {
        ctx.beginPath(); ctx.moveTo(X(w.x1), Y(w.y1) - 5); ctx.lineTo(X(w.x2), Y(w.y2) - 5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(w.x1), Y(w.y1) + 5); ctx.lineTo(X(w.x2), Y(w.y2) + 5); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(X(w.x1) - 5, Y(w.y1)); ctx.lineTo(X(w.x2) - 5, Y(w.y2)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(w.x1) + 5, Y(w.y1)); ctx.lineTo(X(w.x2) + 5, Y(w.y2)); ctx.stroke();
      }
    });

    // الأبواب
    p.doors.forEach(function (d) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(X(d.x1), Y(d.y1)); ctx.lineTo(X(d.x2), Y(d.y2)); ctx.stroke();
      ctx.strokeStyle = d.main ? '#b3261e' : '#8a5a00'; ctx.lineWidth = 2;
      var r = d.width * s;
      if (d.axis === 'h') {
        ctx.beginPath(); ctx.arc(X(d.x1), Y(d.y1), r, -Math.PI / 2, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(d.x1), Y(d.y1)); ctx.lineTo(X(d.x1), Y(d.y1) - r); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(X(d.x1), Y(d.y1), r, 0, Math.PI / 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(d.x1), Y(d.y1)); ctx.lineTo(X(d.x1) + r, Y(d.y1)); ctx.stroke();
      }
      if (d.main) {
        ctx.fillStyle = '#b3261e'; ctx.font = 'bold ' + Math.max(12, s * 0.4) + 'px Tahoma'; ctx.textAlign = 'center';
        ctx.fillStyle = '#b3261e'; ctx.font = 'bold ' + Math.max(11, s * 0.26) + 'px Tahoma';
        ctx.fillText('المدخل', X(d.x1), Y(d.y1) - 12);
      }
    });

    // خطوط الأبعاد
    ctx.strokeStyle = '#444'; ctx.lineWidth = 1.5; ctx.fillStyle = '#222';
    ctx.font = 'bold ' + Math.max(13, s * 0.42) + 'px Tahoma'; ctx.textAlign = 'center';
    var dimY = Y(g.D) + 34;
    ctx.beginPath(); ctx.moveTo(X(0), dimY); ctx.lineTo(X(g.W), dimY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(0), dimY - 7); ctx.lineTo(X(0), dimY + 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(g.W), dimY - 7); ctx.lineTo(X(g.W), dimY + 7); ctx.stroke();
    ctx.fillText(fmt(g.W) + ' م', X(g.W / 2), dimY + 24);
    var dimX = X(0) - 34;
    ctx.beginPath(); ctx.moveTo(dimX, Y(0)); ctx.lineTo(dimX, Y(g.D)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dimX - 7, Y(0)); ctx.lineTo(dimX + 7, Y(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dimX - 7, Y(g.D)); ctx.lineTo(dimX + 7, Y(g.D)); ctx.stroke();
    ctx.save(); ctx.translate(dimX - 16, Y(g.D / 2)); ctx.rotate(-Math.PI / 2);
    ctx.fillText(fmt(g.D) + ' م', 0, 0); ctx.restore();

    // واجهة البناء (العرض المستخدم)
    ctx.fillStyle = '#0b6b4f'; ctx.font = Math.max(11, s * 0.3) + 'px Tahoma'; ctx.textAlign = 'center';
    ctx.fillText('عرض المبنى ' + fmt(g.bw) + ' م', X(g.x0 + g.bw / 2), Y(g.y0) - 22);

    // الشمال
    var ang = { south: 0, north: Math.PI, east: -Math.PI / 2, west: Math.PI / 2, none: 0 }[inp.streetDir] || 0;
    var nx = 66, ny = 74, rad = 32;
    ctx.save(); ctx.translate(nx, ny); ctx.rotate(-ang);
    ctx.fillStyle = '#0d0f0e'; ctx.beginPath();
    ctx.moveTo(0, -rad); ctx.lineTo(10, 6); ctx.lineTo(0, 0); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#0d0f0e'; ctx.font = 'bold 18px Tahoma'; ctx.textAlign = 'center';
    ctx.fillText('N', nx, ny - rad - 8);

    // مقياس الرسم
    var bar = 5 * s;
    ctx.fillStyle = '#0d0f0e'; ctx.fillRect(30, H - 42, bar, 7);
    ctx.fillStyle = '#fff'; ctx.fillRect(30 + bar / 2, H - 42, bar / 2, 7);
    ctx.strokeStyle = '#0d0f0e'; ctx.lineWidth = 1; ctx.strokeRect(30, H - 42, bar, 7);
    ctx.fillStyle = '#0d0f0e'; ctx.font = 'bold 13px Tahoma'; ctx.textAlign = 'left';
    ctx.fillText('٥ م', 30 + bar + 8, H - 34);

    // تحذير المدخل عبر الريسبشن
    var ew = $('entWarn');
    if (ew) ew.className = (p.rooms && p.rooms.some(function (r) { return r.type === 'entrance' && r.throughReception; })) ? '' : 'hidden';
    if (p.rooms && p.rooms.some(function (r) { return r.type === 'entrance' && r.throughReception; })) {
      ctx.fillStyle = '#b3261e'; ctx.font = 'bold ' + Math.max(13, s * 0.36) + 'px Tahoma'; ctx.textAlign = 'center';
      ctx.fillText('⚠ المدخل عبر الريسبشن: أهل البيت بيمروا على الضيوف', W / 2, 34);
    }

    // كارت اللوحة
    ctx.textAlign = 'right'; ctx.fillStyle = '#0d0f0e'; ctx.font = 'bold 20px Tahoma';
    if (opt && opt.upper) {
      var ub = 0, uba = 0, uco = 0;
      (p.rooms || []).forEach(function (r) {
        if (/^(master|bedroom)$/.test(r.type)) ub++;
        if (/bath|guestWC/.test(r.type)) uba++;
        if (r.type === 'corridor') uco += r.w * r.d;
      });
      ctx.fillText('الدور الأول — ' + ub + ' غرفة نوم + ' + uba + ' حمام' + (uco > 0.1 ? ' + طرقة ' + fmt(uco) + ' م²' : ''), W - 30, H - 140);
      ctx.font = '12px Tahoma'; ctx.fillStyle = '#7a8480';
      ctx.fillText('النمط: ' + p.name, W - 30, H - 120);
      ctx.fillStyle = '#0d0f0e'; ctx.font = 'bold 20px Tahoma';
    } else {
      ctx.fillText('اقتراح ' + (p.index || 1) + ' — ' + p.name, W - 30, H - 122);
    }
    ctx.font = '14px Tahoma'; ctx.fillStyle = '#4a5450';
    var bedsNow = p.rooms.filter(function (r) { return /^(master|bedroom)$/.test(r.type); }).length;
    var bathsNow = p.rooms.filter(function (r) { return /bath|guestWC/.test(r.type); }).length;
    var kitsNow = p.rooms.filter(function (r) { return r.type === 'kitchen'; }).length;
    var missTxt = (p.missing || []).length ? ' — ناقص: ' + p.missing.map(function (m) { return m.name + (m.missing > 1 ? ' ×' + m.missing : ''); }).join('، ') : '';
    var line1 = 'أرض ' + fmt(g.W) + '×' + fmt(g.D) + ' م — الموجود فعليًا: ' + bedsNow + ' غرفة نوم / ' + bathsNow + ' حمام / ' + kitsNow + ' مطبخ';
    var maxW = W - 60;
    var drawWrapped = function (txt, y) {
      if (ctx.measureText(txt).width <= maxW) { ctx.fillText(txt, W - 30, y); return y; }
      // لف عند أقرب فاصلة للنص
      var parts = txt.split('،');
      var l1 = '', l2 = '';
      for (var i = 0; i < parts.length; i++) {
        var cand = (l1 ? l1 + '،' : '') + parts[i];
        if (ctx.measureText(cand).width <= maxW) l1 = cand; else { l2 = parts.slice(i).join('،'); break; }
      }
      ctx.fillText(l1, W - 30, y);
      if (l2) ctx.fillText(l2, W - 30, y + 18);
      return l2 ? y + 18 : y;
    };
    var yEnd = drawWrapped(line1, H - 96);
    if (missTxt) yEnd = drawWrapped(missTxt.replace(/^ — /, ''), yEnd + 18);
    var setLine = 'ارتدادات مستخدمة (افتراضية، تتأكد من الاشتراطات المحلية): أمامي ' + fmt(p.input.setFront) +
      ' / خلفي ' + fmt(p.input.setRear) + ' / جانبي ' + fmt(p.input.setSide1) + ' + ' + fmt(p.input.setSide2) + ' م' + (((p.input && p.input._labels) || []).length ? ' | ' + p.input._labels.join(' · ') : '');
    drawWrapped(setLine, yEnd + 18);
    ctx.fillText('كل الأرقام استرشادية: يتأكد من الاشتراطات المحلية', W - 30, H - 22);
  }

  /* ================= منظور 3D ================= */
  var rot = 0.9;
  function draw3D(opt) {
    var cv = (opt && opt.canvas) || $('c3d'), ctx = cv.getContext('2d');
    var p = state.proposals[state.current], g = p.geom;
    var W = cv.width, H = cv.height;
    ctx.fillStyle = '#f7faf8'; ctx.fillRect(0, 0, W, H);
    var hgt = 3.0;
    var cos = Math.cos(rot), sin = Math.sin(rot);
    var elev = 0.62;
    var scale = Math.min(W / (Math.max(g.W, g.D) * 2.1), H / (Math.max(g.W, g.D) * 1.7)) * 1.05;
    var cx = W / 2, cy = H / 2 + Math.max(g.W, g.D) * scale * 0.18;
    function proj(x, y, z) {
      var rx = (x - g.W / 2) * cos - (y - g.D / 2) * sin;
      var ry = (x - g.W / 2) * sin + (y - g.D / 2) * cos;
      var sx = cx + rx * scale;
      var sy = cy + ry * scale * Math.sin(elev) - z * scale * Math.cos(elev) * 1.2;
      return [sx, sy, ry];
    }
    var faces = [];
    function quad(pts, color, depth) {
      faces.push({ pts: pts, color: color, d: depth });
    }
    // الأرض
    quad([proj(0, 0, 0), proj(g.W, 0, 0), proj(g.W, g.D, 0), proj(0, g.D, 0)], '#e3ece6', 2000000);
    // جدران الغرف
    p.rooms.forEach(function (r) {
      if (r.yard) return;
      var col = FILL[r.type] || '#eee';
      var walls = [
        [[r.x, r.y], [r.x + r.w, r.y]],
        [[r.x + r.w, r.y], [r.x + r.w, r.y + r.d]],
        [[r.x + r.w, r.y + r.d], [r.x, r.y + r.d]],
        [[r.x, r.y + r.d], [r.x, r.y]]
      ];
      walls.forEach(function (wl) {
        var a = proj(wl[0][0], wl[0][1], 0), b = proj(wl[1][0], wl[1][1], 0);
        var c = proj(wl[1][0], wl[1][1], hgt), d = proj(wl[0][0], wl[0][1], hgt);
        var depth = (a[2] + b[2]) / 2;
        var shade = 0.82 + 0.18 * Math.max(0, Math.min(1, (depth + g.D) / (g.D * 2)));
        quad([a, b, c, d], shadeColor(col, shade), depth);
      });
      // أرضية الغرفة
      var f1 = proj(r.x, r.y, 0.02), f2 = proj(r.x + r.w, r.y, 0.02), f3 = proj(r.x + r.w, r.y + r.d, 0.02), f4 = proj(r.x, r.y + r.d, 0.02);
      quad([f1, f2, f3, f4], col, 1000000);
    });
    // فتحات الدور الأرضي: أبواب (0-2.10) وشبابيك (0.90-2.30)
    function opening(d, z0, z1, color, lift) {
      var L0 = lift || 0;
      var pts = [proj(d.x1, d.y1, L0 + z0), proj(d.x2, d.y2, L0 + z0), proj(d.x2, d.y2, L0 + z1), proj(d.x1, d.y1, L0 + z1)];
      var depth = (pts[0][2] + pts[1][2]) / 2 - 0.6;
      quad(pts, color, depth);
    }
    (p.doors || []).forEach(function (d) { opening(d, 0.0, 2.10, '#b08a4a'); });
    (p.windows || []).forEach(function (w) { opening(w, 0.90, 2.30, '#9ec9e2'); });
    // الدور الأول: بلاطة + حوائط + فتحاته
    if (p.upper && p.upper.rooms && p.upper.rooms.length) {
      p.upper.rooms.forEach(function (r) {
        var col = FILL[r.type] || '#eee';
        [[[r.x, r.y], [r.x + r.w, r.y]], [[r.x + r.w, r.y], [r.x + r.w, r.y + r.d]],
         [[r.x + r.w, r.y + r.d], [r.x, r.y + r.d]], [[r.x, r.y + r.d], [r.x, r.y]]].forEach(function (wl) {
          var A = proj(wl[0][0], wl[0][1], hgt), B = proj(wl[1][0], wl[1][1], hgt);
          var C = proj(wl[1][0], wl[1][1], hgt * 2), D = proj(wl[0][0], wl[0][1], hgt * 2);
          quad([A, B, C, D], shadeColor(col, 0.94), (A[2] + B[2]) / 2 - 0.15);
        });
        var f1 = proj(r.x, r.y, hgt + 0.02), f2 = proj(r.x + r.w, r.y, hgt + 0.02),
            f3 = proj(r.x + r.w, r.y + r.d, hgt + 0.02), f4 = proj(r.x, r.y + r.d, hgt + 0.02);
        quad([f1, f2, f3, f4], col, 1000001);
      });
      (p.upper.doors || []).forEach(function (d) { opening(d, 0.0, 2.10, '#b08a4a', hgt); });
      (p.upper.windows || []).forEach(function (w) { opening(w, 0.90, 2.30, '#9ec9e2', hgt); });
    }
    faces.sort(function (A, B) { return B.d - A.d; });
    faces.forEach(function (f) {
      ctx.beginPath();
      ctx.moveTo(f.pts[0][0], f.pts[0][1]);
      for (var i = 1; i < f.pts.length; i++) ctx.lineTo(f.pts[i][0], f.pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = f.color; ctx.fill();
      ctx.strokeStyle = 'rgba(20,30,26,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    });
    ctx.fillStyle = '#0d0f0e'; ctx.font = 'bold 20px Tahoma'; ctx.textAlign = 'right';
    ctx.fillText('منظور 3D — ' + (p.label || '') + ((p.upper && p.upper.rooms && p.upper.rooms.length) ? ' — الأرضي + الدور الأول' : ' — الدور الأرضي'), W - 30, 40);
    ctx.font = '14px Tahoma'; ctx.fillStyle = '#4a5450';
    ctx.fillText('ارتفاع الدور ٣٫٠٠ م (استرشادي) — اسحب لتدوير المنظور', W - 30, 66);
  }

  function shadeColor(hex, k) {
    var c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var r = parseInt(c.substr(0, 2), 16), gg = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
    r = Math.min(255, Math.round(r * k)); gg = Math.min(255, Math.round(gg * k)); b = Math.min(255, Math.round(b * k));
    return 'rgb(' + r + ',' + gg + ',' + b + ')';
  }


  /* ================= التصدير ================= */
  function download(name, data, mime) {
    var blob = (data instanceof Blob) ? data : new Blob([data], { type: mime || 'application/octet-stream' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function baseName() { return 'plan-' + (state.current + 1) + '-' + stamp(); }

  function offscreen(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }

  function exportDXF() {
    var p = state.proposals[state.current];
    if (!p) return;
    var txt = E.toDXF(p, { wallExt: 0.25, wallInt: 0.12 });
    download(baseName() + '.dxf', txt, 'application/dxf');
    showMsg('<b>تم تنزيل DXF</b> — الملف فيه حدود الأرض والمبنى والغرف والأبواب والشبابيك والأبعاد. أسماء الغرف بالإنجليزي عشان تظهر صح في أوتوكاد، والعربي في الـ PDF.', 'ok');
  }

  function exportPNG() {
    var c = offscreen(2400, 3180);
    drawPlan({ canvas: c });
    if (c.toBlob) {
      c.toBlob(function (b) { download(baseName() + '.png', b, 'image/png'); }, 'image/png');
    } else {
      var url = c.toDataURL('image/png');
      var b64 = url.split(',')[1], bin = atob(b64), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      download(baseName() + '.png', new Blob([arr], { type: 'image/png' }));
    }
  }

  function exportPDF() {
    var p = state.proposals[state.current];
    if (!p) return;
    showMsg('بنجهّز ملف الـPDF…', 'ok');
    E.toPDF(p, state.input).then(function (pdf) {
      var bytes = new Uint8Array(pdf.length);
      for (var i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
      download(baseName() + '.pdf', new Blob([bytes], { type: 'application/pdf' }));
      showMsg('<b>تم تنزيل PDF</b> — مسقط فيكتوري بالأسماء العربية، جدول مساحات، جدول مطابقة الطلب، مقياس رسم، شمال، وبيانات الأرض والارتدادات.', 'ok');
    }).catch(function (e) {
      showMsg('تعذّر تجهيز الـPDF: ' + e.message, 'err');
    });
  }

  /* ================= اقتراحات إضافية ================= */
  function moreProposals() {
    if (!state.input) return;
    var inp = state.input;
    var variants = L.variantsFor(inp);
    if (!variants.length) { showMsg('كل الخيارات الإضافية مفعّلة بالفعل. غيّر الأرض أو عدد الغرف وجرب تاني.', 'ok'); return; }
    var added = 0;
    variants.forEach(function (v) {
      var test = Object.assign({}, inp, v.patch);
      var r;
      try { r = L.generate(test); } catch (e) { return; }
      (r.valid || []).slice(0, 1).forEach(function (p) {
        var exists = state.proposals.some(function (q) { return q.name === p.name && Math.abs((q.stats.netArea || 0) - p.stats.netArea) < 0.05; });
        if (exists) return;
        p.name = p.name + ' — ' + v.tag;
        p.label = 'اقتراح ' + (state.proposals.length + 1);
        p.index = state.proposals.length + 1;
        state.proposals.push(p); added++;
      });
    });
    if (!added) { showMsg('الخيارات الإضافية مش داخلة على الأرض دي بمساحة كافية؛ قلّل غرفة أو حمام وجرب.', 'ok'); return; }
    renderTabs(); state.current = state.proposals.length - added; renderTabs(); render();
    showMsg('تمت إضافة ' + added + ' اقتراح إضافي (منور / محل / مدخل سيارة / معيشة منفصلة).', 'ok');
  }

  /* ================= أحداث ================= */
  function setView(v) {
    state.view = v;
    $('viewPlan').classList.toggle('hidden', v !== '2d');
    $('view3d').classList.toggle('hidden', v !== '3d');
    if (v === '3d') draw3D(); else drawPlan();
  }

  function init() {
    $('btnGo').onclick = run;
    var b3 = $('btnPNG3D');
    if (b3) b3.onclick = function () {
      var p = state.proposals[state.current]; if (!p) return;
      var c = offscreen(1800, 1400); draw3D({ canvas: c });
      if (c.toBlob) c.toBlob(function (b) { download(baseName() + '-3d.png', b, 'image/png'); }, 'image/png');
      else download(baseName() + '-3d.png', c.toDataURL('image/png').split(',')[1], 'image/png');
    };
    $('btnDemo').onclick = function () {
      writeInput(Object.assign(L.defaults(), { plotW: 9.10, plotD: 15.10, beds: 3, baths: 2, kitchens: 1, streetWidth: 8 }));
      run();
    };
    $('btn2d').onclick = function () { setView('2d'); };
    $('btn3d').onclick = function () { setView('3d'); };
    $('btnDXF').onclick = exportDXF;
    $('btnPDF').onclick = exportPDF;
    if ($('btnPDFBig')) $('btnPDFBig').onclick = exportPDF;
    $('btnPNG').onclick = exportPNG;
    $('btnMore').onclick = moreProposals;
    $('btnJSON').onclick = function () {
      var p = state.proposals[state.current];
      if (!p) return;
      var m = L.manifest(p, state.input);
      download(baseName() + '.json', JSON.stringify(m, null, 2), 'application/json');
    };
    Array.prototype.forEach.call(document.querySelectorAll('.chip input'), function (i) { i.onchange = syncChips; });
    $('modeSides').onclick = function () { setMode('sides'); };
    $('modeQuick').onclick = function () { setMode('quick'); };
    ['sideS', 'sideE', 'sideN', 'sideW', 'sbS', 'sbE', 'sbN', 'sbW', 'streetSide'].forEach(function (id) {
      var el = $(id); if (!el) return;
      el.oninput = function () { syncSides(); drawSketch(); };
      el.onchange = function () { syncSides(); drawSketch(); };
    });
    setMode('sides');

    var cv = $('c3d'), drag = false, lastX = 0;
    cv.addEventListener('pointerdown', function (e) { drag = true; lastX = e.clientX; });
    window.addEventListener('pointerup', function () { drag = false; });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      rot += (e.clientX - lastX) * 0.012; lastX = e.clientX; draw3D();
    });

    // تثبيت كتطبيق
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
    $('btnInstall').onclick = function () {
      if (deferred) { deferred.prompt(); deferred = null; }
      else showMsg('لتثبيت التطبيق: من متصفح الكروم اختار «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق» من القائمة.', 'ok');
    };
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
    run();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.__arch = { state: state, run: run, readInput: readInput, writeInput: writeInput, drawPlan: drawPlan, draw3D: draw3D };
})();
