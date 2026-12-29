// تقييم الردود بقواعد كلمات — مفيش أي خدمة خارجية ولا ذكاء اصطناعي.

function norm(s){
  return (s || '').toString().toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(s){
  const t = (s || '').trim();
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
}

function ratingFor(score){
  if (score >= 0.85) return { label: 'ممتاز', color: '#0b7a3b', bg: '#e6f5ea' };
  if (score >= 0.60) return { label: 'جيد', color: '#0b6b53', bg: '#e3f4ee' };
  if (score >= 0.35) return { label: 'محتاج تحسين', color: '#b45309', bg: '#fdf1df' };
  return { label: 'ضعيف', color: '#b42318', bg: '#fdeceb' };
}

function evaluate(text, o){
  const n = norm(text);
  const words = wordCount(text);
  const covered = [];
  const missed = [];
  o.keys.forEach(k => {
    const hit = k.any.some(p => n.includes(norm(p)));
    (hit ? covered : missed).push(k.label);
  });
  const hits = o.avoid.filter(a => a.any.some(p => n.includes(norm(p)))).map(a => a.label);

  let score = o.keys.length ? covered.length / o.keys.length : 0;
  if (hits.length) score = Math.max(0, score - 0.25 * hits.length);
  if (words < 4) score = Math.min(score, 0.1);
  score = Math.round(score * 100) / 100;

  const modelWords = wordCount(o.model);
  const notes = [];
  if (!words) {
    notes.push('مردتش على الاعتراض. جرّب ترد بجملة واحدة على الأقل، ولو مش عارف تقول إيه اسمع الرد النموذجي الأول.');
  } else {
    if (missed.length) notes.push('ناقصك: ' + missed.join(' · '));
    if (hits.length) notes.push('خد بالك: ' + hits.join(' · ') + '. الرد ده بيضعّف موقفك.');
    if (words > 55) notes.push('ردك طويل (' + words + ' كلمة). الرد النموذجي ' + modelWords + ' كلمة — الطول الزيادة بيشتت العميل.');
    else if (words < 6) notes.push('ردك قصير جدًا (' + words + ' كلمة). محتاج جملة كاملة تطمن العميل.');
    if (!missed.length && !hits.length) notes.push('غطيت كل نقاط الرد النموذجي من غير أي نقطة خطر. ده الرد اللي تحاول توصله.');
  }
  if (o.tip) notes.push(o.tip);

  return { score, pct: Math.round(score * 100), covered, missed, hits, words, modelWords, rating: ratingFor(score), notes };
}
