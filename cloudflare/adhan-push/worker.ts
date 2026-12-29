import * as webpush from "jsr:@negrel/webpush@0.5.0";

interface Env {
  ADHAN_STATE: DurableObjectNamespace<AdhanState>;
  VAPID_PUBLIC_JWK: string;
  VAPID_PRIVATE_JWK: string;
  VAPID_SUBJECT: string;
  SITE_ORIGIN?: string;
}
type PrayerKey = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
type SubRecord = {
  subscription: { endpoint: string; expirationTime?: number | null; keys: { p256dh: string; auth: string } };
  lat: number; lng: number; city: string; country: string; tz: string;
  prayers: PrayerKey[]; method: number; sent: string[];
  timings?: Record<string,string>; timingDay?: string;
};
const PRAYERS: Record<PrayerKey,string> = {Fajr:"الفجر",Dhuhr:"الظهر",Asr:"العصر",Maghrib:"المغرب",Isha:"العشاء"};
const enc = new TextEncoder();
function b64u(a: Uint8Array) { let s=""; for(const b of a)s+=String.fromCharCode(b); return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function cors(origin: string) { return {"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"}; }
function json(data: unknown, status=200, origin="*") { return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json",...cors(origin)}}); }
function originFor(req: Request, env: Env) { const o=req.headers.get("Origin")||""; return env.SITE_ORIGIN && o===env.SITE_ORIGIN ? o : (env.SITE_ORIGIN||o||"*"); }
async function appServer(env: Env) {
  const keys = await webpush.importVapidKeys({publicKey:JSON.parse(env.VAPID_PUBLIC_JWK),privateKey:JSON.parse(env.VAPID_PRIVATE_JWK)});
  return webpush.ApplicationServer.new({contactInformation:env.VAPID_SUBJECT,vapidKeys:keys});
}
export default {
  async fetch(req: Request, env: Env) {
    const url=new URL(req.url), origin=originFor(req,env);
    if(req.method==="OPTIONS") return new Response(null,{headers:cors(origin)});
    if(url.pathname==="/health" && req.method==="GET") return json({ok:true,service:"qurani-adhan-push"},200,origin);
    if(url.pathname==="/vapid" && req.method==="GET") {
      const app=await appServer(env);
      return json({key:b64u(await app.getVapidPublicKeyRaw())},200,origin);
    }
    if(url.pathname==="/subscribe" && req.method==="POST") {
      let d:any; try{d=await req.json()}catch{return json({ok:false,error:"invalid_json"},400,origin)}
      if(!d?.endpoint || !d?.keys?.p256dh || !d?.keys?.auth || !Number.isFinite(Number(d.lat)) || !Number.isFinite(Number(d.lng))) return json({ok:false,error:"invalid_subscription_or_location"},400,origin);
      const tz=String(d.tz||"Africa/Cairo");
      try{new Intl.DateTimeFormat("en",{timeZone:tz})}catch{return json({ok:false,error:"invalid_timezone"},400,origin)}
      const id=env.ADHAN_STATE.idFromName("all-subscribers");
      const stub=env.ADHAN_STATE.get(id);
      const result=await stub.fetch("https://state/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        subscription:d,lat:Number(d.lat),lng:Number(d.lng),city:String(d.city||""),country:String(d.country||""),tz,
        prayers:(Array.isArray(d.prayers)?d.prayers:[]).map((x: string)=>({fajr:"Fajr",dhuhr:"Dhuhr",asr:"Asr",maghrib:"Maghrib",isha:"Isha"} as Record<string,PrayerKey>)[String(x).toLowerCase()]).filter(Boolean),
        method:Number.isFinite(Number(d.method))?Number(d.method):5
      })});
      return new Response(await result.text(),{status:result.status,headers:{"Content-Type":"application/json",...cors(origin)}});
    }
    if(url.pathname==="/unsubscribe" && req.method==="POST") {
      let d:any;try{d=await req.json()}catch{return json({ok:false},400,origin)}
      if(!d?.endpoint)return json({ok:false},400,origin);
      const stub=env.ADHAN_STATE.get(env.ADHAN_STATE.idFromName("all-subscribers"));
      const result=await stub.fetch("https://state/unsubscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:d.endpoint})});
      return new Response(await result.text(),{status:result.status,headers:{"Content-Type":"application/json",...cors(origin)}});
    }
    return json({ok:false,error:"not_found"},404,origin);
  }
};

export class AdhanState {
  state: DurableObjectState; env: Env;
  constructor(state: DurableObjectState, env: Env){this.state=state;this.env=env;}
  async fetch(req: Request) {
    const url=new URL(req.url);
    if(url.pathname==="/subscribe" && req.method==="POST"){
      const d:any=await req.json();
      const all:SubRecord[]=await this.state.storage.get("subscriptions")||[];
      const next=all.filter(x=>x.subscription.endpoint!==d.subscription.endpoint);
      next.push({...d,sent:[]});
      await this.state.storage.put("subscriptions",next);
      await this.state.storage.setAlarm(Date.now()+1000);
      return Response.json({ok:true});
    }
    if(url.pathname==="/unsubscribe" && req.method==="POST"){
      const d:any=await req.json();
      const all:SubRecord[]=await this.state.storage.get("subscriptions")||[];
      await this.state.storage.put("subscriptions",all.filter(x=>x.subscription.endpoint!==d.endpoint));
      return Response.json({ok:true});
    }
    return Response.json({ok:false},404);
  }
  async alarm() {
    let all:SubRecord[]=await this.state.storage.get("subscriptions")||[];
    const now=Date.now();
    for(const sub of all){
      try{
        const parts=new Intl.DateTimeFormat("en-CA",{timeZone:sub.tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(now));
        const part=(k:string)=>parts.find(p=>p.type===k)?.value||"";
        const day=part("year")+"-"+part("month")+"-"+part("day");
        const hm=part("hour")+":"+part("minute");
        if(sub.timingDay!==day || !sub.timings){
          const stamp=Math.floor(now/1000);
          const api=new URL("https://api.aladhan.com/v1/timings/"+stamp);
          api.searchParams.set("latitude",String(sub.lat));api.searchParams.set("longitude",String(sub.lng));api.searchParams.set("method",String(sub.method||5));
          const response=await fetch(api.toString());
          if(!response.ok) throw new Error("prayer_times_http_"+response.status);
          const payload:any=await response.json();
          if(payload.code!==200 || !payload.data?.timings) throw new Error("prayer_times_unavailable");
          sub.timings=payload.data.timings;sub.timingDay=day;
        }
        for(const key of sub.prayers){
          const at=String(sub.timings?.[key]||"").slice(0,5);
          const stamp=day+":"+key;
          if(at!==hm || sub.sent.includes(stamp)) continue;
          const app=await appServer(this.env);
          const subscriber=app.subscribe(sub.subscription as any);
          await subscriber.pushTextMessage(JSON.stringify({
            title:"حان الآن موعد أذان "+PRAYERS[key],
            body:(sub.city?sub.city+" · ":"")+"حيّ على الصلاة",
            tag:"azan-"+key.toLowerCase()+"-"+day,
            url:"./"
          }),{ttl:3600,urgency:"high"});
          sub.sent.push(stamp);
          sub.sent=sub.sent.slice(-20);
        }
      }catch(err){console.error("Adhan push schedule error",String(err));}
    }
    await this.state.storage.put("subscriptions",all);
    if(all.length) await this.state.storage.setAlarm(Date.now()+60_000);
  }
}
