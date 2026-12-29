(function(root){
  'use strict';
  const API='https://ojifyifewlwzkysgxogo.supabase.co/functions/v1/stepan-ical-occupancy',DAY=86400000;
  const iso=ms=>new Date(ms).toISOString().slice(0,10);
  function validDate(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const ms=Date.parse(v+'T00:00:00Z');return Number.isFinite(ms)&&iso(ms)===v;}
  function today(now){return iso(Math.floor((now.getTime()+2*3600000)/DAY)*DAY)}
  function validateSnapshot(d,now=new Date()){
    const keys=['houseId','status','checkedAt','from','through','busyNights'];if(!d||Object.keys(d).length!==keys.length||keys.some(k=>!Object.hasOwn(d,k))||d.houseId!=='house_001'||d.status!=='ok'||!validDate(d.from)||!validDate(d.through)||d.from>d.through)throw Error('invalid_snapshot');
    const ms=Date.parse(d.checkedAt);if(!Number.isFinite(ms)||ms>now.getTime()+60000||now.getTime()-ms>15*60000||d.from!==today(now)||Date.parse(d.through+'T00:00:00Z')-Date.parse(d.from+'T00:00:00Z')>366*DAY)throw Error('stale_snapshot');
    if(!Array.isArray(d.busyNights)||d.busyNights.length>366||d.busyNights.some(v=>!validDate(v)||v<d.from||v>d.through))throw Error('invalid_dates');
    return d;
  }
  function monthCells(y,m,data){const occupied=new Set(data?.busyNights||[]),count=new Date(Date.UTC(y,m+1,0)).getUTCDate(),first=new Date(Date.UTC(y,m,1)),offset=(first.getUTCDay()+6)%7;const cells=Array.from({length:offset},()=>({kind:'blank'}));for(let day=1;day<=count;day++){const key=iso(Date.UTC(y,m,day));cells.push({day,key,kind:!data?'unknown':key<data.from?'past':occupied.has(key)?'busy':'unknown'});}return cells;}
  function mount(houseId,container){if(houseId!=='house_001'||!container||container.querySelector('[data-stepan-availability]'))return;const el=document.createElement('section');el.dataset.stepanAvailability='';el.className='hf-availability';
    el.innerHTML='<h3>Календарь занятости</h3><div class="hf-av-nav"><button type="button" data-prev aria-label="Предыдущий месяц">‹</button><strong data-month></strong><button type="button" data-next aria-label="Следующий месяц">›</button></div><div class="hf-av-week" aria-hidden="true"><span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span></div><div class="hf-av-grid"></div><p data-av-status role="status" aria-live="polite">Проверяем календарь…</p><p class="hf-av-legend"><span aria-hidden="true"></span> Занятые ночи · остальные даты уточняйте у хозяина.</p>';
    const actions=container.querySelector('.actions');container.insertBefore(el,actions||null);const from=new Date(today(new Date())+'T00:00:00Z');let y=from.getUTCFullYear(),m=from.getUTCMonth(),data=null;
    const $=s=>el.querySelector(s),dateTitle=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'});
    function render(){if(!el.isConnected)return;const grid=$('.hf-av-grid');$('[data-month]').textContent=dateTitle.format(new Date(Date.UTC(y,m,1)));$('[data-prev]').disabled=y*12+m<=from.getUTCFullYear()*12+from.getUTCMonth();$('[data-next]').disabled=y*12+m>=from.getUTCFullYear()*12+from.getUTCMonth()+12;grid.replaceChildren(...monthCells(y,m,data).map(c=>{const cell=document.createElement('span');cell.className='hf-av-day '+c.kind;if(c.kind==='blank')cell.setAttribute('aria-hidden','true');else {cell.textContent=c.day;cell.setAttribute('aria-label',`${c.key}: ${c.kind==='busy'?'занятая ночь':c.kind==='past'?'прошедшая дата':'уточнить у хозяина'}`);}return cell;}));}
    $('[data-prev]').onclick=()=>{if($('[data-prev]').disabled)return;let d=new Date(Date.UTC(y,m-1,1));y=d.getUTCFullYear();m=d.getUTCMonth();render()};$('[data-next]').onclick=()=>{if($('[data-next]').disabled)return;let d=new Date(Date.UTC(y,m+1,1));y=d.getUTCFullYear();m=d.getUTCMonth();render()};render();
    fetch(API,{method:'GET',cache:'no-store',signal:AbortSignal.timeout(10000),headers:{Accept:'application/json'}}).then(async r=>{if(!r.ok)throw Error('unavailable');return validateSnapshot(await r.json())}).then(s=>{data=s;if(el.isConnected){$('[data-av-status]').textContent='Обновлено: '+new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Kaliningrad'}).format(new Date(s.checkedAt));render()}}).catch(()=>{if(el.isConnected){$('[data-av-status]').textContent='Не удалось проверить занятость. Уточните даты у хозяина.';render()}});
  }
  const exported={validateSnapshot,monthCells,mount};if(typeof module==='object'&&module.exports)module.exports=exported;else root.HostframeAvailability=exported;
})(typeof window==='object'?window:globalThis);
