/* مساعد التخدير والعناية المركزة — منطق البرنامج
   لا يوجد أي تخزين ولا أي إرسال للشبكة. كل الحسابات في المتصفح. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function n(v) { var x = parseFloat(v); return isFinite(x) ? x : NaN; }
  function f(x, d) {
    if (!isFinite(x)) return '—';
    var p = Math.pow(10, d === undefined ? 1 : d);
    var y = Math.round(x * p) / p;
    return String(y);
  }
  function weight() {
    var w = n($('#wt').value);
    return (isFinite(w) && w > 0 && w <= 300) ? w : NaN;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    }).replace(/(\d+(?:[.,]\d+)?)\s*([-\u2013])\s*(\d+(?:[.,]\d+)?)/g, function (m) {
      // أرقام المدى في نص عربي بتتعامل كأرقام عربية والترتيب بيتقلب، فبنعزلها LTR
      return '\u2066' + m + '\u2069';
    });
  }
  // عزل LTR لأي معادلة أو تعبير لاتيني جوه جملة عربية عشان ترتيبه مايتقلبش
  function fx(s) { return '\u2066' + String(s) + '\u2069'; }
  var REVIEWED = '8 ديسمبر 2026';

  function srcLink(key) {
    var s = window.SOURCES[key];
    if (!s) return '';
    return '<a class="src" href="' + s.u + '" target="_blank" rel="noopener">المصدر: ' + esc(s.t) + '</a>' +
           '<span class="reviewed">آخر مراجعة للمصدر: ' + REVIEWED + ' — راجع النشرة الحالية قبل الاستخدام.</span>';
  }


  /* ================= التابات ================= */
  $$('.tab').forEach(function (t) {
    t.addEventListener('click', function () {
      $$('.tab').forEach(function (x) { x.classList.remove('on'); });
      t.classList.add('on');
      $$('.pane').forEach(function (p) { p.classList.remove('on'); });
      $('#pane-' + t.dataset.tab).classList.add('on');
      t.scrollIntoView({ block: 'nearest', inline: 'center' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ================= الوزن ================= */
  function recalcDrugs() {
    window.DRUGS.forEach(function (d) { calcDrug(d.id); });
  }
  $('#wt').addEventListener('input', function () {
    recalcDrugs();
    renderVent();
    renderFluids();
  });
  $$('.step').forEach(function (b) {
    b.addEventListener('click', function () {
      var w = weight(); if (!isFinite(w)) w = 70;
      w = Math.min(300, Math.max(1, w + parseFloat(b.dataset.wt)));
      $('#wt').value = w;
      recalcDrugs(); renderVent(); renderFluids();
    });
  });

  /* ================= 1) الجرعات ================= */
  function drugCard(d) {
    var unitTxt = d.perKg ? d.unit + '/kg' : d.unit;
    var range = d.kind === 'fixed'
      ? 'جرعة ثابتة: <bdi dir="ltr"><b>' + d.fixed + ' mg</b></bdi> كل <bdi dir="ltr"><b>' + d.everyMin + '</b></bdi> دقائق (مش حسب الوزن)'
      : 'المدى من المصدر: <bdi dir="ltr"><b>' + d.min + ' – ' + d.max + ' ' + unitTxt + '</b></bdi>';

    var controls = '';
    if (d.kind === 'bolus') {
      controls =
        '<div class="drug-grid">' +
          '<div class="field"><label>الجرعة (' + unitTxt + ')</label>' +
            '<input type="number" class="d-dose" data-id="' + d.id + '" step="0.01" min="0" value="' + d.min + '"></div>' +
          '<div class="field"><label>التركيز (' + d.concUnit + ')</label>' +
            '<input type="number" class="d-conc" data-id="' + d.id + '" step="0.1" min="0.01" value="' + d.conc + '"></div>' +
        '</div>';
    } else if (d.kind === 'infusion') {
      controls =
        '<div class="drug-grid">' +
          '<div class="field"><label>الجرعة (mcg/kg/دقيقة)</label>' +
            '<input type="number" class="d-dose" data-id="' + d.id + '" step="0.01" min="0" value="' + d.min + '"></div>' +
          '<div class="field"><label>الدوا في المحلول (mg)</label>' +
            '<input type="number" class="d-bag" data-id="' + d.id + '" step="1" min="0.1" value="' + d.bagAmount + '"></div>' +
          '<div class="field"><label>حجم المحلول (mL)</label>' +
            '<input type="number" class="d-vol" data-id="' + d.id + '" step="1" min="1" value="' + d.bagVolume + '"></div>' +
        '</div>';
    }

    return '' +
      '<article class="drug" data-drug="' + d.id + '">' +
        '<div class="drug-head">' +
          '<div><div class="drug-name">' + esc(d.en) + '</div><div class="drug-ar">' + esc(d.ar) + '</div></div>' +
          '<span class="chip">' + esc(d.cls) + '</span>' +
        '</div>' +
        '<div class="drug-range">' + range + '</div>' +
        controls +
        '<div class="out" id="out-' + d.id + '"></div>' +
        '<div class="note">' + esc(d.note) + '</div>' +
        srcLink(d.src) +
        '<details class="dq"><summary>نص المصدر</summary><p>' + esc(window.SOURCES[d.src].q) + '</p></details>' +
      '</article>';
  }

  function renderDrugs() {
    var list = $('#drugList');
    var q = ($('#drugFilter').value || '').trim().toLowerCase();
    var items = window.DRUGS.filter(function (d) {
      if (!q) return true;
      return (d.en + ' ' + d.ar + ' ' + d.cls).toLowerCase().indexOf(q) >= 0;
    });
    if (!items.length) {
      list.innerHTML = '<div class="card"><p>مفيش دواء بالاسم ده.</p></div>';
      return;
    }
    list.innerHTML = items.map(drugCard).join('');
    $$('.d-dose,.d-conc,.d-bag,.d-vol', list).forEach(function (inp) {
      inp.addEventListener('input', function () { calcDrug(inp.dataset.id); });
    });
    items.forEach(function (d) { calcDrug(d.id); });
  }

  function calcDrug(id) {
    var d = window.DRUGS.filter(function (x) { return x.id === id; })[0];
    var box = $('#out-' + id);
    if (!d || !box) return;
    var w = weight();
    var html = '';

    if (d.kind === 'fixed') {
      html += line('الجرعة', d.fixed + ' mg', true);
      html += line('التكرار', 'كل ' + d.everyMin + ' دقائق', false);
      html += line('الحجم', '1 mL من 1 mg/mL — أو 10 mL من 1:10,000', false);
      box.innerHTML = html;
      return;
    }

    var dose = n($('.d-dose[data-id="' + id + '"]', box.parentNode).value);
    if (!isFinite(dose) || dose <= 0) { box.innerHTML = '<p class="note">اكتب جرعة صحيحة.</p>'; return; }

    if (d.kind === 'bolus') {
      var conc = n($('.d-conc[data-id="' + id + '"]', box.parentNode).value);
      if (!isFinite(w)) { box.innerHTML = '<p class="note">اكتب الوزن فوق الأول.</p>'; return; }
      if (!isFinite(conc) || conc <= 0) { box.innerHTML = '<p class="note">اكتب تركيز صحيح.</p>'; return; }
      var total = dose * w;
      var vol = total / conc;
      html += line('الجرعة الكلية', f(total, total < 10 ? 2 : 1) + ' ' + d.unit, true);
      html += line('الحجم المطلوب', f(vol, vol < 10 ? 2 : 1) + ' mL', true);
      html += lineCalc('الحساب', f(dose, 2) + ' ' + d.unit + '/kg × ' + f(w, 1) + ' kg ÷ ' + f(conc, 1) + ' ' + d.concUnit, false);

      if (isFinite(d.maxPerKg) && dose > d.maxPerKg + 1e-9) {
        html += '<div class="warnline">الجرعة أعلى من الحد الأقصى في المصدر (' + d.maxPerKg + ' ' + d.unit + '/kg). راجع الجرعة قبل الإعطاء.</div>';
      }
      if (d.maxTotal !== null && isFinite(d.maxTotal) && total > d.maxTotal + 1e-9) {
        html += '<div class="warnline">الجرعة الكلية أعلى من الحد الأقصى (' + d.maxTotal + ' ' + d.unit + ').</div>';
      }
      if (dose >= d.min && dose <= d.max) {
        html += '<div class="okline">داخل المدى المذكور في المصدر.</div>';
      }
    } else {
      var bag = n($('.d-bag[data-id="' + id + '"]', box.parentNode).value);
      var bagVol = n($('.d-vol[data-id="' + id + '"]', box.parentNode).value);
      if (!isFinite(w)) { box.innerHTML = '<p class="note">اكتب الوزن فوق الأول.</p>'; return; }
      if (!isFinite(bag) || bag <= 0 || !isFinite(bagVol) || bagVol <= 0) {
        box.innerHTML = '<p class="note">اكتب كمية الدوا وحجم المحلول.</p>'; return;
      }
      var concMcg = (bag * 1000) / bagVol;
      var mcgMin = dose * w;
      var mlH = (mcgMin * 60) / concMcg;
      html += line('معدل التسريب', f(mlH, mlH < 10 ? 2 : 1) + ' mL/ساعة', true);
      html += line('الجرعة بالدقيقة', f(mcgMin, mcgMin < 10 ? 2 : 1) + ' mcg/دقيقة', false);
      html += line('تركيز المحلول', f(concMcg, 1) + ' mcg/mL', false);
      html += lineCalc('الحساب', f(dose, 2) + ' × ' + f(w, 1) + ' kg × 60 ÷ ' + f(concMcg, 1) + ' mcg/mL', false);
      if (dose > d.max + 1e-9) {
        html += '<div class="warnline">أعلى من المدى المذكور في المصدر (' + d.max + ' mcg/kg/دقيقة). راجع البروتوكول.</div>';
      }
    }
    box.innerHTML = html;
  }

  function lineCalc(k, v) { return line(k, v, false, 'calc'); }
  function line(k, v, big, cls) {
    return '<div class="out-line' + (cls ? ' ' + cls : '') + '"><span class="k">' + esc(k) + '</span>' +
      '<span class="v' + (big ? ' big' : '') + '">' + esc(v) + '</span></div>';
  }

  $('#drugFilter').addEventListener('input', renderDrugs);

  /* ================= 2) قبل التخدير ================= */
  var mallVal = '1';
  $$('#mallampati button').forEach(function (b) {
    b.addEventListener('click', function () {
      mallVal = b.dataset.v;
      $$('#mallampati button').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderAirway();
    });
  });
  ['#mouth', '#tmd', '#neck'].forEach(function (s) {
    $(s).addEventListener('change', renderAirway);
  });
  $$('#airwayFlags input').forEach(function (c) { c.addEventListener('change', renderAirway); });

  function renderAirway() {
    var crit = [];
    if (parseInt(mallVal, 10) >= 3) crit.push('Mallampati ' + mallVal);
    if ($('#mouth').value === 'bad') crit.push('فتح فم أقل من 3 أصابع');
    if ($('#tmd').value === 'bad') crit.push('مسافة درقية-ذقنية أقل من 3 أصابع');
    if ($('#neck').value === 'bad') crit.push('حركة رقبة محدودة');
    var extra = $$('#airwayFlags input:checked').map(function (c) { return c.value; });

    var total = crit.length + extra.length;
    var level, tag, txt;
    if (total === 0) {
      level = 'ok'; tag = 'منخفض';
      txt = 'مفيش علامات تحذير مسجلة. الفحص العادي يكفي، ولسه لازم خطة بديلة جاهزة في كل تخدير.';
    } else if (total <= 2) {
      level = 'warn'; tag = 'متوسط';
      txt = 'في علامات تستاهل الاستعداد: تجهيز أدوات مجرى الهواء الصعب، وتحديد خطة بديلة قبل التحريض، وتفضيل الحفاظ على التنفس التلقائي لو الصعوبة متوقعة.';
    } else {
      level = 'bad'; tag = 'مرتفع';
      txt = 'عدة علامات مجتمعة. اعتبره مجرى هواء صعب متوقع: خطة مكتوبة، فريق جاهز، وأدوات بديلة (منظار فيديو، قناع حنجري، جراحي جاهز)، وفكّر في تنبيب مستيقظ لو في شك.';
    }

    $('#airwayOut').innerHTML =
      '<div class="res-line"><div class="t">العلامات: ' + total + ' <span class="tag ' + level + '">' + tag + '</span></div>' +
      '<div class="d">' + (crit.length ? 'من الفحص: ' + esc(crit.join('، ')) + '. ' : '') +
      (extra.length ? 'إضافية: ' + esc(extra.join('، ')) + '.' : '') + '</div></div>' +
      '<div class="res-line"><div class="d">' + esc(txt) + '</div></div>' +
      '<div class="res-line"><div class="d">المرجع: فتح فم أقل من 3 أصابع، مسافة درقية-ذقنية أقل من 3 أصابع، Mallampati 3 أو 4، وحركة رقبة محدودة كلها علامات على احتمال صعوبة مجرى الهواء.</div>' + srcLink('airway') + '</div>';
  }

  var ASA_TXT = {
    '1': 'مريض سليم، غير مدخن، بدون أو بأقل استهلاك للكحول.',
    '2': 'مرض جهازي خفيف بدون تأثير وظيفي مهم (مدخن حالي، حمل، سمنة 30–40، سكري أو ضغط مضبوط، ربو خفيف).',
    '3': 'مرض جهازي شديد مع تأثير وظيفي واضح (سكري أو ضغط غير مضبوط، COPD، سمنة مفرطة BMI ≥ 40، غسيل كلوي منتظم، جلطة أو MI من أكثر من 3 شهور).',
    '4': 'مرض جهازي شديد يمثل خطر مستمر على الحياة (MI أو جلطة في آخر 3 شهور، صدمة، إنتان، DIC، فشل كلوي بدون غسيل منتظم).',
    '5': 'مريض محتضر، غير متوقع أن ينجو بدون العملية (تمزق أم غائر، إصابة شديدة، نزيف مخي بتأثير كتلي).'
  };
  $('#asaSel').addEventListener('change', function () {
    var v = this.value;
    $('#asaOut').innerHTML = v
      ? '<div class="res-line"><div class="t">ASA ' + v + '</div><div class="d">' + esc(ASA_TXT[v]) + '</div></div>' + '<div class="res-line">' + srcLink('asa') + '</div>'
      : '';
  });

  function renderFast() {
    var need = parseInt($('#fastType').value, 10);
    var have = n($('#fastHours').value);
    if (!isFinite(have)) { $('#fastOut').innerHTML = ''; return; }
    var ok = have >= need;
    $('#fastOut').innerHTML =
      '<div class="res-line"><div class="t">المطلوب: ' + need + ' ساعات <span class="tag ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'مطابق' : 'غير كافٍ') + '</span></div>' +
      '<div class="d">عدّى ' + f(have, 1) + ' ساعة. ' +
      (ok ? 'المدة كافية حسب الدليل.' : 'ناقص ' + f(need - have, 1) + ' ساعة.') + '</div></div>' +
      '<div class="res-line"><div class="d">الدليل: سوائل صافية حتى ساعتين، لبن الأم حتى 4 ساعات، لبن صناعي أو وجبة خفيفة حتى 6 ساعات، ووجبات دهنية أو لحوم تحتاج 8 ساعات أو أكثر.</div>' + srcLink('fasting') + '</div>';
  }
  $('#fastType').addEventListener('change', renderFast);
  $('#fastHours').addEventListener('input', renderFast);

  /* ================= 3) غازات الدم ================= */
  function abgLine(t, d, tagCls, tagTxt) {
    return '<div class="res-line"><div class="t">' + esc(t) +
      (tagTxt ? '<span class="tag ' + tagCls + '">' + esc(tagTxt) + '</span>' : '') +
      '</div>' + (d ? '<div class="d">' + esc(d) + '</div>' : '') + '</div>';
  }

  function renderABG() {
    var ph = n($('#abgPh').value), pco2 = n($('#abgPco2').value), hco3 = n($('#abgHco3').value),
        pao2 = n($('#abgPao2').value), na = n($('#abgNa').value), cl = n($('#abgCl').value),
        fio2 = n($('#abgFio2').value), age = n($('#abgAge').value);
    if (![ph, pco2, hco3].every(isFinite)) { $('#abgOut').innerHTML = '<p class="note">اكتب pH وPaCO₂ وHCO₃ على الأقل.</p>'; return; }

    var out = '';
    var acidemia = ph < 7.35, alkalemia = ph > 7.45;
    var respAcid = pco2 > 42, respAlk = pco2 < 38;
    var metAcid = hco3 < 22, metAlk = hco3 > 26;

    out += abgLine('pH ' + f(ph, 2),
      acidemia ? 'حُمُوضة (acidemia).' : alkalemia ? 'قَلَوِيّة (alkalemia).' : 'داخل المدى الطبيعي 7.35–7.45.',
      acidemia ? 'bad' : alkalemia ? 'warn' : 'ok',
      acidemia ? 'acidemia' : alkalemia ? 'alkalemia' : 'طبيعي');

    var prim = [];
    if (respAcid) prim.push('respiratory acidosis (PaCO₂ > 42)');
    if (respAlk) prim.push('respiratory alkalosis (PaCO₂ < 38)');
    if (metAcid) prim.push('metabolic acidosis (HCO₃ < 22)');
    if (metAlk) prim.push('metabolic alkalosis (HCO₃ > 26)');

    if (prim.length === 0) {
      out += abgLine('الاضطراب الأساسي', 'مفيش اضطراب واضح في الأرقام المدخلة.', 'ok', 'متوازن');
    } else if (prim.length === 1) {
      out += abgLine('الاضطراب الأساسي', fx(prim[0]) + '.', 'warn', 'واحد');
    } else {
      out += abgLine('الاضطراب الأساسي', 'مختلط: ' + fx(prim.join(' + ')) + '.', 'bad', 'مختلط');
    }

    /* التعويض */
    if (metAcid && !respAlk) {
      var expC = 1.5 * hco3 + 8;
      var lo = expC - 2, hi = expC + 2;
      var verdict = pco2 > hi ? 'تعويض تنفسي غير كافٍ — في respiratory acidosis مصاحب.'
        : pco2 < lo ? 'تعويض زيادة — في respiratory alkalosis مصاحب.'
        : 'التعويض التنفسي مناسب.';
      out += abgLine('PaCO₂ المتوقع (Winter)',
        'المتوقع ' + fx(f(expC, 1) + ' ± 2') + ' (يعني ' + f(lo, 1) + '–' + f(hi, 1) + ')، والمسجّل ' + f(pco2, 1) + '. ' + verdict,
        'warn', 'تعويض');
    }
    if (metAlk && !respAcid) {
      var expA = 0.7 * (hco3 - 24) + 40;
      out += abgLine('PaCO₂ المتوقع في metabolic alkalosis',
        'المتوقع ' + fx(f(expA, 1) + ' ± 2') + '، والمسجّل ' + f(pco2, 1) + '. ' +
        (pco2 > expA + 2 ? 'أعلى من المتوقع — في respiratory acidosis مصاحب.' :
         pco2 < expA - 2 ? 'أقل من المتوقع — في respiratory alkalosis مصاحب.' : 'التعويض مناسب.'),
        'warn', 'تعويض');
    }
    if (respAcid || respAlk) {
      var dir = respAcid ? 1 : -1;
      var dP = Math.abs(pco2 - 40) / 10;
      var ac = 24 + dir * dP * 1, ch = 24 + dir * dP * 4;
      var txt = 'لو حاد: HCO₃ المتوقع ' + f(ac, 1) + '، ولو مزمن: ' + f(ch, 1) + '. المسجّل ' + f(hco3, 1) + '. ';
      txt += Math.abs(hco3 - ac) < Math.abs(hco3 - ch) ? 'الأقرب للحاد.' : 'الأقرب للمزمن.';
      out += abgLine('تعويض كُلوي متوقع', txt, 'warn', 'حاد/مزمن');
    }

    /* Anion gap */
    if (isFinite(na) && isFinite(cl)) {
      var ag = na - cl - hco3;
      var highAG = ag > 12;
      out += abgLine('Anion gap', 'الفجوة = ' + fx('Na − (Cl + HCO₃) = ' + f(ag, 1) + ' mEq/L') + '. الطبيعي 8–12 مع ألبومين 4 g/dL. ' +
        (highAG ? 'مرتفع: acidosis بفجوة أنيونية (لاكتات، كيتونات، يوريميا، سُموم).' : 'غير مرتفع.'),
        highAG ? 'bad' : 'ok', highAG ? 'مرتفع' : 'طبيعي');

      if (highAG && metAcid) {
        var corr = hco3 + (ag - 12);
        out += abgLine('HCO₃ المصحّح',
          'المصحّح = ' + fx('HCO₃ + (AG − 12) = ' + f(corr, 1)) + '. ' +
          (corr > 28 ? 'أعلى من 28: في metabolic alkalosis مصاحب.' :
           corr < 22 ? 'أقل من 22: في metabolic acidosis غير أنيوني مصاحب.' :
           'داخل المدى: الفجوة الأنيونية وحدها تفسّر نقص البيكربونات.'),
          'warn', 'مختلط؟');
      }
    }

    /* الأكسجين */
    if (isFinite(pao2) && isFinite(fio2) && fio2 >= 21) {
      var fio = fio2 / 100;
      var paO2alv = fio * (760 - 47) - pco2 / 0.8;
      var aa = paO2alv - pao2;
      var aaNorm = isFinite(age) ? (age + 10) / 4 : NaN;
      out += abgLine('A-a gradient',
        'الضغط السنخي ' + fx('PAO₂ ' + f(paO2alv, 1) + ' mmHg') + '، والفارق ' + fx('Aa ' + f(aa, 1) + ' mmHg') + '. ' +
        (isFinite(aaNorm) ? 'الطبيعي المتوقع لسنك ≈ ' + f(aaNorm, 1) + '. ' + (aa > aaNorm + 5 ? 'مرتفع: خلل في تبادل الغازات أو تحويل دموي.' : 'داخل المتوقع.') : ''),
        (isFinite(aaNorm) && aa > aaNorm + 5) ? 'warn' : 'ok', 'تبادل غازات');

      var pf = pao2 / fio;
      var cat = pf > 300 ? 'مفيش ARDS بالتعريف' : pf > 200 ? 'ARDS خفيف' : pf > 100 ? 'ARDS متوسط' : 'ARDS شديد';
      out += abgLine('PaO₂/FiO₂',
        f(pf, 0) + ' mmHg، ' + cat + '. تصنيف برلين: خفيف 200–300، متوسط 100–200، شديد ' + fx('≤ 100') + ' (بشرط ' + fx('PEEP ≥ 5') + ').',
        pf > 300 ? 'ok' : 'bad', 'P/F');
    }

    out += '<div class="res-line"><div class="d">القواعد المستخدمة في الحساب:</div>' +
      '<div class="fx">Anion gap = Na − (Cl + HCO₃)</div>' +
      '<div class="d">الطبيعي للفجوة 8–12 mEq/L مع ألبومين 4 g/dL.</div>' +
      '<div class="fx">Winter: PaCO₂ = 1.5 × HCO₃ + 8 ± 2</div>' +
      '<div class="fx">Met. alkalosis: PaCO₂ = 0.7 × (HCO₃ − 24) + 40 ± 2</div>' +
      '<div class="fx">Aa = PAO₂ − PaO₂</div>' +
      '<div class="d">المعادلات من مرجع UCSF وStatPearls، وتصنيف ARDS من تعريف برلين.</div>' +
      srcLink('abg') + ' ' + srcLink('alveolar') + ' ' + srcLink('berlin') + '</div>';

    $('#abgOut').innerHTML = out;
  }
  $('#abgRun').addEventListener('click', renderABG);

  /* ================= 4) الفنتليتور ================= */
  function pbw() {
    var ht = n($('#vHt').value);
    if (!isFinite(ht) || ht < 100) return NaN;
    var inch = ht / 2.54;
    var base = $('#vSex').value === 'm' ? 50 : 45.5;
    return base + 2.3 * (inch - 60);
  }

  function renderVent() {
    var p = pbw();
    var out = '';
    if (!isFinite(p)) { $('#ventOut').innerHTML = '<p class="note">اكتب الطول بالسنتيمتر.</p>'; return; }
    var rr = n($('#vRr').value);
    var pao2 = n($('#vPao2').value), fio2 = n($('#vFio2').value), peep = n($('#vPeep').value);

    out += line('الوزن المتوقع (PBW)', f(p, 1) + ' كجم', true);
    out += line('حجم الشهيق 6 mL/kg', f(6 * p, 0) + ' mL', true);
    out += line('حجم الشهيق 8 mL/kg', f(8 * p, 0) + ' mL', true);
    if (isFinite(rr)) {
      out += line('التهوية الدقيقة عند 6 mL/kg', f(6 * p * rr / 1000, 1) + ' L/min', false);
      out += line('التهوية الدقيقة عند 8 mL/kg', f(8 * p * rr / 1000, 1) + ' L/min', false);
    }
    out += '<div class="res-line"><div class="d">الوزن المتوقع محسوب من الطول بالبوصة (الطول بالسنتيمتر ÷ 2.54):</div>' +
      '<div class="fx">male = 50 + 2.3 × (height_in − 60)</div>' +
      '<div class="fx">female = 45.5 + 2.3 × (height_in − 60)</div>' +
      '<div class="d">البروتوكول يبدأ بـ 8 mL/kg وينزل 1 mL/kg كل ساعتين على الأكثر لحد 6 mL/kg.</div>' + srcLink('ardsnet') + '</div>';

    if (isFinite(pao2) && isFinite(fio2) && fio2 > 0) {
      var pf = pao2 / (fio2 / 100);
      var cat = pf > 300 ? 'مفيش ARDS بالتعريف' : pf > 200 ? 'ARDS خفيف' : pf > 100 ? 'ARDS متوسط' : 'ARDS شديد';
      out += '<div class="res-line"><div class="t">PaO₂/FiO₂ = ' + f(pf, 0) + '<span class="tag ' + (pf > 300 ? 'ok' : 'bad') + '">' + esc(cat) + '</span></div>' +
        '<div class="d">التصنيف يشترط ' + fx('PEEP/CPAP ≥ 5 cmH₂O') + '. PEEP المسجل: ' + (isFinite(peep) ? f(peep, 0) : 'غير مكتوب') + '.</div>' + srcLink('berlin') + '</div>';
    }
    $('#ventOut').innerHTML = out;
  }

  function renderFluids() {
    var w = weight();
    var out = '';
    if (!isFinite(w)) { $('#fluidOut').innerHTML = '<p class="note">اكتب الوزن فوق.</p>'; return; }
    var m = 4 * Math.min(w, 10) + 2 * Math.max(0, Math.min(w, 20) - 10) + 1 * Math.max(0, w - 20);
    var npo = n($('#fNpo').value);
    out += line('السوائل الصيانة (4-2-1)', f(m, 0) + ' mL/ساعة', true);
    out += line('في اليوم', f(m * 24 / 1000, 1) + ' L', false);
    if (isFinite(npo)) out += line('النقص التقديري (' + f(npo, 1) + ' ساعة صيام)', f(m * npo, 0) + ' mL', true);

    var ebvF = n($('#fEbv').value);
    if (isFinite(ebvF)) {
      var ebv = ebvF * w;
      out += line('حجم الدم التقديري', f(ebv, 0) + ' mL', true);
      var hi = n($('#fHcti').value), hf = n($('#fHctf').value);
      if (isFinite(hi) && isFinite(hf) && hi > 0 && hf < hi) {
        var mabl = ebv * (hi - hf) / hi;
        out += line('أقصى فقد دم مسموح (MABL)', f(mabl, 0) + ' mL', true);
        out += lineCalc('الحساب', 'EBV × (Hct الحالي − Hct المستهدف) ÷ Hct الحالي', false);
      } else {
        out += '<div class="warnline">اكتب Hct الحالي والمستهدف (المستهدف أقل من الحالي) لحساب MABL.</div>';
      }
    }
    out += '<div class="res-line"><div class="d">الصيانة بقاعدة 4-2-1: أول 10 كجم 4 mL/kg/ساعة، الـ10 اللي بعدها 2، والباقي 1. حجم الدم التقديري في ATLS ≈ 7% من وزن الجسم (يعني 70 mL/kg للبالغ)، عدّله لو قسمك بيستخدم أرقام تانية.</div>' + srcLink('fluids') + ' ' + srcLink('mabl') + ' ' + srcLink('ebv') + '</div>';
    $('#fluidOut').innerHTML = out;
  }

  ['#vHt', '#vSex', '#vRr', '#vPao2', '#vFio2', '#vPeep'].forEach(function (s) {
    $(s).addEventListener('input', renderVent);
    $(s).addEventListener('change', renderVent);
  });
  ['#fNpo', '#fHcti', '#fHctf', '#fEbv'].forEach(function (s) { $(s).addEventListener('input', renderFluids); });

  /* ================= 5) مراجعة سريعة ================= */
  function renderGCS() {
    var e = parseInt($('#gcsE').value, 10), v = parseInt($('#gcsV').value, 10), m = parseInt($('#gcsM').value, 10);
    var tot = e + v + m;
    var sev = tot === 15 ? ['ok', 'طبيعي'] : tot >= 13 ? ['ok', 'خفيف'] : tot >= 9 ? ['warn', 'متوسط'] : ['bad', 'شديد'];
    $('#gcsOut').innerHTML =
      '<div class="res-line"><div class="t">GCS = ' + tot + ' <span class="tag ' + sev[0] + '">' + sev[1] + '</span></div>' +
      '<div class="d">E' + e + ' V' + v + ' M' + m + '. المجموع من 3 لـ 15. تحت 8 يُعتبر اضطراب شديد في الوعي ويستدعي تقييم مجرى الهواء.</div></div>' +
      '<div class="res-line"><div class="d">في المريض المنبَّب تُكتب V1T، ويُحسب مجموع العين والحركة بدلًا منه.</div>' + srcLink('gcs') + '</div>';
  }
  $$('[data-gcs]').forEach(function (s) { s.addEventListener('change', renderGCS); });

  function sofaResp(pf, support) {
    if (pf >= 400) return 0;
    if (pf >= 300) return 1;
    if (pf >= 200) return 2;
    if (pf >= 100) return support ? 3 : 2;
    return support ? 4 : 2;
  }
  function sofaCoag(p) { return p >= 150 ? 0 : p >= 100 ? 1 : p >= 50 ? 2 : p >= 20 ? 3 : 4; }
  function sofaLiver(b) { return b < 1.2 ? 0 : b < 2 ? 1 : b < 6 ? 2 : b < 12 ? 3 : 4; }
  function sofaCns(g) { return g >= 15 ? 0 : g >= 13 ? 1 : g >= 10 ? 2 : g >= 6 ? 3 : 4; }
  function sofaRenal(cr, u) {
    if (cr >= 5 || u < 200) return 4;
    if (cr >= 3.5 || u < 500) return 3;
    if (cr >= 2) return 2;
    if (cr >= 1.2) return 1;
    return 0;
  }

  function renderSOFA() {
    var pf = n($('#sofaPf').value), sup = $('#sofaResp').value === '1';
    var plt = n($('#sofaPlt').value), bili = n($('#sofaBili').value), map = n($('#sofaMap').value);
    var vaso = parseInt($('#sofaVaso').value, 10), gcs = n($('#sofaGcs').value);
    var cr = n($('#sofaCr').value), ur = n($('#sofaUrine').value);

    var s = {};
    s.resp = isFinite(pf) ? sofaResp(pf, sup) : 0;
    s.coag = isFinite(plt) ? sofaCoag(plt) : 0;
    s.liver = isFinite(bili) ? sofaLiver(bili) : 0;
    s.cardio = vaso > 0 ? vaso : (isFinite(map) && map < 70 ? 1 : 0);
    s.cns = isFinite(gcs) ? sofaCns(gcs) : 0;
    s.renal = (isFinite(cr) || isFinite(ur)) ? sofaRenal(isFinite(cr) ? cr : 1, isFinite(ur) ? ur : 9999) : 0;

    var tot = s.resp + s.coag + s.liver + s.cardio + s.cns + s.renal;
    var names = { resp: 'التنفس', coag: 'التجلط', liver: 'الكبد', cardio: 'الدورة', cns: 'المخ', renal: 'الكلى' };
    var rows = Object.keys(s).map(function (k) {
      return line(names[k], s[k] + ' / 4', false);
    }).join('');

    $('#sofaOut').innerHTML =
      '<div class="res-line"><div class="t">مجموع SOFA ' + fx(tot + ' / 24') + ' <span class="tag ' + (tot >= 10 ? 'bad' : tot >= 6 ? 'warn' : 'ok') + '">' +
      (tot >= 10 ? 'مرتفع' : tot >= 6 ? 'متوسط' : 'منخفض') + '</span></div>' +
      '<div class="d">القيمة الأهم هي اتجاه النقاط مع الوقت، مش رقم واحد.</div></div>' + rows +
      '<div class="res-line">' + srcLink('sofa') + '</div>';
  }
  ['#sofaPf', '#sofaResp', '#sofaPlt', '#sofaBili', '#sofaMap', '#sofaVaso', '#sofaGcs', '#sofaCr', '#sofaUrine'].forEach(function (s) {
    $(s).addEventListener('input', renderSOFA);
    $(s).addEventListener('change', renderSOFA);
  });

  function renderCases() {
    $('#caseList').innerHTML = window.CASES.map(function (c, i) {
      var opts = c.opts.map(function (o, j) {
        return '<button type="button" class="opt" data-case="' + c.id + '" data-i="' + j + '">' + esc(o) + '</button>';
      }).join('');
      return '<div class="case" id="case-' + c.id + '">' +
        '<button type="button" class="case-toggle" data-target="case-' + c.id + '">' +
          '<span>' + (i + 1) + '. ' + esc(c.t) + '</span><span>▾</span>' +
        '</button>' +
        '<div class="case-body">' +
          '<div class="case-v">' + esc(c.v) + '</div>' +
          '<div class="case-q">' + esc(c.q) + '</div>' + opts +
          '<div class="case-exp" id="exp-' + c.id + '" hidden></div>' +
        '</div></div>';
    }).join('');

    $$('.case-toggle').forEach(function (b) {
      b.addEventListener('click', function () {
        var el = document.getElementById(b.dataset.target);
        el.classList.toggle('open');
      });
    });
    $$('.opt').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = window.CASES.filter(function (x) { return x.id === b.dataset.case; })[0];
        var box = document.getElementById('exp-' + c.id);
        $$('.opt[data-case="' + c.id + '"]').forEach(function (o, j) {
          o.classList.remove('good', 'bad');
          if (j === c.a) o.classList.add('good');
          else if (o === b) o.classList.add('bad');
        });
        box.hidden = false;
        box.innerHTML = (parseInt(b.dataset.i, 10) === c.a ? '<b>صح.</b> ' : '<b>الإجابة الصح هي رقم ' + (c.a + 1) + '.</b> ') +
          esc(c.e) + ' ' + srcLink(c.src);
      });
    });
  }

  /* ================= المصادر ================= */
  function renderSources() {
    var keys = Object.keys(window.SOURCES);
    $('#srcList').innerHTML = keys.map(function (k) {
      var s = window.SOURCES[k];
      return '<div class="src-item"><div>' + esc(s.t) + '</div>' +
        '<a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.u) + '</a>' +
        (s.u2 ? '<br><a href="' + s.u2 + '" target="_blank" rel="noopener">' + esc(s.u2) + '</a>' : '') +
        '<div class="qq">' + esc(s.q) + '</div></div>';
    }).join('');
  }


  /* ================= 6) ملف المريض ================= */
  var PERI_DRUGS_SEL = {};
  var PERI_DIS_SEL = {};

  function periGroups(list) {
    var gs = [];
    list.forEach(function (it) { if (gs.indexOf(it.g) < 0) gs.push(it.g); });
    return gs;
  }

  function normAr(v) {
    return String(v || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^(.{3,})\u0627$/, '$1');
  }

  function periMatch(it, q) {
    if (!q) { return true; }
    return normAr(it.ar + ' ' + (it.en || '') + ' ' + (it.g || '')).indexOf(q) >= 0;
  }

  function periListHTML(list, kind, sel, q) {
    var out = '', shown = 0;
    periGroups(list).forEach(function (g) {
      var items = list.filter(function (it) { return it.g === g && periMatch(it, q); });
      if (!items.length) { return; }
      shown += items.length;
      out += '<div class="peri-grp">' + esc(g) + '</div>';
      items.forEach(function (it) {
        out += '<label class="peri-item' + (sel[it.id] ? ' on' : '') + '">' +
          '<input type="checkbox" data-peri="' + kind + '" data-id="' + it.id + '"' + (sel[it.id] ? ' checked' : '') + '>' +
          '<span class="peri-name">' + esc(it.ar) +
          (it.en ? ' <span class="peri-en">' + esc(it.en) + '</span>' : '') + '</span></label>';
      });
    });
    return { html: out, shown: shown };
  }

  function periEmpty(what) {
    return '<p class="peri-empty">مفيش ' + what + ' بالاسم ده. جرّب حروف أقل، أو اكتب الاسم بالإنجليزي.</p>';
  }

  function renderPeriLists() {
    var dq = normAr($('#periDrugFilter').value);
    var xq = normAr($('#periDisFilter').value);
    var dl = window.DRUGS_PERIOP || [], xl = window.DISEASES_PERIOP || [];
    var dr = periListHTML(dl, 'd', PERI_DRUGS_SEL, dq);
    var xr = periListHTML(xl, 'x', PERI_DIS_SEL, xq);
    $('#periDrugList').innerHTML = dr.html || periEmpty('دوا');
    $('#periDisList').innerHTML = xr.html || periEmpty('مرض');
    $('#periDrugCount').textContent = dq ? (dr.shown + ' من ' + dl.length) : (dl.length + ' دوا في القايمة');
    $('#periDisCount').textContent = xq ? (xr.shown + ' من ' + xl.length) : (xl.length + ' مرض في القايمة');
    $$('input[data-peri]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var map = cb.dataset.peri === 'd' ? PERI_DRUGS_SEL : PERI_DIS_SEL;
        if (cb.checked) { map[cb.dataset.id] = true; } else { delete map[cb.dataset.id]; }
        cb.parentNode.classList.toggle('on', cb.checked);
        renderRecCalc();
      });
    });
  }

  function recWeight() {
    var w = n($('#pWt').value);
    if (!isFinite(w) || w <= 0) { w = n($('#wt').value); }
    return w;
  }

  function recBMI(wt, ht) {
    if (!isFinite(wt) || !isFinite(ht) || ht < 50) { return NaN; }
    var m = ht / 100;
    return wt / (m * m);
  }

  function recPBW(ht, sex) {
    if (!isFinite(ht) || ht < 100) { return NaN; }
    return (sex === 'f' ? 45.5 : 50) + 2.3 * (ht / 2.54 - 60);
  }

  function doseRows(w) {
    var rows = [];
    (window.DRUGS || []).forEach(function (d) {
      if (d.kind === 'bolus' && d.perKg && isFinite(d.min) && isFinite(d.max)) {
        var lo = d.min * w, hi = d.max * w;
        var vol = '';
        if (d.conc) { vol = f(lo / d.conc, 1) + '–' + f(hi / d.conc, 1) + ' mL'; }
        rows.push({ en: d.en, ar: d.ar, d: f(lo, lo < 10 ? 2 : 1) + '–' + f(hi, hi < 10 ? 2 : 1) + ' ' + d.unit, vol: vol, src: d.src });
      } else if (d.kind === 'infusion') {
        var concMcg = d.bagAmount * 1000 / d.bagVolume;
        var rlo = d.min * w * 60 / concMcg, rhi = d.max * w * 60 / concMcg;
        rows.push({ en: d.en, ar: d.ar, d: f(rlo, 1) + '–' + f(rhi, 1) + ' mL/ساعة', vol: 'المحلول ' + d.bagAmount + ' ' + d.bagAmountUnit + ' في ' + d.bagVolume + ' mL', src: d.src });
      } else if (d.kind === 'fixed' && isFinite(d.fixed)) {
        rows.push({ en: d.en, ar: d.ar, d: d.fixed + ' ' + d.unit + ' كل ' + d.everyMin + ' دقيقة', vol: '', src: d.src });
      }
    });
    return rows;
  }

  function renderRecCalc() {
    var w = recWeight(), ht = n($('#pHt').value), sex = $('#pSex').value;
    var bmi = recBMI(w, ht), pbw = recPBW(ht, sex);
    var nd = Object.keys(PERI_DRUGS_SEL).length, nx = Object.keys(PERI_DIS_SEL).length;
    var h = '';
    if (isFinite(bmi)) {
      h += '<div class="res-line"><div class="t">BMI <span class="tag ' + (bmi >= 30 ? 'warn' : 'ok') + '">' + f(bmi, 1) + '</span></div>' +
        '<div class="d">' + (bmi >= 40 ? 'سمنة مفرطة: احسب الجرعة على الوزن المناسب، وراجع مجرى الهواء.' : bmi >= 30 ? 'سمنة: راجع مجرى الهواء والجرعات.' : 'داخل المدى.') + '</div></div>';
    }
    if (isFinite(pbw)) {
      h += '<div class="res-line"><div class="t">الوزن المتوقع (PBW) <span class="tag ok">' + f(pbw, 1) + ' كجم</span></div>' +
        '<div class="d">الجرعات في الملف محسوبة على ' + f(w, 1) + ' كجم.</div></div>';
    }
    h += '<div class="res-line"><div class="t">الملف فيه <span class="tag ' + (nd ? 'warn' : 'ok') + '">' + nd + ' دوا</span> و<span class="tag ' + (nx ? 'warn' : 'ok') + '">' + nx + ' مرض</span></div>' +
      '<div class="d">اختار من القوايم تحت، وبعدها اضغط «طباعة / حفظ PDF».</div></div>';
    $('#recCalc').innerHTML = h;
  }

  function periItem(sel, list) {
    return list.filter(function (it) { return sel[it.id]; });
  }

  var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function arDate(iso) {
    if (!iso) { return ''; }
    var p = String(iso).split('-');
    if (p.length !== 3) { return iso; }
    var d = parseInt(p[2], 10), m = parseInt(p[1], 10), y = parseInt(p[0], 10);
    if (!isFinite(d) || !isFinite(m) || !isFinite(y) || m < 1 || m > 12) { return iso; }
    return d + ' ' + AR_MONTHS[m - 1] + ' ' + y;
  }

  function buildPrint() {
    var w = recWeight(), ht = n($('#pHt').value), sex = $('#pSex').value;
    var bmi = recBMI(w, ht), pbw = recPBW(ht, sex);
    var name = ($('#pName').value || '').trim();
    var age = $('#pAge').value;
    var dateTxt = $('#pDate').value || '';
    var rows = doseRows(w);
    var drugs = periItem(PERI_DRUGS_SEL, window.DRUGS_PERIOP || []);
    var dis = periItem(PERI_DIS_SEL, window.DISEASES_PERIOP || []);
    var usedSrc = {};

    var h = '';
    h += '<div class="pr-head"><div class="pr-h1">ملف مساعد التخدير</div>' +
      '<div class="pr-meta">' + (dateTxt ? 'التاريخ: ' + esc(arDate(dateTxt)) : '') + '</div></div>';
    h += '<div class="pr-notice"><b>تنبيه:</b> ده سجل مساعدة اتولد من برنامج «مساعد التخدير والعناية المركزة». مش ملف طبي رسمي، ومش بديل عن الحكم السريري. القرار النهائي للطبيب المعالج، وبروتوكول القسم هو الأصل عند أي اختلاف.</div>';

    h += '<div class="pr-h2">بيانات المريض</div><table class="pr-tbl"><tbody>';
    h += '<tr><th>الاسم</th><td>' + (name ? esc(name) : 'غير مكتوب') + '</td><th>السن</th><td>' + (age ? esc(age) + ' سنة' : 'غير مكتوب') + '</td></tr>';
    h += '<tr><th>الوزن</th><td>' + f(w, 1) + ' كجم</td><th>الطول</th><td>' + (isFinite(ht) ? esc(ht) + ' سم' : 'غير مكتوب') + '</td></tr>';
    h += '<tr><th>النوع</th><td>' + (sex === 'f' ? 'أنثى' : 'ذكر') + '</td><th>ملاحظة</th><td>' + (sex === 'f' && isFinite(pbw) ? 'PBW محسوب على 45.5 كجم أساس' : '—') + '</td></tr>';
    h += '<tr><th>BMI</th><td>' + (isFinite(bmi) ? f(bmi, 1) : '—') + '</td><th>PBW</th><td>' + (isFinite(pbw) ? f(pbw, 1) + ' كجم' : '—') + '</td></tr>';
    h += '</tbody></table>';

    h += '<div class="pr-h2">الجرعات المحسوبة على ' + f(w, 1) + ' كجم</div>';
    h += '<table class="pr-tbl pr-doses"><thead><tr><th>الدواء</th><th>المدى</th><th>الحجم / الملاحظة</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr><td>' + esc(r.en) + '<span class="pr-ar">' + esc(r.ar) + '</span></td><td dir="ltr">' + esc(r.d) + '</td><td dir="ltr">' + esc(r.vol || '—') + '</td></tr>';
      usedSrc[r.src] = true;
    });
    h += '</tbody></table>';

    h += '<div class="pr-h2">أدوية بتأثر على التخدير — ' + drugs.length + '</div>';
    if (!drugs.length) { h += '<div class="pr-empty">مفيش أدوية مختارة.</div>'; }
    drugs.forEach(function (it) {
      usedSrc[it.src] = true;
      h += '<div class="pr-item"><div class="pr-it-h">' + esc(it.ar) + (it.en ? ' <span class="pr-en" dir="ltr">(' + esc(it.en) + ')</span>' : '') + '</div>' +
        '<div class="pr-row"><b>التأثير:</b> ' + esc(it.eff) + '</div>' +
        '<div class="pr-row"><b>قبل الجراحة:</b> ' + esc(it.hold) + '</div>' +
        '<div class="pr-q"><span dir="ltr">"' + esc(it.q) + '"</span><br><span class="pr-src">— ' + esc((window.SOURCES[it.src] || {}).t || it.src) + '</span></div></div>';
    });

    h += '<div class="pr-h2">أمراض بتأثر على التخدير — ' + dis.length + '</div>';
    if (!dis.length) { h += '<div class="pr-empty">مفيش أمراض مختارة.</div>'; }
    dis.forEach(function (it) {
      usedSrc[it.src] = true;
      h += '<div class="pr-item"><div class="pr-it-h">' + esc(it.ar) + '</div>' +
        '<div class="pr-row"><b>الخطر:</b> ' + esc(it.risk) + '</div>' +
        '<div class="pr-row"><b>قبل التخدير:</b> ' + esc(it.prep) + '</div>' +
        '<div class="pr-q"><span dir="ltr">"' + esc(it.q) + '"</span><br><span class="pr-src">— ' + esc((window.SOURCES[it.src] || {}).t || it.src) + '</span></div></div>';
    });

    h += '<div class="pr-h2">المصادر</div><div class="pr-srcs">';
    Object.keys(usedSrc).forEach(function (k) {
      var s = window.SOURCES[k] || { t: k, u: '' };
      h += '<div class="pr-src-i">' + esc(s.t) + (s.u ? '<br><span dir="ltr">' + esc(s.u) + '</span>' : '') + '</div>';
    });
    h += '</div>';

    h += '<div class="pr-foot">اتولد على الجهاز من غير أي إرسال بيانات. آخر مراجعة للمصادر: ' + esc(REVIEWED) + '.</div>';
    $('#printDoc').innerHTML = h;
  }

  function initRecord() {
    var today = new Date();
    $('#pDate').value = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
    $('#pWt').value = $('#wt').value;
    renderPeriLists();
    renderRecCalc();
    ['pWt', 'pHt', 'pSex', 'pAge', 'pName', 'pDate'].forEach(function (id) {
      $('#' + id).addEventListener('input', renderRecCalc);
      $('#' + id).addEventListener('change', renderRecCalc);
    });
    ['periDrugFilter', 'periDisFilter'].forEach(function (id) {
      $('#' + id).addEventListener('input', renderPeriLists);
    });
    $('#wt').addEventListener('input', function () {
      if (!n($('#pWt').value)) { $('#pWt').value = $('#wt').value; }
      renderRecCalc();
    });
    $('#recPrint').addEventListener('click', function () {
      buildPrint();
      window.print();
    });
  }

  /* ================= تشغيل ================= */
  (function () {
    var m = /[?&]tab=([a-z]+)/.exec(location.search);
    if (m) {
      var t = document.querySelector('.tab[data-tab="' + m[1] + '"]');
      if (t) t.click();
    }
  })();
  renderDrugs();
  renderAirway();
  renderFast();
  renderABG();
  renderVent();
  renderFluids();
  renderGCS();
  renderSOFA();
  renderCases();
  renderSources();
  initRecord();
})();
