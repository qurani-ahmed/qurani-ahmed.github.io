(()=>{"use strict";
const $=id=>document.getElementById(id);
const names={Fajr:"الفجر",Dhuhr:"الظهر",Asr:"العصر",Maghrib:"المغرب",Isha:"العشاء"};
function readCache(){try{return JSON.parse(localStorage.getItem("qurani-prayer-cache")||"null")}catch(e){return null}}
function parseTime(value,day){const m=String(value||"").match(/(\d{1,2}):(\d{2})/);if(!m)return null;const d=new Date(day);d.setHours(+m[1],+m[2],0,0);return d}
function clock(ms){const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=s%60;return [h,m,sec].map(x=>String(x).padStart(2,"0")).join(":")}
function updateHero(){
 const data=readCache();if(!data||!data.data)return;
 const now=new Date(),today=new Date(now);today.setHours(0,0,0,0);
 const entries=Object.keys(names).map(k=>({key:k,at:parseTime(data.data[k],today)})).filter(x=>x.at);
 let next=entries.find(x=>x.at>now),previous=null;
 if(!next){next=entries[0]?{key:"Fajr",at:new Date(entries[0].at.getTime()+86400000)}:null}
 if(!next)return;
 const upcoming=entries.filter(x=>x.at<=now).pop();
 document.querySelectorAll(".mi-prayer[data-prayer]").forEach(el=>el.classList.toggle("active",el.dataset.prayer===next.key));
 $("heroName").textContent=names[next.key];
 $("heroTime").textContent="موعد الصلاة · "+next.at.toLocaleTimeString("ar-EG",{hour:"numeric",minute:"2-digit",hour12:true});
 $("heroCdNum").textContent=clock(next.at-now);
 if(upcoming&&entries.length){const span=next.at-upcoming.at,elapsed=now-upcoming.at;$("heroBar").style.width=Math.max(0,Math.min(100,elapsed/span*100))+"%"}
 const loc=JSON.parse(localStorage.getItem("qurani-prayer-location")||"null");
 $("todayCity").textContent=loc?"مواقيت الصلاة حسب موقعك":"مواقيت الصلاة · قرآني";
}
function init(){
 const salawatBtn=$("salawatBtn");if(salawatBtn)salawatBtn.addEventListener("click",()=>{const done=salawatBtn.classList.toggle("is-done");salawatBtn.textContent=done?"تمت ✓":"صلّيت";salawatBtn.setAttribute("aria-pressed",done?"true":"false")});
 const gear=$("miSettingsBtn");if(gear)gear.onclick=()=>window.showTab("settings");
 const date=$("prayerDate");if(date&&!date.textContent.trim())date.textContent=new Intl.DateTimeFormat("ar-EG",{dateStyle:"full"}).format(new Date());
 updateHero();setInterval(updateHero,1000);
 const theme=document.body.classList.contains("dark");document.querySelector('meta[name="theme-color"]')?.setAttribute("content",theme?"#081A2C":"#0B2138");
 const themeBtn=$("themeBtn");if(themeBtn)themeBtn.addEventListener("click",()=>setTimeout(()=>document.querySelector('meta[name="theme-color"]')?.setAttribute("content",document.body.classList.contains("dark")?"#081A2C":"#0B2138"),0));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();