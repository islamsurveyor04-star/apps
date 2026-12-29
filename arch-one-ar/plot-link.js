/* ربط صفحة رسم القطعة بالتطبيق: يقرأ مقاسات القطعة من اللينك ويعبّيها ويطلّع المسقط */
(function(){
  var q;
  try { q = new URLSearchParams(location.search); } catch(e){ return; }
  if (!q || q.get('from') !== 'plot') return;

  function setv(id, val){
    var e = document.getElementById(id);
    if (!e || val === null || val === '' || typeof val === 'undefined') return false;
    e.value = String(val);
    e.dispatchEvent(new Event('input', {bubbles:true}));
    e.dispatchEvent(new Event('change', {bubbles:true}));
    return true;
  }
  function click(id){ var e=document.getElementById(id); if(e){ e.click(); return true; } return false; }

  function run(){
    if (q.get('s1') !== null){
      click('modeSides');
      setv('sideS', q.get('s1'));
      setv('sideE', q.get('s2'));
      setv('sideN', q.get('s3'));
      setv('sideW', q.get('s4'));
    } else if (q.get('w') && q.get('d')){
      click('modeQuick');
      setv('plotW', q.get('w'));
      setv('plotD', q.get('d'));
    }
    setv('sbS', q.get('sbF'));
    setv('sbE', q.get('sbR'));
    setv('sbN', q.get('sbB'));
    setv('sbW', q.get('sbL'));
    var fl = parseInt(q.get('floors'), 10);
    if (isFinite(fl) && fl > 0){
      setv('floorsGround', 1);
      setv('floorsRepeat', fl > 1 ? fl - 1 : 0);
    }
    var g = document.getElementById('btnGo');
    if (g) setTimeout(function(){
      g.click();
      setTimeout(function(){
        var pl = document.getElementById('plan');
        if (pl) pl.scrollIntoView({block:'center'});
      }, 1200);
    }, 400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(run, 500); });
  else setTimeout(run, 500);
})();
