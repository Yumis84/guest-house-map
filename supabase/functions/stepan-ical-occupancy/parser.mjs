const DAY=86400000;
const offsets={'Europe/Moscow':3,'Europe/Kaliningrad':2,'UTC':0,'Etc/UTC':0};
function iso(ms){return new Date(ms).toISOString().slice(0,10)}
function parseDate(line,zone){
  const colon=line.indexOf(':');if(colon<0)throw Error('invalid_date');
  const [name,...params]=line.slice(0,colon).split(';');const value=line.slice(colon+1);
  const match=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(value);
  if(!match)throw Error('invalid_date');
  const [y,m,d,h='00',mi='00',s='00']=match.slice(1,7);const dateOnly=!match[4];
  const ms=Date.UTC(+y,+m-1,+d,+h,+mi,+s);const dt=new Date(ms);
  if(dt.getUTCFullYear()!==+y||dt.getUTCMonth()!==+m-1||dt.getUTCDate()!==+d||dt.getUTCHours()!==+h||dt.getUTCMinutes()!==+mi||dt.getUTCSeconds()!==+s)throw Error('invalid_date');
  let tz=zone;
  for(const param of params){if(param.startsWith('TZID='))tz=param.slice(5).replace(/^"|"$/g,'');else if(param==='VALUE=DATE'){if(!dateOnly)throw Error('invalid_date')}else if(param==='VALUE=DATE-TIME'){if(dateOnly)throw Error('invalid_date')}else throw Error('unsupported_date_parameter');}
  if(dateOnly)return {ms,day:Math.floor(ms/DAY)*DAY,dateOnly};
  if(match[7])tz='UTC';if(!(tz in offsets))throw Error('unsupported_timezone');
  const instant=ms-offsets[tz]*3600000,local=instant+2*3600000;
  return {ms:instant,day:Math.floor(local/DAY)*DAY,dateOnly};
}
export function projectBusyNights(raw,now=new Date()){
  if(typeof raw!=='string'||raw.length>1000000||!Number.isFinite(now.getTime()))throw Error('invalid_calendar');
  const lines=raw.replace(/^\uFEFF/,'').replace(/\r?\n[ \t]/g,'').split(/\r?\n/).filter(Boolean);
  if(lines[0]!=='BEGIN:VCALENDAR'||lines.at(-1)!=='END:VCALENDAR'||!lines.includes('VERSION:2.0'))throw Error('invalid_calendar');
  const zoneLines=lines.filter(x=>x.startsWith('X-WR-TIMEZONE:')); if(zoneLines.length>1)throw Error('invalid_calendar');
  const zone=zoneLines.length?zoneLines[0].slice(14):'Europe/Moscow';if(!(zone in offsets))throw Error('unsupported_timezone');
  const start=Math.floor((now.getTime()+2*3600000)/DAY)*DAY,end=start+366*DAY,days=new Set();let event=null;
  function consume(lines){
    const prop=(key)=>lines.filter(l=>l.split(/[:;]/,1)[0]===key);
    if(prop('STATUS').includes('STATUS:CANCELLED')||prop('TRANSP').includes('TRANSP:TRANSPARENT'))return;
    if(['RRULE','RDATE','EXDATE','RECURRENCE-ID','DURATION'].some(key=>prop(key).length))throw Error('unsupported_event');
    const starts=prop('DTSTART'),ends=prop('DTEND');if(starts.length!==1||ends.length!==1)throw Error('invalid_event');
    const a=parseDate(starts[0],zone),b=parseDate(ends[0],zone);if(a.dateOnly!==b.dateOnly||b.ms<=a.ms)throw Error('invalid_event');
    const exclusive=Math.max(a.day+DAY,b.day);
    for(let d=Math.max(a.day,start);d<Math.min(exclusive,end);d+=DAY)days.add(iso(d));
  }
  for(let i=1;i<lines.length-1;i++){const l=lines[i];if(l==='BEGIN:VEVENT'){if(event!==null)throw Error('invalid_calendar');event=[];}else if(l==='END:VEVENT'){if(event===null)throw Error('invalid_calendar');consume(event);event=null;}else if(event!==null){if(/^BEGIN:|^END:/.test(l))throw Error('unsupported_event');event.push(l);}else if(/^BEGIN:|^END:/.test(l)){throw Error('unsupported_component');}}
  if(event!==null)throw Error('invalid_calendar');
  return {houseId:'house_001',status:'ok',checkedAt:now.toISOString(),from:iso(start),through:iso(end-DAY),busyNights:[...days].sort()};
}
