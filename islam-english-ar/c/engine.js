'use strict';
var vcache=null;
function voices(){var all=speechSynthesis.getVoices().filter(function(v){return /^en/i.test(v.lang)});if(all.length)vcache=all;return vcache||[]}
function speak(t,r){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=r||rate;
var vs=voices();var pick=vs.filter(function(v){return /en-US/i.test(v.lang)&&/female|samantha|zira|aria|google us/i.test(v.name)})[0]||vs.filter(function(v){return /en-US/i.test(v.lang)})[0]||vs[0];
if(pick)u.voice=pick;speechSynthesis.speak(u)}catch(e){alert('الجهاز مش بيدعم النطق الصوتي')}}
if(window.speechSynthesis){speechSynthesis.onvoiceschanged=function(){voices()}}
var norm=function(s){return s.toLowerCase().replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim()};
function lev(a,b){var m=a.length,n=b.length,d=[],i,j;for(i=0;i<=m;i++){d[i]=[i];for(j=1;j<=n;j++)d[i][j]=0}
for(j=0;j<=n;j++)d[0][j]=j;
for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function sim(a,b){var L=Math.max(a.length,b.length)||1;return 1-lev(a,b)/L}
function compare(target,heard){
var T=norm(target).split(' '),H=norm(heard).split(' ').filter(Boolean),used={},total=0;
var out=T.map(function(w){var best=-1,bs=0;H.forEach(function(h,i){if(used[i])return;var s=sim(w,h);if(s>bs){bs=s;best=i}});
if(best>=0&&bs>=0.5)used[best]=1;var sc=bs>=0.5?bs:0;total+=sc;
return {w:w,heard:best>=0&&bs>=0.5?H[best]:null,sc:sc}});
return {words:out,score:Math.round(100*total/T.length)}}
var TIPS=[
[/p/,/b/,'حرف P: اتنطق بنفخة هوا من الشفايف من غير اهتزاز في الحلق (زي "ب" بدون صوت). لو سمعك B يبقى بتهز حنجرتك. جرّب حط ورقة قدام بقك لازم تتحرك في park وماتتحركش في bark.'],
[/v/,/f/,'حرف V: سنانك العليا على الشفة السفلى مع اهتزاز في الحلق (زي "ف" بس بصوت). مش "ف".'],
[/th/,/[sdtz]/,'حرف TH: طرف لسانك بين سنانك وانفخ هوا. مش "س" ولا "ت". في this/that بصوت (زي "ذ")، وفي think بدون صوت (زي "ث").'],
[/ng/,/n/,'ending ng: الصوت من الأنف ورا اللسان، مش "نج" ومش "ن". sing = سِنْـ (من غير جيم).'],
[/r/,/./,'حرف R: اللسان يتلف لورا من غير ما يلمس سقف الحنك ومن غير تكرار (مش رَّ مكررة).'],
[/[aeiou]/,/./,'الحروف المتحركة: الإنجليزي فيه صوتين مختلفين زي ship/sheep (قصير/طويل). الصوت القصير سريع ومريح، والطويل ممدود.']];
function tipFor(t,h){var out=[];if(!h)return out;var a=norm(t),b=norm(h);if(a===b)return out;
if(/p/.test(a)&&!/p/.test(b)&&/b/.test(b))out.push(TIPS[0][2]);
if(/v/.test(a)&&!/v/.test(b))out.push(TIPS[1][2]);
if(/th/.test(a)&&!/th/.test(b))out.push(TIPS[2][2]);
if(/ng\b/.test(a)&&!/ng\b/.test(b))out.push(TIPS[3][2]);
return out}
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var rec=null,sess=0;
function stopRec(){sess++;try{rec&&rec.abort()}catch(e){}rec=null}
function listen(target,box,onScore,tries){
if(!SR){box.innerHTML='<div class="tip">متصفحك مش بيدعم التعرف على الصوت. افتح اللينك من Chrome على أندرويد أو الكمبيوتر.</div>';return}
tries=tries||0;
stopRec();try{speechSynthesis.cancel()}catch(e){}
var my=sess,got=false,fin=false;
box.innerHTML='<div class="res live">🎙️ اتكلم دلوقتي… <button class="b s" onclick="stopRec();this.closest(\'.out\').innerHTML=\'\'">إلغاء</button></div>';
setTimeout(function(){
if(my!==sess)return;
var r0=new SR();rec=r0;r0.lang='en-US';r0.maxAlternatives=5;r0.interimResults=false;r0.continuous=false;
r0.onerror=function(e){
if(my!==sess)return;
if(e.error==='aborted'||e.error==='no-speech'){
if(tries<2){fin=true;box.innerHTML='<div class="res">🔄 بحاول تاني…</div>';setTimeout(function(){if(my===sess)listen(target,box,onScore,tries+1)},500);return}
fin=true;box.innerHTML='<div class="tip">'+(e.error==='no-speech'?'مسمعتش صوت. قرّب المايك وانطق بصوت واضح بعد ما تدوس.':'التسجيل اتقطع. اقفل أي تطبيق بيستخدم المايك وجرب تاني، ولو استمر اعمل تحديث للصفحة.')+'</div>';return}
var m={'not-allowed':'المايك مقفول. دوس على القفل جنب اللينك فوق، اختار الأذونات، واسمح بالميكروفون. بعدين حدّث الصفحة.','service-not-allowed':'المايك مقفول. اسمح بالميكروفون من إعدادات الموقع وحدّث الصفحة.','network':'محتاج نت للتصحيح. اتأكد من الاتصال (ولو الـ VPN شغال جرّب تقفله).','audio-capture':'مفيش مايك شغال على الجهاز.','language-not-supported':'اللغة دي مش مدعومة في متصفحك.'};
fin=true;box.innerHTML='<div class="tip">'+(m[e.error]||'حصلت مشكلة ('+e.error+'). جرب تاني.')+'</div>'};
r0.onend=function(){if(my!==sess||got||fin)return;
if(tries<2){box.innerHTML='<div class="res">🔄 بحاول تاني…</div>';setTimeout(function(){if(my===sess)listen(target,box,onScore,tries+1)},500)}
else box.innerHTML='<div class="tip">مسمعتش كلام واضح. دوس 🎙️ وابدأ الكلام على طول.</div>'};
r0.onresult=function(ev){if(my!==sess)return;got=true;var r=ev.results[0],best=null,bh='';
for(var i=0;i<r.length;i++){var c=compare(target,r[i].transcript);if(!best||c.score>best.score){best=c;bh=r[i].transcript}}
var color=best.score>=85?'var(--ok)':best.score>=60?'var(--warn)':'var(--bad)';
var verdict=best.score>=85?'نطق ممتاز ✅':best.score>=60?'قريب، حاول تاني 🔸':'محتاج إعادة ❌';
var h='<div class="res"><div class="score" style="color:'+color+'">'+best.score+'% — '+verdict+'</div>';
h+='<div class="ar">الجهاز سمعك بتقول:</div><div class="en">'+(bh||'—')+'</div><div style="margin-top:6px">';
best.words.forEach(function(w){h+='<span class="w '+(w.sc>=.85?'g':w.sc>0?'y':'r')+'">'+w.w+'</span>'});
h+='</div>';
if(best.words.some(function(w){return w.sc<.85}))h+='<div class="ar">الكلمات الملونة أصفر/أحمر هي اللي محتاجة تمرين. اضغط 🔊 واسمع الكلمة بطيء.</div>';
tipFor(target,bh).forEach(function(t){h+='<div class="tip">'+t+'</div>'});
h+='</div>';box.innerHTML=h;onScore&&onScore(best.score)};
try{r0.start()}catch(e){box.innerHTML='<div class="tip">مقدرتش أبدأ التسجيل. حدّث الصفحة وجرب تاني.</div>'}
},350)}
var mr=null,chunks=[];
async function recordMe(btn,audioEl){
if(mr&&mr.state==='recording'){mr.stop();return}
try{var st=await navigator.mediaDevices.getUserMedia({audio:true});mr=new MediaRecorder(st);chunks=[];
mr.ondataavailable=function(e){chunks.push(e.data)};
mr.onstop=function(){st.getTracks().forEach(function(t){t.stop()});audioEl.src=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType}));audioEl.style.display='block';btn.textContent='🎙️ سجّل صوتك';btn.classList.remove('rec')};
mr.start();btn.textContent='⏹️ وقف';btn.classList.add('rec')}catch(e){alert('اسمح للمايك')}}
function q(t){return JSON.stringify(t).replace(/"/g,'&quot;')}
function practiceBlock(id,en,ar,key){
return '<div class="card" id="'+id+'"><div class="en">'+en+'</div><div class="ar">'+(ar||'')+'</div>'+
'<div class="row"><button class="b s" onclick="speak('+q(en)+')">🔊 اسمع</button>'+
'<button class="b s" onclick="speak('+q(en)+',0.55)">🐢 بطيء</button>'+
'<button class="b" onclick="listen('+q(en)+',document.querySelector(\'#'+id+' .out\'),function(s){bump(\''+key+'\',s)})">🎙️ انطق وصحّحني</button></div><div class="out"></div></div>'}
function wordRow(id,w){
return '<div id="'+id+'" class="item" style="display:block"><div class="row"><span class="en" style="font-size:22px;min-width:110px">'+w+'</span>'+
'<button class="b s" onclick="speak('+q(w)+',0.6)">🔊</button>'+
'<button class="b" onclick="listen('+q(w)+',document.querySelector(\'#'+id+' .out\'))">🎙️</button></div><div class="out"></div></div>'}
var PLACE=[['My name is Islam.','سهل'],['I work in Minya every day.','سهل'],['Could you send me the price, please?','متوسط'],['We make custom furniture for our customers.','متوسط'],['I would like to discuss the delivery schedule.','متقدم'],['The thirty-three thieves thought about three things.','صعب (TH)']];
function viewPlace(){
var h='<div class="card"><h2>تحديد المستوى (دقيقتين)</h2><p class="ar">انطق الست جمل بالترتيب. النتيجة بتحدد تبدأ منين. مفيش مشكلة لو غلطت، ده مجرد قياس.</p></div>';
PLACE.forEach(function(x,i){h+=practiceBlock('pl'+i,x[0],x[1],'place'+i)});
h+='<div class="card"><button class="b" onclick="placeResult()">اعرف مستواي</button><div id="pr"></div></div>';
$('#app').innerHTML=h;
}
function placeResult(){
var p=LS('prog')||{},sc=[0,1,2,3,4,5].map(function(i){return p['place'+i]});
if(sc.some(function(x){return x===undefined})){$('#pr').innerHTML='<div class="tip">لسه ما نطقتش كل الجمل الست.</div>';return}
var avg=Math.round(sc.reduce(function(a,b){return a+b},0)/6),lvl,go2;
if(avg<55){lvl='مبتدئ: ابدأ بأصوات الحروف والأزواج الصعبة، وبعدين دروس ١ و٢.';go2='sounds'}
else if(avg<75){lvl='أساسي: اعمل أزواج الأصوات يومياً وابدأ من درس ٣ مع مراجعة ١ و٢.';go2='lessons'}
else if(avg<90){lvl='متوسط: ركّز على دروس ٥ و٦ و٧ وجمل "جملة من عندك".';go2='lessons'}
else{lvl='متقدم في النطق: روح دروس ٦ و٧ وتحدث مع شخص بشري (تبويب مصحح بشري).';go2='teacher'}
var weak=sc.filter(function(s){return s<70}).length;
$('#pr').innerHTML='<div class="res"><div class="score">متوسطك '+ad(avg)+'%</div><p>'+lvl+'</p>'+(weak?'<p class="ar">'+(weak===1?'جملة واحدة':ad(weak)+' جمل')+' تحت ٧٠٪، راجع الأصوات الصعبة فيها.</p>':'')+
'<button class="b" onclick="go(\''+go2+'\')">ابدأ</button></div>';LS('level',avg);
}
function viewFree(){
$('#app').innerHTML='<div class="card"><h2>اكتب أي جملة وانطقها</h2><p class="ar">اكتب جملة إنجليزي من اللي محتاج تقولها فعلاً (للزبون، للشغل). اسمعها بنطق صحيح وبعدين انطقها.</p>'+
'<textarea id="ft" dir="ltr" rows="2" placeholder="Type English here"></textarea>'+
'<div class="row"><button class="b s" onclick="speak($(\'#ft\').value)">🔊 اسمع</button><button class="b" onclick="listen($(\'#ft\').value,$(\'#fo\'))">🎙️ انطق وصحّحني</button></div><div id="fo"></div>'+speedSel()+'</div>';
}
function viewTeacher(){
$('#app').innerHTML='<div class="card"><h2>تسجيل صوتك والمقارنة بنفسك</h2><p class="ar">اسمع الجملة، سجّل صوتك، وقارن بين الاتنين بسماعك.</p>'+
'<div class="en" id="tt">I am learning English every day.</div>'+
'<div class="row"><button class="b s" onclick="speak($(\'#tt\').textContent)">🔊 النموذج</button><button class="b" id="rb" onclick="recordMe(this,$(\'#au\'))">🎙️ سجّل صوتك</button></div>'+
'<audio id="au" controls style="display:none;width:100%"></audio></div>'+
'<div class="card"><h2>تصحيح بشري (اللهجة ومخارج الحروف)</h2><p>التعرف الآلي بيقيس الوضوح بس. لتصحيح المخارج بدقة:</p>'+
'<ol><li><b>ابعت voice note على واتساب لـ Instinct</b> وانت بتقرأ جمل من الدروس. الـ Instinct بيقدر يفرّغها ويقولك أنهي كلمات وصلت مختلفة وإيه الصوت المطلوب.</li>'+
'<li>اتكلم مع مدرس بشري مجاني: مواقع تبادل لغة زي Tandem أو HelloTalk (تسجيل مجاني، بتتكلم مع ناطقين إنجليزي وتصحّحوا لبعض). ما بدفعش حاجة وماتختارش أي اشتراك.</li></ol>'+
'<div class="tip">كل جلسة: اقرأ ٥ جمل من نفس الدرس، وابعتها، وركّز على صوت واحد بس (مثلاً TH) أسبوع.</div></div>';
}
window.viewPlace=viewPlace;window.viewFree=viewFree;window.viewTeacher=viewTeacher;
window.speak=speak;window.listen=listen;window.recordMe=recordMe;
