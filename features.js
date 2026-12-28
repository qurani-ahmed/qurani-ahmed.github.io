(()=>{
"use strict";
const $=id=>document.getElementById(id);
const state={view:"home",count:Number(localStorage.getItem("qurani-tasbeeh")||0),adhkarIndex:0};
const adhkar=[
{group:"أذكار الصباح",items:[
["أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.","مسلم"],
["اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور.","أبو داود والترمذي"],
["رضيت بالله ربًا، وبالإسلام دينًا، وبمحمد ﷺ نبيًا.","أبو داود والترمذي"],
["سبحان الله وبحمده.","مسلم — مائة مرة"]
]},
{group:"أذكار المساء",items:[
["أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.","مسلم"],
["اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير.","أبو داود والترمذي"],
["رضيت بالله ربًا، وبالإسلام دينًا، وبمحمد ﷺ نبيًا.","أبو داود والترمذي"]
]},
{group:"أذكار بعد الصلاة",items:[
["أستغفر الله، أستغفر الله، أستغفر الله. اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام.","مسلم"],
["سبحان الله، والحمد لله، والله أكبر.","البخاري ومسلم — ثلاثًا وثلاثين"]
]},
{group:"أذكار متنوعة",items:[
["لا حول ولا قوة إلا بالله.","البخاري ومسلم"],
["اللهم صل وسلم على نبينا محمد.","ذكر عام"]
]}
];
const names=[["الله","اسم الذات الإلهية، الجامع لجميع صفات الكمال"],["الرحمن","ذو الرحمة الواسعة التي وسعت كل شيء"],["الرحيم","ذو الرحمة الواصلة إلى عباده"],["الملك","المالك المتصرف في خلقه"],["القدوس","المنزه عن كل نقص"],["السلام","السالم من كل نقص وآفة"],["المؤمن","واهب الأمن والأمان لعباده"],["المهيمن","الرقيب الحافظ لكل شيء"],["العزيز","الغالب الذي لا يُغلب"],["الجبار","الذي تنفذ مشيئته ويجبر كسر عباده"],["المتكبر","المتفرد بالعظمة والكبرياء"],["الخالق","الموجد للأشياء من العدم"],["البارئ","الذي خلق الخلق بريئًا من التفاوت"],["المصور","الذي أعطى كل مخلوق صورته"],["الغفار","كثير المغفرة والستر"],["القهار","الغالب لكل شيء"],["الوهاب","كثير العطاء بلا مقابل"],["الرزاق","المتكفل بأرزاق خلقه"],["الفتاح","الذي يفتح أبواب الرحمة والخير"],["العليم","المحيط علمه بكل شيء"],["القابض","الذي يقبض الرزق والأرواح بحكمته"],["الباسط","الذي يوسع الرزق والرحمة"],["الخافض","الذي يخفض من يشاء بحكمته"],["الرافع","الذي يرفع من يشاء بفضله"],["المعز","الذي يمنح العزة لمن يشاء"],["المذل","الذي يذل من يشاء بعدله"],["السميع","الذي يسمع كل الأصوات"],["البصير","الذي يرى كل شيء"],["الحكم","الذي يحكم بالحق"],["العدل","المنزه عن الظلم والجور"],["اللطيف","الرفيق بعباده، العالم بدقائق الأمور"],["الخبير","العالم ببواطن الأمور"],["الحليم","الذي لا يعجل بالعقوبة"],["العظيم","صاحب العظمة والكمال"],["الغفور","الذي يكثر مغفرته لعباده"],["الشكور","الذي يثيب على العمل القليل بالجزاء الكثير"],["العلي","المتعالي فوق خلقه قدرًا وقهرًا"],["الكبير","العظيم الذي كل شيء دونه"],["الحفيظ","الحافظ لكل شيء"],["المقيت","الموصل أقوات الخلق"],["الحسيب","الكافي لعباده والمحاسب لهم"],["الجليل","العظيم ذو الجلال"],["الكريم","كثير الخير والعطاء"],["الرقيب","المطلع على كل شيء"],["المجيب","الذي يجيب دعاء من دعاه"],["الواسع","الذي وسعت رحمته وعلمه كل شيء"],["الحكيم","الذي يضع الأشياء في مواضعها"],["الودود","المحب لعباده المؤمنين"],["المجيد","العظيم الشريف كثير الإحسان"],["الباعث","الذي يبعث الخلق يوم القيامة"],["الشهيد","المطلع على كل شيء"],["الحق","الثابت الذي لا شك فيه"],["الوكيل","الكفيل بأمور عباده"],["القوي","صاحب القوة التامة"],["المتين","الشديد الذي لا يلحقه ضعف"],["الولي","ناصر المؤمنين ومتولي أمورهم"],["الحميد","المستحق للحمد والثناء"],["المحصي","الذي أحاط بكل شيء عددًا وعلمًا"],["المبدئ","الذي بدأ خلق الأشياء"],["المعيد","الذي يعيد الخلق بعد الموت"],["المحيي","واهب الحياة"],["المميت","مقدر الموت على خلقه"],["الحي","الدائم الحياة الذي لا يموت"],["القيوم","القائم بنفسه والمقيم لشؤون خلقه"],["الواجد","الذي لا يعوزه شيء"],["الماجد","الكامل في المجد والشرف"],["الواحد","المتفرد الذي لا شريك له"],["الصمد","السيد المقصود في الحوائج"],["القادر","الذي لا يعجزه شيء"],["المقتدر","تام القدرة على كل شيء"],["المقدم","الذي يقدم من يشاء بحكمته"],["المؤخر","الذي يؤخر من يشاء بحكمته"],["الأول","الذي ليس قبله شيء"],["الآخر","الذي ليس بعده شيء"],["الظاهر","العالي فوق كل شيء"],["الباطن","المحيط بكل شيء علمًا"],["الوالي","مالك الأشياء والمتصرف فيها"],["المتعالي","المنزه عن صفات الخلق"],["البر","كثير الإحسان واللطف"],["التواب","الذي يوفق عباده للتوبة ويقبلها"],["المنتقم","الذي يعاقب من يستحق العقوبة بعدله"],["العفو","الذي يمحو الذنوب ويتجاوز عنها"],["الرؤوف","شديد الرحمة بعباده"],["مالك الملك","المتصرف في ملكه كما يشاء"],["ذو الجلال والإكرام","صاحب العظمة والكبرياء والفضل"],["المقسط","العادل الذي يقيم القسط"],["الجامع","الذي يجمع الخلق ليوم لا ريب فيه"],["الغني","المستغني عن خلقه"],["المغني","الذي يغني من يشاء من عباده"],["المانع","الذي يمنع بحكمته ويعطي بحكمته"],["الضار","الذي يقدر الضر وفق حكمته"],["النافع","الذي يقدر النفع ويوصله إلى خلقه"],["النور","هادي السماوات والأرض ومنورهما"],["الهادي","الذي يهدي عباده إلى الحق"],["البديع","الذي أبدع الخلق بلا مثال سابق"],["الباقي","الدائم الذي لا يفنى"],["الوارث","الباقي بعد فناء خلقه"],["الرشيد","الذي يرشد خلقه إلى مصالحهم"],["الصبور","الذي لا يعجل بالعقوبة"]];\nconst hadith=[
["إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى.","متفق عليه — صحيح البخاري وصحيح مسلم"],
["من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت.","متفق عليه"],
["لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه.","متفق عليه"],
["من سلك طريقًا يلتمس فيه علمًا سهّل الله له به طريقًا إلى الجنة.","صحيح مسلم"]
];
function shell(){
 const s=$("featuresSection");if(!s)return;
 s.innerHTML=`<div class="fx-head"><span class="eyebrow">مساحتك الإيمانية</span><h2>المزيد من قرآني</h2><p>أدوات يومية للذكر والعبادة والتعلّم.</p></div>
 <div class="fx-grid">
 <button class="fx-card" data-fx="adhkar"><span>۞</span><b>الأذكار</b><small>الصباح والمساء وبعد الصلاة</small></button>
 <button class="fx-card" data-fx="names"><span>ﷲ</span><b>أسماء الله الحسنى</b><small>الأسماء ومعانيها</small></button>
 <button class="fx-card" data-fx="hadith"><span>ﷺ</span><b>الأحاديث</b><small>أحاديث مختارة مع التخريج</small></button>
 <button class="fx-card" data-fx="tasbeeh"><span>◉</span><b>المسبحة</b><small>عداد تسبيح يحفظ تقدمك</small></button>
 <button class="fx-card" data-fx="qibla"><span>⌖</span><b>اتجاه القبلة</b><small>تحديد الاتجاه من موقعك</small></button>\n <button class="fx-card" data-fx="radio"><span>📻</span><b>إذاعة القرآن الكريم</b><small>بث مباشر من القاهرة</small></button>
 <button class="fx-card" data-fx="calendar"><span>☾</span><b>التاريخ الهجري</b><small>التاريخ الهجري والميلادي</small></button>
 </div><div id="fx-panel" class="fx-panel"><div class="fx-empty">اختر إحدى الخدمات للبدء.</div></div>`;
 s.querySelectorAll("[data-fx]").forEach(b=>b.addEventListener("click",()=>open(b.dataset.fx)));
}
function show(active="extras"){
 ["homeSection","toolsSection","surahSection","juzSection","reader","searchResults","bookmarks","settingsSection"].forEach(id=>{if($(id))$(id).hidden=true});
 $("featuresSection").hidden=false;
 document.querySelectorAll(".bottom-nav [data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===active));
}
function open(type){
 state.view=type;const p=$("fx-panel");
 if(type==="adhkar"){p.innerHTML=`<div class="fx-panel-head"><h3>الأذكار</h3><select id="fx-adhkar-group">${adhkar.map((x,i)=>`<option value="${i}">${x.group}</option>`).join("")}</select></div><div id="fx-adhkar-list"></div>`;const sel=$("fx-adhkar-group");sel.onchange=()=>renderAdhkar(+sel.value);renderAdhkar(0);}
 if(type==="names"){p.innerHTML=`<div class="fx-names-head"><h3>أسماء الله الحسنى</h3><p>٩٩ اسمًا لله تعالى مع معانيها</p><input id="fx-names-search" type="search" placeholder="ابحث في الأسماء أو المعاني..." aria-label="ابحث في أسماء الله الحسنى"></div><div id="fx-names-list" class="fx-names-list"></div>`;const render=()=>{const q=($("fx-names-search").value||"").trim();const filtered=names.filter(x=>!q||x[0].includes(q)||x[1].includes(q));$("fx-names-list").innerHTML=filtered.map((x,i)=>`<article class="fx-name-card"><b>${x[0]}</b><p>${x[1]}</p></article>`).join("")||'<p class="fx-empty">لا توجد نتائج مطابقة.</p>'};$("fx-names-search").oninput=render;render();}
 if(type==="hadith"){p.innerHTML='<h3>أحاديث نبوية مختارة</h3>'+hadith.map((h,i)=>`<article class="fx-quote"><b>حديث ${i+1}</b><p>${h[0]}</p><small>${h[1]}</small></article>`).join("")}
 if(type==="tasbeeh"){p.innerHTML=`<div class="fx-tasbeeh"><span class="eyebrow">المسبحة الإلكترونية</span><h3>سبّح واذكر الله</h3><div id="fx-count" class="fx-count">${state.count}</div><button id="fx-add" class="fx-count-btn">تسبيح</button><div class="fx-actions"><button id="fx-reset" class="soft">تصفير العداد</button><button id="fx-sub" class="soft">تراجع</button></div><small>يُحفظ العدد على هذا الجهاز.</small></div>`; $("fx-add").onclick=()=>setCount(state.count+1);$("fx-sub").onclick=()=>setCount(Math.max(0,state.count-1));$("fx-reset").onclick=()=>setCount(0);}
 if(type==="qibla"){p.innerHTML='<div class="fx-qibla"><h3>اتجاه القبلة</h3><p>اسمح بالوصول إلى موقعك لمعرفة اتجاه القبلة بالنسبة إلى الشمال.</p><button id="fx-qibla-start">تحديد موقعي والاتجاه</button><div id="fx-qibla-result" class="fx-empty">لم يتم تحديد الاتجاه بعد.</div><small>قد تحتاج إلى معايرة بوصلة الهاتف. يعمل تحديد الاتجاه على الأجهزة التي تدعم مستشعر البوصلة.</small></div>';$("fx-qibla-start").onclick=qibla;}
 if(type==="radio"){p.innerHTML=`<div class="fx-radio"><span class="eyebrow">بث مباشر</span><h3>إذاعة القرآن الكريم من القاهرة</h3><p>استمع إلى البث الإذاعي المباشر أثناء استخدام قرآني.</p><div class="fx-radio-live"><i></i> بث إذاعي مباشر</div><p class="fx-radio-hint">مشغّل الإذاعة ظاهر أعلى الشاشة ويمكنك التنقل داخل التطبيق أثناء الاستماع.</p><div id="fx-radio-status" class="fx-qibla-status" aria-live="polite">اضغط تشغيل لبدء الاستماع.</div><button id="fx-radio-retry" class="soft">إعادة الاتصال</button><small>يحتاج التشغيل إلى اتصال بالإنترنت. قد يتوقف البث مؤقتًا إذا تغيّر رابط الإذاعة أو انقطع الاتصال.</small></div>`;initRadio();}
 if(type==="calendar"){const now=new Date();p.innerHTML=`<div class="fx-calendar"><h3>التاريخ اليوم</h3><div class="fx-date-card"><small>التاريخ الهجري</small><b>${new Intl.DateTimeFormat("ar-EG-u-ca-islamic",{dateStyle:"full"}).format(now)}</b></div><div class="fx-date-card"><small>التاريخ الميلادي</small><b>${new Intl.DateTimeFormat("ar-EG",{dateStyle:"full"}).format(now)}</b></div><small>قد يختلف التاريخ الهجري يومًا حسب اعتماد رؤية الهلال في بلدك.</small></div>`;}
}
function renderAdhkar(i){$("fx-adhkar-list").innerHTML=adhkar[i].items.map((x,n)=>`<article class="fx-quote"><p>${x[0]}</p><small>المصدر: ${x[1]}</small></article>`).join("")}
function setCount(n){state.count=n;localStorage.setItem("qurani-tasbeeh",String(n));$("fx-count").textContent=n;if(n&&n%33===0&&navigator.vibrate)navigator.vibrate(30)}
let qiblaBearing=0,qiblaHeading=null,qiblaListener=null,qiblaWatchId=null,qiblaLocation=null;
function calculateQibla(lat,lon){
 const a=Math.PI/180,phi1=lat*a,phi2=21.4225*a,dLon=(39.8262-lon)*a;
 const y=Math.sin(dLon),x=Math.cos(phi1)*Math.tan(phi2)-Math.sin(phi1)*Math.cos(dLon);
 return (Math.atan2(y,x)*180/Math.PI+360)%360;
}
function qibla(){
 const out=$("fx-qibla-result");
 if(!navigator.geolocation){out.textContent="المتصفح لا يدعم تحديد الموقع. افتح قرآني في Chrome.";return}
 if(qiblaWatchId!==null){navigator.geolocation.clearWatch(qiblaWatchId);qiblaWatchId=null}
 qiblaLocation=null;qiblaHeading=null;
 out.innerHTML='<div class="fx-compass-wrap"><div class="fx-compass-live" id="fx-compass-live"><div class="fx-compass-ticks"></div><span class="fx-north">ش</span><span class="fx-east">ق</span><span class="fx-south">ج</span><span class="fx-west">غ</span><div class="fx-qibla-needle" id="fx-qibla-needle"><i></i><b>⌖</b></div></div><strong class="fx-qibla-degree" id="fx-qibla-degree">—</strong><p>اتجاه القبلة من موقعك</p><div class="fx-qibla-status" id="fx-qibla-status">جارٍ تحديد موقعك وتشغيل البوصلة…</div><small id="fx-qibla-accuracy"></small></div>';
 enableQiblaSensor();
 qiblaWatchId=navigator.geolocation.watchPosition(pos=>{
  qiblaLocation={lat:pos.coords.latitude,lon:pos.coords.longitude};
  qiblaBearing=calculateQibla(qiblaLocation.lat,qiblaLocation.lon);
  const accuracy=$("fx-qibla-accuracy"),degree=$("fx-qibla-degree"),status=$("fx-qibla-status");
  if(accuracy)accuracy.textContent="دقة الموقع التقريبية: "+Math.round(pos.coords.accuracy)+" متر";
  if(degree)degree.textContent=qiblaBearing.toFixed(0)+"°";
  renderQiblaNeedle();
  if(status)status.textContent=qiblaHeading===null?"تم تحديد موقعك. جارٍ انتظار قراءة بوصلة الهاتف…":"البوصلة تعمل ويتم تحديث الموقع والاتجاه تلقائيًا.";
 },e=>{
  const status=$("fx-qibla-status");
  const msg=e.code===1?"إذن الموقع مرفوض. فعّل إذن الموقع لقرآني من إعدادات المتصفح.":e.code===3?"انتهت مهلة تحديد الموقع. شغّل GPS وحاول في مكان مفتوح.":"تعذر تحديد الموقع. تأكد من تشغيل GPS والسماح للمتصفح باستخدام الموقع.";
  if(status)status.textContent=msg;
 },{enableHighAccuracy:true,timeout:30000,maximumAge:5000});
}

async function enableQiblaSensor(){
 const status=$("fx-qibla-status");
 try{
  if(typeof DeviceOrientationEvent==="undefined"){status.textContent="مستشعر اتجاه الهاتف غير مدعوم في هذا المتصفح.";return}
  if(typeof DeviceOrientationEvent.requestPermission==="function"){
   const permission=await DeviceOrientationEvent.requestPermission();
   if(permission!=="granted"){status.textContent="لم يتم السماح باستخدام مستشعر الاتجاه.";return}
  }
  if(qiblaListener){
   window.removeEventListener("deviceorientation",qiblaListener,true);
   window.removeEventListener("deviceorientationabsolute",qiblaListener,true);
  }
  let gotReading=false;
  qiblaListener=e=>{
   let heading=null;
   if(typeof e.webkitCompassHeading==="number"&&Number.isFinite(e.webkitCompassHeading)){
    heading=e.webkitCompassHeading;
   }else if(typeof e.alpha==="number"&&Number.isFinite(e.alpha)){
    const angle=(screen.orientation&&typeof screen.orientation.angle==="number")?screen.orientation.angle:(window.orientation||0);
    heading=(360-e.alpha+angle+360)%360;
   }
   if(heading===null)return;
   qiblaHeading=heading;gotReading=true;renderQiblaNeedle();
   if(status)status.textContent="مستشعر الهاتف يقرأ الاتجاه — حرّك الهاتف لتوجيه السهم.";
  };
  window.addEventListener("deviceorientationabsolute",qiblaListener,true);
  window.addEventListener("deviceorientation",qiblaListener,true);
  status.textContent="بانتظار قراءة مستشعر اتجاه الهاتف…";
  setTimeout(()=>{if(!gotReading&&status&&status.isConnected)status.textContent="الموقع يعمل، لكن الهاتف لم يرسل قراءة بوصلة. افتح الصفحة في Chrome وفعّل إذن الحركة والبوصلة من إعدادات الهاتف.";},4000);
 }catch(err){if(status)status.textContent="تعذر تشغيل مستشعر الاتجاه. افتح الموقع في Chrome واسمح بإذن الحركة."}
}
function renderQiblaNeedle(){
 const needle=$("fx-qibla-needle"),degree=$("fx-qibla-degree");
 if(!needle)return;
 if(qiblaHeading===null){needle.style.transform=`rotate(${qiblaBearing}deg)`;return}
 const relative=(qiblaBearing-qiblaHeading+360)%360;
 needle.style.transform=`rotate(${relative}deg)`;
 if(degree)degree.textContent=`${qiblaBearing.toFixed(0)}°`;
}


let radioHls=null,radioScriptPromise=null;
const RADIO_STREAM="https://stream.radiojar.com/8s5u5tpdtwzuv";
function loadHlsLibrary(){
 if(window.Hls)return Promise.resolve(true);
 if(radioScriptPromise)return radioScriptPromise;
 radioScriptPromise=new Promise(resolve=>{
  const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";
  s.onload=()=>resolve(!!window.Hls);s.onerror=()=>resolve(false);document.head.appendChild(s);
 });
 return radioScriptPromise;
}
async function initRadio(){
 const audio=$("fx-radio-audio"),status=$("radioDockStatus"),dock=$("radioDock"),playBtn=$("radioDockPlay");
 const panelStatus=$("fx-radio-status");
 if(!audio||!status||!dock)return;
 dock.hidden=false;
 if(radioHls){radioHls.destroy();radioHls=null;}
 audio.pause();audio.removeAttribute("src");audio.load();
 audio.src=RADIO_STREAM;audio.load();
 status.textContent="جارٍ الاتصال…";
 if(panelStatus)panelStatus.textContent="استخدم المشغّل أعلى الشاشة للتحكم في الإذاعة.";
 audio.onplaying=()=>{status.textContent="يعمل الآن";dock.classList.add("is-playing");if(playBtn)playBtn.textContent="Ⅱ";};
 audio.onpause=()=>{status.textContent="متوقف";dock.classList.remove("is-playing");if(playBtn)playBtn.textContent="▶";};
 audio.onerror=()=>{status.textContent="تعذر الاتصال";dock.classList.remove("is-playing");};
 const start=()=>audio.play().catch(()=>{status.textContent="اضغط تشغيل";});
 if(playBtn)playBtn.onclick=()=>audio.paused?start():audio.pause();
 start();
}

window.openQuraniFeature=function(type){show("extras");open(type);const section=$("featuresSection");if(section)section.scrollIntoView({behavior:"smooth",block:"start"});};
document.addEventListener("click",function(event){
 const service=event.target.closest("[data-open]");
 if(service){
  event.preventDefault();
  event.stopImmediatePropagation();
  window.openQuraniFeature(service.dataset.open);
  return;
 }
 const nav=event.target.closest(".bottom-nav [data-tab]");
 if(!nav)return;
 if(nav.dataset.tab==="extras"){
  event.preventDefault();event.stopImmediatePropagation();show("extras");
 }else if(nav.dataset.tab==="adhkar"||nav.dataset.tab==="hadiths"){
  event.preventDefault();event.stopImmediatePropagation();
  show("extras");open(nav.dataset.tab==="adhkar"?"adhkar":"hadith");
 }
},true);
function init(){
 document.querySelectorAll('.bottom-nav [data-tab]').forEach(nav=>{
  if(nav.dataset.tab==="extras")nav.onclick=()=>show("extras");
  if(nav.dataset.tab==="adhkar")nav.onclick=()=>{show("adhkar");open("adhkar")};
  if(nav.dataset.tab==="hadiths")nav.onclick=()=>{show("hadiths");open("hadith")};
 });
 document.querySelectorAll("[data-open]").forEach(btn=>btn.onclick=()=>window.openQuraniFeature(btn.dataset.open));
 const old=window.showTab;
 if(typeof old==="function")window.showTab=function(tab){$("featuresSection").hidden=true;return old(tab)};
 shell();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();