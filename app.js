const NAMES=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
const $=id=>document.getElementById(id), marksKey="qurani-bookmarks", lastKey="qurani-last";
let surahs=[],pages=[],pageNo=1,fontSize=Number(localStorage.getItem("qurani-font")||25),deferredInstall=null;
const marks=()=>{try{return JSON.parse(localStorage.getItem(marksKey)||"[]")}catch(e){return[]}};
function norm(s){return s.normalize("NFD").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").trim().toLowerCase()}
async function load(){
 const chunks=await Promise.all(Array.from({length:11},(_,i)=>fetch("data/quran-"+String(i+1).padStart(2,"0")+".txt").then(r=>{if(!r.ok)throw Error("تعذر تحميل بيانات القرآن");return r.text()})));
 const grouped=Array.from({length:114},()=>[]);
 chunks.join("\n").split(/\r?\n/).forEach(line=>{const m=line.match(/^(\d+)\|(\d+)\|(.+)$/);if(m)grouped[+m[1]-1].push({s:+m[1],n:+m[2],text:m[3]})});
 surahs=NAMES.map((name,i)=>({n:i+1,name,verses:grouped[i]}));
 if(surahs.reduce((n,s)=>n+s.verses.length,0)!==6236)throw Error("بيانات القرآن غير مكتملة؛ أعد تحميل الصفحة");
 const starts=await fetch("data/pages.json").then(r=>{if(!r.ok)throw Error("تعذر تحميل تقسيم صفحات المصحف");return r.json()});
 if(starts.length!==604)throw Error("تقسيم الصفحات غير مكتمل");
 const all=surahs.flatMap(s=>s.verses);
 pages=starts.map((st,i)=>{const next=starts[i+1];return {no:i+1,start:st,verses:all.filter(v=>(v.s>st.sura||(v.s===st.sura&&v.n>=st.aya))&&(!next||v.s<next.sura||(v.s===next.sura&&v.n<next.aya))) }});
}
function listSurahs(){ $("surahList").innerHTML=surahs.map(s=>'<button class="surah" data-s="'+s.n+'"><span>'+s.name+'</span><b>'+s.n+'</b></button>').join("");document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{const s=+b.dataset.s;const p=pages.findIndex(x=>x.start.sura===s);openPage(p<0?1:p+1)})}
function openPage(n){
 pageNo=Math.max(1,Math.min(604,Number(n)||1));
 const thisPage=pageNo;
 const p=pages[pageNo-1];
 $("surahSection").hidden=true;$("searchResults").hidden=true;$("reader").hidden=false;
 $("pageNumber").textContent="صفحة "+pageNo+" من 604";$("pageInput").value=pageNo;
 const img=document.createElement("img");img.className="mushaf-image";
 img.crossOrigin="anonymous";
 img.src="https://raw.githubusercontent.com/akram-seid/quran-hd-images/main/images/"+String(pageNo).padStart(3,"0")+".jpg";
 img.alt="صفحة "+pageNo+" من المصحف الشريف";img.loading="eager";img.decoding="async";
 img.onload=()=>{
   if(thisPage!==pageNo)return;
   try{
     const w=img.naturalWidth,h=img.naturalHeight,cv=document.createElement("canvas"),ctx=cv.getContext("2d",{willReadFrequently:true});
     const scan=document.createElement("canvas");scan.width=Math.min(w,500);scan.height=Math.min(h,Math.round(h*0.98));
     const sc=scan.getContext("2d",{willReadFrequently:true});sc.drawImage(img,0,0,scan.width,scan.height);
     const data=sc.getImageData(0,0,scan.width,scan.height).data;let last=-1;
     for(let y=scan.height-1;y>=0;y--){let dark=0;for(let x=Math.floor(scan.width*.06);x<scan.width*.94;x+=2){const k=(y*scan.width+x)*4;if((data[k]+data[k+1]+data[k+2])/3<205)dark++;}
       if(dark>scan.width*.003){last=y;break;}
     }
     if(last>scan.height*.2){
       const cropH=Math.min(h,Math.ceil((last+Math.round(scan.height*.035))*h/scan.height));
       cv.width=w;cv.height=cropH;cv.getContext("2d").drawImage(img,0,0,w,cropH,0,0,w,cropH);
       const cropped=document.createElement("img");cropped.className="mushaf-image";cropped.alt=img.alt;cropped.src=cv.toDataURL("image/jpeg",.94);
       $("pageContent").replaceChildren(cropped);
     }
   }catch(e){/* Keep the original page if the browser blocks canvas processing. */}
 };
 img.onerror=()=>{$("pageContent").innerHTML='<div class="error">تعذر تحميل صورة الصفحة. تأكد من اتصال الإنترنت ثم أعد المحاولة.</div>';};
 $("pageContent").replaceChildren(img);
 $("pageStart").textContent=NAMES[p.start.sura-1]+" · الآية "+p.start.aya;
 $("prevPage").disabled=pageNo===1;$("nextPage").disabled=pageNo===604;
 $("pageContent").scrollTop=0;localStorage.setItem(lastKey,String(pageNo));updatePageBookmarkButton();
}

function toggle(key,button){let m=marks();m=m.includes(key)?m.filter(x=>x!==key):m.concat(key);localStorage.setItem(marksKey,JSON.stringify(m));if(button)button.textContent=m.includes(key)?"إزالة الحفظ":"☆ حفظ";renderMarks()}
function renderMarks(){const html=marks().map(key=>{const p=key.split(":").map(Number),s=surahs[p[0]-1],v=s&&s.verses[p[1]-1];return v?'<div class="result"><button class="soft" data-goto="'+key+'">سورة '+s.name+' · الآية '+p[1]+'</button><p>'+v.text+'</p><button class="soft" data-del="'+key+'">إزالة</button></div>':""}).join("");$("bookmarkList").innerHTML=html||"لا توجد آيات محفوظة بعد.";document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{const p=b.dataset.goto.split(":").map(Number);const page=pages.findIndex(pg=>pg.verses.some(v=>v.s===p[0]&&v.n===p[1]));openPage(page+1)});document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{localStorage.setItem(marksKey,JSON.stringify(marks().filter(x=>x!==b.dataset.del)));renderMarks()})}
function search(value){const q=norm(value);if(!q){$("searchResults").hidden=true;$("reader").hidden=true;$("surahSection").hidden=false;listSurahs();return}const found=[];surahs.forEach(s=>s.verses.forEach(v=>{if(norm(v.text).includes(q)&&found.length<100)found.push({s,v})}));const names=surahs.filter(s=>norm(s.name).includes(q));$("surahSection").hidden=true;$("reader").hidden=true;$("searchResults").hidden=false;$("results").innerHTML=names.map(s=>'<div class="result"><button class="soft" data-name="'+s.n+'">سورة '+s.name+'</button></div>').join("")+found.map(x=>'<div class="result"><button class="soft" data-result="'+x.s.n+':'+x.v.n+'">سورة '+x.s.name+' · الآية '+x.v.n+'</button><p>'+x.v.text+'</p></div>').join("")||'<p class="muted">لا توجد نتائج.</p>';document.querySelectorAll("[data-name]").forEach(b=>b.onclick=()=>{const p=pages.findIndex(pg=>pg.start.sura===+b.dataset.name);openPage(p+1)});document.querySelectorAll("[data-result]").forEach(b=>b.onclick=()=>{const p=b.dataset.result.split(":").map(Number);const pg=pages.findIndex(x=>x.verses.some(v=>v.s===p[0]&&v.n===p[1]));openPage(pg+1)})}
$("search").addEventListener("input",e=>search(e.target.value));
$("backBtn").onclick=()=>{$("reader").hidden=true;$("surahSection").hidden=false};
$("prevPage").onclick=()=>openPage(pageNo-1);$("nextPage").onclick=()=>openPage(pageNo+1);
$("goPage").onclick=()=>openPage($("pageInput").value);
$("pageInput").addEventListener("keydown",e=>{if(e.key==="Enter")openPage(e.target.value)});
$("lastBtn").onclick=()=>{const p=Number(localStorage.getItem(lastKey)||0);if(p)openPage(p);else alert("لم يتم حفظ موضع قراءة بعد")};
const pageMarksKey="qurani-page-bookmarks";
function pageMarks(){try{return JSON.parse(localStorage.getItem(pageMarksKey)||"[]")}catch(e){return[]}}
function updatePageBookmarkButton(){$("bookmarkPageBtn").textContent=pageMarks().includes(pageNo)?"إزالة العلامة":"علامة الصفحة"}
$("bookmarkPageBtn").onclick=()=>{let m=pageMarks();m=m.includes(pageNo)?m.filter(x=>x!==pageNo):m.concat(pageNo);localStorage.setItem(pageMarksKey,JSON.stringify(m));updatePageBookmarkButton()};
$("copyPageBtn").onclick=async()=>{const url=location.origin+location.pathname+"?page="+pageNo;try{await navigator.clipboard.writeText(url);alert("تم نسخ رابط الصفحة")}catch(e){prompt("انسخ رابط الصفحة",url)}};
$("sharePageBtn").onclick=async()=>{const url=location.origin+location.pathname+"?page="+pageNo;try{if(navigator.share)await navigator.share({title:"قرآني - صفحة "+pageNo,url});else{await navigator.clipboard.writeText(url);alert("تم نسخ رابط المشاركة")}}catch(e){}}

function setFont(d){fontSize=Math.max(18,Math.min(38,fontSize+d));localStorage.setItem("qurani-font",fontSize);$("pageContent").style.fontSize=fontSize+"px"}
$("fontDown").onclick=()=>setFont(-2);$("fontUp").onclick=()=>setFont(2);
$("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("qurani-dark",document.body.classList.contains("dark")?"1":"0")};
if(localStorage.getItem("qurani-dark")==="1")document.body.classList.add("dark");
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false});
$("installBtn").onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true};

/* Natural horizontal swipe to turn pages; vertical gestures remain browser scrolling. */
(()=>{
 let sx=0,sy=0,active=false;
 const area=$("pageContent");
 area.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;sx=e.clientX;sy=e.clientY;active=true;});
 area.addEventListener("pointerup",e=>{if(!active)return;active=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>58&&Math.abs(dx)>Math.abs(dy)*1.25){if(dx<0)openPage(pageNo+1);else openPage(pageNo-1);}});
 area.addEventListener("pointercancel",()=>{active=false;});
})();

if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
load().then(()=>{listSurahs();renderMarks();const requested=Number(new URLSearchParams(location.search).get("page"));const saved=requested>=1&&requested<=604?requested:Number(localStorage.getItem(lastKey)||1);openPage(saved)}).catch(e=>{$("surahList").innerHTML='<div class="error">'+e.message+'</div>'});
