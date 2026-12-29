
/* ========== بيانات المهام (كل مهمة جديدة تتضاف هنا) ========== */
const TASKS=[
{id:'publish',title:'نشر خريطة تفاعلية على بوابة الشركة (Portal)',
 desc:'<p>عندك خريطة فيها طبقات جاية من ملف KML/KMZ وعايز تنشرها كطبقة ويب على بوابة الشركة وتاخد لينك يتفتح لأي حد مسموح له.</p><ol class="desc"><li>تأكد إنك داخل على البوابة (Sign in).</li><li>حوّل طبقات KML لطبقات عادية بأداة <b>KML To Layer</b>، لأن طبقات KML نفسها <b>مش بتتنشر</b>.</li><li>شيل طبقات KML القديمة من الخريطة.</li><li>من تبويب <b>Share</b> اختار <b>Publish Web Layer</b>.</li><li>اكتب الاسم والوصف، حلل (Analyze) وانشر (Publish).</li><li>افتح الرابط وانسخه.</li></ol>',
 tips:['<b>"الخريطة مفيهاش طبقة من النوع المطلوب"</b>: معناها ما فيش Feature Layer عادية. غالباً الطبقات لسه KML أو CAD. حوّلها وجرب تاني.','لو الخريطة فيها أكتر من Map، اتأكد إنك واقف على الصح قبل ما تنشر.','لو Analyze طلّع Errors، اضغط على الخطأ بزرار يمين وهيقترح حل.','لو مش ظاهر لك Share أو Publish: غالباً مش مسجل دخول على البوابة أو مفيش صلاحية نشر، كلم مسؤول البوابة.','اللينك بيشتغل بس للناس اللي اخترتهم في Share with. لو اخترت Organization يفتح لموظفين الشركة بس.'],
 steps:[]}
];
let T=TASKS[0];
let S=T.steps;
function st(t,id,s,o){S.push(Object.assign({t,id,s:s||{}},o||{}))}
st('الأول تأكد إنك مسجل دخول على بوابة الشركة. اسمك لازم يظهر فوق على اليمين. لو مش ظاهر اضغط عليه وسجل دخول.','user');
st('هنبدأ بتحويل الـ KML. اضغط على تبويب <b>Analysis</b>.','tab-Analysis',{tab:'Analysis'});
st('اضغط على زرار <b>Tools</b>. ده بيفتح لوحة الـ Geoprocessing على اليمين.','tools',{pane:'gp'});
st('اضغط جوه خانة البحث.','gpsearch');
st('اكتب اسم الأداة: <b>KML To Layer</b>.','gpsearch',{},{type:['search','KML To Layer'],noclick:1});
st('هتظهر الأداة تحت. اضغط عليها.','gpres',{pane:'kml'});
st('الأداة اتفتحت. في خانة <b>Input KML File</b> حط مسار ملف الخريطة (ممكن تدوس على أيقونة المجلد وتختاره).','kin',{},{type:['kin','C:\\GIS\\Azba_Shaheen.kmz'],noclick:1});
st('في <b>Output Location</b> اختار مكان الحفظ: قاعدة بيانات (Geodatabase) في مجلدك.','kout',{},{type:['kout','C:\\GIS\\Azba.gdb']});
st('الباقي سيبه زي ما هو. اضغط <b>Run</b>.','run',{run:1},{then:[1900,{run:2,cont:'both'}]});
st('خلص: ظهر تحت رسالة <b>Completed</b> (باللون الأخضر). بص على لوحة Contents على الشمال: ظهرت مجموعة طبقات جديدة (Points / Polylines / Polygons) وبقت طبقات عادية.','cont-new');
st('دلوقتي نشيل طبقات KML القديمة. اضغط بزرار يمين على طبقة الـ KML القديمة.','cont-old',{ctx:true});
st('اختار <b>Remove</b>.','ctx-remove',{ctx:false,cont:'new'});
st('الخريطة دلوقتي فيها الطبقات العادية بس. اقفل لوحة Geoprocessing وروح تبويب <b>Share</b>.','tab-Share',{tab:'Share',pane:null});
st('اضغط على <b>Web Layer</b>. هتفتح قائمة.','weblayer',{menu:true});
st('اختار <b>Publish Web Layer</b>.','pubitem',{menu:false,pane:'pub'});
st('اتفتحت لوحة النشر. اكتب <b>Name</b>: اسم واضح للطبقة.','pname',{},{type:['pname','Azba_Shaheen_Sewer_Map']});
st('اكتب وصف مختصر في <b>Summary</b>.','psum',{},{type:['psum','Sewer network field map for Azba Shaheen']});
st('اكتب كلمات في <b>Tags</b> (مطلوبة، لازم تكتب كلمة واحدة على الأقل).','ptags',{},{type:['ptags','sewer, minya, gis']});
st('<b>Layer Type</b> سيبه Feature عشان الطبقات تفضل تتعدل وتتقرا بياناتها.','ptype');
st('في <b>Share with</b> اختار مين يشوفها. هنختار <b>Organization</b> يعني موظفين الشركة بس. ما تختارش Everyone إلا لو عايزها لأي حد على النت.','porg',{org:true});
st('اضغط <b>Analyze</b> عشان البرنامج يفحص المشاكل قبل النشر.','pan',{an:1},{then:[1300,{an:2}]});
st('النتيجة: صفر أخطاء (0 Errors). لو ظهرت أخطاء لازم تتصلح قبل النشر. دلوقتي اضغط <b>Publish</b>.','ppub',{pb:1},{then:[2600,{pb:2}]});
st('انتظر شوية لحد ما تظهر رسالة النجاح. اضغط على <b>Manage web layer</b> عشان تفتح اللينك.','manage',{br:'item'});
st('اتفتح المتصفح على صفحة الطبقة في البوابة. اضغط <b>Open in Map Viewer</b> عشان تشوف الخريطة.','openmv',{br:'viewer'});
st('خلاص الخريطة شغالة على البوابة. انسخ اللينك من شريط العنوان وابعته للي عايزه يشوفها (لازم يكون ضمن اللي اخترتهم في Share with).','url');

/* ========== الشكل ========== */
const TABS=['Project','Map','Insert','Analysis','View','Edit','Imagery','Share'];
const bt=(id,t,c)=>`<div class="bt" data-id="${id}"><div class="ic ${c||''}"></div>${t}</div>`;
const grp=(n,inner)=>`<div class="grp"><div class="row">${inner}</div><div class="gl">${n}</div></div>`;
function ribbon(s){
 if(s.tab=='Analysis')return grp('Geoprocessing',bt('tools','Tools','o')+bt('x2','ModelBuilder')+bt('x3','Python'))+grp('Tools',bt('x4','Summary<br>Statistics')+bt('x5','Buffer','gr')+bt('x6','Clip'));
 if(s.tab=='Share')return grp('Share As',bt('weblayer','Web Layer ▾','o')+bt('x7','Web Map')+bt('x8','Web Scene'))+grp('Save and Export',bt('x9','Layout')+bt('x10','Package'));
 return grp('Navigate',bt('x11','Explore')+bt('x12','Bookmarks'))+grp('Layer',bt('x13','Basemap')+bt('x14','Add Data','gr'))+grp('Selection',bt('x15','Select')+bt('x16','Attributes'));
}
function swatch(c,r){return `<span class="sw" style="background:${c};border-radius:${r||0}"></span>`}
function contents(s){
 const old=`<div class="lyr" data-id="cont-old"><span class="chk on"></span>📁 Azba_Shaheen.kmz <span style="color:#a00;font-size:10px">(KML)</span></div><div class="lyr sub"><span class="chk on"></span>${swatch('#e6a100','50%')} Placemarks</div><div class="lyr sub"><span class="chk on"></span>${swatch('#c33')} Lines</div>`;
 const nw=`<div class="lyr" data-id="cont-new"><span class="chk on"></span>📂 Azba_Shaheen <span style="color:#080;font-size:10px">(Feature layers)</span></div><div class="lyr sub"><span class="chk on"></span>${swatch('#2a7fd6','50%')} Azba_Shaheen\\Points</div><div class="lyr sub"><span class="chk on"></span>${swatch('#d22')} Azba_Shaheen\\Polylines</div><div class="lyr sub"><span class="chk on"></span>${swatch('#9bd37a')} Azba_Shaheen\\Polygons</div>`;
 const c=s.cont||'old';
 return `<div class="lyr"><b>Map</b></div><div class="lyr sub"><span class="chk on"></span>World Imagery</div>`+(c=='old'?old:c=='both'?old+nw:nw);
}
function mapsvg(s){
 const nw=(s.cont=='both'||s.cont=='new');
 const lc=nw?'#d22':'#c88',pc=nw?'#2a7fd6':'#e6a100';
 let o='<svg width="100%" height="100%" viewBox="0 0 520 390" preserveAspectRatio="none" style="position:absolute;inset:0"><rect width="520" height="390" fill="#dfe8d6"/>';
 o+='<polygon points="40,60 180,40 220,150 90,190" fill="#b9d89c" stroke="#7aa35c"/><polygon points="260,220 420,200 440,320 280,340" fill="#c9d9b2" stroke="#7aa35c"/>';
 o+=`<polyline points="30,230 140,200 250,215 350,170 480,150" fill="none" stroke="${lc}" stroke-width="3"/><polyline points="140,200 160,300 230,360" fill="none" stroke="${lc}" stroke-width="3"/><polyline points="350,170 380,90 450,50" fill="none" stroke="${lc}" stroke-width="3"/>`;
 [[30,230],[140,200],[250,215],[350,170],[480,150],[160,300],[230,360],[380,90],[450,50]].forEach(p=>o+=`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${pc}" stroke="#fff" stroke-width="2"/>`);
 return o+'</svg>';
}
function gpPane(s){
 let h='<div class="ph">Geoprocessing ✕</div>';
 if(s.pane=='gp'){
  h+=`<div class="fld"><div class="inp" data-id="gpsearch">🔍 ${s.search||'<span style="color:#999">Find Tools</span>'}</div></div>`;
  if((s.search||'').length>=12)h+=`<div class="res" data-id="gpres"><b>KML To Layer</b><br><span style="color:#666">Conversion Tools</span></div>`;
 }else if(s.pane=='kml'){
  h=`<div class="ph">KML To Layer ✕</div><div class="fld"><label>Input KML File</label><div class="inp" data-id="kin">${s.kin||''}</div></div>
  <div class="fld"><label>Output Location</label><div class="inp" data-id="kout">${s.kout||''}</div></div>
  <div class="fld"><label>Output Data Name (optional)</label><div class="inp"></div></div>
  <div class="fld"><label><span class="chk"></span> Show Balloon Pop-up Contents (optional)</label></div>
  <div style="text-align:right;margin:10px 8px"><span class="tbtn pri" data-id="run">▶ Run</span></div>`;
  if(s.run==1)h+='<div class="pb"><i></i></div><div style="margin:0 8px;color:#555">Running...</div>';
  if(s.run==2)h+='<div class="ok">✔ KML To Layer Completed.<br>Succeeded</div>';
 }else if(s.pane=='pub'){
  h=`<div class="ph">Share As Web Layer ✕</div>
  <div class="fld"><label>Name</label><div class="inp" data-id="pname">${s.pname||''}</div></div>
  <div class="fld"><label>Summary</label><div class="inp" data-id="psum">${s.psum||''}</div></div>
  <div class="fld"><label>Tags</label><div class="inp" data-id="ptags">${s.ptags||''}</div></div>
  <div class="fld"><label>Layer Type</label><div class="inp" data-id="ptype">● Feature &nbsp; ○ Tile</div></div>
  <div class="fld"><label>Share with</label><div data-id="porg" style="line-height:20px"><span class="chk ${s.org?'on':''}"></span> Organization &nbsp; <span class="chk"></span> Everyone</div></div>
  <div style="margin:8px"><span class="tbtn" data-id="pan">Analyze</span> <span class="tbtn pri" data-id="ppub">Publish</span></div>`;
  if(s.an==1)h+='<div style="margin:0 8px;color:#555">Analyzing...</div>';
  if(s.an==2)h+='<div class="ok" style="background:#eef6ff;border-color:#9cc">0 Errors, 0 Warnings</div>';
  if(s.pb==1)h+='<div class="pb"><i></i></div><div style="margin:0 8px;color:#555">Publishing...</div>';
  if(s.pb==2)h+='<div class="ok">✔ Publishing Web Layer Succeeded<br><a data-id="manage" style="color:#06c;text-decoration:underline">Manage web layer</a></div>';
 }
 return h;
}
function browser(s){
 if(!s.br)return '';
 const u='https://portal.yourcompany.com/portal/home/item.html?id=…';
 let pg;
 if(s.br=='item')pg=`<div style="font-size:11px;color:#666">Content › My Content</div><div style="display:flex;gap:16px;margin-top:10px"><div style="width:230px;height:150px;background:#dfe8d6;border:1px solid #ccc"></div><div><div style="font-size:22px;font-weight:bold">Azba_Shaheen_Sewer_Map</div><div style="color:#555;margin:4px 0">Feature layer (hosted) · Shared with: Organization</div><div style="color:#555">Sewer network field map for Azba Shaheen</div><div style="margin-top:12px"><span class="tbtn pri" data-id="openmv">Open in Map Viewer</span> <span class="tbtn">Share</span></div></div></div>`;
 else pg=`<div style="position:relative;height:100%;background:#dfe8d6;border:1px solid #ccc">${mapsvg({cont:'new'})}<div style="position:absolute;top:10px;left:10px;background:#fff;padding:6px 10px;border:1px solid #bbb;font-weight:bold">Azba_Shaheen_Sewer_Map</div></div>`;
 return `<div class="browser"><div class="bbar"><span>◀ ▶ ⟳</span><div class="url" data-id="url">${u}</div></div><div class="pg">${pg}</div></div>`;
}
function render(s){return (T.ui=='slide'?renderSlide:T.ui=='pro2'?renderPro:renderOld)(s)}
function renderOld(s){
 const menus=(s.menu?`<div class="menu" style="left:595px;top:112px"><div>Web Map</div><div class="hl" data-id="pubitem">Publish Web Layer</div><div>Web Scene</div></div>`:'')+(s.ctx?`<div class="menu" style="left:70px;top:222px"><div>Zoom To Layer</div><div>Properties</div><div class="hl" data-id="ctx-remove">Remove</div></div>`:'');
 const stg=document.getElementById('stage');
 const keep=['cur','ring','rip'].map(i=>document.getElementById(i)).filter(Boolean);
 stg.innerHTML=`<div id="app"><div class="title">▣ Azba_Shaheen_Project – ArcGIS Pro <span class="u" data-id="user">👤 islam (Company Portal)</span></div>
 <div class="tabs">${TABS.map(t=>`<div class="${s.tab==t?'on':''}" data-id="tab-${t}">${t}</div>`).join('')}</div>
 <div class="rib">${ribbon(s)}</div>
 <div class="main"><div class="pane"><div class="ph">Contents</div>${contents(s)}</div>
 <div class="mapv">${mapsvg(s)}</div>
 ${s.pane?`<div class="rp">${gpPane(s)}</div>`:''}</div>
 <div class="status">1:5,000 &nbsp; WGS 1984 UTM Zone 36N</div>${menus}${browser(s)}</div>`;
 keep.forEach(k=>stg.appendChild(k));
}
/* tools-button id is on the Tools button in Analysis tab */
/* ===== الدروس (ترتيب الكورس) ===== */
const COURSE=[
[1,'What is GIS'],[2,'ArcGIS Pro'],[3,'Open ArcGIS Pro and main interfaces'],[4,'Managing Geodata and Catalog pane'],[5,'Spatial reference and adding data'],[6,'Select features and Attributes Pane'],[7,'Identify features and Attributes Table'],[8,'Types of selection'],[9,'Symbology by unique value and labeling'],[10,'Images in symbology and 3D data'],[11,'Link View and Attribute Rules'],[12,'Create Attribute Rules and Digitize'],[13,'Maps design and production'],[14,'Create and manage Data and Geodatabase'],[15,'Create layer and field types'],[16,'Subtype, Digitization and Input Data'],[17,'Methods input data and Calculate Field'],[18,'Split Tool for Polygon, Snap and measurements'],[19,'Merge and modify features and Center Line'],[20,'Points and new Template'],[21,'Create Subtype and Domains'],[22,'Georeference paper map'],[23,'Convert AutoCAD to ArcGIS Pro'],[24,'Join, Relate and Spatial Join'],[25,'Auto Attribute Rules'],[26,'Activate Editing Tracking'],[27,'Intro to Geodata Analysis'],[28,'Export features and Heat map'],[29,'Statistical analysis and Charts'],[30,'Duplicate field value and Summary'],[31,'Population density and Arcade'],[32,'Density analysis and Kernel Density'],[33,'Clip in three ways'],[34,'Split by Attributes, Intersect'],[35,'Merge, Union, Dissolve, Erase'],[36,'Buffer, Near, Spatial Statistics'],[37,'Intro to 3D data'],[38,'DEM for free for any region'],[39,'Buildings 2D to 3D Local Scene'],[40,'3D Symbols Local Scene'],[41,'Create Multipatch Layer'],[42,'DEM Analysis to Features'],[43,'3D Analysis DEM'],[44,'Basics of Attribute Rules'],[45,'XY to Line Tool'],[46,'Kernel Density Tool']];
const L3={id:'l03',audio:'l03',ui:'pro2',course:3,title:'الدرس 3: فتح ArcGIS Pro وشرح الواجهة الرئيسية',init:{scr:'win',tab:'Map',lp:'contents'},
 desc:'<p>في الدرس ده هتتعرف على شكل برنامج ArcGIS Pro من أول ما تفتحه: صفحة البداية، إنشاء مشروع جديد، وإيه كل جزء في الشاشة: الشريط العلوي (Ribbon)، لوحة Contents ولوحة Catalog، نافذة الخريطة، وشريط الحالة.</p><ol class="desc"><li>فتح البرنامج من قائمة Start.</li><li>إنشاء مشروع جديد من قالب Map.</li><li>جولة على التبويبات (Map, Insert, Analysis, View, Edit).</li><li>لوحة Contents وCatalog وشريط الحالة.</li><li>تبويب Project وحفظ المشروع.</li></ol>',
 tips:['شكل الواجهة وأسماء الأزرار ممكن تختلف شوية حسب إصدار ArcGIS Pro عندك (مثلاً 3.x). اعتمد على الاسم الإنجليزي اللي على الزرار.','لو لوحة اختفت من مكانها: من تبويب View اضغط Reset Panes.','المشروع بيتحفظ كملف .aprx ومعاه Geodatabase بنفس الاسم.'],steps:[]};
function ls(t,id,s,o){L3.steps.push(Object.assign({t,id,s:s||{}},o||{}))}
ls('هنفتح ArcGIS Pro زي أي برنامج على ويندوز. اضغط على زرار <b>Start</b> تحت على الشمال.','w-start',{sm:true});
ls('دور على <b>ArcGIS Pro</b> في القايمة واضغط عليه.','sm-pro',{sm:false,scr:'splash'},{then:[1800,{scr:'start'}]});
ls('دي صفحة البداية. على الشمال مشاريعك اللي فتحتها قبل كده <b>Recent projects</b> وزرار <b>Open another project</b>.','st-recent');
ls('في النص بتختار تبدأ مشروع جديد من قالب. اضغط على <b>Map</b> لو شغلك على خريطة عادية.','st-map',{scr:'dialog'});
ls('اتفتحت نافذة <b>Create a New Project</b>. في خانة <b>Name</b> اكتب اسم المشروع.','dl-name',{},{type:['dname','Lesson3']});
ls('في <b>Location</b> اختار الفولدر اللي هيتحفظ فيه. سيب علامة <b>Create a new folder for this project</b> مفعّلة عشان المشروع يتحط في فولدر لوحده.','dl-loc',{dloc:'D:\\GIS_Course'});
ls('اضغط <b>OK</b>.','dl-ok',{scr:'loading'},{then:[1800,{scr:'pro'}]});
ls('ده شكل البرنامج. فوق <b>Ribbon</b> الشريط اللي فيه كل الأوامر، على الشمال لوحات (Panes)، في النص الخريطة، وتحت شريط الحالة. هنمر على كل جزء.','mapview');
ls('أول حاجة فوق على الشمال شريط الأدوات السريع <b>Quick Access Toolbar</b>: أزرار Save وUndo وRedo. وجنبه خانة <b>Command Search</b> لو مش عارف مكان أمر اكتب اسمه.','qat');
ls('تحتهم التبويبات: <b>Project, Map, Insert, Analysis, View, Edit, Imagery, Share</b>. كل تبويب فيه مجموعات أزرار.','tabs');
ls('تبويب <b>Map</b> هو اللي بتشتغل عليه أغلب الوقت: <b>Navigate</b> للتحكم في الخريطة، <b>Layer</b> لإضافة بيانات، و<b>Selection</b> للتحديد.','tab-Map',{tab:'Map'});
ls('تبويب <b>Insert</b> لإضافة حاجات جديدة للمشروع زي خريطة جديدة <b>New Map</b> أو تصميم طباعة <b>New Layout</b>.','tab-Insert',{tab:'Insert'});
ls('تبويب <b>Analysis</b> فيه أدوات التحليل.','tab-Analysis',{tab:'Analysis'});
ls('دوس على <b>Tools</b>. هتفتح لوحة <b>Geoprocessing</b> على اليمين، ودي اللي بتشغّل منها كل الأدوات.','tools',{gp:true});
ls('تبويب <b>View</b> فيه <b>Windows</b>، ومنها تفتح أي لوحة قفلتها: Contents وCatalog وGeoprocessing وSymbology.','tab-View',{tab:'View',gp:false});
ls('تبويب <b>Edit</b> للرسم والتعديل على العناصر (Create وModify). هنشتغل عليه كتير بعدين.','tab-Edit',{tab:'Edit'});
ls('نرجع للوحة <b>Contents</b> على الشمال. فيها طبقات الخريطة (Layers)، تقدر تشغل وتقفل أي طبقة بالمربع، والترتيب من فوق لتحت هو ترتيب الرسم.','lp-body');
ls('تحت اللوحة تبويب تاني اسمه <b>Catalog</b>. اضغط عليه.','lp-catalog',{lp:'catalog'});
ls('<b>Catalog</b> هو مدير ملفات المشروع: Maps وToolboxes وDatabases وStyles وFolders وLocators. اضغط على سهم <b>Databases</b>.','cat-db',{catdb:true});
ls('شوف قاعدة البيانات اللي اتعملت مع المشروع تلقائي (Geodatabase) باسم المشروع. هتتخزن فيها خرجات الأدوات.','cat-gdb');
ls('نرجع لـ <b>Contents</b>.','lp-contents',{lp:'contents'});
ls('في النص نافذة الخريطة. بعجلة الماوس بتعمل Zoom، وبضغط العجلة وسحب بتعمل Pan. وتحت <b>شريط الحالة</b>: مقياس الرسم وإحداثيات مكان الماوس وعدد العناصر المحددة.','status');
ls('تبويب <b>Project</b> بيفتح قائمة المشروع: <b>Save</b> و<b>Open</b> و<b>Export</b> و<b>Options</b> و<b>Licensing</b> و<b>About</b>. اضغط عليه.','tab-Project',{bs:true});
ls('من <b>Options</b> بتغير إعدادات البرنامج. السهم فوق بيرجعك للمشروع. اضغط عليه.','bs-back',{bs:false});
ls('احفظ شغلك بزرار <b>Save</b> في الـ Quick Access Toolbar، أو Ctrl+S.','qat-save',{saved:true});
ls('كده المشروع اتحفظ: ملف بامتداد <b>.aprx</b> ومعاه <b>Geodatabase</b> بنفس الاسم. اتعرفنا على الواجهة. في الدرس الجاي هنشتغل على إدارة البيانات وCatalog بالتفصيل.','mapview');
TASKS.push(L3);
/* ===== محرك الشرائح للدروس النظرية ===== */
function renderSlide(s){
 const stg=document.getElementById('stage');
 const keep=['cur','ring','rip'].map(i=>document.getElementById(i)).filter(Boolean);
 if(!$('cur')){stg.insertAdjacentHTML('beforeend','<div id="ring"></div><div id="rip"></div><div id="cur"><svg width="22" height="22" viewBox="0 0 22 22"><path d="M2 2 L2 17 L6 13 L9 20 L12 19 L9 12 L15 12 Z" fill="#fff" stroke="#000" stroke-width="1.2"/></svg></div>')}
 const sd=T.slides[s.sl||0];
 const dia=sd.d?slideDia(sd.d):'';
 const hi=s.hi;
 const bl=sd.b.map((x,i)=>`<div data-id="b${i}" style="direction:rtl;text-align:right;font-size:34px;line-height:1.45;margin:14px 0;padding:10px 18px;border-radius:10px;background:${hi===i?'#1b4f86':'#16345a'};border:2px solid ${hi===i?'#ffc83d':'transparent'};color:#fff">${x}</div>`).join('');
 stg.innerHTML=`<div style="position:absolute;inset:0;background:linear-gradient(135deg,#0b2545,#13315c);color:#fff;display:flex;direction:rtl"><div style="flex:${dia?'1.1':'1'};padding:36px 44px"><div data-id="ttl" style="font-size:46px;font-weight:bold;color:#ffc83d;margin-bottom:18px">${sd.h}</div>${bl}</div>${dia?`<div style="flex:1;display:flex;align-items:center;justify-content:center" data-id="dia">${dia}</div>`:''}</div>`;
 keep.forEach(k=>stg.appendChild(k));
}
function slideDia(k){
 if(k=='layers')return `<svg width="420" height="420" viewBox="0 0 420 420"><g font-size="22" fill="#fff" text-anchor="middle"><polygon points="210,40 400,110 210,180 20,110" fill="#2e7d32" opacity=".9"/><text x="210" y="116">🏞 Land use</text><polygon points="210,130 400,200 210,270 20,200" fill="#1565c0" opacity=".9"/><text x="210" y="206">🛣 Roads</text><polygon points="210,220 400,290 210,360 20,290" fill="#8d6e63" opacity=".9"/><text x="210" y="296">🏠 Buildings</text></g></svg>`;
 if(k=='vec')return `<svg width="420" height="360" viewBox="0 0 420 360"><g fill="#fff" font-size="22" text-anchor="middle"><circle cx="80" cy="70" r="12" fill="#ffc83d"/><text x="80" y="115">Point</text><polyline points="160,100 220,40 290,90 350,50" fill="none" stroke="#4fc3f7" stroke-width="6"/><text x="255" y="115">Line</text><polygon points="100,200 220,180 300,250 200,320 90,290" fill="#66bb6a" opacity=".85"/><text x="190" y="345">Polygon</text></g></svg>`;
 if(k=='ras')return `<svg width="420" height="360" viewBox="0 0 420 360">${Array.from({length:64},(_,i)=>{const x=i%8,y=(i/8)|0;const v=(x*7+y*13+((x*y)%5)*9)%100;const c=`hsl(${120-v},55%,${30+v/3}%)`;return `<rect x="${30+x*45}" y="${0+y*45}" width="44" height="44" fill="${c}"/>`}).join('')}</svg>`;
 if(k=='table')return `<div style="direction:ltr;font-size:24px;background:#fff;color:#111;border-radius:8px;overflow:hidden"><table style="border-collapse:collapse"><tr style="background:#0b3d6b;color:#fff"><th style="padding:8px 14px">ID</th><th style="padding:8px 14px">Name</th><th style="padding:8px 14px">Area_m2</th></tr><tr><td style="padding:8px 14px">1</td><td style="padding:8px 14px">Plot A</td><td style="padding:8px 14px">420</td></tr><tr style="background:#eef3f8"><td style="padding:8px 14px">2</td><td style="padding:8px 14px">Plot B</td><td style="padding:8px 14px">610</td></tr><tr><td style="padding:8px 14px">3</td><td style="padding:8px 14px">Plot C</td><td style="padding:8px 14px">385</td></tr></table></div>`;
 if(k=='globe')return `<svg width="380" height="380" viewBox="0 0 380 380"><circle cx="190" cy="190" r="170" fill="#1976d2"/><path d="M110 90 C150 70 190 100 170 140 C150 170 100 150 110 90Z M210 200 C250 180 290 220 260 270 C230 300 190 260 210 200Z" fill="#66bb6a"/><ellipse cx="190" cy="190" rx="170" ry="60" fill="none" stroke="#fff6" stroke-width="2"/><ellipse cx="190" cy="190" rx="60" ry="170" fill="none" stroke="#fff6" stroke-width="2"/></svg>`;
 if(k=='proui')return `<div style="direction:ltr;width:420px;background:#1f1f1f;border-radius:8px;overflow:hidden;font-size:20px;color:#ddd"><div style="background:#0b3d6b;padding:8px 12px">▣ MyProject - ArcGIS Pro</div><div style="background:#2c2c2c;padding:8px 12px">Map · Insert · Analysis · View · Edit</div><div style="display:flex;height:220px"><div style="width:110px;background:#e8e8e8;color:#222;padding:6px">Contents</div><div style="flex:1;background:#cfe3d0;color:#222;padding:6px">Map</div></div></div>`;
 return '';
}

/* ===== الدرس 1: What is GIS (نظري) ===== */
const L1={id:'l01',audio:'l01',ui:'slide',course:1,title:'الدرس 1: يعني إيه GIS؟',init:{sl:0},
 desc:'<p>درس نظري قصير بيشرح يعني إيه نظام المعلومات الجغرافية GIS، مكوناته، أنواع البيانات فيه، وبنستخدمه في إيه.</p>',
 tips:['الدرس ده شرائح بس، مفيش برنامج. ركز على الأفكار لأن باقي الكورس مبني عليها.'],
 slides:[
  {h:'GIS يعني إيه؟',b:['Geographic Information System','نظام معلومات جغرافية','بيربط <b>مكان</b> الحاجة على الأرض بـ<b>معلومات</b> عنها'],d:'globe'},
  {h:'مكونات الـ GIS',b:['🖥 أجهزة وبرامج (Hardware & Software)','🗂 بيانات (Data)','👷 ناس بتشتغل وتحلل (People)','📋 طرق وإجراءات شغل (Methods)']},
  {h:'فكرة الطبقات Layers',b:['كل نوع بيانات في <b>طبقة</b> لوحده','الطبقات بتتحط فوق بعض على نفس الإحداثيات','تقدر تشغل وتقفل أي طبقة'],d:'layers'},
  {h:'البيانات المتجهة Vector',b:['<b>Point</b> نقطة: عمود إنارة، بئر','<b>Line</b> خط: طريق، ماسورة','<b>Polygon</b> مضلع: قطعة أرض، مبنى'],d:'vec'},
  {h:'البيانات الشبكية Raster',b:['شبكة من خلايا (Pixels)','كل خلية ليها قيمة','أمثلة: صور الأقمار الصناعية، الارتفاعات DEM'],d:'ras'},
  {h:'جدول البيانات Attribute Table',b:['كل عنصر على الخريطة ليه صف في جدول','الأعمدة هي المعلومات: اسم، مساحة، نوع','اللي بيربط الشكل بالمعلومة'],d:'table'},
  {h:'بنستخدم GIS في إيه؟',b:['📐 المساحة وتسجيل الأراضي','🏙 التخطيط العمراني','💧 شبكات المياه والكهرباء والصرف','🌾 الزراعة والبيئة']},
  {h:'ملخص',b:['GIS = مكان + معلومات','طبقات: Vector وRaster','لكل عنصر جدول بياناته','الدرس الجاي: ArcGIS Pro']}
 ],steps:[]};
function s1(t,sl,hi){L1.steps.push({t,id:hi==null?'ttl':'b'+hi,s:{sl,hi}})}
s1('أهلاً بيك في الكورس. أول سؤال: يعني إيه <b>GIS</b>؟',0);
s1('الاسم مكتوب بالكامل <b>Geographic Information System</b>، يعني نظام معلومات جغرافية.',0,0);
s1('فكرته ببساطة: بيربط <b>مكان</b> الحاجة على الأرض بـ<b>معلومات</b> عنها. مش مجرد رسمة.',0,2);
s1('أي نظام GIS بيتكون من أربع حاجات. الأولى: الأجهزة والبرامج.',1,0);
s1('التانية: البيانات. دي أهم حاجة، من غيرها مفيش شغل.',1,1);
s1('التالتة والرابعة: الناس اللي بتشغّل وتحلل، وطرق الشغل والإجراءات.',1,2);
s1('أهم فكرة في الـ GIS هي <b>الطبقات Layers</b>. كل نوع بيانات في طبقة لوحده: طرق، مباني، استخدامات أراضي.',2,0);
s1('الطبقات بتتحط فوق بعض على نفس الإحداثيات، وتقدر تشغل أي طبقة وتقفل أي طبقة.',2,2);
s1('البيانات نوعين رئيسيين. الأول <b>Vector</b>: نقطة <b>Point</b> زي عمود إنارة.',3,0);
s1('وخط <b>Line</b> زي الطريق أو الماسورة، ومضلع <b>Polygon</b> زي قطعة الأرض أو المبنى.',3,2);
s1('النوع التاني <b>Raster</b>: شبكة من خلايا، كل خلية ليها قيمة. زي صور الأقمار الصناعية وخرائط الارتفاعات.',4,0);
s1('كل عنصر على الخريطة ليه صف في جدول اسمه <b>Attribute Table</b>. الأعمدة فيها المعلومات: الاسم والمساحة والنوع.',5,1);
s1('بنستخدم الـ GIS في المساحة وتسجيل الأراضي، والتخطيط العمراني، وشبكات المرافق، والزراعة والبيئة.',6,0);
s1('نلخص: GIS يعني مكان زائد معلومات، والبيانات طبقات Vector وRaster، وكل عنصر ليه جدول بياناته. الدرس الجاي نتعرف على ArcGIS Pro.',7);
TASKS.push(L1);

/* ===== الدرس 2: ArcGIS Pro (نظري) ===== */
const L2={id:'l02',audio:'l02',ui:'slide',course:2,title:'الدرس 2: تعريف ArcGIS Pro',init:{sl:0},
 desc:'<p>درس نظري بيعرّفك ببرنامج ArcGIS Pro: إيه هو، الفرق بينه وبين ArcMap، الأجزاء الأساسية، وإزاي بيتنظم الشغل في مشروع Project.</p>',
 tips:['ArcGIS Pro برنامج من شركة Esri وبيحتاج ترخيص. ده درس مفاهيم بس.','الإصدار القديم ArcMap وقف تطويره، وPro هو الأساس دلوقتي.'],
 slides:[
  {h:'ArcGIS Pro إيه؟',b:['برنامج GIS من شركة <b>Esri</b>','للتحليل ورسم الخرائط وإدارة البيانات','بيشتغل على ويندوز 64-bit'],d:'proui'},
  {h:'Pro مقابل ArcMap',b:['<b>ArcMap</b>: القديم، 32-bit، وقف تطويره','<b>Pro</b>: أسرع، 64-bit، بيدعم 3D','Pro بيشتغل بمشاريع Projects مش ملفات منفصلة']},
  {h:'المشروع Project',b:['ملف <b>.aprx</b> فيه الخرائط والتصميمات','معاه <b>Geodatabase</b> بنفس الاسم','وفولدر Toolbox للأدوات']},
  {h:'اللي جوه المشروع',b:['<b>Maps</b> خرائط 2D و3D','<b>Layouts</b> تصميمات الطباعة','<b>Tables</b> و<b>Toolboxes</b> و<b>Styles</b>']},
  {h:'الترخيص Licensing',b:['بيشتغل بحساب <b>ArcGIS Online</b> أو ترخيص مؤسسة','المستويات: Basic وStandard وAdvanced','بعض الأدوات بتحتاج Extension زي 3D Analyst']},
  {h:'ملخص',b:['Pro = البرنامج الحديث من Esri','الشغل في Project','الدرس الجاي: فتح البرنامج والواجهة']}
 ],steps:[]};
function s2(t,sl,hi){L2.steps.push({t,id:hi==null?'ttl':'b'+hi,s:{sl,hi}})}
s2('دلوقتي نتعرف على البرنامج اللي هنشتغل عليه: <b>ArcGIS Pro</b>.',0);
s2('ده برنامج GIS من شركة <b>Esri</b>، بنستخدمه في التحليل ورسم الخرائط وإدارة البيانات.',0,0);
s2('بيشتغل على ويندوز 64 بت، وده اللي بيخليه أسرع من القديم.',0,2);
s2('البرنامج القديم كان اسمه <b>ArcMap</b>. وقف تطويره، وPro هو الأساس دلوقتي.',1,0);
s2('Pro بيدعم الـ 3D، وبيشتغل بنظام <b>المشاريع Projects</b> بدل ملفات منفصلة.',1,1);
s2('المشروع ملف بامتداد <b>aprx</b>.',2,0);
s2('ومعاه تلقائي <b>Geodatabase</b> بنفس اسم المشروع، بتتخزن فيها البيانات والنتائج.',2,1);
s2('جوه المشروع فيه <b>Maps</b>: خرائط ثنائية وثلاثية الأبعاد.',3,0);
s2('وفيه <b>Layouts</b> للطباعة، و<b>Tables</b> و<b>Toolboxes</b> و<b>Styles</b>.',3,2);
s2('البرنامج بيحتاج ترخيص: حساب ArcGIS Online أو ترخيص مؤسسة. المستويات Basic وStandard وAdvanced.',4,0);
s2('وفيه أدوات بتحتاج Extension زي <b>3D Analyst</b> لتحليلات الـ 3D.',4,2);
s2('نلخص: Pro هو البرنامج الحديث من Esri، والشغل كله جوه Project. الدرس الجاي هنفتح البرنامج ونشوف الواجهة.',5);
TASKS.push(L2);

/* ===== واجهة Pro الموسعة ===== */
function proRibbon(s){
 const b=(id,t,c)=>bt(id,t,c);
 if(s.tab=='Insert')return grp('Project',b('i1','New Map','gr')+b('i2','New Layout')+b('i3','New Report'))+grp('Layer',b('i4','Add Preset')+b('i5','Basemap'))+grp('Table',b('i6','New Table'));
 if(s.tab=='Analysis')return grp('Geoprocessing',b('tools','Tools','o')+b('x2','ModelBuilder')+b('x3','Python'))+grp('Tools',b('x4','Summary<br>Statistics')+b('x5','Buffer','gr')+b('x6','Clip'));
 if(s.tab=='View')return grp('Map',b('v1','Map')+b('v2','Link Views'))+grp('Windows',b('v3','Reset<br>Panes','o')+b('v4','Contents')+b('v5','Catalog')+b('v6','Geoprocessing')+b('v7','Symbology'));
 if(s.tab=='Edit')return grp('Features',b('e1','Create','o')+b('e2','Modify')+b('e3','Delete'))+grp('Manage Edits',b('e4','Save')+b('e5','Discard'));
 if(s.tab=='Share')return grp('Share As',b('weblayer','Web Layer ▾','o')+b('x8','Web Map'))+grp('Save and Export',b('x9','Layout')+b('x10','Package'));
 return grp('Navigate',b('x11','Explore')+b('x12','Bookmarks')+b('x12b','Go To XY'))+grp('Layer',b('x13','Basemap')+b('x14','Add Data','gr')+b('x14b','Add Preset'))+grp('Selection',b('x15','Select')+b('x16','Select By<br>Attributes')+b('x16c','Attributes')+b('x16b','Clear'))+grp('Inquiry',b('x17','Measure')+b('x18','Locate'));
}
function topoSvg(){
 return '<svg width="100%" height="100%" viewBox="0 0 520 390" preserveAspectRatio="none" style="position:absolute;inset:0"><rect width="520" height="390" fill="#efe9dc"/><path d="M0 300 C120 260 200 330 320 280 S470 230 520 250 L520 390 L0 390Z" fill="#d6e6c3"/><path d="M-10 120 C100 150 160 60 260 100 S420 160 530 90" fill="none" stroke="#7fb5e0" stroke-width="16"/><g stroke="#e8a64a" stroke-width="3" fill="none"><path d="M40 0 L140 390"/><path d="M0 220 L520 180"/></g><g stroke="#bbb" stroke-width="1.5" fill="none"><path d="M300 0 L360 390"/><path d="M0 330 L520 300"/><path d="M200 0 L240 390"/></g><text x="180" y="95" font-size="12" fill="#2a6fa5" font-style="italic">River</text><text x="60" y="210" font-size="11" fill="#555">Main St</text></svg>';
}
function proPane(s){
 if(s.lp=='catalog'){
  return `<div class="ph">Catalog ✕</div><div class="lyr">▾ 📁 <b>Project</b></div><div class="lyr sub">▸ 🗺 Maps</div><div class="lyr sub">▸ 🧰 Toolboxes</div><div class="lyr sub" data-id="cat-db">${s.catdb?'▾':'▸'} 🗄 Databases</div>`+(s.catdb?`<div class="lyr sub2" data-id="cat-gdb">🗃 ${s.dname||'Lesson3'}.gdb <span style="color:#080;font-size:10px">(default)</span></div>`:'')+`<div class="lyr sub">▸ 🎨 Styles</div><div class="lyr sub">▸ 📂 Folders</div><div class="lyr sub">▸ 📍 Locators</div>`;
 }
 return `<div class="ph">Contents ✕</div><div class="lyr"><b>Map</b></div><div class="lyr sub"><span class="chk on"></span> World Hillshade</div><div class="lyr sub"><span class="chk on"></span> World Topographic Map</div>`;
}
/* ===== عناصر عامة للدروس (ribbon / pane / dialog / table / menu) ===== */
function customRib(r){return r.map(g=>grp(g[0],g[1].map(b=>bt(b[0],b[1],b[2])).join(''))).join('')}
function lpxHtml(s){return `<div class="ph">${s.lph||'Catalog'} ✕</div>`+s.lpx.map(x=>`<div class="lyr" style="padding-right:${8+x[0]*16}px;${x[3]?'background:#cde4ff;':''}" data-id="${x[2]}">${x[1]}</div>`).join('')}
function rpHtml(p){return `<div class="ph">${p.t} ✕</div>`+(p.rows||[]).map(r=>`<div class="fld" data-id="${r[2]||''}"><div style="font-size:11px;color:#555">${r[0]}</div><div class="inp"${r[3]?' style="background:#e3f0ff;border-color:#2b7bd8"':''}>${r[1]}</div></div>`).join('')+(p.btn?`<div style="padding:8px;text-align:center">${p.btn.map(b=>`<span data-id="${b[0]}" style="display:inline-block;margin:3px;padding:6px 16px;background:#0b6bb8;color:#fff;border-radius:3px">${b[1]}</span>`).join('')}</div>`:'')}
function dlgHtml(d){const w=d.w||520;return `<div style="position:absolute;inset:0;background:#0005;z-index:40"></div><div style="position:absolute;left:${(1100-w)/2}px;top:${d.y||90}px;width:${w}px;background:#fff;border:1px solid #666;z-index:41;box-shadow:0 6px 24px #0008;color:#222;font-size:14px"><div style="background:#e8e8e8;padding:6px 10px;font-weight:bold">${d.t}</div><div style="padding:12px">`+(d.items?`<div style="border:1px solid #aaa;height:${d.ih||150}px;overflow:hidden;margin-bottom:8px;direction:ltr;text-align:left">${d.items.map(x=>`<div style="padding:3px ${6+x[0]*14}px;${x[3]?'background:#cde4ff;':''}" data-id="${x[2]}">${x[1]}</div>`).join('')}</div>`:'')+(d.rows||[]).map(r=>`<div style="display:flex;align-items:center;margin:7px 0;direction:ltr"><div style="width:${d.lw||150}px;font-size:13px">${r[0]}</div><div data-id="${r[2]||''}" style="flex:1;border:1px solid ${r[3]?'#2b7bd8':'#999'};background:${r[3]?'#e3f0ff':'#fff'};padding:4px 8px;min-height:20px;text-align:left">${r[1]}</div></div>`).join('')+`<div style="text-align:center;margin-top:12px">${(d.btns||[]).map(b=>`<span data-id="${b[0]}" style="display:inline-block;margin:0 5px;padding:5px 26px;border:1px solid #777;background:${b[2]?'#0b6bb8;color:#fff':'#f3f3f3'}">${b[1]}</span>`).join('')}</div></div></div>`}
function tblHtml(t){return `<div style="position:absolute;left:0;right:0;bottom:0;height:46%;background:#fff;border-top:3px solid #0b3d6b;z-index:8;direction:ltr;text-align:left;overflow:hidden" data-id="${t.id||'tbl'}"><div style="background:#e8e8e8;padding:3px 8px;font-size:12px">${t.t} ✕</div><table style="border-collapse:collapse;width:100%;font-size:13px"><tr>${t.cols.map(c=>`<th data-id="col-${c}" style="border:1px solid #ccc;background:#f0f0f0;padding:3px 8px;text-align:left">${c}</th>`).join('')}</tr>${t.rows.map((r,i)=>`<tr data-id="row-${i}" style="${(t.hl||[]).includes(i)?'background:#9fd2ff':''}">${r.map(c=>`<td style="border:1px solid #ddd;padding:3px 8px">${c}</td>`).join('')}</tr>`).join('')}</table></div>`}
function cmHtml(m){return `<div style="position:absolute;left:${m.x}px;top:${m.y}px;background:#fff;border:1px solid #777;box-shadow:2px 3px 8px #0006;z-index:45;color:#222;font-size:14px;min-width:200px;direction:ltr;text-align:left">${m.items.map(i=>`<div data-id="${i[0]}" style="padding:5px 16px;${i[2]?'background:#cde4ff':''}">${i[1]}</div>`).join('')}</div>`}
function shpHtml(a){return `<svg viewBox="0 0 520 390" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">${a.map(p=>`<polygon data-id="${p.id||''}" points="${p.p}" fill="${p.c||'#ffd54f'}" fill-opacity=".75" stroke="${p.sc||'#7a5a00'}" stroke-width="2"/>`).join('')}</svg>`}

/*LESSONS_BEGIN*/
/* ===== إطار تأليف الدروس ===== */
function mk(meta,steps){const T0=Object.assign({ui:'pro2',audio:meta.id,init:{scr:'pro',tab:'Map',lp:'contents',dname:meta.dname||'Course'}},meta,{steps:[]});
 T0.init=Object.assign({scr:'pro',tab:'Map',lp:'contents',dname:meta.dname||'Course'},meta.init||{});
 steps.forEach(x=>{const o=Object.assign({t:x[0],v:x[1],id:x[2],s:x[3]||{}},x[4]||{});T0.steps.push(o)});
 if(typeof TASKS!='undefined')TASKS.push(T0);else VOICE[meta.id]=T0.steps.map(s=>s.v);}
const CATB=(sel,ex)=>{const L=[[0,'▾ 📁 <b>Project</b>','c-proj'],[1,'▸ 🗺 Maps','c-maps'],[1,'▸ 🧰 Toolboxes','c-tb'],[1,'▸ 🗄 Databases','c-db'],[1,'▸ 🎨 Styles','c-st'],[1,'▸ 📂 Folders','c-fo'],[1,'▸ 📍 Locators','c-lo']];return L.map(x=>x[2]==sel?[x[0],x[1],x[2],1]:x).concat(ex||[])};
const CONT=(arr,sel)=>[[0,'<b>🗺 Map</b>','c-map']].concat(arr.map(a=>[1,(a[2]===false?'☐ ':'☑ ')+a[1],a[0],a[0]==sel?1:0]));
const BASEL=[['ly-road','〰 Roads'],['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']];

mk({id:'l04',course:4,dname:'Lesson4',title:'الدرس 4: إدارة البيانات وشرح لوحة Catalog',
 desc:'<p>هنتعلم نستخدم لوحة Catalog لإدارة البيانات: نفتحها، نربط فولدر البيانات بالمشروع، نعمل File Geodatabase جديدة، نستورد بيانات جواها، ونضيف طبقة للخريطة.</p><ol class="desc"><li>فتح لوحة Catalog.</li><li>Add Folder Connection.</li><li>إنشاء File Geodatabase.</li><li>Import لطبقة جوه الـ Geodatabase.</li><li>إضافة الطبقة للخريطة، وإعادة التسمية.</li></ol>',
 tips:['متنقلش أو تمسح ملفات البيانات من ويندوز مباشرة. اعمل كده من Catalog عشان ماتتكسرش الروابط.','الـ Shapefile فعلياً مجموعة ملفات (shp, shx, dbf, prj). Catalog بيعرضها كملف واحد.','الأسماء بالإنجليزي من غير مسافات ولا رموز عشان Geodatabase.']},[
['افتح تبويب <b>View</b> عشان نفتح لوحة Catalog.','هنتعلم دلوقتي لوحة Catalog، وهي اللي بندير بيها كل بياناتنا. الأول لازم نفتحها. دوس على تبويب View. التبويب ده بنستخدمه عشان نتحكم في اللوحات والنوافذ اللي على الشاشة.','tab-View',{tab:'View'}],
['دوس على <b>Catalog</b> في مجموعة Windows.','دلوقتي من مجموعة Windows دوس على زرار Catalog. اللوحة دي زي مدير الملفات بتاع البرنامج، بنوصل منها لأي بيانات في المشروع أو على الجهاز.','v5',{lp:'catalog',lpx:CATB()}],
['شوف أقسام Catalog: <b>Maps</b> و<b>Toolboxes</b> و<b>Databases</b> و<b>Styles</b> و<b>Folders</b> و<b>Locators</b>.','خلينا نشوف الأقسام. Maps فيها خرايط المشروع. Toolboxes فيها صناديق الأدوات. Databases فيها قواعد البيانات، يعني الجيوداتابيز. Styles فيها الرموز والألوان. Folders فيها الفولدرات اللي بنربطها بالمشروع. وLocators بنستخدمها عشان نبحث بالعنوان.','c-proj'],
['أول حاجة نربط بيها فولدر البيانات بتاعنا. كليك يمين على <b>Folders</b>.','أول حاجة هنعملها إننا نربط فولدر البيانات اللي على الجهاز بالمشروع، عشان نشوفه جوه Catalog. دوس كليك يمين على Folders. كليك يمين بيفتح قايمة فيها كل الأوامر المتاحة للعنصر ده.','c-fo',{cm:{x:70,y:215,items:[['cm-add','Add Folder Connection',1],['cm-new','New Folder'],['cm-ref','Refresh']]}}],
['اختار <b>Add Folder Connection</b>.','اختار Add Folder Connection. الأمر ده معناه نعمل اتصال بفولدر، يعني نقول للبرنامج: الفولدر ده فيه بياناتي وعايز أشوفه هنا.','cm-add',{cm:null,dlg:{t:'Add Folder Connection',items:[[0,'📁 Computer',''],[1,'📁 C:\\',''],[1,'📁 D:\\','d-d'],[2,'📁 GIS_Course','d-gc'],[2,'📁 Backup','']],ih:150,btns:[['d-ok','OK',1],['d-cancel','Cancel']]}}],
['اختار الفولدر <b>GIS_Course</b> اللي فيه البيانات.','هنا نافذة بتختار منها الفولدر. دوس على الفولدر اللي فيه بياناتك، وفي مثالنا اسمه GIS_Course على درايف D.','d-gc',{dlg:{t:'Add Folder Connection',items:[[0,'📁 Computer',''],[1,'📁 C:\\',''],[1,'📁 D:\\','d-d'],[2,'📁 GIS_Course','d-gc',1],[2,'📁 Backup','']],ih:150,btns:[['d-ok','OK',1],['d-cancel','Cancel']]}}],
['دوس <b>OK</b>.','دوس OK. كده الفولدر اتضاف للمشروع.','d-ok',{dlg:null,lpx:CATB('c-fo',[[2,'▸ 📂 GIS_Course','c-gc']])}],
['افتح الفولدر بالسهم عشان تشوف اللي جواه.','دوس على السهم اللي جنب GIS_Course. هتشوف الملفات اللي جواه، زي طبقات Shapefile، ودي ملفات بيانات مكانية قديمة وشائعة، وكمان ملفات Excel وCAD.','c-gc',{lpx:CATB('c-fo',[[2,'▾ 📂 GIS_Course','c-gc'],[3,'🔷 Roads.shp','f-roads'],[3,'🔷 Parcels.shp','f-parc'],[3,'📊 Owners.xlsx','f-xl']])}],
['<b>Roads.shp</b> ملف Shapefile: طبقة خطوط الطرق.','الملف Roads.shp ده طبقة الطرق، وامتداد shp معناه Shapefile. الشكل ده من أشهر صيغ البيانات المكانية. هو في الحقيقة كذا ملف صغير، بس Catalog بيعرضهم كأنهم ملف واحد.','f-roads',{lpx:CATB('c-fo',[[2,'▾ 📂 GIS_Course','c-gc'],[3,'🔷 Roads.shp','f-roads',1],[3,'🔷 Parcels.shp','f-parc'],[3,'📊 Owners.xlsx','f-xl']])}],
['دلوقتي هنعمل قاعدة بيانات للمشروع. كليك يمين على الفولدر <b>GIS_Course</b>.','دلوقتي عايزين نعمل قاعدة بيانات جديدة نخزن فيها شغلنا. الصيغة اللي هنستخدمها اسمها File Geodatabase، وهي أفضل صيغة لتخزين البيانات في ArcGIS، لأنها بتحفظ الطبقات والجداول والقواعد كلها في مكان واحد. كليك يمين على فولدر GIS_Course.','c-gc',{cm:{x:90,y:243,items:[['cm-new2','New  ▸',1],['cm-ref2','Refresh'],['cm-rm','Remove']]}}],
['اختار <b>New</b> ثم <b>File Geodatabase</b>.','من القايمة اختار New، وبعدين File Geodatabase.','cm-new2',{cm:{x:90,y:243,items:[['cm-fgdb','File Geodatabase',1],['cm-fol','Folder'],['cm-shp','Shapefile'],['cm-tb2','Toolbox']]}}],
['اكتب اسم القاعدة <b>Course.gdb</b>.','اتفتحت نافذة بتسألك عن اسم القاعدة. اكتب Course. بنكتب الأسماء بالإنجليزي ومن غير مسافات، عشان البرنامج مايتلخبطش. وهيضيف الامتداد gdb لوحده.','cm-fgdb',{cm:null,dlg:{t:'Create File Geodatabase',w:480,rows:[['Name','Course','nm',1]],btns:[['g-ok','Save',1],['g-c','Cancel']]}}],
['دوس <b>Save</b>.','دوس Save. كده اتعملت قاعدة البيانات.','g-ok',{dlg:null,lpx:CATB('c-fo',[[2,'▾ 📂 GIS_Course','c-gc'],[3,'🔷 Roads.shp','f-roads'],[3,'🔷 Parcels.shp','f-parc'],[3,'📊 Owners.xlsx','f-xl'],[3,'🗃 Course.gdb','f-gdb',1]])}],
['دلوقتي نستورد طبقة جواها. كليك يمين على <b>Course.gdb</b>.','دلوقتي هنحط طبقة الطرق جوه القاعدة الجديدة. بنسمي العملية دي Import، يعني نسخ البيانات من مكانها لجوه القاعدة. كليك يمين على Course.gdb.','f-gdb',{cm:{x:140,y:330,items:[['cm-imp','Import  ▸',1],['cm-nw','New  ▸'],['cm-prop','Properties']]}}],
['اختار <b>Import</b> ثم <b>Feature Class(es)</b>.','اختار Import، وبعدين Feature Class. الـ Feature Class هو الاسم الرسمي للطبقة جوه الجيوداتابيز، يعني مجموعة عناصر من نوع واحد، زي كل الطرق.','cm-imp',{cm:{x:140,y:330,items:[['cm-fc','Feature Class(es)',1],['cm-tbl','Table(s)'],['cm-ds','Feature Dataset']]}}],
['اختار الطبقة <b>Roads.shp</b> وسمي الناتج <b>Roads</b>.','هتفتح أداة Import. في خانة Input Features اختار Roads.shp، وده الملف اللي هنسخه. والأداة هتحفظه في القاعدة الجديدة باسم Roads.','cm-fc',{cm:null,rp:{t:'Feature Class To Geodatabase',rows:[['Input Features','D:\\GIS_Course\\Roads.shp','in',1],['Output Geodatabase','D:\\GIS_Course\\Course.gdb','out']],btn:[['run','Run']]}}],
['دوس <b>Run</b> لتشغيل الأداة.','دوس Run. كلمة Run معناها شغّل الأداة. وهتشوف رسالة نجاح لما تخلص.','run',{rp:{t:'Feature Class To Geodatabase',rows:[['Input Features','D:\\GIS_Course\\Roads.shp','in'],['Output Geodatabase','D:\\GIS_Course\\Course.gdb','out'],['✔ Completed','Succeeded','msg',1]],btn:[['run','Run']]}}],
['افتح <b>Course.gdb</b> وشوف طبقة Roads جواها.','افتح القاعدة Course بالسهم. هتلاقي طبقة Roads جواها. الأيقونة بتاعتها بتبين إنها طبقة خطوط.','f-gdb',{rp:null,lpx:CATB('c-fo',[[2,'▾ 📂 GIS_Course','c-gc'],[3,'🔷 Roads.shp','f-roads'],[3,'🔷 Parcels.shp','f-parc'],[3,'📊 Owners.xlsx','f-xl'],[3,'▾ 🗃 Course.gdb','f-gdb'],[4,'〰 Roads','f-rd2',1]])}],
['كليك يمين على <b>Roads</b> واختار <b>Add To Current Map</b>.','عشان نشوف الطبقة على الخريطة، كليك يمين عليها واختار Add To Current Map. معناها ضيفها للخريطة المفتوحة.','f-rd2',{cm:{x:160,y:360,items:[['cm-add2','Add To Current Map',1],['cm-ren','Rename'],['cm-del','Delete'],['cm-prop2','Properties']]}}],
['الطبقة اتضافت للخريطة، وبانت في <b>Contents</b>.','الطبقة ظهرت على الخريطة. ولو رجعت للوحة Contents هتلاقيها في القايمة.','cm-add2',{cm:null,lp:'contents',lpx:null,shp:[{p:'40,300 160,260 260,290 380,230 480,250',c:'none',sc:'#e53935',id:'shp1'}]}],
['نرجع للـ Catalog ونحفظ المشروع بـ <b>Save</b>.','في الآخر نحفظ المشروع من زرار Save في شريط الوصول السريع. كده فولدر البيانات والقاعدة الجديدة اتسجلوا في المشروع. وفي الدرس الجاي هنتكلم عن الـ Spatial Reference، يعني نظام الإحداثيات.','qat-save',{saved:true}]
]);

mk({id:'l05',course:5,dname:'Lesson5',title:'الدرس 5: نظام الإحداثيات Spatial Reference وإضافة البيانات',init:{lph:'Contents',lpx:CONT([['ly-top','World Topographic Map']])},
 desc:'<p>هنفهم يعني إيه Spatial Reference أو Coordinate System، الفرق بين Geographic وProjected، ونضيف بيانات للخريطة ونعرف نظام إحداثياتها ونحوله لو لزم.</p><ol class="desc"><li>Add Data.</li><li>Map Properties وCoordinate Systems.</li><li>الفرق بين GCS وPCS.</li><li>Project وDefine Projection.</li></ol>',
 tips:['لو الطبقة ماظهرتش مكانها صح، غالباً نظام الإحداثيات بتاعها غلط أو مش معرّف.','Define Projection بيعرّف النظام فقط ومايغيرش الأرقام. Project بيحوّل الأرقام فعلاً.','لمنطقة المنيا: WGS 1984 UTM Zone 36N (EPSG 32636) مناسب. اتأكد من نظام مكتبك أو جهتك.']},[
['نبدأ بإضافة بيانات. من تبويب <b>Map</b> دوس <b>Add Data</b>.','دلوقتي هنضيف بيانات للخريطة. من تبويب Map دوس على زرار Add Data. الزرار ده بنستخدمه عشان نجيب أي طبقة من الجهاز للخريطة.','x14',{tab:'Map',dlg:{t:'Add Data',items:[[0,'Project','' ],[1,'Databases','' ],[2,'Course.gdb','a-gdb'],[3,'〰 Roads','a-roads'],[3,'⬠ Parcels','a-parc']],ih:170,btns:[['a-ok','OK',1],['a-c','Cancel']]}}],
['اختار <b>Parcels</b> ثم <b>OK</b>.','اختار الطبقة اللي عايز تضيفها، هنا Parcels، وهي طبقة قطع الأراضي. وبعدها دوس OK.','a-parc',{dlg:{t:'Add Data',items:[[0,'Project',''],[1,'Databases',''],[2,'Course.gdb','a-gdb'],[3,'〰 Roads','a-roads'],[3,'⬠ Parcels','a-parc',1]],ih:170,btns:[['a-ok','OK',1],['a-c','Cancel']]}}],
['الطبقة ظهرت في <b>Contents</b> وعلى الخريطة.','الطبقة ظهرت في قايمة Contents وعلى الخريطة.','a-ok',{dlg:null,lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc'),shp:[{p:'60,220 180,200 200,290 70,300',c:'#ffe082',sc:'#a77b00'},{p:'200,200 330,190 340,280 210,290',c:'#ffe082',sc:'#a77b00'}]}],
['دلوقتي نشوف نظام إحداثيات الخريطة. دوس مرتين على <b>Map</b> في Contents.','عشان نعرف الخريطة شغالة بنظام إحداثيات إيه، دوس دوبل كليك على كلمة Map فوق في لوحة Contents. هتفتح خصائص الخريطة، Map Properties.','c-map',{dlg:{t:'Map Properties: Map',w:600,lw:200,rows:[['General',''],['Coordinate Systems','Current XY: WGS 1984 UTM Zone 36N','cs',1],['Current Z','None'],['Transformations','']],btns:[['mp-ok','OK',1],['mp-c','Cancel']]}}],
['القسم <b>Coordinate Systems</b> بيوريك النظام الحالي.','في قسم Coordinate Systems هتلاقي الـ Current XY. ده نظام الإحداثيات بتاع الخريطة. هنا مكتوب WGS 1984 UTM Zone 36N. وكلمة Coordinate System يعني نظام الإحداثيات، وهو القاعدة اللي بيحول مكان الأرض الكروية لأرقام على الخريطة.','cs'],
['فيه نوعين: <b>Geographic</b> بالدرجات و<b>Projected</b> بالمتر.','فيه نوعين من أنظمة الإحداثيات. الأول Geographic Coordinate System، وبيقيس بخطوط الطول والعرض بالدرجات، زي WGS 1984. التاني Projected Coordinate System، وده بيسطح الكرة على مستوى مسطح وبيقيس بالمتر، زي UTM. ولما بنحسب مسافات ومساحات بنحتاج Projected.','cs'],
['منطقة المنيا في <b>UTM Zone 36N</b>.','منطقة المنيا خط طولها تقريباً تلاتين وتلات تلاتة أرباع شرق، ودي واقعة في المنطقة 36 شمال، يعني UTM Zone 36N. فده نظام مناسب لشغلنا. وممكن مكتبك يستخدم نظام تاني زي Egypt Red Belt، فاسأل وانت بتبدأ.','cs'],
['دوس <b>OK</b>.','دوس OK.','mp-ok',{dlg:null}],
['نشوف نظام إحداثيات الطبقة. كليك يمين على <b>Parcels</b>.','هنشوف نظام إحداثيات طبقة Parcels نفسها. كليك يمين عليها واختار Properties.','ly-parc',{cm:{x:70,y:150,items:[['cm-prop','Properties',1],['cm-zl','Zoom To Layer'],['cm-at','Attribute Table']]}}],
['من <b>Source</b> شوف الـ <b>Spatial Reference</b> للطبقة.','في تبويب Source، تحت Spatial Reference، هتلاقي نظام الطبقة. هنا مكتوب إن الطبقة بنظام Egypt Red Belt، يعني مختلف عن نظام الخريطة. مش مشكلة، لأن البرنامج بيعرض الاتنين فوق بعض بتحويل لحظي On The Fly.','cm-prop',{cm:null,dlg:{t:'Layer Properties: Parcels',w:600,lw:200,rows:[['Source',''],['Data Source','Course.gdb\\Parcels'],['Spatial Reference','Egypt_Red_Belt (projected)','sr',1],['Extent','']],btns:[['lp-ok','OK',1]]}}],
['<b>On The Fly</b> معناها التحويل بيحصل للعرض بس والبيانات الأصلية ماتتغيرش.','كلمة On The Fly معناها إن التحويل بيحصل وقت العرض بس، والبيانات الأصلية مابتتغيرش. بس لو هتعمل قياسات أو تحليلات، الأفضل توحد النظام فعلاً.','sr'],
['لو الطبقة ليها نظام غلط أو من غير نظام، بنستخدم <b>Define Projection</b>.','لو الطبقة جاية من غير نظام إحداثيات، البرنامج بيحط تحذير. هنا بنستخدم أداة Define Projection. الأداة دي بتقول للبرنامج النظام الصح من غير ما تغير الأرقام. استخدمها بس لو إنت متأكد من نظام البيانات الأصلي.','lp-ok',{dlg:null,tab:'Analysis',rp:{t:'Define Projection',rows:[['Input Dataset or Feature Class','Parcels','dp-in'],['Coordinate System','Egypt_Red_Belt','dp-cs',1]],btn:[['dp-run','Run']]}}],
['لو عايز تحوّل الأرقام نفسها، استخدم <b>Project</b>.','لو عايز تحوّل الإحداثيات فعلاً من نظام لنظام تاني، بنستخدم أداة Project. الأداة دي بتعمل نسخة جديدة من الطبقة بالنظام الجديد، من غير ما تمس الأصل. اكتب Project في Find Tools واختارها.','dp-run',{rp:{t:'Project',rows:[['Input Dataset or Feature Class','Parcels','pj-in'],['Output Dataset','Parcels_UTM36','pj-out'],['Output Coordinate System','WGS_1984_UTM_Zone_36N','pj-cs',1]],btn:[['pj-run','Run']]}}],
['دوس <b>Run</b>. هتتحفظ الطبقة الجديدة في الـ Geodatabase.','دوس Run. الطبقة الجديدة هتتحفظ في الجيوداتابيز، وتتضاف للخريطة.','pj-run',{rp:null,lpx:CONT([['ly-p2','⬠ Parcels_UTM36'],['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-p2')}],
['نحفظ المشروع. الدرس الجاي: التحديد <b>Select</b> ولوحة <b>Attributes</b>.','احفظ المشروع بـ Save. كده فهمنا يعني إيه نظام إحداثيات، وإزاي نعرفه ونحوله. في الدرس الجاي هنتعلم نحدد عناصر على الخريطة ونقرأ بياناتها.','qat-save',{saved:true}]
]);

mk({id:'l06',course:6,dname:'Lesson6',title:'الدرس 6: تحديد العناصر Select ولوحة Attributes',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc'),shp:[{p:'60,220 180,200 200,290 70,300',c:'#ffe082',sc:'#a77b00',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:'#ffe082',sc:'#a77b00',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:'#ffe082',sc:'#a77b00',id:'p3'}]},
 desc:'<p>هنتعلم نحدد عنصر أو أكتر على الخريطة بأدوات Select، ونقرأ بيانات العناصر المحددة من لوحة Attributes، ونلغي التحديد.</p><ol class="desc"><li>أداة Select وأشكال التحديد.</li><li>التحديد برسم مستطيل.</li><li>لوحة Attributes.</li><li>Shift وCtrl لإضافة وإزالة.</li><li>Clear.</li></ol>',
 tips:['لو التحديد مش شغال تأكد إن الطبقة قابلة للتحديد: في Contents من List By Selection شغل علامة Selectable.','عدد العناصر المحددة بيظهر تحت في شريط الحالة.']},[
['أداة <b>Select</b> في تبويب Map.','في الدرس ده هنتعلم نحدد عناصر على الخريطة. التحديد معناه إننا نختار عنصر أو أكتر عشان نشوف بياناتها أو نشتغل عليها. من تبويب Map، مجموعة Selection، فيه زرار Select.','x15',{tab:'Map'}],
['فيه أشكال مختلفة للتحديد: <b>Rectangle</b> و<b>Polygon</b> و<b>Lasso</b> و<b>Circle</b> و<b>Line</b>.','لو دوست على السهم اللي تحت زرار Select هتلاقي أشكال التحديد: Rectangle يعني مستطيل، وPolygon تحدد بشكل متعدد الأضلاع، وLasso رسم حر، وCircle دايرة، وLine خط. كل واحد بنختاره حسب الشكل اللي يناسبنا.','x15',{cm:{x:330,y:95,items:[['sel-rect','Rectangle',1],['sel-poly','Polygon'],['sel-lasso','Lasso'],['sel-circ','Circle'],['sel-line','Line']]}}],
['اختار <b>Rectangle</b>.','اختار Rectangle. ده الشكل الأكتر استخدام.','sel-rect',{cm:null}],
['ارسم مستطيل على قطعتين من الأراضي.','دلوقتي اسحب بالماوس مستطيل على الخريطة بحيث يلمس قطعتين أراضي. أي عنصر يلمسه المستطيل بيتحدد.','p1',{shp:[{p:'60,220 180,200 200,290 70,300',c:'#00e5ff',sc:'#006064',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:'#00e5ff',sc:'#006064',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:'#ffe082',sc:'#a77b00',id:'p3'}],stat:'Selected Features: 2'}],
['العناصر المحددة بتتلون وعددها بيظهر في شريط الحالة: <b>Selected Features: 2</b>.','العناصر المحددة بتتلون بلون مميز، وتحت في شريط الحالة هتلاقي عددها. هنا اتنين.','status'],
['افتح لوحة <b>Attributes</b> من تبويب Map، مجموعة Selection.','عشان نقرأ بيانات العناصر المحددة، افتح لوحة Attributes. هتلاقي زرارها في تبويب Map، مجموعة Selection. اللوحة دي بتعرض بيانات العنصر المحدد وبنقدر نعدلها كمان.','x16c',{rp:{t:'Attributes',rows:[['▾ Parcels','','at-h'],['OBJECTID','1','at-1'],['Parcel_No','1021','at-2'],['Owner','Ahmed Ali','at-3'],['Area_m2','420.5','at-4']]}}],
['اللوحة بتعرض الحقول <b>Fields</b> وقيمتها لكل عنصر محدد.','كل صف في اللوحة هو حقل Field، يعني خاصية للعنصر. زي رقم القطعة، واسم المالك، والمساحة. وتقدر تتنقل بين العناصر المحددة من القايمة اللي فوق.','at-3'],
['اضغط <b>Shift</b> وانت بتدوس على قطعة تالتة عشان تضيفها للتحديد.','لو عايز تضيف عنصر للتحديد من غير ما تفقد اللي اختارته، اضغط على زرار Shift من الكيبورد وانت بتدوس على العنصر الجديد.','p3',{shp:[{p:'60,220 180,200 200,290 70,300',c:'#00e5ff',sc:'#006064',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:'#00e5ff',sc:'#006064',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:'#00e5ff',sc:'#006064',id:'p3'}],stat:'Selected Features: 3'}],
['واضغط <b>Ctrl</b> على قطعة محددة عشان تشيلها من التحديد.','ولو عايز تشيل عنصر واحد من التحديد، اضغط Ctrl وانت بتدوس عليه.','p2',{shp:[{p:'60,220 180,200 200,290 70,300',c:'#00e5ff',sc:'#006064',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:'#ffe082',sc:'#a77b00',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:'#00e5ff',sc:'#006064',id:'p3'}],stat:'Selected Features: 2'}],
['<b>Zoom To Selection</b> بيقرب للعناصر المحددة.','لو عايز تقرب على العناصر المحددة، كليك يمين على الطبقة في Contents واختار Selection ثم Zoom To Selection.','ly-parc',{tab:'Map'}],
['لإلغاء التحديد دوس <b>Clear</b>.','وفي الآخر، لإلغاء التحديد كله دوس على زرار Clear في مجموعة Selection. اتعود تلغي التحديد قبل ما تبدأ شغل جديد، عشان الأدوات بتشتغل على العناصر المحددة بس لو فيه تحديد.','x16b',{rp:null,shp:[{p:'60,220 180,200 200,290 70,300',c:'#ffe082',sc:'#a77b00',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:'#ffe082',sc:'#a77b00',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:'#ffe082',sc:'#a77b00',id:'p3'}],stat:'Selected Features: 0'}],
['خلصنا. الدرس الجاي: <b>Identify</b> وجدول البيانات <b>Attribute Table</b>.','كده تعلمنا نحدد ونقرأ البيانات. في الدرس الجاي هنتعلم الأداة Explore وجدول الخصائص.','qat-save',{saved:true}]
]);

const TB7={t:'Parcels',cols:['OBJECTID','Parcel_No','Owner','Land_Use','Area_m2'],rows:[['1','1021','Ahmed Ali','Residential','420.5'],['2','1022','Mona Said','Commercial','610.0'],['3','1023','Omar Hassan','Residential','385.2'],['4','1024','Sara Nabil','Agricultural','1250.7']]};
mk({id:'l07',course:7,dname:'Lesson7',title:'الدرس 7: أداة Explore وجدول الخصائص Attribute Table',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc'),shp:[{p:'60,220 180,200 200,290 70,300',c:'#ffe082',sc:'#a77b00',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:'#ffe082',sc:'#a77b00',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:'#ffe082',sc:'#a77b00',id:'p3'}]},
 desc:'<p>هنستخدم أداة Explore نضغط على عنصر ونشوف بياناته في نافذة Pop-up، وبعدين نفتح Attribute Table ونتعلم نرتب ونحدد صفوف منها.</p><ol class="desc"><li>Explore وPop-up.</li><li>فتح Attribute Table.</li><li>ترتيب الحقل Sort.</li><li>تحديد صف من الجدول.</li><li>Show Selected Records.</li></ol>',
 tips:['لو عملت Pop-up ومافيهوش معلومات تأكد إن الطبقة ظاهرة ومحددة في Contents.','تقدر تحدد صفوف من الجدول ويتحدد العنصر على الخريطة والعكس.']},[
['أداة <b>Explore</b> هي اللي بنستكشف بيها الخريطة.','هنتعلم نقرا بيانات أي عنصر بضغطة واحدة. أداة Explore هي الأداة الأساسية للتنقل والاستكشاف في الخريطة. هتلاقيها في تبويب Map.','x11',{tab:'Map'}],
['دوس على قطعة أرض على الخريطة.','دوس بالماوس على أي قطعة أرض.','p1',{rp:{t:'Pop-up',rows:[['Parcels (1)',''],['OBJECTID','1'],['Parcel_No','1021'],['Owner','Ahmed Ali'],['Land_Use','Residential'],['Area_m2','420.5']]},shp:[{p:'60,220 180,200 200,290 70,300',c:'#ffd740',sc:'#a77b00',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:'#ffe082',sc:'#a77b00',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:'#ffe082',sc:'#a77b00',id:'p3'}]}],
['ظهرت نافذة <b>Pop-up</b> فيها بيانات القطعة اللي دوست عليها.','ظهرت نافذة اسمها Pop-up. هي بتعرض بيانات العنصر اللي دوست عليه: رقم القطعة، واسم المالك، ونوع الاستخدام، والمساحة. وبنستخدمها لما نعوز نعرف معلومة سريعة عن عنصر.','at-3'],
['لو عايز تشوف كل البيانات مرة واحدة افتح <b>Attribute Table</b>. كليك يمين على الطبقة.','لو عايز تشوف بيانات كل العناصر مرة واحدة، بنفتح جدول الخصائص، Attribute Table. كليك يمين على اسم الطبقة في Contents.','ly-parc',{rp:null,cm:{x:70,y:150,items:[['cm-at','Attribute Table',1],['cm-prop','Properties'],['cm-zl','Zoom To Layer']]}}],
['اختار <b>Attribute Table</b>.','اختار Attribute Table. هتفتح تحت الخريطة.','cm-at',{cm:null,tbl:TB7}],
['كل صف عنصر، وكل عمود <b>Field</b> يعني خاصية.','كل صف في الجدول بيمثل عنصر واحد على الخريطة، وكل عمود بنسميه Field، يعني حقل أو خاصية، زي الاسم والمساحة. الجدول ده هو اللي بيربط الشكل اللي على الخريطة بالمعلومات بتاعته.','tbl'],
['لترتيب الصفوف كليك يمين على اسم الحقل واختار <b>Sort Ascending</b>.','لو عايز ترتب الصفوف حسب حقل، زي المساحة، كليك يمين على اسم الحقل واختار Sort Ascending للترتيب من الأصغر للأكبر، أو Sort Descending للعكس.','col-Area_m2',{cm:{x:700,y:360,items:[['cm-sa','Sort Ascending',1],['cm-sd','Sort Descending'],['cm-st','Statistics']]}}],
['الصفوف اترتبت من الأصغر للأكبر.','الصفوف اترتبت حسب المساحة من الأصغر للأكبر.','cm-sa',{cm:null,tbl:{t:'Parcels',cols:['OBJECTID','Parcel_No','Owner','Land_Use','Area_m2'],rows:[['3','1023','Omar Hassan','Residential','385.2'],['1','1021','Ahmed Ali','Residential','420.5'],['2','1022','Mona Said','Commercial','610.0'],['4','1024','Sara Nabil','Agricultural','1250.7']]}}],
['دوس على أول صف عشان تحدده.','لو دوست على رقم الصف من الجنب، الصف بيتحدد، والقطعة بتتلون على الخريطة. التحديد شغال في الاتجاهين.','row-0',{tbl:{t:'Parcels',cols:['OBJECTID','Parcel_No','Owner','Land_Use','Area_m2'],rows:[['3','1023','Omar Hassan','Residential','385.2'],['1','1021','Ahmed Ali','Residential','420.5'],['2','1022','Mona Said','Commercial','610.0'],['4','1024','Sara Nabil','Agricultural','1250.7']],hl:[0]},shp:[{p:'60,220 180,200 200,290 70,300',c:'#ffe082',sc:'#a77b00',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:'#ffe082',sc:'#a77b00',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:'#00e5ff',sc:'#006064',id:'p3'}],stat:'Selected Features: 1'}],
['<b>Show Selected Records</b> بتعرض الصفوف المحددة بس.','وفي أعلى الجدول فيه زرار Show Selected Records، بيعرض الصفوف المحددة بس عشان تركز عليها.','row-0'],
['اقفل الجدول واحفظ المشروع. الدرس الجاي: أنواع التحديد.','نقفل الجدول ونحفظ المشروع. في الدرس الجاي هنتعلم أنواع التحديد المختلفة.','qat-save',{tbl:null,saved:true}]
]);

const P8=(a,b,c)=>[{p:'60,220 180,200 200,290 70,300',c:a?'#00e5ff':'#ffe082',sc:a?'#006064':'#a77b00',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:b?'#00e5ff':'#ffe082',sc:b?'#006064':'#a77b00',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:c?'#00e5ff':'#ffe082',sc:c?'#006064':'#a77b00',id:'p3'}];
mk({id:'l08',course:8,dname:'Lesson8',title:'الدرس 8: أنواع التحديد Select By Attributes وSelect By Location',init:{lph:'Contents',lpx:CONT([['ly-road','〰 Roads'],['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc'),shp:P8(0,0,0)},
 desc:'<p>هنتعلم نحدد عناصر بالشرط من الجدول Select By Attributes، وبالموقع بالنسبة لطبقة تانية Select By Location، ونفهم طرق دمج التحديد: New وAdd وRemove وSubset.</p>',
 tips:['في Select By Attributes النص بيتكتب بين علامتين تنصيص مفردة مثل Land_Use = \'Residential\'.','لو التحديد رجع صفر عناصر راجع الشرط وأسماء الحقول.']},[
['فيه تحديد بالماوس، وفيه تحديد بالشرط. هنبدأ بـ <b>Select By Attributes</b> من تبويب Map.','في الدرس الماضي حددنا بالماوس. دلوقتي هنحدد بالشرط، يعني نقول للبرنامج: عايز كل القطع اللي مساحتها أكبر من رقم معين. من تبويب Map دوس Select By Attributes.','x16',{tab:'Map',rp:{t:'Select By Attributes',rows:[['Input Rows','Parcels','sa-in',1],['Selection type','New selection','sa-type'],['Expression','','sa-ex']],btn:[['sa-run','Apply']]}}],
['<b>Input Rows</b> يعني الطبقة اللي هنحدد منها. اختار Parcels.','الخانة الأولى Input Rows، يعني الطبقة اللي هنحدد منها. اختار Parcels.','sa-in'],
['<b>Selection type</b> يحدد طريقة التحديد. سيبها New selection.','الخانة التانية Selection type، بتحدد طريقة التحديد. New selection معناها حدد من الأول، وتمسح أي تحديد قديم.','sa-type'],
['اكتب الشرط: <b>Area_m2 > 500</b>. يعني المساحة أكبر من 500 متر مربع.','دلوقتي نكتب الشرط، الـ Expression. هنكتب Area_m2 أكبر من 500، يعني القطع اللي مساحتها أكبر من خمسمية متر مربع. اسم الحقل أول، وبعده العلامة، وبعدين الرقم.','sa-ex',{rp:{t:'Select By Attributes',rows:[['Input Rows','Parcels','sa-in'],['Selection type','New selection','sa-type'],['Expression','Area_m2 &gt; 500','sa-ex',1]],btn:[['sa-run','Apply']]}}],
['دوس <b>Apply</b>.','دوس Apply. معناها نفّذ الشرط.','sa-run',{shp:P8(0,1,1),stat:'Selected Features: 2'}],
['القطعتين اللي مساحتهم أكبر من 500 اتحددوا.','القطعتين اللي بيحققوا الشرط اتحددوا على الخريطة، وعددهم ظهر في شريط الحالة.','status'],
['دلوقتي <b>Select By Location</b>: نحدد حسب الموقع بالنسبة لطبقة تانية.','النوع التاني من التحديد بالموقع. معناه: حدد العناصر اللي واقعة بالنسبة لطبقة تانية بطريقة معينة، زي القطع اللي بتلمس طريق. من تبويب Map دوس Select By Location.','x16',{rp:{t:'Select By Location',rows:[['Input Features','Parcels','sl-in',1],['Relationship','Intersect','sl-rel'],['Selecting Features','Roads','sl-sel'],['Selection type','New selection','sl-type']],btn:[['sl-run','Apply']]}}],
['<b>Relationship</b> هي نوع العلاقة: Intersect يعني بيتقاطع أو بيلمس.','الخانة Relationship بتحدد نوع العلاقة. Intersect معناها بيتقاطع أو بيلمس. فيه كمان Within a distance يعني في نطاق مسافة، وContained by يعني داخل جوه.','sl-rel'],
['اختار Roads في <b>Selecting Features</b> ودوس Apply.','في Selecting Features اختار Roads، وهي الطبقة اللي هنقارن بيها. دوس Apply.','sl-run',{shp:P8(1,1,0),stat:'Selected Features: 2'}],
['<b>Selection type</b> فيها: New وAdd وRemove وSelect subset.','نرجع لنوع التحديد. New selection تبدأ من جديد. Add to the current selection تضيف على اللي محدد. Remove from the current selection تشيل. وSelect subset from the current selection تختار من اللي محدد بس. بنستخدمهم لما نعوز نبني تحديد على خطوات.','sl-type'],
['للتخلص من التحديد دوس <b>Clear</b>. الدرس الجاي: الرمزية <b>Symbology</b>.','وفي الآخر امسح التحديد بزرار Clear. الدرس الجاي هنتعلم نغير شكل الطبقات وألوانها.','x16b',{rp:null,shp:P8(0,0,0),stat:'Selected Features: 0'}]
]);

const P9=c=>[{p:'60,220 180,200 200,290 70,300',c:c?c[0]:'#ffe082',sc:'#555',id:'p1'},{p:'200,200 330,190 340,280 210,290',c:c?c[1]:'#ffe082',sc:'#555',id:'p2'},{p:'350,180 470,170 480,270 360,280',c:c?c[2]:'#ffe082',sc:'#555',id:'p3'}];
mk({id:'l09',course:9,dname:'Lesson9',title:'الدرس 9: الرمزية Symbology بالقيمة الفريدة والتسمية Labeling',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc'),shp:P9()},
 desc:'<p>هنغير شكل الطبقة بحسب قيمة حقل (Unique Values) عشان كل نوع استخدام ليه لون، وبعدين نكتب أسماء على العناصر بخاصية Labeling.</p>',
 tips:['اختار ألوان واضحة وتفرق بين الفئات حتى لو الطباعة بالأبيض والأسود.','الـ Labeling بتعتمد على حقل، ولو الحقل فاضي مش هتظهر تسمية.']},[
['الرمزية Symbology هي شكل ولون الطبقة. كليك يمين على <b>Parcels</b> واختار <b>Symbology</b>.','الـ Symbology معناها الرمزية، يعني الشكل واللون اللي الطبقة بتتعرض بيهم. هدفنا نخلي كل نوع استخدام أرض له لون. كليك يمين على Parcels واختار Symbology.','ly-parc',{cm:{x:70,y:150,items:[['cm-sy','Symbology',1],['cm-lb','Labeling Properties'],['cm-at','Attribute Table']]}}],
['اتفتحت لوحة <b>Symbology</b> على اليمين. الأول <b>Single Symbol</b>: لون واحد للكل.','اتفتحت لوحة Symbology. الوضع الافتراضي Single Symbol، يعني لون واحد لكل العناصر.','cm-sy',{cm:null,rp:{t:'Symbology - Parcels',rows:[['Primary symbology','Single Symbol','sy-type',1],['Symbol','▭','sy-sym']]}}],
['افتح قايمة <b>Primary symbology</b> واختار <b>Unique Values</b>.','افتح القايمة اللي اسمها Primary symbology. الاسم ده معناه النوع الأساسي للرمزية. اختار Unique Values، يعني قيم فريدة. بتخلي كل قيمة مختلفة في الحقل لها لون.','sy-type',{rp:{t:'Symbology - Parcels',rows:[['Primary symbology','Unique Values','sy-type',1],['Field 1','Land_Use','sy-f'],['Color scheme','🟥🟨🟩','sy-cs']],btn:[['sy-add','Add all values']]}}],
['في <b>Field 1</b> اختار <b>Land_Use</b>.','في Field 1 اختار الحقل اللي هنلون على أساسه. إحنا اخترنا Land_Use، يعني نوع استخدام الأرض.','sy-f'],
['دوس <b>Add all values</b>.','دوس Add all values، بتجيب كل القيم الموجودة في الحقل: سكني وتجاري وزراعي.','sy-add',{rp:{t:'Symbology - Parcels',rows:[['Primary symbology','Unique Values','sy-type'],['Field 1','Land_Use','sy-f'],['🟥 Residential','','v1'],['🟦 Commercial','','v2'],['🟩 Agricultural','','v3']],btn:[['sy-add','Add all values']]},shp:P9(['#ef9a9a','#90caf9','#a5d6a7'])}],
['الألوان طبقت على الخريطة: لكل نوع لون.','الألوان اتطبقت على الخريطة، وكل نوع استخدام له لون. ولو عايز تغير لون قيمة، دوس على المربع الملون جنبها واختار لون تاني.','v1'],
['دلوقتي <b>Labeling</b>: كليك يمين على الطبقة واختار <b>Label</b>.','التسمية Labeling معناها نكتب كلام على العناصر نفسها، زي رقم القطعة. كليك يمين على الطبقة واختار Label.','ly-parc',{rp:null,cm:{x:70,y:150,items:[['cm-lb','Label',1],['cm-sy','Symbology'],['cm-at','Attribute Table']]}}],
['اختار الحقل اللي هيتكتب من لوحة <b>Labeling</b>: <b>Parcel_No</b>.','اتفتحت لوحة Labeling. في خانة Field اختار الحقل اللي هيتكتب على العنصر. هنختار Parcel_No، يعني رقم القطعة.','cm-lb',{cm:null,rp:{t:'Labeling - Parcels',rows:[['Label features','☑ in this layer','lb-on'],['Field','Parcel_No','lb-f',1],['Font','Tahoma 12','lb-font']]}}],
['الأرقام ظهرت على القطع.','الأرقام ظهرت على القطع. تقدر تغير الخط والحجم واللون من نفس اللوحة.','lb-f',{shp:P9(['#ef9a9a','#90caf9','#a5d6a7'])}],
['احفظ المشروع. الدرس الجاي: الصور في الرمزية وبيانات الـ 3D.','احفظ المشروع. في الدرس الجاي هنتعلم نستخدم الصور في الرمزية ونتعرف على بيانات الـ 3D.','qat-save',{rp:null,saved:true}]
]);

mk({id:'l10',course:10,dname:'Lesson10',title:'الدرس 10: الصور في الرمزية وبيانات الـ 3D',init:{lph:'Contents',lpx:CONT([['ly-pts','📍 Trees'],['ly-top','World Topographic Map']],'ly-pts')},
 desc:'<p>هنستخدم أيقونة أو صورة بدل الرمز العادي للنقاط، ونعرف يعني إيه بيانات 3D، ونفتح Scene ونعرض فيها الطبقة.</p>',
 tips:['استخدم صور PNG بخلفية شفافة للرموز.','الـ Scene بتحتاج كارت شاشة كويس، فلو بطيئة قلل التفاصيل.']},[
['هنغير شكل النقط من دايرة عادية لأيقونة. كليك يمين على <b>Trees</b> واختار <b>Symbology</b>.','في الدرس ده هنتعلم نخلي رمز النقط صورة أو أيقونة بدل الدايرة العادية، عشان الخريطة تبقى أوضح. كليك يمين على طبقة Trees واختار Symbology.','ly-pts',{cm:{x:70,y:150,items:[['cm-sy','Symbology',1],['cm-lb','Label']]}}],
['دوس على الرمز نفسه في لوحة Symbology.','في لوحة Symbology دوس على مربع الرمز الحالي. ده بيفتح خصائص الرمز.','cm-sy',{cm:null,rp:{t:'Symbology - Trees',rows:[['Primary symbology','Single Symbol','sy1'],['Symbol','●','sy-sym',1]]}}],
['من <b>Properties</b> اختار <b>Layers</b> وغير النوع إلى <b>Picture marker</b>.','في تبويب Properties اختار Layers. فيه نوع الرمز، غيره لـ Picture marker، يعني رمز من صورة. الـ Marker هو الرمز اللي بيمثل النقطة.','sy-sym',{rp:{t:'Format Point Symbol',rows:[['Type','Picture marker','pm-t',1],['Picture','tree.png','pm-p'],['Size','16 pt','pm-s']]}}],
['اختار صورة من الجهاز وحدد الحجم <b>Size</b>.','دوس على Picture واختار ملف الصورة من الجهاز، وحدد الحجم Size بالنقطة. وبعدين دوس Apply.','pm-p',{rp:{t:'Format Point Symbol',rows:[['Type','Picture marker','pm-t'],['Picture','tree.png','pm-p',1],['Size','24 pt','pm-s']],btn:[['pm-ap','Apply']]}}],
['النقط بقت أيقونات شجر على الخريطة.','النقط على الخريطة بقت أيقونات شجر.','pm-ap',{rp:null}],
['<b>بيانات الـ 3D</b> فيها ارتفاع <b>Z</b> غير X وY.','دلوقتي نتكلم عن الـ 3D. كل عنصر في الـ 2D ليه إحداثي X وY. بيانات الـ 3D بتزود إحداثي تالت اسمه Z، وهو الارتفاع. ده بيخلينا نعرض التضاريس والمباني.','tab-Insert',{tab:'Insert'}],
['من <b>Insert</b> اضغط <b>New Map</b> واختار <b>New Local Scene</b>.','عشان نشوف الـ 3D بنحتاج Scene، يعني مشهد ثلاثي الأبعاد. من تبويب Insert دوس السهم تحت New Map، واختار New Local Scene. وLocal Scene معناها مشهد لمنطقة محلية صغيرة، يعني مدينة أو موقع.','i1',{cm:{x:200,y:90,items:[['cm-map','New Map'],['cm-lsc','New Local Scene',1],['cm-gsc','New Global Scene']]}}],
['الـ Scene اتفتحت. فيها عرض ثلاثي: دوّر بالماوس وزوم.','اتفتح مشهد ثلاثي الأبعاد. تقدر تلف حواليه بالضغط على عجلة الماوس مع السحب، وتقرب وتبعد بالعجلة.','cm-lsc',{cm:null,stat:'3D Scene'}],
['الطبقات في الـ Scene بتتقسم: <b>2D Layers</b> و<b>3D Layers</b>.','في Contents الـ Scene بتقسم الطبقات لقسمين: 2D Layers، و3D Layers. الاتنين بيتعرضوا، بس الـ 3D بتبان بارتفاع.','ly-top',{lpx:[[0,'<b>🌐 Scene</b>','sc-0'],[1,'▾ 3D Layers','sc-3'],[2,'☑ Buildings','sc-b'],[1,'▾ 2D Layers','sc-2'],[2,'☑ Trees','sc-t'],[1,'▾ Ground','sc-g'],[2,'☑ WorldElevation3D','sc-e']]}],
['احفظ المشروع. الدرس الجاي: ربط الـ View وقواعد الخصائص.','احفظ المشروع. في الدرس الجاي هنتعلم نربط عرضين ببعض ونتعرف على Attribute Rules.','qat-save',{saved:true}]
]);

mk({id:'l11',course:11,dname:'Lesson11',title:'الدرس 11: ربط العرض Link View وقواعد الخصائص Attribute Rules',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc')},
 desc:'<p>هنفتح خريطتين جنب بعض ونربطهم ببعض Link Views، وبعدين نتعرف على الـ Attribute Rules إيه هي وليه بنستخدمها.</p>',
 tips:['Link Views بيربط التقريب والتحريك بين الخريطتين.','Attribute Rules بتتطبق على الـ Geodatabase مش على Shapefile.']},[
['<b>Link Views</b> بيربط خريطتين أو أكتر ببعض. افتح <b>New Map</b> من تبويب Insert.','أحياناً بنحتاج نعرض خريطتين جنب بعض، زي صورة أقمار صناعية وخريطة شوارع لنفس المكان. من تبويب Insert دوس New Map.','i1',{tab:'Insert'}],
['اتفتحت خريطة تانية. اسحب تبويبها جنب الأولى عشان يبقوا جنب بعض.','اتفتحت خريطة جديدة. اسحب تبويبها لجنب الخريطة الأولى بحيث الاتنين يظهروا جنب بعض.','i1',{stat:'Map 1 | Map 2'}],
['من تبويب <b>View</b> دوس <b>Link Views</b>.','من تبويب View، مجموعة Map، دوس Link Views. الزرار ده بيربط الخرايط بحيث لو قربت في واحدة التانية تقرب معاها.','v2',{tab:'View',cm:{x:150,y:90,items:[['lv-c','Center and Scale',1],['lv-ce','Center'],['lv-sc','Scale']]}}],
['اختار <b>Center and Scale</b>.','اختار Center and Scale، معناها الاتنين يتحركوا ويقربوا مع بعض. جرب تحرك واحدة وشوف التانية.','lv-c',{cm:null}],
['<b>Attribute Rules</b> قواعد بتتنفذ لوحدها لما تعدل البيانات.','الموضوع التاني هو Attribute Rules. هي قواعد بتتنفذ أوتوماتيك لما تضيف أو تعدل عنصر، زي إنك تحسب المساحة لوحدها أو تمنع قيمة غلط. وبتتخزن جوه الجيوداتابيز.','tab-Edit',{tab:'Edit'}],
['أنواع القواعد: <b>Calculation</b> و<b>Constraint</b> و<b>Validation</b>.','فيه تلات أنواع. Calculation بتحسب قيمة تلقائي. Constraint بتمنع إدخال قيمة غلط. وValidation بتفحص البيانات وتديك تقرير بالأخطاء.','e1'],
['بنشوفها من خصائص الطبقة: <b>Attribute Rules</b>.','هنشوف القواعد من خصائص الطبقة. كليك يمين على الطبقة، Design، وبعدين Attribute Rules. هناخد القواعد بالتفصيل في الدرس الجاي.','ly-parc',{cm:{x:70,y:150,items:[['cm-d','Design  ▸',1],['cm-prop','Properties']]}}],
['احفظ المشروع. الدرس الجاي: إنشاء Attribute Rules والـ Digitize.','احفظ المشروع.','qat-save',{cm:null,saved:true}]
]);

mk({id:'l12',course:12,dname:'Lesson12',title:'الدرس 12: إنشاء Attribute Rules والرسم Digitize',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc')},
 desc:'<p>هننشئ Attribute Rule بسيطة تحسب المساحة تلقائياً بلغة Arcade، وبعدين نرسم قطعة أرض جديدة Digitize ونشوف المساحة اتحسبت لوحدها.</p>',
 tips:['Arcade هي لغة التعبيرات في ArcGIS.','لازم تعمل Save للتعديلات من Edit > Save عشان تثبت.']},[
['كليك يمين على <b>Parcels</b> ثم <b>Design</b> ثم <b>Attribute Rules</b>.','هنعمل أول Attribute Rule. كليك يمين على الطبقة، Design، وبعدين Attribute Rules.','ly-parc',{cm:{x:70,y:150,items:[['cm-ar','Design ▸ Attribute Rules',1],['cm-prop','Properties']]}}],
['دوس <b>Add Rule</b>.','دوس Add Rule. معناها ضيف قاعدة.','cm-ar',{cm:null,tbl:{id:'ar-t',t:'Attribute Rules - Parcels',cols:['Name','Type','Triggers'],rows:[['(none yet)','','']]}}],
['اكتب الاسم <b>CalcArea</b> والنوع <b>Calculation</b> والحقل <b>Area_m2</b>.','اكتب اسم القاعدة CalcArea. النوع Calculation، يعني بتحسب قيمة. الحقل اللي هتحسبه Area_m2.','ar-t',{tbl:null,dlg:{t:'Add Attribute Rule',w:600,rows:[['Name','CalcArea','ar-n',1],['Type','Calculation','ar-ty'],['Field','Area_m2','ar-f'],['Triggers','☑ Insert  ☑ Update','ar-tr'],['Script','Round(AreaGeodetic($feature,"Square-Meters"),1)','ar-s']],btns:[['ar-ok','OK',1],['ar-c','Cancel']]}}],
['اكتب الـ <b>Script</b> بلغة Arcade.','الـ Script هو الكود بلغة Arcade. هنا بنقول: احسب المساحة بالمتر المربع من شكل العنصر وقربها لرقم عشري واحد.','ar-s'],
['الـ <b>Triggers</b> هي الأحداث: <b>Insert</b> عند الإضافة و<b>Update</b> عند التعديل.','الـ Triggers معناها المحفزات. يعني متى تتنفذ القاعدة. Insert عند إضافة عنصر جديد، وUpdate عند تعديل عنصر موجود.','ar-tr'],
['دوس <b>OK</b> ثم احفظ التغييرات.','دوس OK وبعدها Save لتثبيت القاعدة في الجيوداتابيز.','ar-ok',{dlg:null}],
['الآن نرسم. من تبويب <b>Edit</b> دوس <b>Create</b>.','دلوقتي هنرسم قطعة أرض جديدة، وبنسمي الرسم Digitize. من تبويب Edit دوس Create.','e1',{tab:'Edit',rp:{t:'Create Features',rows:[['▾ Parcels',''],['⬠ Parcels (Polygon)','','cf-p',1],['〰 Roads (Line)','']]}}],
['اختار القالب <b>Parcels</b>، فيه أدوات الرسم <b>Polygon</b>.','في لوحة Create Features اختار قالب Parcels. القالب هو الإعدادات الجاهزة للطبقة. بعدين اختار أداة الرسم Polygon.','cf-p'],
['دوس على الخريطة نقطة نقطة للرؤوس، ودوبل كليك للإنهاء.','دوس بالماوس على رؤوس القطعة واحدة واحدة، وآخر نقطة دوبل كليك أو دوس Finish.','p4',{shp:[{p:'120,100 240,90 250,170 130,180',c:'#ffd740',sc:'#a77b00',id:'p4'}],rp:null}],
['افتح الجدول وشوف <b>Area_m2</b> اتحسبت لوحدها.','افتح الجدول وشوف حقل المساحة اتحسب لوحده من القاعدة. ده هو الفرق: مفيش حساب يدوي.','ly-parc',{tbl:{t:'Parcels',cols:['OBJECTID','Parcel_No','Owner','Land_Use','Area_m2'],rows:[['5','','','','438.2']],hl:[0]}}],
['اضغط <b>Save</b> في تبويب Edit.','اضغط Save في تبويب Edit لتثبيت الرسم. من غيره التعديلات تضيع.','e4',{tbl:null,saved:true}]
]);

mk({id:'l13',course:13,dname:'Lesson13',title:'الدرس 13: تصميم وإنتاج الخرائط Layout',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc')},
 desc:'<p>هنعمل Layout للطباعة: نحدد حجم الورقة، نضيف إطار الخريطة، العنوان، مقياس الرسم، سهم الشمال، والـ Legend، وبعدين نصدر PDF.</p>',
 tips:['اختار حجم الورقة قبل ما ترتب العناصر.','لازم تثبت مقياس الرسم Scale قبل الطباعة لو الخريطة للقياس.']},[
['الـ <b>Layout</b> هو صفحة الطباعة. من تبويب <b>Insert</b> دوس <b>New Layout</b>.','الـ Layout هو صفحة التصميم اللي بنجهز عليها الخريطة للطباعة. من تبويب Insert دوس New Layout، واختار حجم الورقة، مثلاً A4 Landscape.','i2',{tab:'Insert',cm:{x:290,y:90,items:[['lo-a4','A4  Landscape',1],['lo-a3','A3  Landscape'],['lo-p','A4  Portrait']]}}],
['اتفتحت صفحة فاضية. من <b>Insert</b> دوس <b>Map Frame</b> وارسم مستطيل.','اتفتحت صفحة فاضية. دلوقتي نضيف إطار الخريطة، Map Frame. من تبويب Insert، دوس Map Frame واختار الخريطة، وارسم مستطيل على الصفحة.','lo-a4',{cm:null,tab:'Insert',rib:[['Graphics And Text',[['gt1','Text'],['gt2','Rectangle']]],['Map Frames',[['mf','Map Frame','o'],['gt4','Chart Frame']]],['Map Surrounds',[['ms-nA','North Arrow'],['ms-sb','Scale Bar'],['ms-lg','Legend']]]]}],
['إطار الخريطة ظهر. فيه خريطتنا.','إطار الخريطة ظهر على الصفحة وفيه خريطتنا.','mf',{shp:[{p:'60,60 460,60 460,330 60,330',c:'#e6efe0',sc:'#333',id:'mf1'}]}],
['من <b>Map Surrounds</b> أضف <b>North Arrow</b>: سهم الشمال.','العناصر المحيطة بالخريطة بنسميها Map Surrounds. أول واحد North Arrow، وده سهم الشمال، بيبين اتجاه الخريطة.','ms-nA'],
['وأضف <b>Scale Bar</b>: مقياس الرسم.','بعدين Scale Bar، ودي شريط بيعرض مقياس الرسم، يعني كل طول على الخريطة بيساوي كام في الحقيقة.','ms-sb'],
['وأضف <b>Legend</b>: مفتاح الخريطة.','وبعدين Legend، وده مفتاح الخريطة، بيشرح معنى كل لون ورمز.','ms-lg'],
['أضف عنوان باستخدام <b>Text</b>.','أضف عنوان للخريطة باستخدام أداة Text، واكتب اسم المشروع.','gt1'],
['لتصدير الخريطة: تبويب <b>Share</b> ثم <b>Layout</b> وهتختار <b>PDF</b>.','لما تخلص، صدّر الخريطة. من تبويب Share دوس Layout، ده بيصدر الصفحة لملف. اختار الصيغة PDF، وحدد الـ Resolution، يعني الدقة، 300 DPI للطباعة.','tab-Share',{tab:'Share',rib:null,rp:{t:'Export Layout',rows:[['File Type','PDF','ex-t'],['Resolution','300 dpi','ex-r',1],['Name','Parcels_Map.pdf','ex-n']],btn:[['ex-ok','Export']]}}],
['دوس <b>Export</b> واحفظ المشروع.','دوس Export. هتلاقي الملف جاهز في الفولدر اللي اخترته. احفظ المشروع. الدرس الجاي: إنشاء وإدارة البيانات والجيوداتابيز.','ex-ok',{rp:null,saved:true}]
]);

mk({id:'l14',course:14,dname:'Lesson14',title:'الدرس 14: إنشاء وإدارة البيانات Data وGeodatabase',init:{lp:'catalog',lpx:CATB('c-db',[[2,'🗃 Course.gdb','f-gdb']])},
 desc:'<p>هنتعلم إزاي ننشئ Feature Dataset داخل الـ Geodatabase ونحدد له نظام الإحداثيات، ونفهم أنواع الجيوداتابيز.</p>',
 tips:['كل الطبقات داخل Feature Dataset لازم تكون بنفس نظام الإحداثيات.','File Geodatabase أنسب للاستخدام الفردي، وEnterprise Geodatabase للفرق الكبيرة.']},[
['أنواع الجيوداتابيز: <b>File</b> و<b>Mobile</b> و<b>Enterprise</b>.','الجيوداتابيز هي قاعدة بيانات جغرافية. فيه ثلاث أنواع: File Geodatabase، وده اللي بنستخدمه عادة لأنه ملف على الجهاز. وMobile Geodatabase، وده ملف صغير للموبايل. وEnterprise Geodatabase، وده على سيرفر بيشتغل عليه أكتر من مستخدم.','f-gdb'],
['هنعمل <b>Feature Dataset</b>. كليك يمين على <b>Course.gdb</b>.','الـ Feature Dataset هو فولدر ذكي جوه الجيوداتابيز، بنحط فيه الطبقات اللي مرتبطة ببعض وبنفس نظام الإحداثيات. كليك يمين على Course.gdb.','f-gdb',{cm:{x:140,y:160,items:[['cm-new','New ▸',1],['cm-imp','Import ▸'],['cm-prop','Properties']]}}],
['اختار <b>New</b> ثم <b>Feature Dataset</b>.','اختار New وبعدين Feature Dataset.','cm-new',{cm:{x:140,y:160,items:[['cm-fd','Feature Dataset',1],['cm-fc','Feature Class'],['cm-tbl','Table']]}}],
['اكتب الاسم <b>Cadastre</b>.','اكتب اسم الـ Dataset، هنا Cadastre، وده يعني الحصر العقاري.','cm-fd',{cm:null,rp:{t:'Create Feature Dataset',rows:[['Feature Dataset Name','Cadastre','fd-n',1],['Coordinate System','WGS_1984_UTM_Zone_36N','fd-cs']],btn:[['fd-run','Run']]}}],
['اختار <b>Coordinate System</b>: WGS 1984 UTM Zone 36N.','في خانة Coordinate System اختار نظام الإحداثيات. ده بيحدد لكل الطبقات اللي جواه، فاختاره بحرص.','fd-cs'],
['دوس <b>Run</b>.','دوس Run.','fd-run',{rp:null,lpx:CATB('c-db',[[2,'▾ 🗃 Course.gdb','f-gdb'],[3,'📁 Cadastre','fd-1',1]])}],
['الـ <b>Feature Dataset</b> ظهر جوه القاعدة. هنحط فيه الطبقات.','الـ Feature Dataset ظهر جوه القاعدة. أي طبقة هنعملها جواه هتاخد نفس النظام تلقائي.','fd-1'],
['احفظ المشروع. الدرس الجاي: إنشاء الطبقات وأنواع الحقول.','احفظ المشروع. الدرس الجاي هنعمل طبقة ونتعرف على أنواع الحقول.','qat-save',{saved:true}]
]);

mk({id:'l15',course:15,dname:'Lesson15',title:'الدرس 15: إنشاء الطبقات Feature Class وأنواع الحقول',init:{lp:'catalog',lpx:CATB('c-db',[[2,'▾ 🗃 Course.gdb','f-gdb'],[3,'📁 Cadastre','fd-1']])},
 desc:'<p>هننشئ طبقة مضلعات جديدة Feature Class جوه الـ Feature Dataset ونضيف لها حقول بأنواع مختلفة.</p>',
 tips:['اسم الحقل بالإنجليزي من غير مسافات.','نوع الحقل لازم يتحدد صح من الأول، تغييره بعدين صعب.']},[
['كليك يمين على <b>Cadastre</b> ثم <b>New</b> ثم <b>Feature Class</b>.','دلوقتي هننشئ طبقة جديدة. الطبقة اسمها رسمياً Feature Class. كليك يمين على Cadastre، واختار New، وبعدين Feature Class.','fd-1',{cm:{x:150,y:190,items:[['cm-fc','New ▸ Feature Class',1],['cm-imp','Import ▸']]}}],
['اكتب الاسم <b>Plots</b> والنوع <b>Polygon</b>.','اكتب اسم الطبقة Plots، واختار النوع Polygon، لأن قطع الأراضي مضلعات. أنواع الشكل هي Point نقطة، وLine خط، وPolygon مضلع.','cm-fc',{cm:null,rp:{t:'Create Feature Class',rows:[['Name','Plots','n1',1],['Geometry Type','Polygon','n2'],['Coordinate System','(from dataset)','n3']],btn:[['next','Next']]}}],
['في الصفحة التانية نضيف <b>Fields</b> وهي الحقول.','في الصفحة اللي بعدها بنضيف الحقول Fields. الحقل هو عمود في جدول البيانات بيخزن معلومة معينة.','next',{rp:{t:'Create Feature Class - Fields',rows:[['Field Name','Data Type','h'],['Plot_No','Long','f1'],['Owner','Text','f2'],['Survey_Date','Date','f3'],['Area_m2','Double','f4']],btn:[['finish','Finish']]}}],
['أنواع الحقول: <b>Text</b> نص، <b>Short</b> و<b>Long</b> أرقام صحيحة، <b>Float</b> و<b>Double</b> أرقام عشرية.','أنواع الحقول: Text للنص زي الاسم. Short وLong للأرقام الصحيحة، وLong أكبر. Float وDouble للأرقام العشرية، وDouble أدق. وDate للتاريخ.','f1'],
['<b>Date</b> نوع للتاريخ، و<b>Double</b> للمساحة.','نستخدم Date للتواريخ، وDouble للمساحة لأنها فيها كسور.','f4'],
['دوس <b>Finish</b>.','دوس Finish، وهتتعمل الطبقة جوه الـ Dataset.','finish',{rp:null,lpx:CATB('c-db',[[2,'▾ 🗃 Course.gdb','f-gdb'],[3,'▾ 📁 Cadastre','fd-1'],[4,'⬠ Plots','pl-1',1]])}],
['اضغط كليك يمين على Plots واختار <b>Add To Current Map</b>.','أضف الطبقة للخريطة بالكليك اليمين واختيار Add To Current Map.','pl-1',{cm:{x:160,y:220,items:[['cm-add','Add To Current Map',1],['cm-fields','Design ▸ Fields']]}}],
['لتعديل الحقول بعدين: <b>Design</b> ثم <b>Fields</b>.','ولو عايز تضيف حقل بعدين، كليك يمين على الطبقة، Design، Fields. بتفتح جدول الحقول تضيف منه وتحفظ.','cm-fields',{cm:null}],
['احفظ المشروع. الدرس الجاي: Subtype والرسم وإدخال البيانات.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l16',course:16,dname:'Lesson16',title:'الدرس 16: Subtype والرسم وإدخال البيانات',init:{lph:'Contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots')},
 desc:'<p>هنتعلم الـ Subtype لتصنيف عناصر الطبقة، ونرسم عناصر جديدة ونكتب بياناتها في جدول الخصائص.</p>',
 tips:['Subtype بيسهل تطبيق قواعد مختلفة على كل نوع.','الرسم لازم يتحفظ بـ Save من تبويب Edit.']},[
['الـ <b>Subtype</b> تصنيف داخل نفس الطبقة. كليك يمين على Plots ثم <b>Design</b> ثم <b>Subtypes</b>.','الـ Subtype هو تصنيف جوه نفس الطبقة. مثلاً قطع الأراضي منها سكني وتجاري وزراعي. بدل ما نعمل ثلاث طبقات نعمل طبقة واحدة بتلات أنواع. كليك يمين على Plots، Design، Subtypes.','ly-plots',{cm:{x:70,y:150,items:[['cm-st','Design ▸ Subtypes',1],['cm-fl','Design ▸ Fields']]}}],
['اختار الحقل اللي هيحدد النوع: <b>Land_Type</b> من نوع Short.','اختار الحقل اللي هيحدد التصنيف. لازم يكون رقم صحيح Short أو Long. هنختار Land_Type.','cm-st',{cm:null,tbl:{id:'sub',t:'Subtypes - Plots',cols:['Code','Description'],rows:[['1','Residential'],['2','Commercial'],['3','Agricultural']]}}],
['الكود <b>1</b> سكني و<b>2</b> تجاري و<b>3</b> زراعي.','كل نوع ليه كود رقم ووصف. الكود 1 يعني سكني، 2 تجاري، 3 زراعي.','sub'],
['من <b>Edit</b> دوس <b>Create</b> واختار نوع <b>Residential</b>.','دلوقتي نرسم. من تبويب Edit دوس Create. هتلاقي قوالب لكل نوع.','e1',{tbl:null,tab:'Edit',rp:{t:'Create Features',rows:[['⬠ Plots - Residential','','cf1',1],['⬠ Plots - Commercial','','cf2'],['⬠ Plots - Agricultural','','cf3']]}}],
['ارسم القطعة.','ارسم القطعة بنقط الرؤوس، وآخر نقطة دوبل كليك.','pp',{shp:[{p:'120,100 250,95 260,180 130,190',c:'#ef9a9a',sc:'#a33',id:'pp'}],rp:null}],
['افتح الجدول واكتب <b>Plot_No</b> و<b>Owner</b>.','افتح جدول الخصائص، واكتب رقم القطعة واسم المالك. الحقل Land_Type اتملى لوحده لأنك رسمت من قالب Residential.','ly-plots',{tbl:{t:'Plots',cols:['OBJECTID','Plot_No','Owner','Land_Type'],rows:[['1','2001','Hassan Mahmoud','Residential']],hl:[0]}}],
['اضغط <b>Save</b> من تبويب Edit.','اضغط Save من تبويب Edit لتثبيت الرسم. كده عملنا طبقة وصنفناها ورسمنا فيها.','e4',{tbl:null,saved:true}]
]);

mk({id:'l17',course:17,dname:'Lesson17',title:'الدرس 17: طرق إدخال البيانات وحساب الحقول Calculate Field',init:{lph:'Contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots'),tbl:{t:'Plots',cols:['OBJECTID','Plot_No','Owner','Area_m2','Perimeter'],rows:[['1','2001','Hassan','','' ],['2','2002','Mona','',''],['3','2003','Omar','','']]}},
 desc:'<p>هنتعلم نكتب بيانات في الجدول يدوياً، ونستخدم Calculate Field لحساب قيم حقل كامل مرة واحدة، وCalculate Geometry لحساب المساحة والمحيط.</p>',
 tips:['اتأكد إن الحقل اللي بتحسبه نوعه مناسب للنتيجة.','Calculate Geometry Attributes بتحسب المساحة من الشكل وبتستخدم نظام إحداثيات الطبقة.']},[
['أبسط طريقة: اكتب القيمة بإيدك. دوبل كليك على الخلية واكتب.','أبسط طريقة لإدخال البيانات إنك تكتب بإيدك في الجدول. دوس مرتين على الخلية، واكتب القيمة، واضغط Enter.','row-0',{}],
['للحقول الكتير استخدم <b>Calculate Field</b>. كليك يمين على اسم الحقل <b>Perimeter</b>.','لو عايز تملا حقل كامل بقيمة محسوبة، كليك يمين على اسم الحقل، واختار Calculate Field. الأداة دي بتحسب قيمة كل صفوف الحقل مرة واحدة.','col-Perimeter',{cm:{x:690,y:350,items:[['cm-cf','Calculate Field',1],['cm-cg','Calculate Geometry'],['cm-st','Statistics']]}}],
['اكتب التعبير. مثلاً <b>!Plot_No!</b> بين علامات التعجب في لغة Python.','هتفتح أداة Calculate Field. في Expression بنكتب تعبير. بلغة Python بنكتب اسم الحقل بين علامتي تعجب، مثلاً علامة تعجب Plot_No علامة تعجب.','cm-cf',{cm:null,rp:{t:'Calculate Field',rows:[['Input Table','Plots','cf-in'],['Field Name','Perimeter','cf-f'],['Expression Type','Python 3','cf-t'],['Expression','!Shape_Length!','cf-e',1]],btn:[['cf-run','OK']]}}],
['<b>Expression Type</b> بتحدد لغة التعبير: Python أو Arcade.','الـ Expression Type بتحدد لغة التعبير: Python أو Arcade. الاتنين بيشتغلوا، واحنا هنستخدم Python هنا.','cf-t'],
['دوس <b>OK</b>.','دوس OK، والأداة هتملا الحقل لكل الصفوف.','cf-run',{rp:null,tbl:{t:'Plots',cols:['OBJECTID','Plot_No','Owner','Area_m2','Perimeter'],rows:[['1','2001','Hassan','','82.4'],['2','2002','Mona','','95.1'],['3','2003','Omar','','77.8']]}}],
['للمساحة استخدم <b>Calculate Geometry</b> على حقل <b>Area_m2</b>.','للمساحة والمحيط الأفضل نستخدم Calculate Geometry. كليك يمين على حقل Area_m2 واختار Calculate Geometry.','col-Area_m2',{cm:{x:640,y:350,items:[['cm-cf','Calculate Field'],['cm-cg','Calculate Geometry',1]]}}],
['اختار <b>Property: Area</b> والوحدة <b>Square Meters</b>.','في Property اختار Area يعني المساحة، والوحدة Square Meters يعني متر مربع. وفي Coordinate System اختار نظام الطبقة أو UTM.','cm-cg',{cm:null,rp:{t:'Calculate Geometry',rows:[['Field','Area_m2','cg-f'],['Property','Area','cg-p',1],['Area Unit','Square Meters','cg-u'],['Coordinate System','Same as layer','cg-c']],btn:[['cg-run','OK']]}}],
['دوس <b>OK</b> وشوف المساحة اتحسبت.','دوس OK، وشوف المساحة اتحسبت لكل القطع.','cg-run',{rp:null,tbl:{t:'Plots',cols:['OBJECTID','Plot_No','Owner','Area_m2','Perimeter'],rows:[['1','2001','Hassan','420.5','82.4'],['2','2002','Mona','610.0','95.1'],['3','2003','Omar','385.2','77.8']]}}],
['احفظ المشروع. الدرس الجاي: تقسيم القطع Split والـ Snap والقياس.','احفظ المشروع. الدرس الجاي نتعلم نقسم قطعة أرض.','qat-save',{tbl:null,saved:true}]
]);

const P18=n=>n==1?[{p:'100,100 360,95 370,260 110,270',c:'#ffe082',sc:'#a77b00',id:'q1'}]:[{p:'100,100 230,98 240,265 110,270',c:'#ffe082',sc:'#a77b00',id:'q1'},{p:'230,98 360,95 370,260 240,265',c:'#a5d6a7',sc:'#2e7d32',id:'q2'}];
mk({id:'l18',course:18,dname:'Lesson18',title:'الدرس 18: أداة Split لتقسيم المضلعات والـ Snap والقياس',init:{lph:'Contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots'),shp:P18(1)},
 desc:'<p>هنقسم قطعة أرض لقطعتين بأداة Split، ونشغل الـ Snapping عشان الرسم يتثبت على النقط، ونقيس المسافة والمساحة بأداة Measure.</p>',
 tips:['شغل Snapping قبل الرسم عشان الحدود تتلاصق من غير فجوات.','Split بيقسم العنصر ويحافظ على بياناته في الجزأين.']},[
['الـ <b>Snapping</b> بيخلي الماوس يتثبت على نقطة أو خط موجود. من تبويب <b>Edit</b> فعّله.','الـ Snapping معناها التثبيت. بيخلي النقطة اللي بترسمها تلزق على نقطة أو خط موجود، فمفيش فجوات بين الحدود. من تبويب Edit، دوس على زرار Snapping وفعّله.','e1',{tab:'Edit',rib:[['Snapping',[['sn','Snapping','o'],['sn2','Snapping Toolbar']]],['Features',[['e1','Create'],['e2','Modify'],['e3','Delete']]],['Manage Edits',[['e4','Save'],['e5','Discard']]]]}],
['فعّل <b>Vertex</b> و<b>Edge</b> و<b>End</b>.','فعّل التثبيت على Vertex، يعني رأس الشكل. وEdge، يعني الحرف. وEnd، يعني نهاية الخط.','sn',{rp:{t:'Snapping',rows:[['☑ Vertex','','sn-v'],['☑ Edge','','sn-e'],['☑ End','','sn-n'],['Tolerance','10 pixels','sn-t']]}}],
['لتقسيم قطعة: من <b>Edit</b> اختار القطعة ثم <b>Split</b>.','دلوقتي نقسم القطعة. الأول نحددها بأداة Select، وبعدين من تبويب Edit، مجموعة Tools، دوس Split.','e2',{rp:null,rib:[['Tools',[['e2','Modify'],['spl','Split','o'],['mrg','Merge']]],['Manage Edits',[['e4','Save']]]],shp:[{p:'100,100 360,95 370,260 110,270',c:'#00e5ff',sc:'#006064',id:'q1'}],stat:'Selected Features: 1'}],
['ارسم خط التقسيم من فوق لتحت وسط القطعة.','اسحب خط التقسيم بالماوس من حرف القطعة لحرفها التاني. القطعة هتنقسم عند الخط.','spl',{shp:P18(2),stat:'Selected Features: 2'}],
['بقى عندنا قطعتين. كل واحدة بنفس بيانات الأصل.','دلوقتي عندنا قطعتين. كل واحدة ورثت بيانات الأصلية، فبعدين نصحح المساحة والرقم.','q2'],
['لقياس مسافة: تبويب <b>Map</b> ثم <b>Measure</b>.','لقياس مسافة أو مساحة على الخريطة، من تبويب Map دوس Measure.','x17',{tab:'Map',rib:null,rp:null}],
['اختار <b>Distance</b> واضغط على نقطتين.','اختار Distance، ودوس على نقطة البداية وبعدين النهاية. هتشوف المسافة بالمتر في نافذة الأداة.','x17',{rp:{t:'Measure',rows:[['Measurement type','Distance','ms-t'],['Segment','112.4 m','ms-s'],['Total','112.4 m','ms-tot',1]]}}],
['احفظ التعديلات. الدرس الجاي: Merge وتعديل العناصر والـ Center Line.','احفظ التعديلات من Edit > Save.','qat-save',{rp:null,saved:true}]
]);

mk({id:'l19',course:19,dname:'Lesson19',title:'الدرس 19: Merge وتعديل العناصر والخط المركزي Center Line',init:{lph:'Contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots'),tab:'Edit'},
 desc:'<p>هندمج قطعتين في قطعة، نعدل رؤوس الشكل بـ Edit Vertices، ونرسم الخط المركزي لطريق.</p>',
 tips:['Merge بيدمج العناصر المحددة فقط.','Edit Vertices بيفتح شريط أدوات الرؤوس.']},[
['<b>Merge</b> بتدمج عنصرين في عنصر واحد. حدد القطعتين.','الـ Merge معناها دمج. بتحول عنصرين لعنصر واحد. حدد القطعتين اللي عايز تدمجهم بأداة Select.','mrg',{rib:[['Tools',[['e2','Modify'],['spl','Split'],['mrg','Merge','o'],['ev','Edit Vertices']]],['Manage Edits',[['e4','Save']]]],stat:'Selected Features: 2'}],
['دوس <b>Merge</b> واختار العنصر اللي هتاخد بياناته.','دوس Merge. هتسألك أي عنصر هتاخد بياناته للنتيجة. اختار واحد.','mrg',{rp:{t:'Merge',rows:[['Plot_No 2001','','m1',1],['Plot_No 2002','','m2']],btn:[['m-ok','Merge']]}}],
['دوس <b>Merge</b>. بقت قطعة واحدة.','دوس Merge، والقطعتين بقوا قطعة واحدة.','m-ok',{rp:null,stat:'Selected Features: 1'}],
['لتعديل رؤوس الشكل: <b>Edit Vertices</b>.','لو عايز تعدل شكل القطعة، استخدم Edit Vertices. بتظهر نقط الرؤوس وتقدر تسحبها.','ev'],
['اسحب الرأس للمكان الصح، وبعدين دوس <b>Finish</b>.','اسحب الرأس اللي عايز تحركه للمكان الصح، وبعدين دوس Finish.','ev'],
['الخط المركزي: ارسم خط في منتصف الطريق بين الحافتين.','الخط المركزي Center Line هو الخط اللي بيمشي في نص الطريق. بنرسمه كخط عادي بأداة الرسم Line، ونفعل Snapping عشان يلزق في الرؤوس.','e1',{rp:{t:'Create Features',rows:[['〰 Roads_Center (Line)','','cl',1]]}}],
['احفظ. الدرس الجاي: النقط والقوالب الجديدة.','احفظ بـ Save.','qat-save',{rp:null,saved:true}]
]);

mk({id:'l20',course:20,dname:'Lesson20',title:'الدرس 20: النقط Points والقوالب الجديدة New Template',init:{lph:'Contents',lpx:CONT([['ly-pts','📍 Poles'],['ly-top','World Topographic Map']],'ly-pts'),tab:'Edit'},
 desc:'<p>هنرسم نقط (أعمدة إنارة مثلاً)، ونعمل Template جديد بقيم افتراضية عشان نسرّع الإدخال.</p>',
 tips:['القالب Template بيخزن القيم الافتراضية للحقول وأداة الرسم.','لو عايز تنشئ قوالب لكل Subtype افتح Create Features > Manage Templates.']},[
['من <b>Edit</b> دوس <b>Create</b>.','هنرسم نقط. من تبويب Edit دوس Create.','e1',{rp:{t:'Create Features',rows:[['📍 Poles','','pt',1]]}}],
['اختار القالب <b>Poles</b> وأداة <b>Point</b>.','اختار قالب Poles وأداة Point، وبعدين دوس على الخريطة في أماكن الأعمدة.','pt',{shp:[{p:'150,180 160,180 160,190 150,190',c:'#ffd740',sc:'#a77b00',id:'pp1'},{p:'260,150 270,150 270,160 260,160',c:'#ffd740',sc:'#a77b00',id:'pp2'}]}],
['لعمل قالب جديد: <b>Manage Templates</b>.','لو عايز قالب بقيم جاهزة، زي نوع العمود وحالته، افتح Manage Templates من لوحة Create Features.','pt',{rp:{t:'Manage Templates',rows:[['Poles','','mt1',1],['Create Templates','','mt2']],btn:[['mt-new','New Template']]}}],
['دوس <b>New Template</b>.','دوس New Template.','mt-new',{rp:{t:'Template Properties',rows:[['Name','Pole_LED','tp-n',1],['Type (default)','LED','tp-t'],['Status (default)','Active','tp-s']],btn:[['tp-ok','Finish']]}}],
['اكتب الاسم والقيم الافتراضية، وبعدين <b>Finish</b>.','اكتب اسم القالب، وحدد القيم الافتراضية اللي هتتملى لوحدها لما ترسم بيه. دوس Finish.','tp-ok',{rp:{t:'Create Features',rows:[['📍 Poles','','pt'],['📍 Pole_LED','','pt2',1]]}}],
['ارسم بالقالب الجديد: القيم هتتملى لوحدها.','لما ترسم بالقالب الجديد، الحقول بتتملى بالقيم اللي حددتها لوحدها.','pt2'],
['احفظ. الدرس الجاي: Subtype وDomains.','احفظ بـ Save.','e4',{saved:true}]
]);

mk({id:'l21',course:21,dname:'Lesson21',title:'الدرس 21: إنشاء Subtype وقوائم القيم Domains',init:{lph:'Contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots')},
 desc:'<p>هننشئ Domain، وهي قايمة قيم مسموحة لحقل معين، ونربطها بحقل في الطبقة عشان نمنع الأخطاء في إدخال البيانات.</p>',
 tips:['Coded Value Domain للقوايم، Range Domain لنطاق أرقام.','الـ Domain بتتخزن في الجيوداتابيز وتتطبق على أي طبقة جواها.']},[
['الـ <b>Domain</b> هي قايمة قيم مسموحة للحقل. كليك يمين على <b>Course.gdb</b> ثم <b>Domains</b>.','الـ Domain معناها نطاق القيم المسموحة. بنستخدمها عشان الموظف يختار من قايمة بدل ما يكتب، فنمنع الأخطاء الإملائية. كليك يمين على Course.gdb وافتح Domains.','f-gdb',{lpx:CATB('c-db',[[2,'▾ 🗃 Course.gdb','f-gdb',1]]),cm:{x:140,y:240,items:[['cm-dm','Domains',1],['cm-prop','Properties']]}}],
['اكتب اسم الـ Domain <b>LandUse</b> والوصف.','اكتب اسم الـ Domain، LandUse، ووصف مختصر.','cm-dm',{cm:null,tbl:{id:'dm',t:'Domains - Course.gdb',cols:['Domain Name','Description','Field Type','Domain Type'],rows:[['LandUse','Land use types','Short','Coded Value']]}}],
['<b>Field Type</b> نوع الحقل، و<b>Domain Type</b> نوعها: <b>Coded Value</b> قايمة، <b>Range</b> نطاق.','Field Type هو نوع الحقل اللي هتتطبق عليه. وDomain Type هو نوع الـ Domain. Coded Value يعني قايمة قيم فيها كود ووصف. وRange يعني نطاق أرقام من كذا لكذا.','dm'],
['افتح الـ Domain وأضف: <b>1 = Residential</b> و<b>2 = Commercial</b> و<b>3 = Agricultural</b>.','افتح الـ Domain وضيف القيم. الكود هو اللي بيتخزن في الجدول، والوصف هو اللي بيظهر للمستخدم.','dm',{tbl:{id:'dm2',t:'LandUse Domain Values',cols:['Code','Description'],rows:[['1','Residential'],['2','Commercial'],['3','Agricultural']]}}],
['احفظ الـ Domain بزرار <b>Save</b>.','احفظ الـ Domain.','dm2',{tbl:null}],
['اربط الـ Domain بحقل: <b>Design</b> ثم <b>Fields</b> على الطبقة.','دلوقتي نربطها بالحقل. كليك يمين على الطبقة، Design، Fields. هتفتح قايمة الحقول.','ly-plots',{lp:'contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots'),cm:{x:70,y:150,items:[['cm-fl','Design ▸ Fields',1]]}}],
['في الحقل <b>Land_Type</b> اختار الـ Domain <b>LandUse</b>.','في عمود Domain قدام الحقل Land_Type، اختار LandUse. وبعدها دوس Save.','cm-fl',{cm:null,tbl:{id:'ft',t:'Fields - Plots',cols:['Field Name','Data Type','Domain'],rows:[['Plot_No','Long',''],['Owner','Text',''],['Land_Type','Short','LandUse']],hl:[2]}}],
['دلوقتي لما تكتب في Land_Type هتختار من قايمة.','دلوقتي لما تيجي تملا الحقل في الجدول هتلاقي قايمة منسدلة بالقيم المسموحة بس.','ft',{tbl:null}],
['احفظ المشروع. الدرس الجاي: Georeference للخريطة الورقية.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l22',course:22,dname:'Lesson22',title:'الدرس 22: Georeference لخريطة ورقية',init:{lph:'Contents',lpx:CONT([['ly-scan','🖼 Scanned_Map.jpg'],['ly-top','World Topographic Map']],'ly-scan')},
 desc:'<p>هناخد خريطة ورقية ممسوحة ضوئياً وندّيها إحداثيات حقيقية بالـ Georeferencing، عن طريق Control Points.</p>',
 tips:['اختار نقط تحكم موزعة على الصورة كلها مش في ركن واحد.','كل ما زادت النقط وزاد توزيعها الدقة بتبقى أحسن، وبتراجع الـ RMS Error.']},[
['الـ <b>Georeferencing</b> إننا نربط صورة بمكانها الحقيقي. اختار الصورة وتبويب <b>Imagery</b>.','الـ Georeferencing معناها ندي الصورة إحداثيات حقيقية. الصورة الممسوحة ضوئياً من غير إحداثيات مجرد صورة. اختار الصورة في Contents، ومن تبويب Imagery دوس Georeference.','ly-scan',{tab:'Imagery',rib:[['Georeference',[['geo','Georeference','o']]],['Adjust',[['gx1','Fit To Display'],['gx2','Rotate']]]]}],
['دوس <b>Georeference</b>. هيفتح تبويب جديد بأدواته.','دوس Georeference، وهيظهر تبويب جديد فيه أدوات الربط.','geo',{rib:[['Prepare',[['gx1','Fit To Display'],['gx2','Move'],['gx3','Scale'],['gx4','Rotate']]],['Adjust',[['cp','Add Control Points','o'],['tm','Transformation']]],['Save',[['gsv','Save As New'],['gsm','Save']]]]}],
['<b>Fit To Display</b> بتخلي الصورة تتحط في الشاشة.','دوس Fit To Display. بتحط الصورة في الشاشة الحالية كبداية.','gx1'],
['<b>Add Control Points</b>: نقط التحكم. دوس على نقطة على الصورة ثم النقطة المقابلة على الخريطة الحقيقية.','النقط دي هي أساس الربط. نقطة التحكم هي نقطة تعرف مكانها الحقيقي، زي تقاطع شارعين. دوس على Add Control Points، وبعدين دوس على النقطة على الصورة، وبعدها على مكانها الحقيقي على الخريطة الأساسية.','cp',{shp:[{p:'90,120 98,120 98,128 90,128',c:'#e53935',sc:'#fff',id:'cp1'},{p:'420,300 428,300 428,308 420,308',c:'#e53935',sc:'#fff',id:'cp2'}]}],
['اعمل أربع نقط على الأقل في أركان الصورة.','اعمل أربع نقط على الأقل، موزعة على أركان الصورة.','cp2'],
['<b>Transformation</b> نوع التحويل: Polynomial 1st Order لو الصورة معتدلة.','الـ Transformation هو طريقة ضبط الصورة على النقط. Polynomial 1st Order، أو Affine، مناسب لمعظم الخرايط الورقية المعتدلة.','tm',{rp:{t:'Transformation',rows:[['Transformation','1st Order Polynomial (Affine)','tm1',1],['Residual error','1.8 m','tm2']]}}],
['راجع <b>RMS Error</b>، وهو متوسط الخطأ. كل ما قل كان أحسن.','الـ RMS Error هو متوسط الخطأ في النقط. لازم يكون صغير بالنسبة لمقياس الرسم. لو كبير، امسح نقطة وغلطها.','tm2'],
['دوس <b>Save As New</b> لحفظ الصورة بإحداثياتها.','دوس Save As New لتحفظ نسخة من الصورة بإحداثياتها الجديدة. كده الصورة بقت جاهزة نرسم عليها.','gsv',{rp:null,saved:true}]
]);

mk({id:'l23',course:23,dname:'Lesson23',title:'الدرس 23: تحويل ملفات AutoCAD إلى ArcGIS Pro',init:{lp:'catalog',lpx:CATB('c-fo',[[2,'▾ 📂 GIS_Course','c-gc'],[3,'📐 Survey.dwg','f-dwg'],[3,'🔷 Roads.shp','f-roads']])},
 desc:'<p>هنضيف ملف DWG للمشروع ونشوف طبقاته (Point وPolyline وPolygon وAnnotation)، ونحوله لطبقات Geodatabase.</p>',
 tips:['ملف DWG ممكن يحتاج تعريف نظام إحداثيات يدوي.','Annotation بيتحول لنصوص، ولازم تراجعه بعد التحويل.']},[
['ملف الـ <b>DWG</b> ملف AutoCAD. افتح <b>Survey.dwg</b> في Catalog.','ملف DWG هو ملف رسم AutoCAD. مش بيشتغل في GIS مباشرة كطبقات عادية. افتح الملف في Catalog وهتلاقي جواه Annotation وPoint وPolygon وPolyline.','f-dwg',{lpx:CATB('c-fo',[[2,'▾ 📂 GIS_Course','c-gc'],[3,'▾ 📐 Survey.dwg','f-dwg',1],[4,'📝 Annotation','d1'],[4,'📍 Point','d2'],[4,'⬠ Polygon','d3'],[4,'〰 Polyline','d4'],[3,'🔷 Roads.shp','f-roads']])}],
['اضغط <b>Polyline</b> واختار <b>Add To Current Map</b>.','كليك يمين على Polyline واختار Add To Current Map، عشان نضيف الخطوط للخريطة.','d4',{cm:{x:180,y:300,items:[['cm-add','Add To Current Map',1],['cm-prop','Properties']]}}],
['الطبقة ظهرت. لتحويلها لـ Geodatabase: كليك يمين، <b>Data</b> ثم <b>Export Features</b>.','الطبقة اتضافت لكنها لسه جوه ملف CAD. عشان نحولها لطبقة عادية، كليك يمين عليها، Data، وبعدين Export Features.','cm-add',{cm:null,lp:'contents',lpx:CONT([['ly-pl','〰 Survey.dwg Polyline'],['ly-top','World Topographic Map']],'ly-pl')}],
['اختار <b>Output Feature Class</b> داخل <b>Course.gdb</b>.','في Output Feature Class اختار مكان الحفظ جوه Course.gdb، وسمّيها Survey_Lines.','ly-pl',{rp:{t:'Export Features',rows:[['Input Features','Survey.dwg Polyline','ex1'],['Output Feature Class','Course.gdb\\Survey_Lines','ex2',1]],btn:[['ex-run','Run']]}}],
['دوس <b>Run</b>.','دوس Run، وده بيحول طبقة CAD لطبقة جيوداتابيز.','ex-run',{rp:null,lpx:CONT([['ly-sl','〰 Survey_Lines'],['ly-pl','〰 Survey.dwg Polyline'],['ly-top','World Topographic Map']],'ly-sl')}],
['لو ملف CAD من غير نظام إحداثيات استخدم <b>Define Projection</b>.','لو ملف الـ CAD جاي من غير نظام إحداثيات، استخدم Define Projection عشان تعرف النظام الصح.','ly-sl'],
['احفظ المشروع. الدرس الجاي: Join وRelate وSpatial Join.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l24',course:24,dname:'Lesson24',title:'الدرس 24: Join وRelate وSpatial Join',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-own','📊 Owners (table)'],['ly-top','World Topographic Map']],'ly-parc')},
 desc:'<p>هنربط جدول ملاك بطبقة القطع بـ Join، ونفهم Relate، ونعمل Spatial Join بين طبقتين بحسب الموقع.</p>',
 tips:['لازم الحقلين اللي هتربط بيهم يكونوا من نفس النوع.','Join بيعمل نسخة دايمة لو صدّرت الطبقة، Relate مجرد علاقة.']},[
['الـ <b>Join</b> بيربط جدول بجدول بحقل مشترك. كليك يمين على <b>Parcels</b> ثم <b>Joins and Relates</b>.','الـ Join معناه ربط جدولين بحقل مشترك بينهم، زي رقم القطعة. فنجيب بيانات المالك من جدول Excel ونحطها جنب القطع. كليك يمين على Parcels، Joins and Relates، Add Join.','ly-parc',{cm:{x:70,y:150,items:[['cm-jr','Joins and Relates ▸ Add Join',1],['cm-prop','Properties']]}}],
['<b>Input Join Field</b> هو الحقل في طبقتنا، و<b>Join Table</b> الجدول، و<b>Join Table Field</b> الحقل المقابل.','في Input Join Field اختار Parcel_No من طبقة القطع. في Join Table اختار جدول Owners. وفي Join Table Field اختار الحقل المقابل Parcel_No.','cm-jr',{cm:null,rp:{t:'Add Join',rows:[['Input Table','Parcels','j1'],['Input Join Field','Parcel_No','j2',1],['Join Table','Owners','j3'],['Join Table Field','Parcel_No','j4']],btn:[['j-run','OK']]}}],
['دوس <b>OK</b>. الحقول اتضافت للجدول.','دوس OK، وافتح جدول الطبقة وشوف حقول الملاك اتضافت.','j-run',{rp:null,tbl:{t:'Parcels (joined)',cols:['Parcel_No','Area_m2','Owners.Owner','Owners.Phone'],rows:[['1021','420.5','Ahmed Ali','010…'],['1022','610.0','Mona Said','011…']]}}],
['<b>Relate</b> علاقة بدون دمج. بتبقى للعلاقات واحد لمتعدد.','الـ Relate علاقة بين جدولين من غير ما نضم الحقول للجدول. مناسب لما القطعة الواحدة ليها مالكين كتير، علاقة واحد لمتعدد، One to Many.','j-run',{tbl:null}],
['<b>Spatial Join</b> بيربط حسب الموقع. من <b>Analysis</b> افتح <b>Tools</b> وابحث عن Spatial Join.','الـ Spatial Join بيربط بيانات طبقتين حسب موقعهم، مش حقل مشترك. مثلاً نعرف كل قطعة واقعة في أنهي حي. من تبويب Analysis دوس Tools وابحث عن Spatial Join.','tab-Analysis',{tab:'Analysis',rp:{t:'Spatial Join',rows:[['Target Features','Parcels','sj1'],['Join Features','Districts','sj2'],['Output Feature Class','Parcels_District','sj3'],['Match Option','Intersect','sj4',1]],btn:[['sj-run','Run']]}}],
['<b>Match Option</b> بتحدد العلاقة الموقعية: Intersect أو Within.','الـ Match Option بتحدد نوع العلاقة: Intersect بيتقاطع، Within جوه. دوس Run.','sj-run',{rp:null,lpx:CONT([['ly-pd','⬠ Parcels_District'],['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-pd')}],
['احفظ المشروع. الدرس الجاي: Auto Attribute Rules.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l25',course:25,dname:'Lesson25',title:'الدرس 25: قواعد الخصائص التلقائية Auto Attribute Rules',init:{lph:'Contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots')},
 desc:'<p>هنعمل قواعد بتتنفذ لوحدها: ترقيم تلقائي للقطع، وحساب المساحة، ومنع إدخال مساحة سالبة.</p>',
 tips:['Sequence بتتعمل جوه الجيوداتابيز وبتستخدم NextSequenceValue في Arcade.','Constraint بتوقف الحفظ لو الشرط اتخالف.']},[
['هنعمل ترقيم تلقائي. الأول نعمل <b>Database Sequence</b>. كليك يمين على <b>Course.gdb</b>.','الترقيم التلقائي محتاج عداد جوه الجيوداتابيز، اسمه Database Sequence. الـ Sequence هو عداد بيزيد واحد كل مرة نطلب منه رقم. من Catalog كليك يمين على Course.gdb واختار Administration، Create Database Sequence.','f-gdb',{lp:'catalog',lpx:CATB('c-db',[[2,'▾ 🗃 Course.gdb','f-gdb',1]]),rp:{t:'Create Database Sequence',rows:[['Input Workspace','Course.gdb','sq1'],['Sequence Name','PlotSeq','sq2',1],['Start ID','1','sq3'],['Increment','1','sq4']],btn:[['sq-run','Run']]}}],
['الاسم <b>PlotSeq</b> والبداية 1 والزيادة 1. دوس <b>Run</b>.','سمّي العداد PlotSeq. يبدأ من 1، ويزيد 1 كل مرة. دوس Run.','sq-run',{rp:null}],
['دلوقتي نعمل <b>Attribute Rule</b> على الطبقة. كليك يمين على Plots ثم <b>Design</b> ثم <b>Attribute Rules</b>.','دلوقتي نعمل القاعدة اللي بتستخدم العداد. كليك يمين على الطبقة، Design، Attribute Rules.','ly-plots',{lp:'contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots'),cm:{x:70,y:150,items:[['cm-ar','Design ▸ Attribute Rules',1]]}}],
['النوع <b>Calculation</b> والحقل <b>Plot_No</b> والمحفز <b>Insert</b>.','اختار النوع Calculation، والحقل Plot_No، والمحفز Insert، يعني تتنفذ لما نضيف عنصر جديد.','cm-ar',{cm:null,dlg:{t:'Add Attribute Rule',w:620,rows:[['Name','AutoPlotNo','a1',1],['Type','Calculation','a2'],['Field','Plot_No','a3'],['Triggers','☑ Insert','a4'],['Script','NextSequenceValue("PlotSeq")','a5']],btns:[['a-ok','OK',1],['a-c','Cancel']]}}],
['الـ <b>Script</b>: <b>NextSequenceValue("PlotSeq")</b> يجيب الرقم التالي.','في Script بنكتب بالـ Arcade أمر NextSequenceValue ومعاه اسم العداد. معناه هات الرقم التالي من العداد.','a5'],
['دوس <b>OK</b>. بعد كده كل قطعة جديدة هتاخد رقم لوحدها.','دوس OK. من دلوقتي أي قطعة ترسمها هتاخد رقم تلقائي بدون ما تكتبه.','a-ok',{dlg:null}],
['قاعدة تانية من نوع <b>Constraint</b> لمنع مساحة سالبة.','القاعدة التانية من نوع Constraint، يعني قيد. بتمنع الحفظ لو الشرط اتخالف. مثلاً نمنع مساحة أقل من أو تساوي صفر. الـ Script بيرجع True لو القيمة صح، وFalse لو غلط.','a-ok',{dlg:{t:'Add Attribute Rule',w:620,rows:[['Name','AreaPositive','b1',1],['Type','Constraint','b2'],['Triggers','☑ Insert  ☑ Update','b3'],['Script','$feature.Area_m2 > 0','b4']],btns:[['b-ok','OK',1],['b-c','Cancel']]}}],
['احفظ المشروع. الدرس الجاي: تتبع التعديلات Editor Tracking.','احفظ المشروع.','qat-save',{dlg:null,saved:true}]
]);

mk({id:'l26',course:26,dname:'Lesson26',title:'الدرس 26: تفعيل تتبع التعديلات Editor Tracking',init:{lph:'Contents',lpx:CONT([['ly-plots','⬠ Plots'],['ly-top','World Topographic Map']],'ly-plots')},
 desc:'<p>هنفعّل Editor Tracking عشان البرنامج يسجل مين عدّل كل عنصر ومتى.</p>',
 tips:['التتبع بيتفعل على الطبقة ويضيف 4 حقول.','الوقت بيتسجل بـ UTC.']},[
['<b>Editor Tracking</b> بيسجل مين عدّل وإمتى. كليك يمين على الطبقة ثم <b>Manage</b> ثم <b>Enable Editor Tracking</b>.','الـ Editor Tracking معناها تتبع المحرر. بيسجل اسم المستخدم ووقت الإنشاء وآخر تعديل لكل عنصر، وده مهم لما أكتر من حد يشتغل. كليك يمين على الطبقة، Data Design، وبعدين Enable Editor Tracking.','ly-plots',{cm:{x:70,y:150,items:[['cm-et','Data Design ▸ Enable Editor Tracking',1]]}}],
['هيتحط 4 حقول: <b>Created User</b> و<b>Created Date</b> و<b>Last Edited User</b> و<b>Last Edited Date</b>.','الأداة بتضيف أربع حقول: مين أنشأ، ووقت الإنشاء، ومين عدّل آخر مرة، ووقت آخر تعديل.','cm-et',{cm:null,rp:{t:'Enable Editor Tracking',rows:[['Input Dataset','Plots','et1'],['Creator Field','created_user','et2'],['Creation Date Field','created_date','et3'],['Last Editor Field','last_edited_user','et4'],['Last Edit Date Field','last_edited_date','et5'],['Record dates in UTC','☑','et6',1]],btn:[['et-run','Run']]}}],
['خلي <b>Record dates in UTC</b> مفعلة. UTC هو التوقيت العالمي.','خلي Record dates in UTC مفعلة. معناها التواريخ تتسجل بالتوقيت العالمي، وده بيمنع الخلط لو الفريق في أماكن مختلفة.','et6'],
['دوس <b>Run</b>.','دوس Run.','et-run',{rp:null,tbl:{t:'Plots',cols:['Plot_No','created_user','created_date','last_edited_user','last_edited_date'],rows:[['1','islam','03/12/2026 12:40','islam','03/12/2026 12:40']]}}],
['أي تعديل جديد هيتسجل فيهم. احفظ المشروع.','كل عنصر جديد أو معدّل هيتسجل فيه اسمك ووقت التعديل. احفظ المشروع. الدرس الجاي: مقدمة تحليل البيانات.','qat-save',{tbl:null,saved:true}]
]);

mk({id:'l27',course:27,dname:'Lesson27',title:'الدرس 27: مقدمة في تحليل البيانات الجغرافية Geodata Analysis',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-road','〰 Roads'],['ly-top','World Topographic Map']],'ly-parc')},
 desc:'<p>مقدمة عن تحليل البيانات: نفتح Geoprocessing، نبحث عن أداة، نشغلها، ونقرأ نتيجتها من History.</p>',
 tips:['أي أداة بتشتغل بتتسجل في History.','لو الأداة فشلت اقرأ الرسالة الحمراء في Details.']},[
['التحليل في ArcGIS Pro بيتم بأدوات <b>Geoprocessing Tools</b>. من <b>Analysis</b> دوس <b>Tools</b>.','التحليل في البرنامج بيتم بأدوات اسمها Geoprocessing Tools، يعني أدوات معالجة البيانات. كل أداة بتاخد بيانات إدخال وبتطلع نتيجة. من تبويب Analysis دوس Tools.','tools',{tab:'Analysis',gp:true}],
['اكتب اسم الأداة في خانة <b>Find Tools</b>.','اكتب اسم الأداة في خانة Find Tools. مثلاً Buffer.','x4',{rp:{t:'Geoprocessing',rows:[['🔍 Find Tools','Buffer','gp1',1],['Buffer (Analysis Tools)','','gp2']]}}],
['افتح الأداة. دايماً <b>Input</b> مدخلات و<b>Output</b> مخرجات.','افتح الأداة. أي أداة فيها قسم Input للمدخلات وقسم Output للنتيجة. إحنا بنعدّ بيانات داخلة وبياناتنا بتطلع منها.','gp2',{rp:{t:'Buffer',rows:[['Input Features','Roads','bf1'],['Output Feature Class','Roads_Buffer','bf2'],['Distance','25 Meters','bf3',1]],btn:[['bf-run','Run']]}}],
['دوس <b>Run</b> وتابع شريط التقدم.','دوس Run. هتلاقي شريط تقدم، ولما تخلص بتظهر رسالة Succeeded.','bf-run',{rp:{t:'Buffer',rows:[['✔ Completed','Succeeded','msg',1]]},lpx:CONT([['ly-bf','⬠ Roads_Buffer'],['ly-parc','⬠ Parcels'],['ly-road','〰 Roads'],['ly-top','World Topographic Map']],'ly-bf')}],
['<b>History</b> بتسجل كل أداة اشتغلت. افتحها من تبويب Analysis.','الـ History بتسجل كل أداة شغلتها بقيمها، تقدر ترجع لها وتشغلها تاني. هتلاقيها في تبويب Analysis.','tab-Analysis'],
['احفظ المشروع. الدرس الجاي: تصدير العناصر والـ Heat map.','احفظ المشروع.','qat-save',{rp:null,saved:true}]
]);

mk({id:'l28',course:28,dname:'Lesson28',title:'الدرس 28: تصدير العناصر Export Features وخريطة الحرارة Heat Map',init:{lph:'Contents',lpx:CONT([['ly-pts','📍 Incidents'],['ly-top','World Topographic Map']],'ly-pts')},
 desc:'<p>هنصدر عناصر محددة لطبقة جديدة، ونعمل Heat Map نعرض بيها تركيز النقط.</p>',
 tips:['Heat Map عرض سريع للكثافة بدون إنشاء بيانات.','لو عايز ناتج بيانات حقيقي استخدم Kernel Density.']},[
['حدد العناصر الأول بأي طريقة، ثم كليك يمين على الطبقة، <b>Data</b> ثم <b>Export Features</b>.','لو عايز تحفظ جزء من الطبقة كطبقة جديدة، حدد العناصر الأول. بعدين كليك يمين على الطبقة، Data، Export Features.','ly-pts',{stat:'Selected Features: 12',cm:{x:70,y:150,items:[['cm-ef','Data ▸ Export Features',1]]}}],
['حدد الاسم والمكان: <b>Selected_Incidents</b>.','سمّي الناتج واختار مكانه جوه الجيوداتابيز. الأداة بتصدر العناصر المحددة بس لو في تحديد.','cm-ef',{cm:null,rp:{t:'Export Features',rows:[['Input Features','Incidents','ef1'],['Output Feature Class','Selected_Incidents','ef2',1]],btn:[['ef-run','Run']]}}],
['دوس <b>Run</b>.','دوس Run.','ef-run',{rp:null}],
['الـ <b>Heat Map</b> عرض بيبين تركز النقط. كليك يمين على الطبقة ثم <b>Symbology</b>.','الـ Heat Map أو خريطة الحرارة هي طريقة عرض بتلون المناطق الكتير فيها نقط بلون ساخن، والقليلة بلون بارد. كليك يمين على طبقة النقط، Symbology.','ly-pts',{cm:{x:70,y:150,items:[['cm-sy','Symbology',1]]}}],
['من <b>Primary symbology</b> اختار <b>Heat Map</b>.','من Primary symbology اختار Heat Map.','cm-sy',{cm:null,rp:{t:'Symbology - Incidents',rows:[['Primary symbology','Heat Map','hm1',1],['Color scheme','🟦🟩🟨🟥','hm2'],['Radius','30 pt','hm3']]}}],
['<b>Radius</b> هو نصف قطر التأثير. ضبطه لحد ما يبان التركز.','الـ Radius هو نصف قطر تأثير كل نقطة. كل ما كبرته الخريطة بتبقى أنعم. ضبطه لحد ما يبان التركز بشكل واضح.','hm3'],
['احفظ المشروع. الدرس الجاي: التحليل الإحصائي والرسوم Charts.','احفظ المشروع.','qat-save',{rp:null,saved:true}]
]);

mk({id:'l29',course:29,dname:'Lesson29',title:'الدرس 29: التحليل الإحصائي والرسوم البيانية Charts',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc')},
 desc:'<p>هنقرا إحصائيات حقل رقمي، ونعمل رسم بياني Bar Chart من بيانات الطبقة.</p>',
 tips:['الرسم البياني بيتفاعل مع التحديد على الخريطة.','تقدر تصدر الرسم كصورة أو تضيفه للـ Layout.']},[
['لإحصائيات حقل: افتح الجدول وكليك يمين على الحقل واختار <b>Statistics</b>.','الإحصائيات بتعرفك أقل وأكبر قيمة ومتوسطها. افتح جدول الطبقة وكليك يمين على حقل المساحة، واختار Statistics.','col-Area_m2',{tbl:{t:'Parcels',cols:['Parcel_No','Land_Use','Area_m2'],rows:[['1021','Residential','420.5'],['1022','Commercial','610.0'],['1023','Residential','385.2']]},cm:{x:640,y:360,items:[['cm-stat','Statistics',1],['cm-sd','Sort Descending']]}}],
['هتشوف: <b>Count</b> و<b>Min</b> و<b>Max</b> و<b>Mean</b> و<b>Sum</b>.','هتظهر لوحة فيها Count العدد، وMin أقل قيمة، وMax أكبر قيمة، وMean المتوسط، وSum المجموع.','cm-stat',{cm:null,tbl:null,rp:{t:'Statistics: Area_m2',rows:[['Count','3','s1'],['Min','385.2','s2'],['Max','610.0','s3'],['Mean','471.9','s4',1],['Sum','1415.7','s5']]}}],
['للرسم البياني: كليك يمين على الطبقة ثم <b>Create Chart</b> ثم <b>Bar Chart</b>.','عشان نعمل رسم بياني، كليك يمين على الطبقة، Create Chart، وبعدين Bar Chart. ده رسم أعمدة.','ly-parc',{rp:null,cm:{x:70,y:150,items:[['cm-cc','Create Chart ▸ Bar Chart',1]]}}],
['في <b>Category</b> اختار <b>Land_Use</b> وفي <b>Numeric field</b> اختار <b>Area_m2</b>.','في Category اختار الحقل اللي بيصنف الأعمدة، Land_Use. وفي Numeric field اختار الرقم اللي هيتحسب، Area_m2. وفي Aggregation اختار Sum، يعني المجموع.','cm-cc',{cm:null,rp:{t:'Chart Properties',rows:[['Category or Date','Land_Use','ch1',1],['Numeric field','Area_m2','ch2'],['Aggregation','Sum','ch3']]},tbl:{id:'chart',t:'Bar Chart: Area by Land_Use',cols:['Land_Use','Sum Area_m2'],rows:[['Residential','805.7'],['Commercial','610.0']]}}],
['الرسم بيتحدث لما تحدد على الخريطة. احفظ المشروع.','الرسم بيتفاعل مع التحديد على الخريطة. احفظ المشروع. الدرس الجاي: القيم المكررة والـ Summary.','qat-save',{rp:null,tbl:null,saved:true}]
]);

mk({id:'l30',course:30,dname:'Lesson30',title:'الدرس 30: القيم المكررة Duplicate والملخص Summary',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-parc'),tbl:{t:'Parcels',cols:['Parcel_No','Owner','Land_Use','Area_m2'],rows:[['1021','Ahmed','Residential','420.5'],['1022','Mona','Commercial','610.0'],['1021','Omar','Residential','385.2']]}},
 desc:'<p>هندور على القيم المكررة في حقل (رقم قطعة مكرر مثلاً)، ونعمل جدول ملخص Summary Statistics.</p>',
 tips:['رقم القطعة المفروض يكون فريد، فالتكرار علامة خطأ.','Summary Statistics بتعمل جدول جديد، مش بتغير الأصل.']},[
['<b>Find Identical</b> بتلاقي القيم المكررة. ابحثها من <b>Tools</b>.','الأداة Find Identical بتدور على القيم المتطابقة في حقل. هنستخدمها نلاقي رقم القطعة المكرر. من Analysis، Tools، وابحث عنها.','tools',{tbl:null,tab:'Analysis',rp:{t:'Find Identical',rows:[['Input Dataset','Parcels','fi1'],['Fields','Parcel_No','fi2',1],['Output Table','Dup_Parcels','fi3']],btn:[['fi-run','Run']]}}],
['اختار الحقل <b>Parcel_No</b> وسمي الناتج.','اختار الحقل اللي بتفحصه وسمي جدول الناتج.','fi2'],
['دوس <b>Run</b>. الناتج جدول بالقيم المكررة.','دوس Run. هيطلع جدول فيه القيم المكررة والـ FEAT_SEQ اللي بيجمع المتطابقين.','fi-run',{rp:null,tbl:{t:'Dup_Parcels',cols:['IN_FID','FEAT_SEQ'],rows:[['1','1'],['3','1']]}}],
['حدد الصفوف المكررة وصححها في الجدول الأصلي.','افتح الجدول الأصلي وحدد القطع المكررة وصحح الرقم. ده مهم عشان رقم القطعة هو مفتاح التعرف.','row-0',{tbl:{t:'Parcels',cols:['Parcel_No','Owner','Land_Use','Area_m2'],rows:[['1021','Ahmed','Residential','420.5'],['1022','Mona','Commercial','610.0'],['1021','Omar','Residential','385.2']],hl:[0,2]}}],
['<b>Summary Statistics</b> بتعمل جدول ملخص لكل نوع استخدام.','أداة Summary Statistics بتعمل جدول ملخص. مثلاً مجموع المساحات لكل نوع استخدام. ابحث عنها من Tools.','tools',{tbl:null,rp:{t:'Summary Statistics',rows:[['Input Table','Parcels','ss1'],['Output Table','Area_by_Use','ss2'],['Statistics Field','Area_m2  SUM','ss3',1],['Case field','Land_Use','ss4']],btn:[['ss-run','Run']]}}],
['<b>Case field</b> هو الحقل اللي بتتجمع بيه الصفوف.','الـ Case field هو الحقل اللي بيقسم الصفوف لمجموعات. هنا Land_Use. ودوس Run.','ss-run',{rp:null,tbl:{t:'Area_by_Use',cols:['Land_Use','FREQUENCY','SUM_Area_m2'],rows:[['Residential','2','805.7'],['Commercial','1','610.0']]}}],
['احفظ المشروع. الدرس الجاي: كثافة السكان وArcade.','احفظ المشروع.','qat-save',{tbl:null,saved:true}]
]);

mk({id:'l31',course:31,dname:'Lesson31',title:'الدرس 31: كثافة السكان Population Density ولغة Arcade',init:{lph:'Contents',lpx:CONT([['ly-dist','⬠ Districts'],['ly-top','World Topographic Map']],'ly-dist'),tbl:{t:'Districts',cols:['Name','Population','Area_km2','Density'],rows:[['North','52000','12.5',''],['Center','80000','8.0',''],['South','31000','15.5','']]}},
 desc:'<p>هنحسب كثافة السكان لكل حي (عدد السكان ÷ المساحة بالكيلومتر) بـ Calculate Field وبلغة Arcade.</p>',
 tips:['الكثافة = عدد السكان ÷ المساحة.','لو الحقل نوعه Integer هتضيع الكسور، استخدم Double.']},[
['<b>كثافة السكان</b> = عدد السكان ÷ المساحة. هنحسبها في حقل <b>Density</b>. كليك يمين على اسم الحقل.','كثافة السكان معناها كام نفر في الكيلومتر المربع. بنحسبها بقسمة عدد السكان على المساحة. هنحسبها في حقل جديد اسمه Density. كليك يمين على اسم الحقل واختار Calculate Field.','col-Density',{cm:{x:690,y:350,items:[['cm-cf','Calculate Field',1]]}}],
['<b>Expression Type</b> اختار <b>Arcade</b>.','في Expression Type اختار Arcade. وهي لغة التعبيرات اللي بتشتغل في كل منتجات ArcGIS.','cm-cf',{cm:null,rp:{t:'Calculate Field',rows:[['Field Name','Density','cf1'],['Expression Type','Arcade','cf2',1],['Expression','$feature.Population / $feature.Area_km2','cf3']],btn:[['cf-run','OK']]}}],
['<b>$feature</b> يعني العنصر الحالي. بعده نقطة واسم الحقل.','في Arcade، كلمة $feature معناها العنصر الحالي اللي بيتحسب، وبعدها نقطة واسم الحقل.','cf3'],
['دوس <b>OK</b>. الكثافة اتحسبت.','دوس OK، وهتشوف الكثافة اتحسبت لكل حي.','cf-run',{rp:null,tbl:{t:'Districts',cols:['Name','Population','Area_km2','Density'],rows:[['North','52000','12.5','4160'],['Center','80000','8.0','10000'],['South','31000','15.5','2000']]}}],
['لونها بـ <b>Graduated Colors</b> من Symbology.','عشان نشوف الكثافة على الخريطة، نلونها بـ Graduated Colors من Symbology. بتقسم القيم لفئات، وكل فئة لون.','ly-dist'],
['احفظ. الدرس الجاي: تحليل الكثافة Kernel Density.','احفظ المشروع.','qat-save',{tbl:null,saved:true}]
]);

mk({id:'l32',course:32,dname:'Lesson32',title:'الدرس 32: تحليل الكثافة Density Analysis وأداة Kernel Density',init:{lph:'Contents',lpx:CONT([['ly-pts','📍 Incidents'],['ly-top','World Topographic Map']],'ly-pts')},
 desc:'<p>هنعمل Kernel Density، وهي أداة بتنتج raster بيبين كثافة النقط على مساحة.</p>',
 tips:['Search radius كبير بيدي نتيجة ناعمة، صغير بيدي تفاصيل.','لازم يكون عندك Spatial Analyst extension.']},[
['<b>Kernel Density</b> بتحسب كثافة النقط حوالين كل مكان. افتحها من <b>Tools</b>.','الـ Kernel Density أداة بتحسب كثافة النقط حوالين كل مكان، وبتطلع صورة Raster بتبين التركز. ابحث عنها في Geoprocessing.','tools',{tab:'Analysis',gp:true,rp:{t:'Kernel Density',rows:[['Input point features','Incidents','kd1'],['Population field','NONE','kd2'],['Output raster','Incidents_KD','kd3'],['Output cell size','10','kd4'],['Search radius','500','kd5',1]],btn:[['kd-run','Run']]}}],
['<b>Population field</b>: لو في حقل وزن. NONE يعني كل نقطة بواحد.','الـ Population field هو حقل الوزن لو عايز كل نقطة تتحسب بقيمة. NONE معناها كل نقطة بقيمة واحد.','kd2'],
['<b>Output cell size</b> حجم الخلية و<b>Search radius</b> نصف قطر البحث.','الـ Output cell size هو حجم الخلية في الصورة الناتجة. والـ Search radius هو نصف قطر البحث حوالين كل نقطة.','kd5'],
['دوس <b>Run</b>.','دوس Run.','kd-run',{rp:null,lpx:CONT([['ly-kd','🟧 Incidents_KD'],['ly-pts','📍 Incidents'],['ly-top','World Topographic Map']],'ly-kd')}],
['الناتج بيبين التركز: الأحمر كثافة أعلى.','الناتج بيبين التركز. الألوان الساخنة معناها كثافة عالية.','ly-kd'],
['احفظ. الدرس الجاي: القص Clip بثلاث طرق.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l33',course:33,dname:'Lesson33',title:'الدرس 33: القص Clip بثلاث طرق',init:{lph:'Contents',lpx:CONT([['ly-road','〰 Roads'],['ly-bnd','⬠ Boundary'],['ly-top','World Topographic Map']],'ly-road')},
 desc:'<p>هنقص طبقة بحدود منطقة معينة بثلاث طرق: أداة Clip، وClip Layer، وExtract By Mask.</p>',
 tips:['Clip بيقص من طبقة بناءً على مضلع.','Extract By Mask للـ Raster.']},[
['القص <b>Clip</b> بياخد جزء من الطبقة جوه حدود معينة. الطريقة الأولى: أداة <b>Clip</b>.','الـ Clip معناه القص. بياخد جزء من طبقة جوه حدود مضلع معين. الطريقة الأولى أداة Clip من Geoprocessing.','tools',{tab:'Analysis',rp:{t:'Clip',rows:[['Input Features','Roads','cl1'],['Clip Features','Boundary','cl2',1],['Output Feature Class','Roads_Clip','cl3']],btn:[['cl-run','Run']]}}],
['<b>Input Features</b> الطبقة المقصوصة، و<b>Clip Features</b> مضلع الحدود.','الـ Input Features هي الطبقة اللي هتتقص. والـ Clip Features هو مضلع الحدود.','cl2'],
['دوس <b>Run</b>.','دوس Run.','cl-run',{rp:null,lpx:CONT([['ly-rc','〰 Roads_Clip'],['ly-road','〰 Roads'],['ly-bnd','⬠ Boundary'],['ly-top','World Topographic Map']],'ly-rc')}],
['الطريقة التانية: <b>Clip Layer</b> من تبويب Map.','الطريقة التانية Clip Layer. من الـ Ribbon مباشرة، بتقص الطبقة في العرض بس من غير ما تعمل ملف جديد.','x14',{tab:'Map',rp:null}],
['الطريقة التالتة: <b>Extract By Mask</b> لو الطبقة Raster.','الطريقة التالتة Extract By Mask، بتستخدم مع صور الـ Raster زي DEM. بتاخد جزء من الصورة جوه المضلع.','tools',{rp:{t:'Extract By Mask',rows:[['Input raster','DEM','em1'],['Input raster or feature mask data','Boundary','em2'],['Output raster','DEM_Clip','em3']],btn:[['em-run','Run']]}}],
['احفظ. الدرس الجاي: Split By Attributes وIntersect.','احفظ المشروع.','qat-save',{rp:null,saved:true}]
]);

mk({id:'l34',course:34,dname:'Lesson34',title:'الدرس 34: Split By Attributes وIntersect',init:{lph:'Contents',lpx:CONT([['ly-parc','⬠ Parcels'],['ly-zone','⬠ Zones'],['ly-top','World Topographic Map']],'ly-parc')},
 desc:'<p>هنقسم طبقة لطبقات حسب قيم حقل بـ Split By Attributes، ونجيب الأجزاء المتقاطعة بين طبقتين بـ Intersect.</p>',
 tips:['Split By Attributes بينتج طبقة منفصلة لكل قيمة.','Intersect بيحتفظ بخصائص الطبقتين.']},[
['<b>Split By Attributes</b> بتقسم طبقة لعدة طبقات حسب قيم حقل.','أداة Split By Attributes بتقسم طبقة واحدة لعدة طبقات، واحدة لكل قيمة في حقل. مثلاً طبقة لكل نوع استخدام.','tools',{tab:'Analysis',rp:{t:'Split By Attributes',rows:[['Input Table','Parcels','sp1'],['Target Workspace','Course.gdb','sp2'],['Split Fields','Land_Use','sp3',1]],btn:[['sp-run','Run']]}}],
['<b>Split Fields</b> الحقل اللي هتقسم عليه. ودوس <b>Run</b>.','الـ Split Fields هو الحقل اللي هتقسم عليه. دوس Run، هتتعمل طبقة لكل قيمة.','sp-run',{rp:null,lpx:CONT([['a1','⬠ Parcels_Residential'],['a2','⬠ Parcels_Commercial'],['a3','⬠ Parcels_Agricultural'],['ly-parc','⬠ Parcels']],'a1')}],
['<b>Intersect</b> بتجيب الجزء المشترك بين طبقتين.','الـ Intersect بتجيب الجزء المشترك بين طبقتين، يعني اللي بيتقاطع. وبتحتفظ بخصائص الطبقتين في الناتج.','tools',{rp:{t:'Intersect',rows:[['Input Features','Parcels; Zones','in1'],['Output Feature Class','Parcels_Zones','in2'],['Join Attributes','All','in3',1]],btn:[['in-run','Run']]}}],
['<b>Join Attributes</b> بتحدد أي خصائص تتحفظ.','الـ Join Attributes بتحدد أي حقول تتحفظ. All معناها كلها. دوس Run.','in-run',{rp:null}],
['احفظ. الدرس الجاي: Merge وUnion وDissolve وErase.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l35',course:35,dname:'Lesson35',title:'الدرس 35: Merge وUnion وDissolve وErase',init:{lph:'Contents',lpx:CONT([['ly-a','⬠ Area_A'],['ly-b','⬠ Area_B'],['ly-top','World Topographic Map']],'ly-a')},
 desc:'<p>أدوات دمج وتجميع العناصر: Merge لدمج طبقات متشابهة، Union لجمع طبقتين مع الاحتفاظ بالتقاطع، Dissolve لدمج المضلعات بحقل، Erase لمسح جزء.</p>',
 tips:['Merge مش بيحل التداخل، Union بيحله.','Dissolve بيدمج الحدود المشتركة بين مضلعات بنفس القيمة.']},[
['<b>Merge</b> بيجمع طبقات من نفس النوع في طبقة واحدة.','الـ Merge بيجمع عدة طبقات من نفس النوع في طبقة واحدة، زي طرق من منطقتين. من غير ما يغير الحدود.','tools',{tab:'Analysis',rp:{t:'Merge',rows:[['Input Datasets','Area_A; Area_B','mg1'],['Output Dataset','Area_All','mg2']],btn:[['mg-run','Run']]}}],
['<b>Union</b> بيجمع طبقتين مضلعات ويقسمهم عند التقاطع.','الـ Union بيجمع طبقتين مضلعات، وبيقسم الشكل عند التقاطع بحيث تحتفظ بكل الأجزاء.','tools',{rp:{t:'Union',rows:[['Input Features','Area_A; Area_B','un1'],['Output Feature Class','Area_Union','un2']],btn:[['un-run','Run']]}}],
['<b>Dissolve</b> بيدمج المضلعات اللي ليها نفس قيمة الحقل.','الـ Dissolve بيدمج المضلعات اللي ليها نفس القيمة في حقل معين وبيشيل الحدود المشتركة بينهم. مناسب لعمل حدود الأحياء من حدود القطع.','tools',{rp:{t:'Dissolve',rows:[['Input Features','Parcels','ds1'],['Dissolve Field','Block_No','ds2',1],['Output Feature Class','Blocks','ds3']],btn:[['ds-run','Run']]}}],
['<b>Erase</b> بيمسح جزء من الطبقة بمضلع.','الـ Erase بيمسح جزء من الطبقة اللي بتغطيه طبقة تانية. مثلاً نمسح المسطحات المائية من حدود الأرض.','tools',{rp:{t:'Erase',rows:[['Input Features','Land','er1'],['Erase Features','Water','er2'],['Output Feature Class','Land_Dry','er3']],btn:[['er-run','Run']]}}],
['احفظ. الدرس الجاي: Buffer وNear والإحصاء المكاني.','احفظ المشروع.','qat-save',{rp:null,saved:true}]
]);

mk({id:'l36',course:36,dname:'Lesson36',title:'الدرس 36: Buffer وNear والإحصاء المكاني Spatial Statistics',init:{lph:'Contents',lpx:CONT([['ly-pts','📍 Schools'],['ly-road','〰 Roads'],['ly-top','World Topographic Map']],'ly-pts')},
 desc:'<p>Buffer لعمل نطاق حوالين العناصر، Near لقياس أقرب مسافة، ومدخل للإحصاء المكاني.</p>',
 tips:['Buffer لازم يكون في نظام إحداثيات بالمتر.','Near بيضيف حقل NEAR_DIST في الجدول.']},[
['<b>Buffer</b> بتعمل نطاق حوالين العناصر بمسافة. افتحها من <b>Tools</b>.','الـ Buffer بتعمل نطاق حوالين العنصر بمسافة معينة. مثلاً نطاق 500 متر حوالين كل مدرسة.','tools',{tab:'Analysis',rp:{t:'Buffer',rows:[['Input Features','Schools','b1'],['Output Feature Class','Schools_500m','b2'],['Distance','500 Meters','b3',1],['Dissolve Type','No Dissolve','b4']],btn:[['b-run','Run']]}}],
['<b>Dissolve Type</b>: لو اخترت Dissolve all بيدمج النطاقات في شكل واحد.','الـ Dissolve Type لو اخترت Dissolve all بيدمج كل النطاقات في شكل واحد. ودوس Run.','b-run',{rp:null,lpx:CONT([['ly-bf','⬠ Schools_500m'],['ly-pts','📍 Schools'],['ly-road','〰 Roads'],['ly-top','World Topographic Map']],'ly-bf')}],
['<b>Near</b> بتحسب أقرب مسافة بين عنصر وطبقة تانية.','الـ Near بتحسب أقرب مسافة من كل عنصر لأقرب عنصر في طبقة تانية، وبتضيف النتيجة في الجدول.','tools',{rp:{t:'Near',rows:[['Input Features','Schools','nr1'],['Near Features','Roads','nr2'],['Search Radius','1000 Meters','nr3']],btn:[['nr-run','Run']]}}],
['افتح الجدول وشوف <b>NEAR_DIST</b>.','افتح الجدول وشوف حقل NEAR_DIST فيه المسافة لأقرب طريق.','nr-run',{rp:null,tbl:{t:'Schools',cols:['Name','NEAR_FID','NEAR_DIST'],rows:[['School A','4','45.2'],['School B','7','210.9']]}}],
['<b>Spatial Statistics</b> أدوات لتحليل الأنماط. نكمل فيها في دروس لاحقة.','وفيه مجموعة أدوات اسمها Spatial Statistics، بتحلل الأنماط المكانية، مثلاً هل النقط متجمعة أو موزعة عشوائي. هنقف عند كده في الدرس ده.','tools',{tbl:null}],
['احفظ المشروع. الدرس الجاي: مقدمة بيانات 3D.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l37',course:37,dname:'Lesson37',title:'الدرس 37: مقدمة في بيانات الـ 3D',init:{lph:'Contents',lpx:CONT([['ly-b','⬠ Buildings'],['ly-top','World Topographic Map']],'ly-b')},
 desc:'<p>إيه الفرق بين خريطة 2D وبين Scene ثلاثية الأبعاد، وأنواع بيانات الـ 3D.</p>',tips:['Global Scene للكرة الأرضية، Local Scene لمنطقة صغيرة.']},[
['الـ <b>2D</b> بيبين الطول والعرض بس. الـ <b>3D</b> بيضيف الارتفاع.','الخريطة العادية بتبين الطول والعرض بس، وده اسمه 2D. أما الـ 3D فبيضيف الارتفاع، فتقدر تشوف المباني والتضاريس بشكلها الحقيقي.','ly-b'],
['من تبويب <b>Insert</b> اضغط <b>New Map</b> واختار <b>Local Scene</b>.','عشان نفتح عرض 3D، من تبويب Insert اضغط New Map، واختار Local Scene. ودي مناسبة لمنطقة صغيرة زي مدينة.','x14',{tab:'Insert',cm:{x:300,y:120,items:[['cm-gs','New Global Scene'],['cm-ls','New Local Scene',1]]}}],
['<b>Global Scene</b> للكرة الأرضية كلها، و<b>Local Scene</b> لمنطقة محدودة بإحداثيات مستوية.','الـ Global Scene بتعرض الكرة الأرضية كلها. والـ Local Scene بتعرض منطقة محدودة، ودي اللي هنشتغل بيها في الدروس الجاية.','cm-ls',{cm:null}],
['أنواع بيانات 3D: <b>DEM</b> للتضاريس، و<b>Multipatch</b> للمباني، ونقط وخطوط فيها Z.','أنواع البيانات الثلاثية: الـ DEM وهو نموذج الارتفاعات للتضاريس، والـ Multipatch وهو شكل ثلاثي للمباني، والنقط والخطوط اللي فيها قيمة Z للارتفاع.','ly-b'],
['احفظ. الدرس الجاي: تحميل DEM مجاناً.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l38',course:38,dname:'Lesson38',title:'الدرس 38: تحميل DEM مجاناً لأي منطقة',init:{lph:'Contents',lpx:CONT([['ly-top','World Topographic Map']],'ly-top')},
 desc:'<p>الـ DEM نموذج ارتفاعات رقمي. هنحمله مجاناً ونحطه في المشروع.</p>',tips:['DEM بدقة 30 متر متاح مجاناً لمعظم العالم.','لازم تحدد نظام إحداثيات متر قبل التحليل.']},[
['<b>DEM</b> صورة كل خلية فيها ارتفاع. بنحمله من مصدر مجاني على الإنترنت.','الـ DEM هو صورة كل خلية فيها قيمة ارتفاع. هنحمله مجاناً من موقع على الإنترنت زي موقع الـ USGS أو OpenTopography.','ly-top'],
['حدد منطقتك على الموقع وحمل الملف <b>GeoTIFF</b>.','على الموقع حدد منطقتك على الخريطة، وحمل الملف بصيغة GeoTIFF، وهي صيغة صور مرتبطة بإحداثيات.','ly-top'],
['من تبويب <b>Map</b> اضغط <b>Add Data</b> وضيف الملف.','في Pro من تبويب Map اضغط Add Data، واختار ملف الـ DEM اللي نزلته.','x14',{tab:'Map',dlg:{t:'Add Data',rows:[['Name','DEM_Minya.tif','ad1',1]],btn:[['ad-ok','OK']]}}],
['دوس <b>OK</b>. الـ DEM ظهر ملون حسب الارتفاع.','دوس OK. هيظهر الـ DEM بدرجات لون حسب الارتفاع.','ad-ok',{dlg:null,lpx:CONT([['ly-dem','🟫 DEM_Minya.tif'],['ly-top','World Topographic Map']],'ly-dem')}],
['احفظ. الدرس الجاي: تحويل المباني من 2D لـ 3D.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l39',course:39,dname:'Lesson39',title:'الدرس 39: المباني من 2D إلى 3D في Local Scene',init:{lph:'Contents',lpx:CONT([['ly-b','⬠ Buildings'],['ly-dem','🟫 DEM'],['ly-top','World Topographic Map']],'ly-b'),tbl:{t:'Buildings',cols:['OBJECTID','Floors','Height_m'],rows:[['1','4','12'],['2','6','18'],['3','2','6']]}},
 desc:'<p>هنخلي المباني تطلع بارتفاعها باستخدام حقل الارتفاع في Layer Properties > Elevation > Extrusion.</p>',tips:['Extrusion لازم يكون Type: Max height.']},[
['عندنا حقل <b>Height_m</b> فيه ارتفاع كل مبنى. هنستخدمه.','الجدول فيه حقل Height_m، فيه ارتفاع كل مبنى بالمتر. هنستخدمه عشان نطلع المباني.','ly-b'],
['كليك يمين على الطبقة واختار <b>Properties</b>.','كليك يمين على طبقة Buildings واختار Properties.','ly-b',{tbl:null,cm:{x:80,y:90,items:[['cm-pr','Properties',1]]}}],
['اختار <b>Elevation</b>، ومن <b>Extrusion</b> اختار <b>Max Height</b> واكتب الحقل.','في Properties اختار Elevation. وتحت Extrusion اختار Type يبقى Max Height، والحقل Height_m. معنى Extrusion إنك بتسحب الشكل المسطح لفوق.','cm-pr',{cm:null,dlg:{t:'Layer Properties',rows:[['Tab','Elevation','e1'],['Extrusion Type','Max Height','e2',1],['Field','Height_m','e3']],btn:[['e-ok','OK']]}}],
['دوس <b>OK</b>. المباني بقت 3D.','دوس OK. المباني اتحولت لأشكال ثلاثية الأبعاد.','e-ok',{dlg:null}],
['احفظ. الدرس الجاي: رموز 3D.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l40',course:40,dname:'Lesson40',title:'الدرس 40: رموز 3D في Local Scene',init:{lph:'Contents',lpx:CONT([['ly-t','📍 Trees'],['ly-b','⬠ Buildings'],['ly-top','World Topographic Map']],'ly-t')},
 desc:'<p>بنستبدل النقط بنماذج 3D حقيقية (شجر مثلاً) بتغيير الـ Symbology.</p>',tips:['اختار Layer type: 3D.','تحكم في الحجم من Size.']},[
['الرمز <b>3D Symbol</b> بيخلي النقطة تظهر كشجرة أو مبنى حقيقي.','الـ 3D Symbol معناها نموذج ثلاثي بيمثل النقطة، زي شجرة بدل دايرة.','ly-t'],
['كليك يمين على الطبقة واختار <b>Symbology</b>.','كليك يمين على طبقة Trees واختار Symbology.','ly-t',{cm:{x:80,y:90,items:[['cm-sy','Symbology',1]]}}],
['اضغط على الرمز واختار شجرة من مكتبة <b>Style</b>.','اضغط على الرمز، وهتفتح مكتبة Style، اختار منها شجرة. المكتبة دي فيها نماذج جاهزة.','cm-sy',{cm:null,rp:{t:'Symbology - Trees',rows:[['Symbol','Tree - Conifer','s1',1],['Size','8 m','s2']],btn:[['s-ok','Apply']]}}],
['حدد <b>Size</b> وادوس <b>Apply</b>.','حدد الحجم بالمتر وادوس Apply.','s-ok',{rp:null}],
['احفظ. الدرس الجاي: Multipatch.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l41',course:41,dname:'Lesson41',title:'الدرس 41: إنشاء طبقة Multipatch',init:{lph:'Contents',lpx:CONT([['ly-b','⬠ Buildings'],['ly-top','World Topographic Map']],'ly-b')},
 desc:'<p>Multipatch طبقة تخزن شكل المبنى الثلاثي فعلياً. بنحول المباني لها بأداة Layer 3D To Feature Class.</p>',tips:['Multipatch بتحفظ الشكل 3D نفسه، مش مجرد عرض.']},[
['<b>Multipatch</b> نوع بيانات بيخزن الشكل الثلاثي نفسه للمبنى.','الـ Multipatch نوع بيانات بيخزن الشكل ثلاثي الأبعاد نفسه، مش مجرد عرض مؤقت.','ly-b'],
['افتح أداة <b>Layer 3D To Feature Class</b>.','افتح أداة Layer 3D To Feature Class من Geoprocessing. بتحول الطبقة اللي معمولها Extrusion لطبقة Multipatch حقيقية.','tools',{tab:'Analysis',rp:{t:'Layer 3D To Feature Class',rows:[['Input Features Layer','Buildings','m1'],['Output Feature Class','Buildings_MP','m2',1]],btn:[['m-run','Run']]}}],
['دوس <b>Run</b>. الطبقة اتضافت.','دوس Run، هتتضاف طبقة Buildings_MP.','m-run',{rp:null,lpx:CONT([['ly-mp','🏢 Buildings_MP'],['ly-b','⬠ Buildings'],['ly-top','World Topographic Map']],'ly-mp')}],
['احفظ. الدرس الجاي: تحليل DEM إلى Features.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l42',course:42,dname:'Lesson42',title:'الدرس 42: تحليل DEM إلى Features',init:{lph:'Contents',lpx:CONT([['ly-dem','🟫 DEM'],['ly-top','World Topographic Map']],'ly-dem')},
 desc:'<p>تحويل الـ DEM لخطوط كنتور، ولنقاط ارتفاع.</p>',tips:['Contour مسافة الكنتور Contour interval.']},[
['هنحول الـ DEM لـ <b>خطوط كنتور Contours</b>، وهي خطوط بتوصل النقط المتساوية في الارتفاع.','خطوط الكنتور هي خطوط بتوصل النقط اللي ليها نفس الارتفاع. هنطلعها من الـ DEM بأداة Contour.','ly-dem'],
['افتح أداة <b>Contour</b>.','افتح أداة Contour من Geoprocessing.','tools',{tab:'Analysis',rp:{t:'Contour',rows:[['Input raster','DEM','c1'],['Output polyline features','Contours','c2'],['Contour interval','10','c3',1],['Base contour','0','c4']],btn:[['c-run','Run']]}}],
['<b>Contour interval</b> المسافة الرأسية بين كل خطين.','الـ Contour interval هي الفرق في الارتفاع بين كل خطين. 10 يعني كل 10 متر. دوس Run.','c-run',{rp:null,lpx:CONT([['ly-c','〰 Contours'],['ly-dem','🟫 DEM'],['ly-top','World Topographic Map']],'ly-c')}],
['احفظ. الدرس الجاي: تحليل 3D للـ DEM.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l43',course:43,dname:'Lesson43',title:'الدرس 43: تحليل 3D على الـ DEM',init:{lph:'Contents',lpx:CONT([['ly-dem','🟫 DEM'],['ly-top','World Topographic Map']],'ly-dem')},
 desc:'<p>Slope وAspect وHillshade: ثلاث أدوات بتحلل شكل الأرض.</p>',tips:['Slope الميل، Aspect الاتجاه، Hillshade الظل.']},[
['<b>Slope</b> بتحسب ميل الأرض. افتحها.','الـ Slope بتحسب درجة ميل الأرض في كل خلية.','tools',{tab:'Analysis',rp:{t:'Slope',rows:[['Input raster','DEM','sl1'],['Output raster','Slope','sl2'],['Output measurement','Degree','sl3',1]],btn:[['sl-run','Run']]}}],
['دوس <b>Run</b>.','دوس Run.','sl-run',{rp:null}],
['<b>Aspect</b> بتحدد اتجاه الميل: شمال أو جنوب...','الـ Aspect بتحدد الاتجاه اللي الأرض بتميل ناحيته، شمال أو جنوب وهكذا.','tools',{rp:{t:'Aspect',rows:[['Input raster','DEM','as1'],['Output raster','Aspect','as2']],btn:[['as-run','Run']]}}],
['<b>Hillshade</b> بتعمل ظل يخلي التضاريس تبان واضحة.','الـ Hillshade بتعمل ظل كأن الشمس بتنور على الأرض، فالتضاريس تبان واضحة.','tools',{rp:{t:'Hillshade',rows:[['Input raster','DEM','hs1'],['Output raster','Hillshade','hs2'],['Azimuth','315','hs3'],['Altitude','45','hs4']],btn:[['hs-run','Run']]}}],
['احفظ. الدرس الجاي: أساسيات Attribute Rules.','احفظ المشروع.','qat-save',{rp:null,saved:true}]
]);

mk({id:'l44',course:44,dname:'Lesson44',title:'الدرس 44: أساسيات Attribute Rules',init:{lph:'Contents',lpx:CONT([['ly-p','⬠ Parcels'],['ly-top','World Topographic Map']],'ly-p')},
 desc:'<p>Attribute Rule قاعدة تتنفذ تلقائياً عند الإضافة أو التعديل. مثلاً تحسب المساحة تلقائي.</p>',tips:['Rule type: Calculation أو Constraint أو Validation.']},[
['<b>Attribute Rule</b> قاعدة بتتنفذ لوحدها لما تضيف أو تعدل عنصر.','الـ Attribute Rule قاعدة بتتنفذ لوحدها لما تضيف أو تعدل عنصر. بتكتب بلغة Arcade.','ly-p'],
['كليك يمين على الطبقة، <b>Design</b> ثم <b>Attribute Rules</b>.','من تبويب Data Design افتح Attribute Rules.','x14',{tab:'Data',rp:{t:'Attribute Rules',rows:[['Name','CalcArea','r1'],['Type','Calculation','r2',1],['Field','Area','r3'],['Script','Round(Area($feature),2)','r4']],btn:[['r-ok','Save']]}}],
['<b>Type: Calculation</b> تحسب قيمة. <b>Constraint</b> تمنع قيمة غلط.','النوع Calculation بيحسب قيمة. والنوع Constraint بيمنع إدخال قيمة غلط.','r2'],
['<b>Triggers</b>: Insert لما تضيف، Update لما تعدل. ثم <b>Save</b>.','الـ Triggers هي الأحداث اللي بتشغل القاعدة: Insert عند الإضافة، Update عند التعديل. بعدين دوس Save.','r-ok',{rp:null}],
['احفظ. الدرس الجاي: XY to Line.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l45',course:45,dname:'Lesson45',title:'الدرس 45: أداة XY To Line',init:{lph:'Contents',lpx:CONT([['ly-top','World Topographic Map']],'ly-top'),tbl:{t:'Trips',cols:['From_X','From_Y','To_X','To_Y'],rows:[['30.75','28.10','30.80','28.15'],['30.70','28.05','30.78','28.12']]}},
 desc:'<p>بتحول جدول فيه إحداثيات بداية ونهاية لخطوط على الخريطة.</p>',tips:['الإحداثيات لازم تبقى في نفس نظام الإحداثيات.']},[
['عندنا جدول فيه إحداثيات <b>البداية</b> و<b>النهاية</b>. هنحوله لخطوط.','الجدول فيه إحداثيات بداية ونهاية لكل رحلة. هنحولها لخطوط بأداة XY To Line.','x14'],
['افتح أداة <b>XY To Line</b>.','افتح أداة XY To Line.','tools',{tab:'Analysis',tbl:null,rp:{t:'XY To Line',rows:[['Input Table','Trips','xy1'],['Output Feature Class','Trips_Lines','xy2'],['Start X Field','From_X','xy3',1],['Start Y Field','From_Y','xy4'],['End X Field','To_X','xy5'],['End Y Field','To_Y','xy6']],btn:[['xy-run','Run']]}}],
['<b>Line Type</b>: Geodesic أو Planar. دوس <b>Run</b>.','الـ Line Type بيحدد شكل الخط، Geodesic تراعي كروية الأرض. دوس Run.','xy-run',{rp:null,lpx:CONT([['ly-l','〰 Trips_Lines'],['ly-top','World Topographic Map']],'ly-l')}],
['احفظ. الدرس الأخير: Kernel Density.','احفظ المشروع.','qat-save',{saved:true}]
]);

mk({id:'l46',course:46,dname:'Lesson46',title:'الدرس 46: أداة Kernel Density (تطبيق)',init:{lph:'Contents',lpx:CONT([['ly-pts','📍 Crimes'],['ly-top','World Topographic Map']],'ly-pts')},
 desc:'<p>تطبيق عملي على Kernel Density بنقاط حقيقية وتغيير الـ Symbology.</p>',tips:['جرب أكتر من Search radius.']},[
['هنطبق <b>Kernel Density</b> على نقط حوادث.','هنطبق Kernel Density على نقط حوادث عشان نشوف أماكن التركز.','ly-pts'],
['افتح الأداة واختار الطبقة وحجم الخلية.','افتح أداة Kernel Density، واختار الطبقة وحجم الخلية.','tools',{tab:'Analysis',rp:{t:'Kernel Density',rows:[['Input point features','Crimes','k1'],['Output raster','Crimes_KD','k2'],['Output cell size','20','k3'],['Search radius','800','k4',1]],btn:[['k-run','Run']]}}],
['دوس <b>Run</b>.','دوس Run.','k-run',{rp:null,lpx:CONT([['ly-kd','🟧 Crimes_KD'],['ly-pts','📍 Crimes'],['ly-top','World Topographic Map']],'ly-kd')}],
['غير الألوان من <b>Symbology</b> لتدرج أحمر.','غير الألوان من Symbology لتدرج من الأصفر للأحمر، فالأماكن الساخنة تبان.','ly-kd'],
['احفظ المشروع. خلصنا الكورس.','احفظ المشروع. وكده خلصنا كورس ArcGIS Pro كله.','qat-save',{saved:true}]
]);

/*LESSONS_END*/
function proGp(){return `<div class="ph">Geoprocessing ✕</div><div class="fld"><div class="inp">🔍 <span style="color:#999">Find Tools</span></div></div><div class="res"><b>Favorites</b><br><span style="color:#666">Toolboxes · Portal</span></div>`}
function renderPro(s){
 const stg=document.getElementById('stage');
 const keep=['cur','ring','rip'].map(i=>document.getElementById(i)).filter(Boolean);
 let h='';
 const scr=s.scr||'pro';
 if(scr=='win'||scr=='splash'){
  h=`<div style="position:absolute;inset:0;background:linear-gradient(135deg,#1a4d8f,#3b8fd6)"></div><div style="position:absolute;left:0;right:0;bottom:0;height:40px;background:#1f2a3a;display:flex;align-items:center;padding-left:8px;gap:10px"><div data-id="w-start" style="background:#3b9be8;color:#fff;padding:6px 14px;border-radius:4px;font-weight:bold">⊞ Start</div><span style="color:#aab">🔍 Type here to search</span></div>`;
  if(s.sm)h+=`<div style="position:absolute;left:6px;bottom:44px;width:300px;height:360px;background:#2b2f36;color:#eee;padding:10px;border-radius:6px;box-shadow:0 6px 20px #0008"><div style="color:#9ab;margin-bottom:8px">All apps</div><div style="padding:8px">📁 Adobe</div><div style="padding:8px;background:#3a5c88;border-radius:4px" data-id="sm-pro">🌐 ArcGIS Pro</div><div style="padding:8px">📁 Microsoft Office</div></div>`;
  if(scr=='splash')h+=`<div style="position:absolute;inset:150px 300px;background:#13223a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;z-index:10;border:1px solid #6af">ArcGIS Pro<br><span style="font-size:13px;color:#9bd;margin-left:14px">Loading…</span></div>`;
 } else if(scr=='start'||scr=='dialog'){
  h=`<div style="position:absolute;inset:0;background:#f3f4f6;display:flex"><div style="width:240px;background:#fff;border-right:1px solid #ddd;padding:12px"><div style="font-size:18px;font-weight:bold;margin-bottom:12px">ArcGIS Pro</div><div data-id="st-recent"><b>Recent projects</b><div style="color:#666;margin:8px 0">• Sewer_Azba.aprx<br>• Minya_Water.aprx</div><div style="color:#06c">Open another project</div></div><div style="margin-top:20px;color:#666">Settings<br>Learning resources<br>About</div></div><div style="flex:1;padding:24px"><div style="font-size:16px;margin-bottom:12px"><b>New</b></div><div style="display:flex;gap:14px"><div data-id="st-map" class="tile" style="padding:34px 22px;font-size:15px">🗺 Map</div><div class="tile" style="padding:34px 22px;font-size:15px">Catalog</div><div class="tile" style="padding:34px 22px;font-size:15px">Global Scene</div><div class="tile" style="padding:34px 22px;font-size:15px">Local Scene</div><div class="tile" style="padding:34px 22px;font-size:15px">Start without<br>a template</div></div></div></div>`;
  if(scr=='dialog')h+=`<div style="position:absolute;inset:0;background:#0006;z-index:10"></div><div style="position:absolute;left:300px;top:150px;width:500px;background:#fff;border:1px solid #666;z-index:11;box-shadow:0 8px 30px #0008"><div style="background:#0b61a4;color:#fff;padding:7px 12px;font-weight:bold">Create a New Project</div><div style="padding:16px"><div class="fld"><label>Name</label><div class="inp" data-id="dl-name">${s.dname||''}</div></div><div class="fld"><label>Location</label><div class="inp" data-id="dl-loc">${s.dloc||''}</div></div><div class="fld"><label><span class="chk on"></span> Create a new folder for this project</label></div><div style="text-align:right;margin-top:14px"><span class="tbtn pri" data-id="dl-ok">OK</span> <span class="tbtn">Cancel</span></div></div></div>`;
 } else if(scr=='loading'){
  h=`<div style="position:absolute;inset:0;background:#f3f4f6"></div><div style="position:absolute;inset:230px 330px;background:#fff;border:1px solid #888;padding:24px;z-index:5">Creating project…<div class="pb"><i></i></div></div>`;
 } else {
  const bs=s.bs?`<div style="position:absolute;top:54px;left:0;right:0;bottom:22px;background:#fff;z-index:30;display:flex"><div style="width:230px;background:#0b3d6b;color:#fff;padding:10px"><div data-id="bs-back" style="padding:8px;margin-bottom:8px;border-bottom:1px solid #468">⬅ Back</div><div style="padding:6px">New</div><div style="padding:6px">Open</div><div style="padding:6px">Save</div><div style="padding:6px">Save As</div><div style="padding:6px">Export</div><div style="padding:6px" data-id="bs-options">Options</div><div style="padding:6px">Licensing</div><div style="padding:6px">About</div></div><div style="flex:1;padding:22px;color:#333"><b style="font-size:18px">Project</b><br><br>Recent projects and project settings.</div></div>`:'';
  h=`<div class="title">▣ ${s.dname||'Lesson3'} - Map - ArcGIS Pro <span data-id="cmdsearch" style="margin-left:80px;background:#3d3d3d;padding:3px 26px;border-radius:3px;color:#bbb">🔍 Command Search</span><span class="u">👤 islam</span></div>
  <div class="tabs" data-id="tabs"><span data-id="qat" style="padding:5px 10px;color:#ccc;letter-spacing:6px;white-space:nowrap"><span data-id="qat-save">💾</span> ↶ ↷ ▾</span>${TABS.map(t=>`<div class="${s.tab==t?'on':''}" data-id="tab-${t}">${t}</div>`).join('')}</div>
  <div class="rib">${s.rib?customRib(s.rib):proRibbon(s)}</div>
  <div class="main"><div class="pane" style="display:flex;flex-direction:column"><div style="flex:1" data-id="lp-body">${s.lpx?lpxHtml(s):proPane(s)}</div><div style="display:flex;background:#ddd;border-top:1px solid #bbb"><div data-id="lp-contents" style="padding:5px 12px;${s.lp!='catalog'?'background:#fafafa;font-weight:bold':''}">Contents</div><div data-id="lp-catalog" style="padding:5px 12px;${s.lp=='catalog'?'background:#fafafa;font-weight:bold':''}">Catalog</div></div></div>
  <div class="mapv" data-id="mapview">${topoSvg()}${s.shp?shpHtml(s.shp):''}${s.tbl?tblHtml(s.tbl):''}<div style="position:absolute;left:8px;top:6px;background:#fff9;padding:2px 8px;border:1px solid #bbb">Map ✕</div>${s.saved?'<div style="position:absolute;right:12px;top:12px;background:#2e7d32;color:#fff;padding:8px 14px;border-radius:4px">✔ Project saved</div>':''}</div>
  ${s.rp?`<div class="rp">${rpHtml(s.rp)}</div>`:s.gp?`<div class="rp">${proGp()}</div>`:''}</div>
  <div class="status" data-id="status">1:50,000 &nbsp;|&nbsp; 31.2357° E  30.0444° N &nbsp;|&nbsp; ${s.stat||'Selected Features: 0'}</div>${bs}${s.dlg?dlgHtml(s.dlg):''}${s.cm?cmHtml(s.cm):''}`;
 }
 stg.innerHTML=h;keep.forEach(k=>stg.appendChild(k));
}

/* ========== المحرك ========== */
let I=0,playing=false,busy=false,timer=null,gen=0;
const A=new Audio();A.preload='auto';let muted=false,clipP=Promise.resolve(false);let PFX='arc';
const $=id=>document.getElementById(id);
let pendRes=null,activeIndex=0;
const BLOBS={};
function stopClip(){A.onended=A.onerror=A.onplaying=A.onwaiting=null;A.pause();if(pendRes){const r=pendRes;pendRes=null;r(false)}}
function clipUrl(n){return 'audio/'+PFX+'-'+String(n+1).padStart(2,'0')+'.mp3'}
function getBlob(n){const u=clipUrl(n);if(!BLOBS[u])BLOBS[u]=fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(()=>{delete BLOBS[u];return null});return BLOBS[u]}
function prefetchClips(n){try{if(!muted){getBlob(n+1);getBlob(n+2)}}catch(e){}}
function updatePlayer(){const b=$('bplay');if(b)b.textContent=playing?'⏸ إيقاف مؤقت':'▶ كمّل'}
function setStatus(t){const s=$('playerStatus');if(s)s.textContent=t}
function gate(reason,blocked){playing=false;A.pause();updatePlayer();const r=$('autoReason');if(r)r.textContent=reason;const s=$('autoStart');if(s)s.textContent=blocked?'ابدأ':'جرّب الصوت تاني';const g=$('autoGate');if(g)g.classList.remove('hidden');setStatus('الشرح ظاهر، والصوت واقف لحد ما تدوس الزرار.')}
function requestAudio(){const p=A.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name==='AbortError')return;if(e&&e.name==='NotAllowedError')gate('المتصفح منع الصوت التلقائي. دوس ابدأ مرة واحدة والصوت والخطوات يكملوا لوحدهم.',true);else gate('الصوت ما اتحملش. راجع النت، أو استخدم الصوت المحفوظ من قبل.',false)})}
function playClip(n){
 stopClip();if(muted)return Promise.resolve(false);
 return getBlob(n).then(url=>new Promise(res=>{pendRes=res;let done=false;
  const finish=ok=>{if(done)return;done=true;A.onended=A.onerror=null;pendRes=null;res(ok)};
  A.onended=()=>finish(true);
  A.onerror=()=>{setStatus('المقطع ده ما اتحملش، هنكمل بالنص.');finish(false)};
  A.onwaiting=()=>setStatus('جاري تحميل صوت الخطوة...');
  A.onplaying=()=>{if(!playing){A.pause();return}const g=$('autoGate');if(g)g.classList.add('hidden');setStatus('شغال تلقائي، الخطوة اللي بعدها تبدأ لما الصوت يخلص.')};
  setStatus('جاري تحميل صوت الخطوة...');A.src=url||clipUrl(n);requestAudio();prefetchClips(n);
 }));
}
function toggleMute(){muted=!muted;$('bmute').textContent=muted?'🔇 صوت':'🔊 صوت';if(muted){stopClip();const g=$('autoGate');if(g)g.classList.add('hidden');playing=true;updatePlayer();setStatus('الصوت مكتوم، والخطوات بتتنقل لوحدها.')}else replayCurrent()}
function resumePlayback(){playing=true;updatePlayer();const g=$('autoGate');if(g)g.classList.add('hidden');if(!busy){runFrom(activeIndex);return}requestAudio()}
function replayCurrent(){runFrom(activeIndex)}
function stateAt(n){let s=Object.assign({tab:'Map'},T.init||{});for(let k=0;k<n;k++){Object.assign(s,S[k].s);if(S[k].type)s[S[k].type[0]=='search'?'search':S[k].type[0]]=S[k].type[1];if(S[k].then)Object.assign(s,S[k].then[1]);}return s}
let cur;
function ensureCur(){
 const stg=$('stage');
 if(!$('cur')){stg.insertAdjacentHTML('beforeend','<div id="ring"></div><div id="rip"></div><div id="cur"><svg width="22" height="22" viewBox="0 0 22 22"><path d="M2 2 L2 17 L6 13 L9 20 L12 19 L9 12 L15 12 Z" fill="#fff" stroke="#000" stroke-width="1.2"/></svg></div>')}
}
function scaleStage(){const sb=$('sb'),w=sb.clientWidth,h=sb.clientHeight,k=Math.min(w/1100,h/620);const g=$('stage');g.style.transform=`scale(${k})`;g.style.left=Math.max(0,(w-1100*k)/2)+'px';g.style.top=Math.max(0,(h-620*k)/2)+'px';return k}
function pos(id){
 const el=document.querySelector(`#stage [data-id="${id}"]`);if(!el)return null;
 const k=scaleStage(),a=el.getBoundingClientRect(),b=$('stage').getBoundingClientRect();
 return {x:(a.left-b.left)/k,y:(a.top-b.top)/k,w:a.width/k,h:a.height/k};
}
async function sleep(ms){const token=gen;let left=ms*+$('spd').value;while(left>0&&token===gen){await new Promise(r=>setTimeout(r,80));if(playing)left-=80}}
function showText(n){
 const s=S[Math.min(n,S.length-1)];
 $('say').innerHTML=`<small>خطوة ${Math.min(n+1,S.length)} من ${S.length}</small>${s.t}`;
 $('pb').style.width=(n/S.length*100)+'%';
 $('bprev').disabled=n<=0;
}
function ringTo(id){
 const p=pos(id),r=$('ring');if(!p){r.style.opacity=0;return null}
 Object.assign(r.style,{opacity:1,left:(p.x-4)+'px',top:(p.y-4)+'px',width:(p.w+8)+'px',height:(p.h+8)+'px'});return p;
}
async function playStep(n){
 const my=++gen;busy=true;clipP=playClip(n);
 const stp=S[n];
 render(stateAt(n));ensureCur();showText(n);
 let p=ringTo(stp.id);
 if(p){const c=$('cur');c.style.left=(p.x+Math.min(p.w*0.5,60))+'px';c.style.top=(p.y+p.h*0.55)+'px';}
 await sleep(1700);if(my!=gen)return;
 const rp=$('rip');if(p){rp.style.left=(p.x+Math.min(p.w*0.5,60))+'px';rp.style.top=(p.y+p.h*0.55)+'px';rp.classList.remove('go');void rp.offsetWidth;rp.classList.add('go');}
 await sleep(350);if(my!=gen)return;
 if(stp.type){
   const [k,v]=stp.type;const base=stateAt(n);const key=k=='search'?'search':k;
   Object.assign(base,stp.s);
   for(let i=1;i<=v.length;i++){base[key]=v.slice(0,i);render(base);ensureCur();ringTo(stp.id);await sleep(45);if(my!=gen)return;}
 }
 render(stateAt(n+1));ensureCur();
 if(stp.then){await sleep(stp.then[0]);if(my!=gen)return;render(stateAt(n+1));ensureCur();}
 $('ring').style.opacity=0;
 await clipP;if(my!==gen)return;
 if(muted)await sleep(1600+stp.t.length*30);else await sleep(350);
 if(my!==gen)return;
 I=n+1;$('pb').style.width=(I/S.length*100)+'%';busy=false;
}
function stateAtAfter(n){return stateAt(n)}
async function runFrom(n){stopClip();gen++;busy=false;I=n;activeIndex=n;playing=true;updatePlayer();while(playing&&I<S.length){activeIndex=I;savePos();const pending=playStep(I);const token=gen;await pending;if(token!==gen)return;while(!playing&&token===gen)await new Promise(r=>setTimeout(r,100));if(token!==gen)return;}if(I>=S.length)setPlayEnd()}
function setPlayEnd(){playing=false;updatePlayer();setStatus('انتهت المهمة ✅');$('say').innerHTML='<small>انتهت المهمة ✅</small>خلصنا الدرس. دوس "من الأول" لو عايز تعيد العرض.'}
function toggle(){if(playing){playing=false;A.pause();updatePlayer();setStatus('متوقف مؤقتًا. دوس كمّل لما تكون جاهز.')}else resumePlayback()}
function previewStep(n){stopClip();gen++;busy=false;playing=false;I=Math.max(0,Math.min(n,S.length-1));activeIndex=I;render(stateAt(I));ensureCur();showText(I);ringTo(S[I].id);const g=$('autoGate');if(g)g.classList.add('hidden');updatePlayer();setStatus('دوس كمّل لتشغيل الخطوة دي تلقائي.')}
function nextManual(){previewStep(activeIndex+1)}
function prev(){previewStep(activeIndex-1)}
function restart(){RESUME=-1;try{localStorage.removeItem('sim-pos')}catch(e){}runFrom(0)}
/* ========== الصفحات ========== */
function showHome(){stopClip();gen++;busy=false;playing=false;$('home').classList.remove('hidden');$('task').classList.add('hidden');$('simbox').classList.add('hidden');history.replaceState(null,'',location.pathname)}
let RESUME=-1;function savePos(){try{localStorage.setItem('sim-pos',JSON.stringify({app:'arcpro',task:T.id,step:activeIndex,ts:Date.now()}))}catch(e){}}
function openTask(id){RESUME=-1;stopClip();gen++;busy=false;playing=false;const t=TASKS.find(x=>x.id==id)||TASKS.find(x=>x.course)||TASKS[0];T=t;S=t.steps;PFX=t.audio||'arc';$('home').classList.add('hidden');$('task').classList.remove('hidden');$('simbox').classList.add('hidden');$('tcard').classList.remove('hidden');$('tt').textContent=t.title;$('tdesc').innerHTML=t.desc;$('tips').innerHTML=t.tips.map(x=>`<li>${x}</li>`).join('');location.hash='#'+t.id;window.scrollTo(0,0);try{const sp=JSON.parse(localStorage.getItem('sim-pos')||'null');if(sp&&sp.app==='arcpro'&&sp.task===t.id&&sp.step>0&&sp.step<S.length)RESUME=sp.step}catch(e){}startSim()}
function closeSim(){stopClip();gen++;playing=false;busy=false;$('simbox').classList.add('hidden')}
function startSim(){stopClip();gen++;busy=false;$('simbox').classList.remove('hidden');const g=$('autoGate');if(g)g.classList.add('hidden');scaleStage();runFrom(RESUME>0?RESUME:0);if(RESUME>0){$('playerStatus').textContent='بنكمل من آخر نقطة وقفت عندها (خطوة '+(RESUME+1)+' من '+S.length+'). دوس «من الأول» لو عايز تبدأ من البداية.';}setTimeout(scaleStage,50)}
function firstTaskId(){const c=(typeof COURSE!=='undefined'?COURSE:[]);for(const x of c){const t=TASKS.find(y=>y.course==x[0]);if(t)return t.id}return TASKS[0].id}
(()=>{const H=new Set(["arc", "l01", "l02", "l03", "l04", "l05", "l06", "l07", "l08", "l09", "l10", "l11", "l12", "l13", "l14", "l15", "l16", "l17", "l18", "l19", "l20", "l21", "l22", "l23", "l24", "l25", "l26", "l27", "l28", "l29", "l30", "l31", "l32", "l33", "l34", "l35", "l36", "l37", "l38", "l39", "l40", "l41", "l42", "l43", "l44", "l45", "l46"]);for(let i=TASKS.length-1;i>=0;i--)if(!H.has(TASKS[i].audio||'arc'))TASKS.splice(i,1)})();$('tlist').innerHTML='<h3 style="margin:4px 0 8px;color:#9db3c8">الكورس بالترتيب</h3>'+COURSE.map(c=>{const t=TASKS.find(x=>x.course==c[0]);const nn=String(c[0]).padStart(2,'0');return t?`<div class="card t" onclick="openTask('${t.id}')"><div class="num">${c[0]}</div><div><b>${t.title}</b></div></div>`:`<div class="card t soon"><div class="num">${c[0]}</div><div>الدرس ${c[0]}: ${c[1]} <small>(قريباً)</small></div></div>`}).join('')+'<h3 style="margin:14px 0 8px;color:#9db3c8">دروس إضافية</h3>'+TASKS.filter(t=>!t.course).map(t=>`<div class="card t" onclick="openTask('${t.id}')"><div class="num">★</div><div><b>${t.title}</b></div></div>`).join('')
window.addEventListener('resize',scaleStage);window.addEventListener('orientationchange',()=>setTimeout(scaleStage,200));
const qs=new URLSearchParams(location.search);
if(qs.has('s')){openTask(location.hash.slice(1)||firstTaskId());previewStep(+qs.get('s'))}
else openTask(location.hash.slice(1)||firstTaskId());
