import {kit} from './geometry.js';
import {surfaces} from './surfaces.js';
import {buildRack} from './rack.js';
import {loadPackagePhotos,makeProduct} from './products.js';

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function smooth(v,from,to) {
  const x=clamp((v-from)/(to-from),0,1);
  return x*x*(3-2*x);
}

export async function createScene(stage,{items,rack:layout,lang,signal},events) {
  await import('../vendor/three.min.js');
  signal.throwIfAborted();
  const T=window.THREE;
  // r147 uses legacy linear hex colors by default. Our paints and decals use sRGB.
  T.ColorManagement.legacyMode=false;
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false}) ||
    canvas.getContext('webgl',{antialias:true,alpha:false});
  if(!gl) throw new Error('WebGL unavailable');
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
  const k=kit(T);
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(33,1,.12,124);
  const ray=new T.Raycaster();
  const locations=[], targets=[];
  const low=matchMedia('(pointer:coarse)').matches || navigator.hardwareConcurrency<=4;
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const light=new T.DirectionalLight(0xe4efff,1.14);
  light.position.set(-4,14,7);
  light.target.position.set(0,4,0);
  light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-13,right:13,top:7,bottom:-7,near:1,far:28});
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.mapSize.setScalar(low?1024:2048);
  light.shadow.normalBias=.012;
  light.shadow.bias=-.00018;
  const rim=new T.DirectionalLight(0xfff4da,.84);
  rim.position.set(6,5,-6);
  const fill=new T.DirectionalLight(0xfff8ef,.22);
  fill.position.set(1,1,6);
  scene.add(light,light.target,rim,fill,new T.HemisphereLight(0xcfdfff,0x948778,.36));

  let raf=0, visible=true, disposed=false, last=0;
  const {sections,pitch:spacing,maxExtraPairs=0}=layout;
  const center=bay=>(bay-(sections-1)/2)*spacing;
  const models=new Map();
  let hover=null,picked=null,queued=null,rack,half;
  let step=0,direction=0,yaw=0,pitch=0,zoom=1,unpacked=false;
  let width,height,compact,small,veil,pixelRatio,homeDistance,density;
  const view=new T.Vector3(),target=new T.Vector3();
  // Radius is measured horizontally. Freeze this orbit for the whole reversible pick.
  const orbit={x:0,y:4.5,z:0,r:18,az:0,tilt:0};
  const goal={...orbit};
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const resize=new ResizeObserver(measure);
  const observer=new IntersectionObserver(([entry])=>{
    if(visible===entry.isIntersecting) return;
    visible=entry.isIntersecting;
    if(visible) wake();
    else sleep();
  });
  const span=2*Math.tan(camera.fov*Math.PI/360);
  const point=new T.Vector3(),rotation=new T.Quaternion(),euler=new T.Euler();
  const corner=new T.Vector3();
  const units=(w,h)=>Math.max(w/camera.aspect,h)/span;
  const panel=stage.parentElement.querySelector('.rack-panel');
  let modelCenter,modelWidth,modelHeight,modelY;
  function frameProduct(){
    const bar=parseFloat(getComputedStyle(stage).getPropertyValue('--bar'));
    const right=compact?width-16:panel.offsetLeft-24;
    const left=compact?16:Math.max(16,width-panel.offsetLeft-panel.offsetWidth);
    modelWidth=Math.max(1,right-left);
    modelCenter=(right+left)/2;
    const bottom=(compact?panel.offsetTop:height)-56;
    modelHeight=Math.max(1,bottom-bar);
    modelY=(bottom+bar)/2;
    stage.parentElement.style.setProperty('--model-center',modelCenter+'px');
  }

  function fitDistance(bounds,xSlope,ySlope){
    const halfWidth=span*modelWidth*.445/height;
    const halfHeight=span*modelHeight*.445/height;
    let distance=0;
    for(const x of [-bounds.half.x,bounds.half.x]){
      for(const y of [-bounds.half.y,bounds.half.y]){
        for(const z of [-bounds.half.z,bounds.half.z]){
          corner.set(x,y,z).applyQuaternion(rotation);
          distance=Math.max(distance,corner.z+Math.max(
            Math.abs(corner.x+corner.z*xSlope)/halfWidth,
            Math.abs(corner.y+corner.z*ySlope)/halfHeight
          ));
        }
      }
    }
    return distance;
  }

  function measure(){
    if(width===stage.clientWidth && height===stage.clientHeight && density===devicePixelRatio) return;
    density=devicePixelRatio;
    const reframe=!width || Math.abs(width-stage.clientWidth)>20 || Math.abs(height-stage.clientHeight)>32;
    width=stage.clientWidth; height=stage.clientHeight;
    if(!width || !height) return;
    compact=!matchMedia('(min-width: 768px)').matches;
    frameProduct();
    camera.aspect=width/height;
    small=camera.aspect<1.15;
    camera.updateProjectionMatrix();
    pixelRatio=Math.min(devicePixelRatio,low?1.25:1.75,Math.sqrt(3600000/(width*height)));
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width,height,false);
    // Expand the steelwork, not its scale, when two more bays fit.
    const pairs=clamp(Math.floor((camera.aspect*10/spacing-sections+.94)/2),0,maxExtraPairs);
    rack.extend(pairs);
    half=(sections/2+pairs)*spacing;
    renderer.shadowMap.needsUpdate=true;
    const inset=parseFloat(getComputedStyle(stage).getPropertyValue('--bar'))/height;
    homeDistance=units(small?spacing+.48:(half*2+.32)/.91,9.82/(1-inset))+.73;
    if(reframe && !picked){
      navigate();
      Object.assign(orbit,goal);
    }
    if(canvas.isConnected) wake();
  }
  function chooseSlot(id){
    return locations.filter(s=>s.item.id===id)
      .sort((a,b)=>Math.abs(a.origin.x-orbit.x)-Math.abs(b.origin.x-orbit.x))[0];
  }
  function navigate(side=0,id) {
    const focus=id?chooseSlot(id):null;
    const bay=side?clamp(Math.round(goal.x/spacing+(sections-1)/2)+side,0,sections-1):Math.floor((sections-1)/2);
    const x=focus?focus.origin.x:(side||small?center(bay):0);
    const y=focus?clamp(focus.origin.y,2.2,5.75):4.39+homeDistance*span*22/height;
    const r=focus?units(3.55,4.35)+1:side&&!small?units(spacing+.48,9.82)+.75:homeDistance;
    Object.assign(goal,{x,y,z:0,r:Math.min(r,28),az:orbit.az-wrap(orbit.az),tilt:0});
    setHover(null);wake();
  }

  function positionCamera(pull){
    const focus=smooth(step,0,.4);
    let {x,y,z,r,az,tilt}=orbit;
    if(picked){
      const o=picked.origin;
      x+=(o.x-x)*focus;
      y+=(clamp(o.y,2.6,6)-y)*focus;
      r+=(units(4.8,5.64)+1-r)*focus;
      az=wrap(az)*(1-focus);
      tilt*=1-focus;
      z*=1-focus;
      x+=(o.x*.42-x)*pull;
      y+=(4.32-y)*pull;
      r+=(units(6.9,6.15)+1-r)*pull;
    }
    const sx=Math.sin(az),sz=Math.cos(az);
    // At a quarter turn the nearest upright is half a rack nearer than the pivot.
    // Compensate for that depth while respecting any deliberate user zoom.
    r+=(half-Math.sign(sx)*x)*Math.abs(sx)*Math.min(1,r/homeDistance);
    r=Math.min(r,(30-Math.sign(sx)*x)/Math.max(Math.abs(sx),.001),30/Math.max(Math.abs(sz),.001));
    // Keep a safety envelope around the entire rack, including the end posts.
    const side=(half+2.4-Math.sign(sx)*x)/Math.max(Math.abs(sx),.001);
    const front=(sz>=0?3.7-z:2.9+z)/Math.max(Math.abs(sz),.001);
    r=Math.max(r,Math.min(side,front));
    target.set(x,y,z);
    view.set(x+r*sx,clamp(y+r*Math.tan(tilt),.65,11.3),z+r*sz);
    camera.position.copy(view);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  function setHover(next) {
    if(hover===next) return;
    hover=next;
    events.hover(next?.item);
    wake();
  }
  function hit(x,y) {
    if(picked || camera.position.z<.5 || Math.cos(orbit.az)<.06) return null;
    ray.setFromCamera({x:x*2-1,y:1-y*2},camera);
    const hit=ray.intersectObjects(targets,false)[0];
    const slot=hit?.object.userData.slot;
    return slot && !slot.dim?slot:null;
  }
  function pointAt(x,y,mouse){
    if(picked) return;
    setHover(mouse?hit(x,y):null);
  }
  function reset(){
    yaw=pitch=0;zoom=1;
    wake();
  }
  function begin(slot) {
    setHover(null);
    Object.assign(goal,orbit);
    picked=slot; direction=1; unpacked=false;
    reset();
    events.state('focusing',slot.item);
  }
  function select(id,slot=chooseSlot(id)) {
    if(!slot) return;
    if(!picked) begin(slot);
    else if(slot!==picked){back();queued=slot;}
    else {queued=null; direction=1; wake();}
  }
  function back(){
    queued=null;
    if(picked) { direction=-1; wake(); }
    else navigate(0);
  }

  function cast(slot,active) {
    if(slot.shadow.visible===active) return;
    slot.shadow.visible=active;
    slot.root.traverse(node=>{
      if(node.isMesh && node.visible && !node.material.transparent) node.castShadow=active;
    });
    renderer.shadowMap.needsUpdate=true;
  }
  // A single reversible timeline: travel along the hook before clearing the tip.
  // Never interpolate sideways through the other packs, even on an interrupted return.
  function animate(dt) {
    const t=motion.matches?1:1-Math.exp(-dt*13);
    let dirty=false;
    if(!picked) for(const key in goal){
      const delta=goal[key]-orbit[key];
      if(Math.abs(delta)<.00015 || motion.matches) orbit[key]=goal[key];
      else {orbit[key]+=delta*t;dirty=true;}
    }
    if(picked && direction) {
      step=clamp(step+direction*(motion.matches?1:dt/(direction>0?1.18:.88)),0,1);
      const phase=direction<0?'returning':step<.32?'focusing':step<1?'extracting':'inspecting';
      events.state(phase,picked.item);
      if(step===1) direction=0;
      if(step===0) {
        if(unpacked) pack(false);
        picked.root.position.copy(picked.origin);
        picked.root.quaternion.copy(picked.start);
        picked.root.scale.setScalar(picked.scale);
        cast(picked,true);
        renderer.shadowMap.needsUpdate=true;
        picked=null;direction=0;
        if(queued){begin(queued);queued=null;}
        else events.state('overview',null);
      }
    }
    const pull=smooth(step,.6,1);
    positionCamera(pull);
    fill.intensity=.22+.12*pull;
    veil.visible=pull>0;
    veil.material.opacity=.7*pull;
    for(const slot of locations){
      const {root,origin}=slot;
      const dest=slot===hover?1:0;
      slot.over+=(dest-slot.over)*(motion.matches?1:1-Math.exp(-dt*20));
      if(Math.abs(dest-slot.over)<.002) slot.over=dest;
      else dirty=true;
      if(slot!==picked) {
        root.position.z=origin.z+slot.over*.11;
        continue;
      }
      const lift=slot.hook ? .032:.48;
      const rise=smooth(step,.33,.46);
      const out=smooth(step,.445,.655);
      root.position.copy(origin);
      root.position.y+=lift*rise;
      root.position.z+=slot.over*.11+1.32*out;
      const centerX=modelCenter/width*2-1;
      const xSlope=centerX*span*camera.aspect/2;
      const ySlope=(.5-modelY/height)*span;
      const [rx,ry,rz]=slot.item.display.inspectionRotation;
      rotation.setFromEuler(euler.set(rx+pitch,ry+yaw-Math.atan(xSlope),rz,'YXZ'));
      // Re-seat an unpacked part before sliding the package onto the hook.
      const bare=unpacked?smooth(step,.81,1):0;
      if(unpacked){
        slot.wrapper.visible=bare<.01;
        slot.part.position.copy(slot.partHome).multiplyScalar(1-bare);
      }
      const size=point.set(slot.dims.x,slot.dims.y,0);
      if(unpacked){
        size.x+=(slot.bare.x-size.x)*bare;
        size.y+=(slot.bare.y-size.y)*bare;
      }
      const bounds=slot.dockBounds||(bare>.9?slot.bareBounds:slot.packBounds);
      const minimum=fitDistance(bounds,xSlope,ySlope);
      const distance=slot.dockBounds?minimum:Math.max(minimum,
        Math.max(size.y/modelHeight,size.x/modelWidth)*height/.87/span+(unpacked?slot.bareDepth:.28));
      const depth=distance/zoom;
      const z=Math.min(view.z-3.05,depth);
      const scale=Math.min(1,z/depth);
      point.set(view.x+xSlope*z,view.y+ySlope*z,view.z-z);
      point.sub(corner.copy(bounds.center).applyQuaternion(rotation).multiplyScalar(scale));
      root.position.lerp(point,pull);
      root.scale.setScalar(slot.scale+(scale-slot.scale)*pull);
      root.quaternion.copy(slot.start).slerp(rotation,pull);
      cast(slot,step<.45);
    }
    return dirty || !!direction;
  }
  function render(now){
    raf=0;
    if(disposed || !visible || document.hidden) return;
    // Keep extraction and return responsive on slow frames. Sleep resets
    // the clock, so a hidden tab never advances the animation on resume.
    const dt=last?Math.min((now-last)/1000,.35):1/60;
    last=now;
    const moving=animate(dt);
    const quality=moving?Math.min(pixelRatio,Math.sqrt((low?640000:1600000)/(width*height))):pixelRatio;
    if(Math.abs(renderer.getPixelRatio()-quality)>.01) renderer.setPixelRatio(quality);
    renderer.render(scene,camera);
    if(moving) wake();
    else last=0;
  }
  function wake(){
    if(!raf && visible && !document.hidden && !disposed) raf=requestAnimationFrame(render);
  }
  function sleep(){
    cancelAnimationFrame(raf);
    raf=last=0;
  }
  function onVisibilityChange(){
    if(document.hidden) sleep();
    else wake();
  }
  function lost(e){e.preventDefault();events.fallback();}
  function dispose() {
    if(disposed)return;
    disposed=true;
    sleep();
    resize.disconnect();observer.disconnect();
    document.removeEventListener('visibilitychange',onVisibilityChange);
    canvas.removeEventListener('webglcontextlost',lost);
    light.shadow.dispose();
    k.dispose();renderer.dispose();
    if(!gl.isContextLost()) renderer.forceContextLoss();
    canvas.remove();
  }
  function pack(only){
    if(!picked?.packaged) return;
    unpacked=only;
    picked.wrapper.visible=!only;
    picked.part.position.copy(picked.partHome).multiplyScalar(only?0:1);
    reset();
  }
  try {
    const artReady=surfaces(k,renderer);
    const photosReady=loadPackagePhotos(items,signal);
    const m=await artReady;
    signal.throwIfAborted();
    const productMaterials={...m,...m.product};
    scene.background=new T.Color(0x282829); scene.environment=m.env;
    rack=buildRack(k,m,scene,layout);
    const reserve=k.group(scene);
    const byId=new Map(items.map(item=>[item.id,item]));
    const photos=await photosReady;
    signal.throwIfAborted();
    events.progress('building');
    for(const seat of layout.slots){
      if(seat.bay>=sections) continue;
      const item=byId.get(seat.product ?? seat.id);
      const d=item?.display || {};
      const {mountingType=d.mountingType||'hook',scale=d.scale||1}=seat;
      const position=[...(seat.position || d.position)];
      position[0]+=center(seat.bay);
      const mount={position,mountingType,scale};
      if(!item){
        if(mountingType==='shelf') rack.bin(position[0],.89,1.8);
        else rack.mount(null,mount,{w:0,h:0,holeY:.65});
        continue;
      }
      const key=item.id+':'+(seat.packaging||d.modelType);
      if(!models.has(key)) models.set(key,await makeProduct(k,item.display.modelType==='car'?m:productMaterials,
        item,seat.packaging,photos.get(d.photo),lang));
      const model=models.get(key);
      const root=model.root.clone();
      root.traverse(node=>{if(node.isInstancedMesh) k.own(node);});
      const [part,wrapper]=root.children;
      root.position.fromArray(position);root.rotation.fromArray(seat.rotation || d.rotation);
      root.scale.setScalar(scale);scene.add(root);
      const hook=mountingType==='hook';
      const slot={root,item,hook,scale,part,wrapper,packaged:model.packaged,partHome:part.position.clone(),
        origin:root.position.clone(),start:root.quaternion.clone(),over:0,
        dims:new T.Vector2(model.w,model.h),bare:model.bare,bareDepth:model.bare.z/2,
        dockBounds:model.dockBounds,bareBounds:model.bareBounds,packBounds:model.packBounds};
      slot.shadow=rack.mount(item,mount,model);
      locations.push(slot);
      // Invisible ray volume follows the product. Rear stock shares the front SKU.
      const proxy=k.box(root,m.black,0,0,0,model.w,model.h,hook ? .38:.88);
      proxy.visible=false;proxy.userData.slot=slot;targets.push(proxy);
      if(hook && model.packaged) for(let j=1;j<(seat.displayCount??d.displayCount);j++){
        const stock=model.stock.clone();
        stock.position.copy(root.position);stock.position.z-=.38*j*scale;
        stock.scale.copy(root.scale);stock.rotation.copy(root.rotation);
        for(const piece of [...stock.children]) reserve.attach(piece);
      }
    }
    // Material variants share geometry, textures and shaders. Never dim the rack or decor.
    const subdued=new Map();
    function muted(mat){
      if(Array.isArray(mat)) return mat.map(muted);
      if(!subdued.has(mat)){
        const copy=k.own(mat.clone());
        copy.color.multiplyScalar(.31);
        if(copy.envMapIntensity) copy.envMapIntensity*=.35;
        if(copy.transparent) copy.opacity*=.45;
        subdued.set(mat,copy);
      }
      return subdued.get(mat);
    }
    function filter(matches){
      setHover(null);
      if(queued && !matches.includes(queued.item)) queued=null;
      let dirty=false;
      for(const slot of locations){
        const dim=!matches.includes(slot.item);
        if(dim===!!slot.dim) continue;
        slot.dim=dim;
        dirty=true;
        slot.root.traverse(node=>{
          if(!node.isMesh) return;
          if(dim){
            node.userData.lit=node.material;
            node.material=muted(node.material);
          }else node.material=node.userData.lit;
        });
      }
      if(small && matches.length && !picked && !locations.some(s=>!s.dim && Math.abs(s.origin.x-orbit.x)<spacing/2)){
        const seat=chooseSlot(matches[0].id);
        if(seat){
          const x=center(Math.round(seat.origin.x/spacing+(sections-1)/2));
          dirty ||= x!==goal.x;
          goal.x=x;
        }
      }
      if(dirty) wake();
    }
    k.batch(reserve);
    rack.finish();
    events.progress('rendering');
    await new Promise(resolve=>setTimeout(resolve,0));
    signal.throwIfAborted();
    veil=k.face(scene,k.own(new T.MeshBasicMaterial({color:0x07080a,transparent:true,opacity:0,depthWrite:false})),0,4,2.76,90,35);
    measure();
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;
    animate(0);
    renderer.render(scene,camera);
    if(gl.isContextLost()) throw new Error('WebGL context lost');
    stage.replaceChildren(canvas);
    resize.observe(stage);observer.observe(stage);
    document.addEventListener('visibilitychange',onVisibilityChange);
    canvas.addEventListener('webglcontextlost',lost);
    return {navigate,pointAt,hit,select,back,reset,pack,dispose,filter,
      flip(){if(picked && !direction){yaw+=Math.PI;pitch=0;wake();}},
      language(next){
        if(next===lang) return;
        lang=next;
        for(const model of models.values()) model.language?.(next);
        wake();
      },
      rotate(dx,dy){
        if(picked){
          if(!direction){yaw+=dx;pitch+=dy;}
        }else{
          goal.az-=dx*.75;
          goal.tilt=clamp(goal.tilt+dy*.45,-.41,.56);
        }
        wake();
      },
      pan(dx,dy){
        if(picked) return;
        const unit=goal.r*span/height;
        goal.x=clamp(goal.x-dx*unit*Math.cos(goal.az),-half+.6,half-.6);
        goal.z=clamp(goal.z+dx*unit*Math.sin(goal.az),-1.6,1.6);
        goal.y=clamp(goal.y+dy*unit,1.1,8.05);
        wake();
      },
      magnify(factor){
        if(picked){
          if(!direction) zoom=clamp(zoom*factor,.68,1.64);
        }else goal.r=clamp(goal.r/factor,4.7,Math.min(28,homeDistance*1.55));
        wake();
      },
      get packaged(){return picked?.packaged;}};
  } catch(error) {
    dispose();throw error;
  }
}
