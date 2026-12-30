// Guest house chat: compact full-screen layout based on the sauna chat UI. v3
(function(){
  if(window.__guestChatCompactV3)return;
  window.__guestChatCompactV3=true;

  const style=document.createElement('style');
  style.id='guest-chat-compact-v3';
  style.textContent=`
    #assistant{
      padding:0 0 72px!important;
      overflow:hidden!important;
      background:#0b100f!important;
    }

    /* The bottom nav is for normal browsing, not the Android IME viewport. */
    body.hf-chat-keyboard #assistant.on{
      top:var(--hf-chat-vv-top)!important;
      bottom:auto!important;
      height:var(--hf-chat-vv-height)!important;
      padding:0!important;
    }
    body.hf-chat-keyboard .nav{display:none!important;}
    /* Opt-in standard layout-resizing test: no keyboard inset or measured height. */
    body.hf-chat-content-test.hf-chat-keyboard #assistant.on{
      top:0!important;bottom:0!important;height:auto!important;padding:0!important;
    }
    #assistant > .head,
    #assistant > .assistant-card{
      display:none!important;
    }

    #chatHost{
      margin:0!important;
      width:100%!important;
      height:100%!important;
      min-height:0!important;
      border:0!important;
      border-radius:0!important;
      overflow:hidden!important;
      position:relative!important;
      background:#0b100f!important;

      --chat--window--width:100%!important;
      --chat--window--height:100%!important;
      --chat--window--border:none!important;
      --chat--window--border-radius:0!important;
      --chat--window--box-shadow:none!important;

      --chat--header-height:auto!important;
      --chat--header--padding:8px 14px 7px!important;
      --chat--header--background:#0d1311!important;
      --chat--header--color:#f4f7f5!important;
      --chat--header--border-bottom:1px solid #ffffff14!important;
      --chat--heading--font-size:1.05rem!important;
      --chat--subtitle--font-size:.72rem!important;
      --chat--subtitle--line-height:1.18!important;

      --chat--messages-list--padding:12px 10px 14px!important;
      --chat--message--font-size:.92rem!important;
      --chat--message--padding:9px 11px!important;
      --chat--message--border-radius:15px!important;
      --chat--message-line-height:1.4!important;
      --chat--message--margin-bottom:7px!important;

      --chat--textarea--height:46px!important;
      --chat--textarea--max-height:120px!important;
      --chat--input--font-size:.95rem!important;
      --chat--input--padding:10px 12px!important;
      --chat--input--line-height:1.35!important;
    }

    #chatHost .chat-layout,
    #chatHost .chat-wrapper,
    #chatHost .chat-window,
    #chatHost .chat-window-wrapper{
      width:100%!important;
      height:100%!important;
      min-height:0!important;
      max-width:none!important;
      max-height:none!important;
      border:0!important;
      border-radius:0!important;
      box-shadow:none!important;
      background:#0b100f!important;
    }

    #chatHost .chat-header{
      min-height:52px!important;
      padding:8px 14px 7px!important;
      background:#0d1311!important;
      border-bottom:1px solid #ffffff14!important;
      border-radius:0!important;
      box-shadow:none!important;
    }

    #chatHost .chat-header h1,
    #chatHost .chat-header .heading{
      margin:0!important;
      color:#f4f7f5!important;
      font-size:1.05rem!important;
      line-height:1.12!important;
      font-weight:800!important;
      letter-spacing:-.015em!important;
    }

    #chatHost .chat-header p,
    #chatHost .chat-header .subtitle{
      margin:2px 0 0!important;
      color:#8e9a94!important;
      font-size:.72rem!important;
      line-height:1.18!important;
    }

    #chatHost .chat-message{
      max-width:86%!important;
      font-size:.92rem!important;
      line-height:1.4!important;
      padding:9px 11px!important;
      margin-bottom:7px!important;
      box-shadow:0 5px 16px #0002!important;
    }

    /* Outgoing messages should hug their text, not stretch across the chat. */
    #chatHost .chat-message.chat-message-from-user,
    #chatHost .chat-message-from-user.chat-message,
    #chatHost .chat-message--user{
      width:max-content!important;
      max-width:50%!important;
      min-width:0!important;
      margin-left:auto!important;
      margin-right:0!important;
      overflow-wrap:anywhere!important;
      white-space:normal!important;
    }

    #chatHost .chat-messages-list{
      padding:12px 10px 14px!important;
    }

    #chatHost .chat-input,
    #chatHost .chat-inputs,
    #chatHost .chat-footer{
      background:#0d1311!important;
      border-top:1px solid #202c27!important;
    }

    /* Match the composer’s left edge to the bottom navigation inset. */
    #chatHost .chat-footer > .chat-input > .chat-inputs{
      padding-left:8px!important;
      box-sizing:border-box!important;
    }

    #chatHost textarea{
      min-height:46px!important;
      font-size:.95rem!important;
      padding:10px 12px!important;
      line-height:1.35!important;
      border-radius:14px!important;
    }

    #chatHost .chat-placeholder{
      margin:0!important;
      border:0!important;
      border-radius:0!important;
    }
  `;
  document.head.appendChild(style);
  // Keep the fullscreen composer against the visual viewport, not under the
  // navigation reserve, while the touch keyboard actually reduces that viewport.
  const vv=window.visualViewport;
  const vk=window.navigator?.virtualKeyboard;
  const keyboardTestParams=new URLSearchParams(location.search);
  const contentResizeTestEnabled=keyboardTestParams.get('hfKeyboardContent')==='1';
  const resizeTestEnabled=contentResizeTestEnabled||keyboardTestParams.get('hfKeyboardResize')==='1';
  if(contentResizeTestEnabled)document.body.classList.add('hf-chat-content-test');
  let ownsKeyboardOverlay=false, previousKeyboardOverlay=false;
  function setKeyboardOverlay(enabled){
    if(!vk)return;
    try{
      if(enabled&&!ownsKeyboardOverlay){
        previousKeyboardOverlay=vk.overlaysContent;
        vk.overlaysContent=!resizeTestEnabled;
        ownsKeyboardOverlay=true;
      }else if(enabled&&ownsKeyboardOverlay&&vk.overlaysContent===resizeTestEnabled){
        // A restored tab can lose browser overlay state without rerunning this script.
        vk.overlaysContent=!resizeTestEnabled;
      }else if(!enabled&&ownsKeyboardOverlay){
        vk.overlaysContent=previousKeyboardOverlay;
        ownsKeyboardOverlay=false;
      }
    }catch(_){}
  }
  let restingHeight=vv?.height||window.innerHeight;
  let restingWidth=vv?.width||window.innerWidth;
  let keyboardOpen=false;
  let toolbarCorrection=0, viewportUnitsProbe=null;
  function readViewportUnits(){
    if(!viewportUnitsProbe){
      viewportUnitsProbe=document.createElement('div');
      viewportUnitsProbe.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;overflow:hidden';
      for(const unit of ['lvh','svh','dvh']){const el=document.createElement('div');el.style.cssText='position:absolute;width:0;height:100'+unit;viewportUnitsProbe.appendChild(el)}
      document.body.appendChild(viewportUnitsProbe);
    }
    return Array.from(viewportUnitsProbe.children,el=>Math.round(el.getBoundingClientRect().height));
  }
  // Android Chrome with both top and bottom browser controls may report the
  // native keyboard's top in the small viewport even after hiding its bottom
  // toolbar. Only correct the verified dual-toolbar signature; use the actual
  // measured browser-control delta, not a fixed inset, and keep native/fallback
  // geometry unchanged in one-toolbar or standalone/browser-WebView contexts.
  function getToolbarCorrection(nativeRect,layoutHeight,height,width,viewportTop){
    if(!ownsKeyboardOverlay||!vk?.overlaysContent||!nativeRect?.height||Math.abs(viewportTop)>2)return 0;
    const ua=window.navigator?.userAgent||'';
    if(!/Android/i.test(ua)||!/Chrome\//i.test(ua)||/(?:; wv\)|Version\/4\.0|EdgA|OPR\/|SamsungBrowser|Firefox|YaBrowser|DuckDuckGo)/i.test(ua)||!window.matchMedia('(display-mode: browser)').matches)return 0;
    if(!window.CSS?.supports('height','100lvh')||!window.CSS?.supports('height','100svh')||!window.CSS?.supports('height','100dvh'))return 0;
    if(Math.abs(nativeRect.y+nativeRect.height-layoutHeight)>3||nativeRect.width<width*.9||Math.abs(height-layoutHeight)>3)return 0;
    const [large,small,dynamic]=readViewportUnits();
    const delta=large-small;
    if(delta<90||delta>140||Math.abs(dynamic-small)>3||Math.abs(height-small)>3||Math.abs(layoutHeight-small)>3)return 0;
    const correctedTop=nativeRect.y+delta/2;
    return correctedTop<=height&&delta/2<nativeRect.height?delta/2:0;
  }
  function fitKeyboard(){
    const mobile=window.matchMedia('(pointer:coarse)').matches;
    const assistant=document.getElementById('assistant');
    const host=document.getElementById('chatHost');
    const active=!!assistant?.classList.contains('on');
    setKeyboardOverlay(mobile&&active);
    const focused=!!host?.contains(document.activeElement)&&!!document.activeElement?.matches('textarea,[contenteditable="true"]');
    const height=vv?.height||window.innerHeight;
    const width=vv?.width||window.innerWidth;
    const layoutHeight=document.documentElement.clientHeight||window.innerHeight;
    if(Math.abs(width-restingWidth)>80){restingWidth=width;restingHeight=height;keyboardOpen=false;}
    if(!focused&&!keyboardOpen&&Math.abs(width-restingWidth)<=80)restingHeight=Math.max(restingHeight,height);
    const shrink=Math.max(layoutHeight-height,restingHeight-height);
    const nativeRect=ownsKeyboardOverlay&&!resizeTestEnabled?vk?.boundingRect:null;
    const nativeTop=nativeRect?.height>0&&Number.isFinite(nativeRect.y)&&nativeRect.y>0?nativeRect.y:null;
    const viewportTop=vv?.offsetTop||0;
    keyboardOpen=mobile&&active&&(focused||keyboardOpen)&&(nativeTop!==null||shrink>100)&&(!vv||Math.abs(vv.scale-1)<.05);
    document.body.classList.toggle('hf-chat-keyboard',keyboardOpen);
    const root=document.documentElement.style;
    toolbarCorrection=0;
    if(keyboardOpen){
      // Chromium's visualViewport may temporarily be shorter than the true
      // keyboard boundary (e.g. because of keyboard accessory bars). Native
      // keyboard geometry is authoritative when available.
      toolbarCorrection=nativeTop!==null?getToolbarCorrection(nativeRect,layoutHeight,height,width,viewportTop):0;
      const fitHeight=nativeTop!==null?Math.max(1,nativeTop+toolbarCorrection-viewportTop):height;
      const targetHeight=Math.round(fitHeight)+'px',targetTop=Math.round(viewportTop)+'px';
      if(root.getPropertyValue('--hf-chat-vv-height')!==targetHeight)root.setProperty('--hf-chat-vv-height',targetHeight);
      if(root.getPropertyValue('--hf-chat-vv-top')!==targetTop)root.setProperty('--hf-chat-vv-top',targetTop);
    }else{
      root.removeProperty('--hf-chat-vv-height');
      root.removeProperty('--hf-chat-vv-top');
      if(!focused&&active)restingHeight=height;
    }
  }
  const debugEnabled=new URLSearchParams(location.search).get('hfKeyboardDebug')==='1';
  let debugPanel=null;
  let baselineSample=null;
  function paintDebug(){
    if(!debugEnabled)return;
    const assistant=document.getElementById('assistant'), host=document.getElementById('chatHost');
    if(!assistant?.classList.contains('on')){ if(debugPanel)debugPanel.hidden=true;return; }
    if(!debugPanel){
      debugPanel=document.createElement('pre');
      debugPanel.id='hf-keyboard-debug';
      debugPanel.style.cssText='position:fixed;inset:4px auto auto 4px;z-index:2147483647;margin:0;padding:7px;background:#fff;color:#111;max-width:96vw;white-space:pre-wrap;font:11px/1.2 monospace;pointer-events:none;box-shadow:0 2px 6px #0005';
      document.body.appendChild(debugPanel);
    }
    debugPanel.hidden=false;
    const n=x=>Math.round(x??0), rect=el=>el?.getBoundingClientRect(), footer=host?.querySelector('.chat-footer'), input=host?.querySelector('textarea'), nav=document.querySelector('.nav');
    const k=vk?.boundingRect, a=rect(assistant), f=rect(footer), i=rect(input), h=rect(host);
    const units=readViewportUnits();
    const sample=[n(document.documentElement.clientHeight),n(innerHeight),n(vv?.height),n(window.outerHeight),...units];
    if(!keyboardOpen&&!k?.height&&document.activeElement?.tagName!=='TEXTAREA')baselineSample=sample;

    debugPanel.textContent='HF keyboard11 | coarse '+Number(matchMedia('(pointer:coarse)').matches)+' open '+Number(keyboardOpen)+' focused '+(document.activeElement?.tagName||'-')+
      '\nlayout '+n(document.documentElement.clientHeight)+' inner '+n(innerHeight)+' vv '+n(vv?.height)+' top '+n(vv?.offsetTop)+' scale '+(vv?.scale??'-')+
      '\nVK '+(vk?'yes':'no')+' overlay '+Number(!!vk?.overlaysContent)+' y '+n(k?.y)+' h '+n(k?.height)+
      '\nassistant bottom '+n(a?.bottom)+' host '+n(h?.bottom)+' footer '+n(f?.bottom)+' input '+n(i?.bottom)+
      '\nnav '+(nav?getComputedStyle(nav).display:'-')+' pad '+getComputedStyle(assistant).paddingBottom+' focus '+Number(document.hasFocus())+' page '+document.visibilityState+' owned '+Number(ownsKeyboardOverlay)+' correction '+n(toolbarCorrection)+' mode '+(contentResizeTestEnabled?'content-test':resizeTestEnabled?'resize-test':'native-default')+
      '\nouter '+n(window.outerHeight)+' screen '+n(screen.height)+' avail '+n(screen.availHeight)+' dpr '+devicePixelRatio+' units L/S/D '+units.join('/')+
      '\nclosed baseline '+(baselineSample?.join('/')||'-');
  }
  // Browser controls and IME geometry do not necessarily settle in the same
  // frame. Match the diagnostic's layout read in normal mode, and reconcile
  // after the keyboard animation, independently of any diagnostic URL.
  let fitQueued=false, settleTimers=[];
  function clearSettle(){
    for(const timer of settleTimers)clearTimeout(timer);
    settleTimers=[];
  }
  function renderFit(){
    fitQueued=false;
    const assistant=document.getElementById('assistant'), host=document.getElementById('chatHost');
    const active=!!assistant?.classList.contains('on'),wasOpen=keyboardOpen;
    if(active)assistant.getBoundingClientRect();
    fitKeyboard();
    if(!active||(wasOpen&&!keyboardOpen))clearSettle();
    if(keyboardOpen){
      assistant?.getBoundingClientRect();
      host?.getBoundingClientRect();
      host?.querySelector('.chat-footer')?.getBoundingClientRect();
      host?.querySelector('textarea')?.getBoundingClientRect();
      if(assistant)getComputedStyle(assistant).paddingBottom;
    }
    paintDebug();
  }
  function frameFit(){
    if(!fitQueued){fitQueued=true;requestAnimationFrame(renderFit);}
  }
  function queueFit(){
    frameFit();
    clearSettle();
    const assistant=document.getElementById('assistant'),host=document.getElementById('chatHost');
    const focused=!!host?.contains(document.activeElement)&&!!document.activeElement?.matches('textarea,[contenteditable="true"]');
    if(assistant?.classList.contains('on')&&(focused||keyboardOpen||vk?.boundingRect?.height>0)){
      settleTimers=[60,180,360].map(delay=>setTimeout(frameFit,delay));
    }
  }
  vk?.addEventListener('geometrychange',queueFit,{passive:true});
  vv?.addEventListener('resize',queueFit,{passive:true});
  vv?.addEventListener('scroll',queueFit,{passive:true});
  window.addEventListener('resize',queueFit,{passive:true});
  window.addEventListener('pageshow',queueFit);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')queueFit();});
  document.addEventListener('focusin',queueFit);
  document.addEventListener('focusout',queueFit);
  document.addEventListener('click',queueFit);
  const assistantScreen=document.getElementById('assistant');
  if(assistantScreen)new MutationObserver(queueFit).observe(assistantScreen,{attributes:true,attributeFilter:['class']});
  fitKeyboard();
  paintDebug();
})();
