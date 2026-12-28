const NAMES=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
const $=id=>document.getElementById(id);
const marksKey="qurani-bookmarks",lastKey="qurani-last",pageMarksKey="qurani-page-bookmarks";
let surahs=[],pages=[],pageNo=1,fontSize=25,deferredInstall=null,audioFiles=[],audioIndex=0,tafsirResources=[];
// Capture the install event immediately; load() fetches Quran data before init() runs.
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;const b=document.getElementById("installBtn");if(b)b.hidden=false;});
addEventListener("appinstalled",()=>{deferredInstall=null;const b=document.getElementById("installBtn");if(b){b.hidden=true;b.textContent="تم تثبيت التطبيق";}});
function bindInstallButton(){
 const b=document.getElementById("installBtn");if(!b)return;
 b.onclick=async()=>{
  if(!deferredInstall){alert("التثبيت المباشر غير متاح من المتصفح حالياً. افتح الموقع في Google Chrome وانتظر تحميله بالكامل. إذا لم تظهر نافذة التثبيت، فالمتصفح لم يوفّر خيار التثبيت بعد.");return;}
  const promptEvent=deferredInstall;deferredInstall=null;
  try{await promptEvent.prompt();const choice=await promptEvent.userChoice;if(choice&&choice.outcome==="accepted")b.hidden=true;}
  catch(e){deferredInstall=promptEvent;alert("تعذر فتح نافذة التثبيت. حاول مرة أخرى.");}
 };
}
bindInstallButton();
const readJSON=(key,fallback=[])=>{try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback))}catch(e){return fallback}};
const marks=()=>readJSON(marksKey,[]);
const pageMarks=()=>readJSON(pageMarksKey,[]);
function norm(s){return s.normalize("NFD").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").trim().toLowerCase()}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function load(){
 const chunks=await Promise.all(Array.from({length:11},(_,i)=>fetch("data/quran-"+String(i+1).padStart(2,"0")+".txt").then(r=>{if(!r.ok)throw Error("تعذر تحميل بيانات القرآن");return r.text()})));
 const grouped=Array.from({length:114},()=>[]);
 chunks.join("\n").split(/\r?\n/).forEach(line=>{const m=line.match(/^(\d+)\|(\d+)\|(.+)$/);if(m)grouped[+m[1]-1].push({s:+m[1],n:+m[2],text:m[3]})});
 surahs=NAMES.map((name,i)=>({n:i+1,name,verses:grouped[i]}));
 if(surahs.reduce((n,s)=>n+s.verses.length,0)!==6236)throw Error("بيانات القرآن غير مكتملة؛ أعد تحميل الصفحة");
 const starts=await fetch("data/pages.json").then(r=>{if(!r.ok)throw Error("تعذر تحميل تقسيم صفحات المصحف");return r.json()});
 if(starts.length!==604)throw Error("تقسيم الصفحات غير مكتمل");
 const all=surahs.flatMap(s=>s.verses);
 pages=starts.map((st,i)=>{const next=starts[i+1];return{no:i+1,start:st,verses:all.filter(v=>(v.s>st.sura||(v.s===st.sura&&v.n>=st.aya))&&(!next||v.s<next.sura||(v.s===next.sura&&v.n<next.aya))) }});
}
function showTab(tab){
 const ids={home:"homeSection",surahs:"surahSection",juz:"juzSection",bookmarks:"bookmarks",settings:"settingsSection",search:"toolsSection",reader:"reader"};
 ["homeSection","toolsSection","surahSection","juzSection","reader","searchResults","bookmarks","settingsSection"].forEach(id=>$(id).hidden=true);
 if(tab==="search"){$("toolsSection").hidden=false;$("searchResults").hidden=!!$("search").value; if(!$("search").value)$("surahSection").hidden=true}
 else $(ids[tab]||"homeSection").hidden=false;
 document.querySelectorAll(".bottom-nav [data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
 $("audioDock").hidden=tab!=="reader"||!audioFiles.length;
}
function listSurahs(){
 $("surahList").innerHTML=surahs.map(s=>'<button class="surah" data-s="'+s.n+'"><span>'+s.name+'</span><b>'+s.n+'</b></button>').join("");
 document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{const s=+b.dataset.s;const p=pages.findIndex(x=>x.verses.some(v=>v.s===s));openPage(p<0?1:p+1)});
}
function renderJuz(){
 const starts=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
 $("juzList").innerHTML=starts.map((p,i)=>'<button class="juz-card" data-juz="'+p+'"><span class="juz-number">'+String(i+1).padStart(2,"0")+'</span><span><b>الجزء '+(i+1)+'</b><small>صفحة '+p+'</small></span><span>←</span></button>').join("");
 document.querySelectorAll("[data-juz]").forEach(b=>b.onclick=()=>openPage(+b.dataset.juz));
}
async function downloadAllPages(){
 const button=$("downloadPagesBtn"),status=$("pageDownloadStatus");
 if(!("caches"in window)){status.textContent="المتصفح لا يدعم حفظ الصفحات دون إنترنت.";return}
 if(!confirm("سيتم تنزيل صور المصحف الـ604 صفحة على جهازك. قد تحتاج إلى مساحة تخزين كبيرة واتصال واي فاي. هل تريد المتابعة؟"))return;
 button.disabled=true;
 let saved=0,failed=0;
 try{
  if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();
  const cache=await caches.open("qurani-pages-v1");
  for(let n=1;n<=604;n++){
   const url="https://raw.githubusercontent.com/akram-seid/quran-hd-images/main/images/"+String(n).padStart(3,"0")+".jpg";
   const request=new Request(url,{mode:"no-cors"});
   if(await cache.match(request)){saved++}
   else{
    try{
     const response=await fetch(request);
     if(response.type!=="opaque"&&!response.ok)throw Error("download");
     await cache.put(request,response.clone());saved++;
    }catch(e){failed++}
   }
   status.textContent="تم حفظ "+saved+" من 604 صفحة"+(failed?" · تعذر حفظ "+failed:"")+" ("+n+"/604)";
  }
  status.textContent=failed===0?"اكتمل تنزيل صور المصحف الـ604 صفحة. يمكنك القراءة دون إنترنت.":"تم حفظ "+saved+" صفحة، وتعذر تنزيل "+failed+" صفحة. اضغط الزر مرة أخرى لاستكمال الناقص.";
 }catch(e){status.textContent="توقف التنزيل. تم حفظ "+saved+" صفحة؛ يمكنك إعادة المحاولة لاستكمال الباقي."}
 finally{button.disabled=false}
}
function openPage(n){
 pageNo=Math.max(1,Math.min(604,Number(n)||1));const p=pages[pageNo-1];
 showTab("reader");$("pageNumber").textContent="صفحة "+pageNo+" من 604";$("pageInput").value=pageNo;
 const img=document.createElement("img");img.className="mushaf-image";img.src="https://raw.githubusercontent.com/akram-seid/quran-hd-images/main/images/"+String(pageNo).padStart(3,"0")+".jpg";img.alt="صفحة "+pageNo+" من المصحف الشريف";img.loading="eager";img.decoding="async";
 img.onerror=()=>{$("pageContent").innerHTML='<div class="error">تعذر تحميل صورة الصفحة. تحقق من اتصال الإنترنت.</div>'};
 $("pageContent").replaceChildren(img);
 $("pageStart").textContent=NAMES[p.start.sura-1]+" · الآية "+p.start.aya;
 $("continueTitle").textContent=NAMES[p.start.sura-1];$("continueMeta").textContent="صفحة "+pageNo+" من 604";
 $("prevPage").disabled=pageNo===1;$("nextPage").disabled=pageNo===604;
 $("pageContent").scrollTop=0;localStorage.setItem(lastKey,String(pageNo));updatePageMarkButton();
 const url=new URL(location.href);url.searchParams.set("page",pageNo);history.replaceState(null,"",url);
}
function toggleMark(key){let m=marks();m=m.includes(key)?m.filter(x=>x!==key):m.concat(key);localStorage.setItem(marksKey,JSON.stringify(m));renderMarks()}
function renderMarks(){
 const html=marks().map(key=>{const [sura,aya]=key.split(":").map(Number);const s=surahs[sura-1],v=s&&s.verses[aya-1];return v?'<div class="result"><b>سورة '+esc(s.name)+' · الآية '+aya+'</b><p>'+esc(v.text)+'</p><div class="result-actions"><button class="soft" data-goto="'+key+'">فتح في المصحف</button><button class="soft" data-tafsir="'+key+'">التفسير</button><button class="soft" data-del="'+key+'">إزالة</button></div></div>':""}).join("");
 $("bookmarkList").innerHTML=html||'<p class="muted">لا توجد آيات محفوظة بعد.</p>';
 document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{const [s,a]=b.dataset.goto.split(":").map(Number);const p=pages.findIndex(pg=>pg.verses.some(v=>v.s===s&&v.n===a));openPage(p+1)});
 document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{localStorage.setItem(marksKey,JSON.stringify(marks().filter(x=>x!==b.dataset.del)));renderMarks()});
 document.querySelectorAll("[data-tafsir]").forEach(b=>b.onclick=()=>openTafsir(b.dataset.tafsir));
 renderPageMarks();
}
function renderPageMarks(){
 const m=pageMarks();$("pageBookmarkList").innerHTML=m.length?m.sort((a,b)=>a-b).map(p=>'<button class="juz-card" data-page-mark="'+p+'"><span class="juz-number">۞</span><span><b>صفحة '+p+'</b><small>فتح الصفحة المحفوظة</small></span><span>←</span></button>').join(""):'<p class="muted">لا توجد صفحات معلّمة.</p>';
 document.querySelectorAll("[data-page-mark]").forEach(b=>b.onclick=()=>openPage(+b.dataset.pageMark));
}
function updatePageMarkButton(){const active=pageMarks().includes(pageNo);$("readerMark").textContent=active?"★":"☆";$("readerMark").setAttribute("aria-label",active?"إزالة علامة الصفحة":"حفظ الصفحة")}
function togglePageMark(){let m=pageMarks();m=m.includes(pageNo)?m.filter(x=>x!==pageNo):m.concat(pageNo);localStorage.setItem(pageMarksKey,JSON.stringify(m));updatePageMarkButton();renderPageMarks()}
function search(value){
 const q=norm(value);if(!q){$("searchResults").hidden=true;return}
 const found=[];surahs.forEach(s=>s.verses.forEach(v=>{if(norm(v.text).includes(q)&&found.length<80)found.push({s,v})}));
 const names=surahs.filter(s=>norm(s.name).includes(q));
 $("searchResults").hidden=false;
 $("results").innerHTML=names.map(s=>'<div class="result"><button class="soft" data-name="'+s.n+'">سورة '+esc(s.name)+'</button></div>').join("")+found.map(x=>'<div class="result"><b>سورة '+esc(x.s.name)+' · الآية '+x.v.n+'</b><p>'+esc(x.v.text)+'</p><div class="result-actions"><button class="soft" data-result="'+x.s.n+':'+x.v.n+'">فتح في المصحف</button><button class="soft" data-tafsir="'+x.s.n+':'+x.v.n+'">التفسير</button><button class="soft" data-save="'+x.s.n+':'+x.v.n+'">☆ حفظ الآية</button><button class="soft" data-play-ayah="'+x.s.n+':'+x.v.n+'">▶ استمع</button></div></div>').join("")||'<p class="muted">لا توجد نتائج.</p>';
 document.querySelectorAll("[data-name]").forEach(b=>b.onclick=()=>{const p=pages.findIndex(pg=>pg.start.sura===+b.dataset.name);openPage(p+1)});
 document.querySelectorAll("[data-result]").forEach(b=>b.onclick=()=>{const [s,a]=b.dataset.result.split(":").map(Number);const p=pages.findIndex(pg=>pg.verses.some(v=>v.s===s&&v.n===a));openPage(p+1)});
 document.querySelectorAll("[data-tafsir]").forEach(b=>b.onclick=()=>openTafsir(b.dataset.tafsir));
 document.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>toggleMark(b.dataset.save));
 document.querySelectorAll("[data-play-ayah]").forEach(b=>b.onclick=()=>playAyahKey(b.dataset.playAyah));
}
async function fetchAudioChapter(sura,reciter){
 const storageKey="qurani-audio-index:"+reciter+":"+sura;
 try{
  let result=[],page=1,total=1;
  do{const r=await fetch("https://api.quran.com/api/v4/recitations/"+reciter+"/by_chapter/"+sura+"?per_page=50&page="+page);if(!r.ok)throw Error("audio");const d=await r.json();result=result.concat(d.audio_files||[]);total=d.pagination?.total_pages||1;page++}while(page<=total&&page<=10);
  const files=result.map(x=>({key:x.verse_key,url:x.url.startsWith("http")?x.url:"https://verses.quran.foundation/"+x.url}));
  if(files.length)localStorage.setItem(storageKey,JSON.stringify(files));
  return files;
 }catch(e){const saved=readJSON(storageKey,null);if(saved&&saved.length)return saved;throw e}
}
async function loadAudio(key){
 const [sura]=key.split(":");const reciter=$("reciterSelect").value;
 $("audioStatus").textContent="جارٍ تجهيز التلاوة…";$("audioDock").hidden=false;
 audioFiles=await fetchAudioChapter(sura,reciter);audioIndex=Math.max(0,audioFiles.findIndex(x=>x.key===key));playCurrentAudio();
}
let currentAudioObjectUrl=null;
async function playCurrentAudio(){
 const item=audioFiles[audioIndex];if(!item)return;
 $("audioTitle").textContent=NAMES[Number(item.key.split(":")[0])-1];$("audioStatus").textContent="الآية "+item.key.split(":")[1];
 try{
  let source=item.url;
  if("caches"in window){const cache=await caches.open("qurani-audio-v1");const hit=await cache.match(item.url);if(hit){if(currentAudioObjectUrl)URL.revokeObjectURL(currentAudioObjectUrl);currentAudioObjectUrl=URL.createObjectURL(await hit.blob());source=currentAudioObjectUrl}}
  $("quranAudio").src=source;
  $("quranAudio").play().then(()=>$("audioPlay").textContent="Ⅱ").catch(()=>{$("audioStatus").textContent="اضغط تشغيل لبدء التلاوة";$("audioPlay").textContent="▶"});
 }catch(e){$("audioStatus").textContent="تعذر تشغيل هذا الملف حالياً"}
}
async function downloadCurrentChapter(){
 if(!audioFiles.length){$("audioStatus").textContent="ابدأ تشغيل السورة أولاً";return}
 if(!("caches"in window)){alert("التخزين دون إنترنت غير مدعوم في هذا المتصفح.");return}
 if(!confirm("تنزيل "+audioFiles.length+" ملفاً صوتياً لهذه السورة؟ قد يستهلك مساحة من جهازك."))return;
 const cache=await caches.open("qurani-audio-v1");let saved=0;$("audioDownload").disabled=true;
 try{
  for(let n=0;n<audioFiles.length;n++){
   const item=audioFiles[n];if(await cache.match(item.url)){saved++;continue}
   const response=await fetch(item.url);if(!response.ok)throw Error("download");
   await cache.put(item.url,response.clone());saved++;
   $("audioStatus").textContent="تم تنزيل "+saved+" من "+audioFiles.length;
  }
  $("audioStatus").textContent="تم حفظ السورة للاستماع دون إنترنت";
 }catch(e){$("audioStatus").textContent="تم حفظ "+saved+" ملفاً؛ تعذر إكمال التنزيل"}
 finally{$("audioDownload").disabled=false}
}
function playAyahKey(key){showTab("reader");loadAudio(key).catch(()=>alert("تعذر تحميل التلاوة حالياً. تحقق من اتصال الإنترنت."))}
async function loadTafsirResources(){
 try{const r=await fetch("https://api.quran.com/api/v4/resources/tafsirs?language=ar");if(!r.ok)throw Error();const d=await r.json();tafsirResources=d.tafsirs||[]}catch(e){tafsirResources=[]}
}
async function openTafsir(key){
 $("tafsirModal").hidden=false;$("tafsirTitle").textContent="تفسير الآية "+key;
 const cacheKey="qurani-tafsir:"+key;const saved=readJSON(cacheKey,null);
 if(saved&&saved.text){$("tafsirBody").textContent=saved.name+"\\n\\n"+saved.text+"\\n\\n(نسخة محفوظة على جهازك)";return}
 $("tafsirBody").textContent="جارٍ تحميل التفسير…";
 try{
  if(!tafsirResources.length)await loadTafsirResources();if(!tafsirResources.length)throw Error();
  const resource=tafsirResources[0];const r=await fetch("https://api.quran.com/api/v4/tafsirs/"+resource.id+"/by_ayah/"+key+"?language=ar");if(!r.ok)throw Error();
  const d=await r.json();const raw=(d.tafsir&&d.tafsir.text)||"لا يتوفر تفسير لهذه الآية.";
  const parsed=new DOMParser().parseFromString(raw,"text/html");const clean=parsed.body.textContent.trim();
  localStorage.setItem(cacheKey,JSON.stringify({name:resource.name,text:clean}));
  $("tafsirBody").textContent=resource.name+"\\n\\n"+clean;
 }catch(e){$("tafsirBody").textContent="لا يوجد تفسير محفوظ لهذه الآية، والاتصال غير متاح حالياً."}
}
function setFont(delta){fontSize=Math.max(18,Math.min(38,fontSize+delta));document.documentElement.style.setProperty("--reader-font",fontSize+"px")}
function sharePage(){const url=location.origin+location.pathname+"?page="+pageNo;if(navigator.share)navigator.share({title:"قرآني - صفحة "+pageNo,url}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>alert("تم نسخ الرابط")).catch(()=>prompt("انسخ الرابط",url));else prompt("انسخ الرابط",url)}

const prayerLocationKey="qurani-prayer-location";
function renderPrayerTimes(timings,dateLabel,placeLabel){
 const ids={Fajr:"prayerFajr",Dhuhr:"prayerDhuhr",Asr:"prayerAsr",Maghrib:"prayerMaghrib",Isha:"prayerIsha"};
 Object.entries(ids).forEach(([key,id])=>{const el=$(id);if(el){const raw=String(timings[key]||"—").replace(/\s*\([^)]*\)/g,"").trim();const match=raw.match(/^(\d{1,2}):(\d{2})/);if(match){let h=Number(match[1]);const suffix=h>=12?"م":"ص";h=h%12||12;el.textContent=h+":"+match[2]+" "+suffix}else el.textContent=raw}});
 $("prayerDate").textContent=dateLabel||"مواقيت اليوم";
 $("prayerLocationStatus").textContent=placeLabel||"تم تحديث المواقيت حسب موقعك";
}
async function loadPrayerTimes(lat,lon,placeLabel){
 const stamp=Math.floor(Date.now()/1000);
 const url="https://api.aladhan.com/v1/timings/"+stamp+"?latitude="+encodeURIComponent(lat)+"&longitude="+encodeURIComponent(lon)+"&method=5&school=0";
 const response=await fetch(url);if(!response.ok)throw Error("تعذر جلب المواقيت");
 const result=await response.json();if(result.code!==200||!result.data?.timings)throw Error("بيانات المواقيت غير متاحة");
 renderPrayerTimes(result.data.timings,result.data.date?.readable||"مواقيت اليوم",placeLabel);
 localStorage.setItem("qurani-prayer-cache",JSON.stringify({day:new Date().toDateString(),lat,lon,data:result.data.timings,date:result.data.date?.readable||"مواقيت اليوم"}));
 if(getAdhanPrefs().enabled)refreshAdhanNotifications();
}
function locateForPrayerTimes(){
 const status=$("prayerLocationStatus"),button=$("locateBtn");
 if(!navigator.geolocation){status.textContent="المتصفح لا يدعم تحديد الموقع.";return}
 button.disabled=true;status.textContent="جارٍ تحديد موقعك…";
 navigator.geolocation.getCurrentPosition(async position=>{
  const lat=position.coords.latitude,lon=position.coords.longitude;
  localStorage.setItem(prayerLocationKey,JSON.stringify({lat,lon}));
  try{await loadPrayerTimes(lat,lon,"تم تحديد موقعك الجغرافي");}
  catch(e){status.textContent="تم تحديد موقعك، لكن تعذر تحميل المواقيت. تحقق من الإنترنت."}
  finally{button.disabled=false}
 },error=>{
  const messages={1:"لم تسمح بالوصول للموقع. فعّل إذن الموقع أو حاول مرة أخرى.",2:"تعذر تحديد موقعك الحالي.",3:"انتهت مهلة تحديد الموقع. حاول مرة أخرى."};
  status.textContent=messages[error.code]||"تعذر تحديد الموقع.";
  button.disabled=false;
 },{enableHighAccuracy:false,timeout:15000,maximumAge:3600000});
}
function restorePrayerTimes(){
 const saved=readJSON(prayerLocationKey,null);if(!saved||!Number.isFinite(saved.lat)||!Number.isFinite(saved.lon))return;
 const cached=readJSON("qurani-prayer-cache",null);
 if(cached&&cached.day===new Date().toDateString()&&cached.lat===saved.lat&&cached.lon===saved.lon){
  renderPrayerTimes(cached.data,cached.date,"الموقع المحفوظ على جهازك");
 }else{
  $("prayerLocationStatus").textContent="جارٍ تحديث المواقيت للموقع المحفوظ…";
  loadPrayerTimes(saved.lat,saved.lon,"الموقع المحفوظ على جهازك").catch(()=>{$("prayerLocationStatus").textContent="تعذر تحديث المواقيت. اضغط تحديد موقعي وحاول مجددًا."});
 }
}

const adhanPrefsKey="qurani-adhan-preferences";
const adhanPrayerNames={Fajr:"الفجر",Dhuhr:"الظهر",Asr:"العصر",Maghrib:"المغرب",Isha:"العشاء"};
function adhanPlugin(){return window.Capacitor?.Plugins?.LocalNotifications||null}
function getAdhanPrefs(){return readJSON(adhanPrefsKey,{Fajr:true,Dhuhr:true,Asr:true,Maghrib:true,Isha:true,enabled:false})}
function setAdhanStatus(message){const el=$("adhanStatus");if(el)el.textContent=message}
function readAdhanControls(){const prefs=getAdhanPrefs();Object.keys(adhanPrayerNames).forEach(k=>{const el=$("adhan"+k);if(el)prefs[k]=el.checked});return prefs}
function writeAdhanControls(){const prefs=getAdhanPrefs();Object.keys(adhanPrayerNames).forEach(k=>{const el=$("adhan"+k);if(el)el.checked=prefs[k]!==false})}
function adhanDateFromTime(day,time){const m=String(time||"").match(/^(\\d{1,2}):(\\d{2})/);if(!m)return null;const d=new Date(day);d.setHours(Number(m[1]),Number(m[2]),0,0);return d}
async function scheduleAdhanNotifications(requestPermission){
 const plugin=adhanPlugin();
 if(!plugin){setAdhanStatus("تنبيهات الأذان تتطلب تثبيت نسخة التطبيق على Android أو iPhone؛ نسخة المتصفح لا تدعم هذه الميزة حاليًا.");return false}
 const prefs=readAdhanControls();prefs.enabled=true;localStorage.setItem(adhanPrefsKey,JSON.stringify(prefs));
 let permission=await plugin.checkPermissions();
 if(permission.display!=="granted"&&requestPermission)permission=await plugin.requestPermissions();
 if(permission.display!=="granted"){prefs.enabled=false;localStorage.setItem(adhanPrefsKey,JSON.stringify(prefs));setAdhanStatus("لم يتم السماح بالإشعارات. فعّلها من إعدادات الجهاز ثم حاول مرة أخرى.");return false}
 const pending=await plugin.getPending();
 const old=(pending.notifications||[]).filter(n=>n.id>=71000&&n.id<71100).map(n=>({id:n.id}));
 if(old.length)await plugin.cancel({notifications:old});
 const saved=readJSON(prayerLocationKey,null);
 if(!saved||!Number.isFinite(saved.lat)||!Number.isFinite(saved.lon)){setAdhanStatus("حدد موقعك أولًا لحساب مواقيت الأذان بدقة.");return false}
 const notifications=[];
 for(let offset=0;offset<7;offset++){
  const day=new Date();day.setHours(12,0,0,0);day.setDate(day.getDate()+offset);
  const stamp=Math.floor(day.getTime()/1000);
  const url="https://api.aladhan.com/v1/timings/"+stamp+"?latitude="+encodeURIComponent(saved.lat)+"&longitude="+encodeURIComponent(saved.lon)+"&method=5&school=0";
  const response=await fetch(url);if(!response.ok)throw Error("timings");
  const result=await response.json();if(result.code!==200||!result.data?.timings)throw Error("timings");
  Object.keys(adhanPrayerNames).forEach((key,index)=>{
   if(!prefs[key])return;
   const at=adhanDateFromTime(day,result.data.timings[key]);
   if(!at||at.getTime()<=Date.now())return;
   notifications.push({id:71000+offset*10+index,title:"حان الآن موعد صلاة "+adhanPrayerNames[key],body:"حيّ على الصلاة · تطبيق قُرآني",schedule:{at,allowWhileIdle:true},sound:"adhan.wav"});
  });
 }
 if(!notifications.length){setAdhanStatus("لم يتم العثور على مواعيد قادمة للتنبيه.");return false}
 await plugin.schedule({notifications});
 setAdhanStatus("تم تفعيل "+notifications.length+" تنبيهًا للأيام السبعة القادمة. افتح التطبيق دوريًا لتحديث المواعيد.");
 return true;
}
async function refreshAdhanNotifications(){
 const prefs=getAdhanPrefs();if(!prefs.enabled)return;
 const plugin=adhanPlugin();if(!plugin)return;
 try{const p=await plugin.checkPermissions();if(p.display==="granted")await scheduleAdhanNotifications(false)}catch(e){console.warn("Adhan schedule refresh failed",e)}
}
function initAdhanControls(){
 writeAdhanControls();
 Object.keys(adhanPrayerNames).forEach(k=>{const el=$("adhan"+k);if(el)el.addEventListener("change",()=>{const p=readAdhanControls();p.enabled=false;localStorage.setItem(adhanPrefsKey,JSON.stringify(p));setAdhanStatus("تم تغيير الاختيارات. اضغط تفعيل تنبيهات الأذان لتطبيقها.")})});
 const button=$("enableAdhanBtn");if(button)button.onclick=async()=>{button.disabled=true;setAdhanStatus("جارٍ طلب الإذن وتجهيز مواعيد الصلاة…");try{await scheduleAdhanNotifications(true)}catch(e){console.error(e);setAdhanStatus("تعذر تجهيز التنبيهات. تأكد من الإنترنت وحاول مرة أخرى.")}finally{button.disabled=false}};
}

function init(){
 $("search").addEventListener("input",e=>search(e.target.value));
 $("homeSearchBtn").onclick=()=>{showTab("search");$("search").value=$("homeSearch").value;search($("search").value)};
 $("homeSearch").addEventListener("keydown",e=>{if(e.key==="Enter")$("homeSearchBtn").click()});
 $("backBtn").onclick=()=>showTab("surahs");
 $("prevPage").onclick=()=>openPage(pageNo-1);$("nextPage").onclick=()=>openPage(pageNo+1);
 $("goPage").onclick=()=>openPage($("pageInput").value);$("pageInput").addEventListener("keydown",e=>{if(e.key==="Enter")openPage(e.target.value)});
 $("lastBtn").onclick=()=>openPage(Number(localStorage.getItem(lastKey)||1));
 $("continueBtn").onclick=()=>openPage(Number(localStorage.getItem(lastKey)||1));
 $("readerMark").onclick=togglePageMark;$("sharePageBtn").onclick=sharePage;
 $("readerAudio").onclick=()=>{const p=pages[pageNo-1];loadAudio(p.start.sura+":"+p.start.aya).catch(()=>alert("تعذر تحميل التلاوة حالياً."))};
 $("audioPlay").onclick=()=>{const a=$("quranAudio");if(!a.src){$("readerAudio").click();return}if(a.paused)a.play().then(()=>$("audioPlay").textContent="Ⅱ");else{a.pause();$("audioPlay").textContent="▶"}};
 $("audioNext").onclick=()=>{if(audioIndex<audioFiles.length-1){audioIndex++;playCurrentAudio()}};
 $("audioPrev").onclick=()=>{if(audioIndex>0){audioIndex--;playCurrentAudio()}};
 $("quranAudio").addEventListener("ended",()=>{if(audioIndex<audioFiles.length-1){audioIndex++;playCurrentAudio()}else $("audioPlay").textContent="▶"});
 $("audioClose").onclick=()=>{$("quranAudio").pause();audioFiles=[];$("audioDock").hidden=true};
 $("audioDownload").onclick=()=>downloadCurrentChapter();
 $("downloadPagesBtn").onclick=()=>downloadAllPages();
 $("locateBtn").onclick=locateForPrayerTimes;initAdhanControls();restorePrayerTimes();refreshAdhanNotifications();
 $("reciterSelect").onchange=()=>{const key=audioFiles[audioIndex]?.key||pages[pageNo-1].start.sura+":"+pages[pageNo-1].start.aya;loadAudio(key).catch(()=>alert("تعذر تغيير القارئ حالياً."))};
 $("closeTafsir").onclick=()=>$("tafsirModal").hidden=true;$("tafsirModal").addEventListener("click",e=>{if(e.target===$("tafsirModal"))$("tafsirModal").hidden=true});
 $("fontUp").onclick=()=>setFont(2);$("fontDown").onclick=()=>setFont(-2);
 $("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("qurani-dark",document.body.classList.contains("dark")?"1":"0")};
 $("settingsTheme").onclick=()=>$("themeBtn").click();if(localStorage.getItem("qurani-dark")==="1")document.body.classList.add("dark");
 $("defaultReciter").onchange=()=>{$("reciterSelect").value=$("defaultReciter").value;localStorage.setItem("qurani-reciter",$("defaultReciter").value)};
 $("reciterSelect").value=localStorage.getItem("qurani-reciter")||"7";
 document.querySelectorAll("[data-tab],.quick-card[data-tab]").forEach(b=>b.onclick=()=>{const tab=b.dataset.tab;showTab(tab);if(tab==="juz")renderJuz();if(tab==="bookmarks")renderMarks();if(tab==="search")$("search").focus()});
 $("homeBtn").onclick=()=>showTab("home");

 const area=$("pageContent");
 let swipeStart=null;
 area.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"||!e.isPrimary)return;
  swipeStart={id:e.pointerId,x:e.clientX,y:e.clientY,time:Date.now()};
  try{area.setPointerCapture(e.pointerId)}catch(_){}
 });
 area.addEventListener("pointerup",e=>{
  if(!swipeStart||e.pointerId!==swipeStart.id)return;
  const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;
  const elapsed=Math.max(1,Date.now()-swipeStart.time);
  swipeStart=null;
  const distance=Math.abs(dx),speed=distance/elapsed;
  if(distance>=42&&distance>Math.abs(dy)*1.15||distance>=26&&speed>0.45&&distance>Math.abs(dy)*1.2){
   if(navigator.vibrate)navigator.vibrate(8);
   if(dx<0)openPage(pageNo+1);else openPage(pageNo-1);
  }
 });
 area.addEventListener("pointercancel",()=>{swipeStart=null});
 area.addEventListener("lostpointercapture",()=>{swipeStart=null});
 if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
}
init();
load().then(()=>{listSurahs();renderJuz();renderMarks();const requested=Number(new URLSearchParams(location.search).get("page"));const saved=requested>=1&&requested<=604?requested:Number(localStorage.getItem(lastKey)||1);$("continueTitle").textContent=NAMES[pages[saved-1].start.sura-1];$("continueMeta").textContent="صفحة "+saved+" من 604";showTab("home");if(requested)openPage(requested)}).catch(e=>{const status=$("pageDownloadStatus");if(status)status.textContent="تعذر تحميل بيانات المصحف. حدّث الصفحة وحاول مرة أخرى.";console.error(e)});
