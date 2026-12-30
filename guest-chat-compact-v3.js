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
    /* Standard resizes-content: the browser lays out the bottom exactly above the keyboard. */
    body.hf-chat-layout-resized.hf-chat-keyboard #assistant.on{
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
  // Prefer browser-managed layout resizing. The static viewport meta asks
  // supporting browsers to resize the layout viewport for a virtual keyboard.
  // Non-supporting browsers (e.g. visual-only resizing) use the measured visual
  // viewport as a fallback; no browser-specific toolbar offsets are estimated.
  const vv=window.visualViewport;
  const vk=window.navigator?.virtualKeyboard;
  let ownsKeyboardOverlay=false, previousKeyboardOverlay=false;
  function setKeyboardOverlay(enabled){
    if(!vk)return;
    try{
      if(enabled&&!ownsKeyboardOverlay){
        previousKeyboardOverlay=vk.overlaysContent;
        vk.overlaysContent=false;
        ownsKeyboardOverlay=true;
      }else if(enabled&&ownsKeyboardOverlay&&vk.overlaysContent){
        vk.overlaysContent=false;
      }else if(!enabled&&ownsKeyboardOverlay){
        vk.overlaysContent=previousKeyboardOverlay;
        ownsKeyboardOverlay=false;
      }
    }catch(_){}
  }
  let restingHeight=vv?.height||window.innerHeight;
  let restingWidth=vv?.width||window.innerWidth;
  let keyboardOpen=false;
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
    const viewportTop=vv?.offsetTop||0;
    keyboardOpen=mobile&&active&&(focused||keyboardOpen)&&shrink>100&&(!vv||Math.abs(vv.scale-1)<.05);
    const layoutResized=keyboardOpen&&Math.abs(layoutHeight-height)<=3&&Math.abs(viewportTop)<=2;
    document.body.classList.toggle('hf-chat-keyboard',keyboardOpen);
    document.body.classList.toggle('hf-chat-layout-resized',layoutResized);
    const root=document.documentElement.style;
    if(keyboardOpen&&!layoutResized){
      const targetHeight=Math.round(height)+'px',targetTop=Math.round(viewportTop)+'px';
      if(root.getPropertyValue('--hf-chat-vv-height')!==targetHeight)root.setProperty('--hf-chat-vv-height',targetHeight);
      if(root.getPropertyValue('--hf-chat-vv-top')!==targetTop)root.setProperty('--hf-chat-vv-top',targetTop);
    }else{
      root.removeProperty('--hf-chat-vv-height');
      root.removeProperty('--hf-chat-vv-top');
      if(!keyboardOpen&&!focused&&active)restingHeight=height;
    }
  }
  // Reconcile after the keyboard animation; browsers dispatch viewport updates
  // on different frames. Do not retain timers after leaving or dismissing chat.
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
})();
