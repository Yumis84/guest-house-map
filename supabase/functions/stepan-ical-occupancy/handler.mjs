import {projectBusyNights} from './parser.mjs';
const ORIGINS=new Set(['https://hostframe.ru','https://www.hostframe.ru','https://yumis84.github.io']);
const TTL=10*60*1000;
export function makeHandler({getSecret,fetcher=fetch,now=()=>new Date()}={}){
  let cache=null,inflight=null,failedAt=0;
  async function getSnapshot(){
    const t=now().getTime();if(cache&&t-Date.parse(cache.checkedAt)<TTL)return cache;
    if(failedAt&&t-failedAt<60000)throw Error('unavailable');
    if(inflight)return inflight;
    inflight=Promise.resolve().then(async()=>{try{
      const secret=getSecret();if(typeof secret!=='string'||!/^https:\/\/sutochno\.ru\/calendar\/ical\/[a-f0-9]+\.ics$/.test(secret))throw Error('configuration');
      const r=await fetcher(secret,{redirect:'error',signal:AbortSignal.timeout(8000),headers:{Accept:'text/calendar'}});if(!r.ok||!r.body)throw Error('upstream');
      const reader=r.body.getReader(), chunks=[];let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1000000)throw Error('too_large');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
      const combined=new Uint8Array(size);let offset=0;for(const c of chunks){combined.set(c,offset);offset+=c.byteLength;}
      const raw=new TextDecoder('utf-8',{fatal:true}).decode(combined);
      const snapshot=projectBusyNights(raw,now());cache=snapshot;failedAt=0;return snapshot;
    }catch{failedAt=now().getTime();throw Error('unavailable');}finally{inflight=null;}});return inflight;
  }
  return async request=>{
    const origin=request.headers.get('origin');const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
    if(origin&&ORIGINS.has(origin))headers['Access-Control-Allow-Origin']=origin;
    const send=(data,status)=>new Response(JSON.stringify(data),{status,headers});
    if(origin&&!ORIGINS.has(origin))return send({status:'unavailable'},403);
    if(request.method==='OPTIONS'){headers['Access-Control-Allow-Methods']='GET, OPTIONS';headers['Access-Control-Allow-Headers']='Accept';return new Response(null,{status:204,headers});}
    if(request.method!=='GET')return send({status:'unavailable'},405);
    try{return send(await getSnapshot(),200)}catch{return send({houseId:'house_001',status:'unavailable'},503)}
  };
}
