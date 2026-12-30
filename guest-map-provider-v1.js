/* Hostframe: native Yandex Maps renderer with the existing OSM map as a reversible fallback.
 * Only the published coordinates and existing map controls are used. No geocoder/routing API. */
(function(w,d){
'use strict';
const point=p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180;
const copy=p=>[p[0],p[1]];
const icon=o=>({options:{...o}});
const bounds=pts=>{const a=pts.filter(point);return a.length?[[Math.min(...a.map(p=>p[0])),Math.min(...a.map(p=>p[1]))],[Math.max(...a.map(p=>p[0])),Math.max(...a.map(p=>p[1]))]]:null};
const mapApiLoaded=typeof w.L!=='undefined';
let nextId=0;
function create(root,config={}){
 if(!root)throw Error('Missing map container');
 const osmHost=d.createElement('div'),yHost=d.createElement('div');osmHost.id='guest-osm-map';yHost.id='guest-yandex-map';
 root.appendChild(osmHost);root.appendChild(yHost);
 const setStyle=(el,s)=>Object.assign(el.style,s);
 setStyle(osmHost,{position:'absolute',inset:'0'});setStyle(yHost,{position:'absolute',inset:'0',visibility:'hidden',pointerEvents:'none'});
 const attributionStyle=d.createElement('style');attributionStyle.textContent=`#guest-yandex-map .ymaps-2-1-79-copyright,#guest-yandex-map .ymaps-2-1-79-map-copyrights-promo{transform:translateY(calc(-1 * var(--hf-map-overlay-bottom,205px)))}#map[data-map-provider="yandex"] ~ .guest-locate-btn{bottom:calc(var(--hf-map-overlay-bottom,205px) + 38px)}`;d.head.appendChild(attributionStyle);
 const status=d.createElement('div');status.className='guest-map-status';status.textContent='Карта недоступна. Адреса и маршруты остаются в карточках домов.';setStyle(status,{position:'absolute',top:'40%',left:'14px',right:'14px',textAlign:'center',color:'#e7ece9',display:'none'});root.appendChild(status);
 let center=point(config.center)?copy(config.center):[54.4,22.4],zoom=Number.isFinite(config.zoom)?config.zoom:11;
 let osm=null,ymap=null,yApi=null,provider='none',generation=0,loadTimeout=null,pendingFit=null,manualCamera=false;
 const layers=new Set(),all=new Set(),setProvider=p=>{provider=p;root.dataset.mapProvider=p;status.style.display=p==='none'?'block':'none'};
 const noteFailure=e=>{if(w.console?.warn)w.console.warn('Hostframe map: '+String(e?.message||e||'provider unavailable'))};
 if(mapApiLoaded){
   try{osm=w.L.map(osmHost,{zoomControl:false}).setView(center,zoom);osm.attributionControl.setPrefix(false);w.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(osm);setProvider('osm');osmHost.addEventListener('pointerdown',()=>{manualCamera=true;pendingFit=null},{passive:true});}catch(e){noteFailure(e);osm=null;setProvider('none')}
 }else setProvider('none');
 function syncCamera(){if(provider==='osm'&&osm){const c=osm.getCenter();if(c&&Number.isFinite(c.lat)&&Number.isFinite(c.lng))center=[c.lat,c.lng];zoom=osm.getZoom()}else if(provider==='yandex'&&ymap){const c=ymap.getCenter();if(point(c))center=copy(c);zoom=ymap.getZoom()}}
 function safePromise(p){if(p&&typeof p.then==='function')p.then(()=>{},e=>{noteFailure(e)});}
 function resize(){const mapRect=root.getBoundingClientRect(),cards=d.getElementById('cards'),nav=d.querySelector('.nav'),cr=cards?.getBoundingClientRect(),nr=nav?.getBoundingClientRect();const top=cr&&cr.height>0?cr.top:(nr&&nr.height>0?nr.top:mapRect.bottom-205);const footer=Math.max(0,Math.min(mapRect.height-100,mapRect.bottom-top+6));yHost.style.setProperty('--hf-map-overlay-bottom',footer+'px');root.parentElement?.style.setProperty('--hf-map-overlay-bottom',footer+'px');if(ymap){ymap.margin?.setDefaultMargin([0,0,footer,0]);ymap.container.fitToViewport();}if(provider==='osm')osm?.invalidateSize();}
 function visual(p){yHost.style.visibility=p==='yandex'?'visible':'hidden';yHost.style.pointerEvents=p==='yandex'?'auto':'none';osmHost.style.visibility=p==='osm'?'visible':'hidden';osmHost.style.pointerEvents=p==='osm'?'auto':'none';setProvider(p);}
 function nativeIcon(layer){const opts=layer.options.icon?.options||{},sz=opts.iconSize||[40,40],an=opts.iconAnchor||[Math.round(sz[0]/2),Math.round(sz[1]/2)];const id=layer.id;const body=typeof opts.html==='string'?opts.html:'<div>⌂</div>';const layout=yApi.templateLayoutFactory.createClass('<div class="guest-yandex-pin '+(opts.className||'')+'" data-hf-map-marker="'+id+'" style="position:absolute;left:'+(-an[0])+'px;top:'+(-an[1])+'px;width:'+sz[0]+'px;height:'+sz[1]+'px">'+body+'</div>');return {iconLayout:layout,iconShape:{type:'Rectangle',coordinates:[[-an[0],-an[1]],[sz[0]-an[0],sz[1]-an[1]]]},iconOffset:[0,0]} }
 function nativeLayer(layer){if(!ymap||layer.ym)return;if(layer.kind==='marker'){const opts={...nativeIcon(layer),zIndex:layer.z,hideIconOnBalloonOpen:false};layer.ym=new yApi.Placemark(copy(layer.coords),layer.popup?{balloonContent:layer.popup}:{},opts);layer.handlers.forEach(([event,fn])=>layer.ym.events.add(event,fn));}else{const o=layer.options;layer.ym=new yApi.Circle([copy(layer.coords),o.radius||0],{}, {strokeColor:o.color||'#2f8cff',strokeWidth:o.weight||1,strokeOpacity:o.opacity??1,fillColor:o.fillColor||'#2f8cff',fillOpacity:o.fillOpacity??.08,interactivityModel:'default#transparent'});}if(layers.has(layer))ymap.geoObjects.add(layer.ym)}
 function osmLayer(layer){if(!osm||layer.osm)return;const o={...layer.options};if(layer.kind==='marker'&&o.icon)o.icon=w.L.divIcon(o.icon.options||o.icon);layer.osm=layer.kind==='marker'?w.L.marker(copy(layer.coords),o):w.L.circle(copy(layer.coords),o);layer.handlers.forEach(([event,fn])=>layer.osm.on(event,fn));if(layer.popup)layer.osm.bindPopup(layer.popup);if(layer.z)layer.osm.setZIndexOffset?.(layer.z);if(layers.has(layer))layer.osm.addTo(osm);}
 function layer(kind,coords,options={}){if(!point(coords))throw Error('Invalid map coordinates');const l={id:'hf'+(++nextId),kind,coords:copy(coords),options:{...options},handlers:[],popup:'',z:options.zIndexOffset||0,osm:null,ym:null,addTo(){if(layers.has(l))return l;layers.add(l);if(l.osm)l.osm.addTo(osm);else osmLayer(l);if(l.ym)ymap.geoObjects.add(l.ym);else nativeLayer(l);return l},on(k,fn){l.handlers.push([k,fn]);l.osm?.on(k,fn);l.ym?.events.add(k,fn);return l},setIcon(ic){l.options.icon=ic;if(l.osm)l.osm.setIcon(w.L.divIcon(ic.options||ic));if(l.ym){const o=nativeIcon(l);Object.entries(o).forEach(([k,v])=>l.ym.options.set(k,v));}return l},setLatLng(ll){if(!point(ll))return l;l.coords=copy(ll);l.osm?.setLatLng(ll);l.ym?.geometry.setCoordinates(ll);return l},setRadius(r){l.options.radius=r;l.osm?.setRadius?.(r);l.ym?.geometry.setRadius?.(r);return l},bindPopup(s){l.popup=s;l.osm?.bindPopup(s);l.ym?.properties.set('balloonContent',s);return l},setZIndexOffset(n){if(l.z===n)return l;l.z=n;l.osm?.setZIndexOffset?.(n);l.ym?.options.set('zIndex',n);return l},getElement(){return provider==='yandex'?yHost.querySelector('[data-hf-map-marker="'+l.id+'"]'):l.osm?.getElement?.()||null}};all.add(l);return l;}
 function closeYandex(){generation++;if(loadTimeout!==null)w.clearTimeout(loadTimeout);loadTimeout=null;if(ymap){try{ymap.destroy()}catch(e){noteFailure(e)}}ymap=null;yApi=null;all.forEach(l=>{l.ym=null});}
 function fallback(){syncCamera();closeYandex();if(osm){visual('osm');osm.invalidateSize();osm.setView(center,zoom,{animate:false});}else visual('none');return api;}
 function setView(ll,z,opts={}){if(!point(ll))return api;pendingFit=null;center=copy(ll);if(Number.isFinite(z))zoom=z;if(provider==='yandex')safePromise(ymap.setCenter(center,zoom,{duration:opts.animate===false?0:280,useMapMargin:true}));else if(osm)osm.setView(center,zoom,opts);return api;}
 function nativeFit(b,opts={}){if(!ymap||!b)return;const p=ymap.setBounds(b,{zoomMargin:[100,42,12,42],checkZoomRange:false,useMapMargin:true,duration:opts.animate===false?0:250});if(p?.then)p.then(()=>{if(ymap&&Number.isFinite(opts.maxZoom)&&ymap.getZoom()>opts.maxZoom)safePromise(ymap.setZoom(opts.maxZoom));},noteFailure)}
 function getBounds(b){if(Array.isArray(b)&&b.length===2&&point(b[0])&&point(b[1]))return b;return null;}
 // Match desktop click-to-zoom without stealing wheel input over the surrounding UI.
 function wheel(active){if(ymap)ymap.behaviors[active?'enable':'disable']('scrollZoom');}
 yHost.tabIndex=0;yHost.setAttribute('aria-label','Карта гостевых домов');
 yHost.addEventListener('pointerdown',e=>{manualCamera=true;pendingFit=null;if(e.pointerType==='mouse')wheel(true)},{passive:true,capture:true});
 yHost.addEventListener('focusin',()=>wheel(true));
 yHost.addEventListener('mouseleave',()=>wheel(false));
 yHost.addEventListener('focusout',e=>{if(!e.relatedTarget||!yHost.contains(e.relatedTarget))wheel(false)});
 function openNative(y,token){
   if(token!==generation||!y)return;
   try{syncCamera();yApi=y;resize();ymap=new y.Map(yHost,{center,zoom,controls:[]},{suppressMapOpenBlock:false,autoFitToViewport:'always'});ymap.behaviors.disable('scrollZoom');all.forEach(nativeLayer);if(pendingFit&&!manualCamera)nativeFit(pendingFit.bounds,pendingFit.options);
     if(loadTimeout!==null)w.clearTimeout(loadTimeout);loadTimeout=null;
     // Keep the existing map available while the new basemap starts. Yandex native API renders the attribution.
     visual('yandex');resize();
     // Yandex renders tiles in browser-dependent DOM/canvas structures. A missing
     // implementation-specific selector is not a map failure. Once initialized,
     // keep this provider; API startup rejection alone may activate OSM.
   }catch(e){noteFailure(e);fallback();}
 }
 function enableYandex(key){
   if(typeof key!=='string'||!key.trim()||key==='REPLACE_WITH_KEY'||ymap)return api;
   const tok=++generation;const fail=e=>{if(tok===generation&&!ymap){noteFailure(e);fallback()}};
   const ready=()=>{try{if(w.ymaps?.ready)w.ymaps.ready(()=>openNative(w.ymaps,tok),fail);else fail('API not ready')}catch(e){fail(e)}};
   loadTimeout=w.setTimeout(()=>fail('Yandex API timeout'),25000);
   const script=d.createElement('script');script.async=true;script.src='https://api-maps.yandex.ru/2.1.79/?apikey='+encodeURIComponent(key.trim())+'&lang=ru_RU&load=Map,Placemark,Circle,templateLayoutFactory,geoObject.addon.balloon,map.addon.balloon,map.margin.Manager&csp=true';
   script.onload=ready;script.onerror=fail;d.head.appendChild(script);return api;
 }
 const api={get provider(){return provider},marker:(ll,o)=>layer('marker',ll,o),circle:(ll,o)=>layer('circle',ll,o),setView,flyTo(ll,z){return setView(ll,z,{animate:true})},panTo(ll,o={}){if(!point(ll))return api;pendingFit=null;center=copy(ll);if(provider==='yandex')safePromise(ymap.panTo(ll,{duration:Math.round((o.duration||.32)*1000),useMapMargin:true}));else osm?.panTo(ll,o);return api},getZoom(){syncCamera();return zoom},fitBounds(b,o={}){const normalized=getBounds(b);if(!normalized)return api;pendingFit={bounds:normalized,options:o};manualCamera=false;if(provider==='yandex')nativeFit(normalized,o);else osm?.fitBounds(w.L.latLngBounds(normalized),o);return api},invalidateSize(){resize();return api},removeLayer(l){if(!layers.delete(l))return api;if(l.osm&&osm)osm.removeLayer(l.osm);if(l.ym&&ymap)ymap.geoObjects.remove(l.ym);return api},enableYandex,fallback};
 if(typeof w.ResizeObserver==='function'){const observer=new w.ResizeObserver(()=>resize());observer.observe(root);const cards=d.getElementById('cards');if(cards)observer.observe(cards);}
 w.addEventListener?.('resize',resize);
 if(config.key)enableYandex(config.key);return api;
}
w.HostframeMap={create,icon,bounds};
})(window,document);
