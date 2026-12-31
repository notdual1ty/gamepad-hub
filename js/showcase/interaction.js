export function gamepad() {
  // Embedders may explicitly disallow Gamepad API access.
  try {return navigator.getGamepads?.().find(p=>p?.mapping==='standard');}
  catch {return null;}
}

export function controls(main, state, actions, signal) {
  const stage=main.querySelector('.rack-stage');
  const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal});
  const pointers=new Map();
  let start, dragged=false, distance=0, panning=false, multi=false;
  const orbit=()=>stage.parentElement.dataset.orbit==='true';
  const live=()=>!!stage.querySelector('canvas');
  function separation() {
    const [a,b]=pointers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  function relative(e){
    const rect=stage.getBoundingClientRect();
    return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
  }
  on(stage,'pointerdown',e=>{
    if(!live() || (e.button!==0 && e.button!==2) || e.target.closest('button')) return;
    if(!pointers.size){
      start={x:e.clientX,y:e.clientY};
      dragged=multi=false;
      panning=e.button===2 || e.shiftKey;
      stage.focus({preventScroll:true});
    }
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2) {distance=separation();dragged=multi=true;}
  });
  on(stage,'pointermove',e=>{
    const last=pointers.get(e.pointerId);
    if(!last){
      if(e.pointerType==='mouse') actions.hover(...relative(e),true);
      return;
    }
    const x=e.clientX,y=e.clientY;
    pointers.set(e.pointerId,{x,y});
    if(Math.hypot(x-start.x,y-start.y)>6) dragged=true;
    if(!dragged || (state.selected && state.phase!=='inspecting')) return;
    if(!state.selected && e.pointerType==='touch' && !orbit()) return;
    actions.hover(.5,.5,false);
    const dx=x-last.x,dy=y-last.y;
    if(pointers.size===2){
      const next=separation();
      if(distance && next) actions.zoom(next/distance);
      if(!state.selected) actions.pan(dx/2,dy/2);
      distance=next;
    } else if(!multi){
      if(panning && !state.selected) actions.pan(dx,dy);
      else actions.rotate(dx*.012,dy*.012);
    }
  });
  on(stage,'pointerleave',()=>actions.hover(.5,.5,false));
  on(stage,'lostpointercapture',e=>pointers.delete(e.pointerId));
  on(stage,'pointercancel',e=>{dragged=true;pointers.delete(e.pointerId);});
  on(stage,'pointerup',e=>{
    if(!pointers.delete(e.pointerId) || pointers.size) return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(!dragged && !panning) actions.tap(...relative(e));
    else if(!multi && !state.selected && !orbit() && e.pointerType==='touch' &&
            Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5) actions.section(dx<0?1:-1);
  });
  on(stage,'contextmenu',e=>{if(live()) e.preventDefault();});
  on(stage,'dblclick',e=>{
    if(live() && !state.selected && !stage.classList.contains('has-target')) actions.reset();
  });
  on(stage,'wheel',e=>{
    if(!live() || e.ctrlKey || (!state.selected && document.activeElement!==stage)) return;
    e.preventDefault();
    actions.zoom(Math.exp(-Math.sign(e.deltaY)*.11));
  },{passive:false});

  on(main,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input')) return;
    if(e.target.closest('#rack-list') && e.key.startsWith('Arrow')){
      const entries=[...main.querySelectorAll('#rack-list button')];
      if(!entries.length) return;
      const delta=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;
      entries[(entries.indexOf(e.target)+delta+entries.length)%entries.length].focus();
      e.preventDefault();
      return;
    }
    switch(e.key){
      case 'ArrowRight': case 'ArrowDown': actions.step(1); break;
      case 'ArrowLeft': case 'ArrowUp': actions.step(-1); break;
      case 'Enter': case ' ':
        if(e.target!==stage) return;
        actions.choose();break;
      case '+': case '=': actions.zoom(1.12);break;
      case '-': actions.zoom(.89);break;
      default:return;
    }
    e.preventDefault();
  });
  on(document,'keydown',e=>{
    if(e.key==='Escape' && (state.selected || main.contains(document.activeElement))) actions.back();
  });

  // Poll only a connected standard controller, with focus inside this visible exhibit.
  let frame=0,previous=[],time=0;
  function poll(now) {
    frame=0;
    if(document.hidden || !main.matches(':focus-within') || !document.hasFocus()) return;
    const pad=gamepad();
    if(!pad) return;
    const dt=Math.min(.05,(now-time)/1000);
    time=now;
    const pressed=pad.buttons.map(b=>b.pressed);
    const down=i=>pressed[i] && !previous[i];
    if(down(12)||down(14)) actions.step(-1);
    if(down(13)||down(15)) actions.step(1);
    if(down(0)) actions.choose();
    if(down(1)) actions.back();
    if(state.phase==='inspecting'){
      const axis=v=>Math.abs(v)>.16?v*dt*3:0;
      const x=axis(pad.axes[2]),y=axis(pad.axes[3]);
      if(x||y) actions.rotate(x,y);
      const z=pad.buttons[7].value-pad.buttons[6].value;
      if(Math.abs(z)>.06) actions.zoom(Math.exp(z*dt));
    }
    previous=pressed;
    frame=requestAnimationFrame(poll);
  }
  function resume(){if(!frame && navigator.getGamepads) frame=requestAnimationFrame(poll);}
  on(main,'focusin',resume);
  on(window,'gamepadconnected',resume);
  on(window,'focus',resume);
  on(document,'visibilitychange',resume);
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame));
}
