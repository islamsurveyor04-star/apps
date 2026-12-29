'use strict';
var ALPHA=[['A','إيه'],['B','بي'],['C','سي'],['D','دي'],['E','إي'],['F','إف'],['G','جي'],['H','إتش'],['I','آي'],['J','جاي'],['K','كاي'],['L','إل'],['M','إم'],['N','إن'],['O','أو'],['P','بي (بنفخة)'],['Q','كيو'],['R','آر'],['S','إس'],['T','تي'],['U','يو'],['V','في (سنان على شفة)'],['W','دابليو'],['X','إكس'],['Y','واي'],['Z','زد']];
var PAIRS=[['pen','ben','P / B'],['park','bark','P / B'],['pan','ban','P / B'],['very','ferry','V / F'],['van','fan','V / F'],['vest','fest','V / F'],['think','sink','TH / S'],['three','tree','TH / T'],['this','dis','TH / D'],['ship','sheep','i قصيرة / ee طويلة'],['bit','beat','i / ee'],['full','fool','u / oo'],['hat','hot','a / o'],['sing','sin','ng / n'],['right','light','R / L'],['red','led','R / L']];
var WORDS_TH=['the','this','that','there','think','three','thank you','Thursday','birthday','month'];
var WORDS_P=['people','paper','pipe','pencil','plan','park','price','pump','power','pipe line'];
var WORDS_V=['very','video','have','visit','level','survey','vertical','valve','drive','seven'];
var LESSONS=[
{id:'greet',t:'١) التحيات والتعارف',items:[['Hello','أهلاً'],['Good morning','صباح الخير'],['Good evening','مساء الخير'],['How are you?','عامل إيه؟'],['I am fine, thank you.','أنا كويس، شكراً'],['My name is Islam.','اسمي إسلام'],['Nice to meet you.','تشرفنا'],['Where are you from?','انت منين؟'],['I am from Egypt.','أنا من مصر'],['Goodbye','مع السلامة']]},
{id:'basic',t:'٢) جمل أساسية يومية',items:[['Yes, please.','أيوه، لو سمحت'],['No, thank you.','لا، شكراً'],['I do not understand.','أنا مش فاهم'],['Can you repeat, please?','ممكن تعيد لو سمحت؟'],['Speak slowly, please.','اتكلم ببطء لو سمحت'],['How much is this?','بكام ده؟'],['Where is the bathroom?','فين الحمام؟'],['I need help.','محتاج مساعدة'],['What time is it?','الساعة كام؟'],['I want water.','عايز مياه']]},
{id:'num',t:'٣) الأرقام والوقت',items:[['one, two, three','واحد، اتنين، تلاتة'],['four, five, six','أربعة، خمسة، ستة'],['seven, eight, nine, ten','سبعة، تمانية، تسعة، عشرة'],['eleven, twelve, thirteen','حداشر، اتناشر، تلاتاشر'],['twenty, thirty, forty','عشرين، تلاتين، أربعين'],['one hundred','مية'],['one thousand','ألف'],['It is half past ten.','الساعة عشرة ونص'],['See you tomorrow.','أشوفك بكرة'],['Monday, Tuesday, Wednesday','الاتنين، التلات، الأربع']]},
{id:'family',t:'٤) العيلة والبيت',items:[['This is my wife.','دي مراتي'],['I have a son.','عندي ولد'],['His name is Osama.','اسمه أسامة'],['He is five years old.','عنده خمس سنين'],['My brother works with me.','أخويا بيشتغل معايا'],['We live in Samalut.','إحنا ساكنين في سمالوط'],['The house is big.','البيت كبير'],['I am hungry.','أنا جعان'],['Dinner is ready.','العشا جاهز'],['I love my family.','بحب عيلتي']]},
{id:'work',t:'٥) الشغل: المساحة والـ GIS',items:[['I am a surveying technician.','أنا فني مساحة'],['I work in the GIS department.','أشتغل في قسم نظم المعلومات الجغرافية'],['We measure the level of the manhole.','بنقيس منسوب المطبق'],['The pipe slope is two percent.','ميل الماسورة اتنين في المية'],['Please send me the map.','ابعتلي الخريطة لو سمحت'],['The survey is finished.','الرفع المساحي خلص'],['Coordinates and elevation','إحداثيات ومنسوب'],['I use ArcGIS Pro.','بستخدم ArcGIS Pro'],['The network has an error.','في الشبكة غلطة'],['We will check it tomorrow.','هنراجعه بكرة']]},
{id:'shop',t:'٦) ورشة الأثاث والزباين',items:[['We make custom furniture.','بنعمل أثاث حسب الطلب'],['The bedroom is made of wood.','غرفة النوم من الخشب'],['What color do you want?','عايز لون إيه؟'],['The price is fifteen thousand pounds.','السعر خمستاشر ألف جنيه'],['Delivery takes thirty days.','التسليم بياخد تلاتين يوم'],['Send me your measurements.','ابعتلي المقاسات'],['Do you want a wardrobe?','عايز دولاب؟'],['We can deliver to your city.','نقدر نوصّل لمدينتك'],['This is our work.','ده شغلنا'],['Thank you for your trust.','شكراً على ثقتك']]},
{id:'conv',t:'٧) محادثة حقيقية',items:[['Excuse me, can I ask a question?','لو سمحت ممكن أسأل سؤال؟'],['I would like to order a table.','عايز أطلب ترابيزة'],['Could you give me a discount?','ممكن تدّيني خصم؟'],['I am learning English.','أنا بتعلم إنجليزي'],['I practice every day.','بتمرن كل يوم'],['My English is getting better.','إنجليزيتي بتتحسن'],['Can we talk on the phone?','ممكن نتكلم في التليفون؟'],['I will call you later.','هكلمك بعدين'],['It was nice talking to you.','كان لطيف أتكلم معاك'],['Have a good day!','يوم سعيد']]}
];
var GRAM=[
['am / is / are','I am، he/she/it is، you/we/they are. مثال: I am a surveyor. She is at home. We are in Minya.'],
['الجملة المنفية','حط do not (don\'t) قبل الفعل: I work → I do not work. وللغايب does not: He does not work.'],
['السؤال','ابدأ بـ Do/Does: Do you work here? Does he live in Cairo? ومع am/is/are اقلب الترتيب: Are you ready?'],
['الماضي البسيط','الفعل المنتظم + ed: work → worked. الشاذ لازم يتحفظ: go → went، make → made، see → saw.'],
['المستقبل','will + فعل: I will call you. أو going to للخطة: I am going to build a table.'],
['أدوات السؤال','What إيه، Where فين، When إمتى، Why ليه، How إزاي، How much بكام، Who مين.']];
var PARTS=[[0,4],[5,9]];
function partScore(l,pi){var p=LS('prog')||{},pr=PARTS[pi],ok=0;
for(var i=pr[0];i<=pr[1];i++){if((p[l.id+i]||0)>=80)ok++}
return ok}
function firstOpen(l,pi){var p=LS('prog')||{},pr=PARTS[pi];
for(var i=pr[0];i<=pr[1];i++){if((p[l.id+i]||0)<80)return i}
return pr[0]}
function viewLessons(){
var h='<div class="card"><h2>الدروس</h2><p class="ar">كل درس مقسوم لجزئين. الجزء ٥ جمل وحوالي ٥ إلى ٧ دقايق، والبرنامج بيرجعك لآخر جملة وقفت عندها.</p></div>';
LESSONS.forEach(function(l){
h+='<div class="card"><h3>'+l.t+'</h3>';
PARTS.forEach(function(pr,pi){
var ok=partScore(l,pi),full=ok===5;
h+='<div class="item"><div><b>الجزء '+ad(pi+1)+'</b> <span class="note">· ٥ جمل · ٥ إلى ٧ دقايق</span><div class="note">'+ad(ok)+' من ٥'+(full?' ✅':'')+'</div></div>'+
'<button class="b'+(full?' s':'')+'" onclick="startPart(\''+l.id+'\','+pi+','+firstOpen(l,pi)+')">'+(ok?'كمّل':'ابدأ')+'</button></div>';
});
h+='</div>';
});
$('#app').innerHTML=h;
}
var cur=null;
function startPart(lid,part,i){
var l=null;LESSONS.forEach(function(x){if(x.id===lid)l=x});
if(!l)return;
var pr=PARTS[part],idx=(i==null?pr[0]:i);
if(idx<pr[0]||idx>pr[1])idx=pr[0];
cur={lid:lid,part:part,idx:idx};setPos(lid,part,idx);
renderPractice();scrollTo(0,0);
}
function renderPractice(){
if(!cur)return go('lessons');
var l=null;LESSONS.forEach(function(x){if(x.id===cur.lid)l=x});
var pr=PARTS[cur.part],n=pr[1]-pr[0]+1,it=l.items[cur.idx],step=cur.idx-pr[0]+1;
var h='<div class="card"><div class="bar"><div><b>'+l.t+'</b> <span class="pill">الجزء '+(cur.part+1)+' من ٢</span></div>'+
'<button class="b s" onclick="go(\'lessons\')">✖</button></div>'+
'<div class="note">جملة '+ad(step)+' من '+ad(n)+' · الجزء ده حوالي ٥ إلى ٧ دقايق</div>'+
'<progress value="'+(step-1)+'" max="'+n+'"></progress></div>';
h+=practiceBlock('cur',it[0],it[1],cur.lid+cur.idx);
h+='<div class="card"><div class="row">'+
'<button class="b s"'+(cur.idx===pr[0]?' disabled':'')+' onclick="step(-1)">السابق</button>'+
'<button class="b"'+(cur.idx===pr[1]?' disabled':'')+' onclick="step(1)">التالي</button>'+
(cur.idx===pr[1]?'<button class="b" onclick="finishPart()">خلصت الجزء ✅</button>':'')+
'</div></div>';
$('#app').innerHTML=h;
}
function step(d){
var pr=PARTS[cur.part],ni=cur.idx+d;
if(ni<pr[0]||ni>pr[1])return;
cur.idx=ni;setPos(cur.lid,cur.part,ni);renderPractice();scrollTo(0,0);
}
function finishPart(){
var l=null;LESSONS.forEach(function(x){if(x.id===cur.lid)l=x});
var pr=PARTS[cur.part],p=LS('prog')||{},rows='',ok=0;
for(var i=pr[0];i<=pr[1];i++){var s=p[cur.lid+i];
if((s||0)>=80)ok++;
rows+='<div class="item"><div class="en" style="font-size:19px">'+l.items[i][0]+'</div><div>'+(s?('<b>'+ad(s)+'%</b> '+(s>=80?'✅':'')):'—')+'</div></div>'}
var next=(cur.part+1<PARTS.length)?cur.part+1:null;
var h='<div class="card"><h3>خلصت '+l.t+' — الجزء '+ad(cur.part+1)+'</h3>'+
'<div class="note">'+ad(ok)+' من ٥ جمل جابت ٨٠٪ أو أكتر.</div>'+rows+'<div class="row">'+
(next!==null?'<button class="b" onclick="startPart(\''+cur.lid+'\','+next+','+PARTS[next][0]+')">الجزء '+ad(next+1)+'</button>':'')+
'<button class="b s" onclick="startPart(\''+cur.lid+'\','+cur.part+','+pr[0]+')">أعد الجزء</button>'+
'<button class="b s" onclick="go(\'lessons\')">رجوع للدروس</button></div></div>';
$('#app').innerHTML=h;scrollTo(0,0);
}
function viewSounds(){
var h='<div class="card"><h2>أسماء الحروف</h2><p class="ar">اضغط على الحرف تسمع اسمه. بعدين اقلّده.</p><div class="grid">';
ALPHA.forEach(function(a){h+='<button class="b s" onclick="speak(\''+a[0]+'\',0.7)" title="'+a[1]+'">'+a[0]+'</button>'});
h+='</div>'+speedSel()+'</div>';
h+='<div class="card"><h2>تمرين TH (the, think)</h2><div class="tip">طرف لسانك بين السنان وانفخ هوا.</div>';
WORDS_TH.forEach(function(w,i){h+=wordRow('th'+i,w)});h+='</div>';
h+='<div class="card"><h2>تمرين P (من غير B)</h2><div class="tip">نفخة هوا من الشفايف من غير اهتزاز الحلق.</div>';
WORDS_P.forEach(function(w,i){h+=wordRow('p'+i,w)});h+='</div>';
h+='<div class="card"><h2>تمرين V (من غير F)</h2><div class="tip">سنان على الشفة السفلى مع صوت في الحلق.</div>';
WORDS_V.forEach(function(w,i){h+=wordRow('v'+i,w)});h+='</div>';
$('#app').innerHTML=h;
}
function viewPairs(){
var h='<div class="card"><h2>أزواج متشابهة</h2><p class="ar">اسمع الاتنين، بعدين انطق كل كلمة. لو الجهاز سمع الكلمة التانية يبقى الصوت مخلوط.</p></div>';
PAIRS.forEach(function(p,i){h+='<div class="card"><div class="note">'+p[2]+'</div>'+wordRow('pa'+i,p[0])+wordRow('pb'+i,p[1])+'</div>'});
$('#app').innerHTML=h;
}
function viewGram(){
var h='';
GRAM.forEach(function(g){h+='<div class="card"><h3>'+g[0]+'</h3><div>'+g[1].replace(/([A-Za-z][A-Za-z' /,.\-?!]+)/g,'<span class="en" style="font-size:19px;font-weight:500">$1</span>')+'</div></div>'});
$('#app').innerHTML=h;
}
window.viewLessons=viewLessons;window.viewSounds=viewSounds;window.viewPairs=viewPairs;window.viewGram=viewGram;
window.startPart=startPart;window.step=step;window.finishPart=finishPart;
