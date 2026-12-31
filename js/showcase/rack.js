export function buildRack(k, m, scene, layout) {
  const {sections,pitch,maxExtraPairs=0}=layout;
  const half=sections*pitch/2;
  const extensions=[];
  const {T,own,group,box,face,drum,ring,pipe,batch}=k;
  const {steel,dark,edge,black,shade,accent}=m;
  const core=group(scene),room=group(scene);
  let frame=core;
  const bay=group(scene);
  const bulb=own(new T.MeshBasicMaterial({color:0xf5f9ff}));
  const wall=m.standard(0x505054,.04,.94,{
    map:m.texture(m.paint(1024,768,(c,w,h)=>{
      const falloff=c.createRadialGradient(296,516,48,296,516,466);
      falloff.addColorStop(0,'#e1ddcf');
      falloff.addColorStop(.63,'#8f8e87');
      falloff.addColorStop(1,'#222327');
      c.fillStyle=falloff; c.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=192) for(let x=0;x<w;x+=96) {
        c.strokeStyle='#141419a8'; c.strokeRect(x,y,96,192);
        for(const dx of [10,86]) for(const dy of [15,177]){
          c.fillStyle='#d5cec2';c.fillRect(x+dx,y+dy,2,4);
          c.fillStyle='#111';c.fillRect(x+dx,y+dy,2,3);
        }
      }
      m.wear(c,w,h,.75);
    }))
  });
  // Four inward-facing workshop walls, beyond the furthest allowed orbit.
  box(room,m.concrete,0,-.08,0,96,.16,96);
  box(room,dark,0,14.4,0,96,.3,96);
  box(bay,wall,0,6,-6.2,54,13,.4);
  box(bay,dark,10,5,-5.94,12,10,.18);
  for(let i=0;i<42;i++) box(bay,steel,4+i*.29,4.8,-5.8,.07,10,.16);
  for(const y of [2.4,6.1]) box(bay,steel,10,y,-5.7,12,.14,.18);
  pipe(bay,black,[[-13,9.7,-5.4],[-8.9,8.5,-5.5],[-4,9,-5.6]],.037);
  for(let i=-9;i<=9;i++){
    box(room,dark,i*4.5,13.8,0,.24,.46,86);
    box(room,steel,i*4.5,13.55,0,.48,.06,86);
    box(room,steel,0,13.2,i*4.5,86,.32,.18);
    for(const z of [-14,-5,5,14]){
      box(room,dark,i*4.5,12.85,z,3.8,.22,.52);
      box(room,bulb,i*4.5,12.73,z,3.55,.055,.34);
    }
    for(const s of [-1,1]){
      box(room,steel,i*4.5,6.6,s*39,.38,13.2,.7);
      box(room,steel,s*39,6.6,i*4.5,.7,13.2,.38);
    }
  }
  for(const s of [-1,1]){
    box(room,accent,0,.007,s*3.4,40,.01,.09);
    for(let i=-17;i<18;i++) box(room,m.white,i*1.14,.009,s*4.1,.66,.01,.048);
    box(room,accent,s*(half+1),.01,0,.08,.01,6.8);
  }
  const tire=own(new T.LatheGeometry([
    [.62,-.27],[.7,-.32],[.98,-.32],[1.06,-.29],[1.1,-.24],[1.1,.24],
    [1.06,.29],[.98,.32],[.7,.32],[.62,.27],[.62,-.27]
  ].map(([x,y])=>new T.Vector2(x,y)),48));
  const tread=m.standard(0x101115,.01,.95,m.worn);
  for(const s of [-1,1]) {
    const x=s*13.8;
    box(bay,dark,x,9.76,-2,4.5,.18,.48);
    for(const z of [-2.15,-1.92]) box(bay,bulb,x,9.63,z,4.25,.1,.09);
    box(bay,steel,x,7.63,-5.4,6,.22,.46);
    for(let i=0;i<27;i++) box(bay,black,x-3+i*.22,7.64,-5.16,.14,.08,.02);
    box(bay,dark,x,1.1,-3.6,3.8,2,1.4);
    box(bay,steel,x,2.14,-3.6,4,.12,1.56);
    for(let i=0;i<5;i++){
      box(bay,black,x,.3+i*.37,-2.87,3.62,.33,.06);
      box(bay,edge,x,.41+i*.37,-2.81,3.32,.036,.08);
    }
    for (const dx of [-1.6,1.6]) drum(bay,black,x+dx,.11,-3,.12,.12).rotation.x=Math.PI/2;
    box(bay,black,x,2.26,-3.47,1.48,.14,.78);
    if(s<0) {
      for(let j=0;j<8;j++) drum(bay,steel,x-.56+j*.16,2.39,-3.29,.061,.14+.024*j);
    } else {
      box(bay,dark,x,2.47,-3.43,.57,.45,.6,.05);
      box(bay,steel,x,2.67,-3.43,.92,.17,.62,.045);
      for(const dx of [-.32,.32]) box(bay,dark,x+dx,2.8,-3.43,.26,.23,.65,.02);
      drum(bay,edge,x+.66,2.46,-3.43,.029,.68);
    }
    for(let i=0;i<(s<0?2:1);i++) {
      const tx=s*(s<0?16.4:13.12)+i*.064,ty=.321+i*.642,tz=s<0?-1.35:-2;
      k.mesh(bay,tire,tread,tx,ty,tz);
      for(const offset of [-.186,-.062,.062,.186])
        ring(bay,black,tx,ty+offset,tz,1.098,.013).rotation.x=Math.PI/2;
      for(let j=0;j<48;j++){
        const a=j*Math.PI/24;
        const lug=box(bay,black,tx+Math.sin(a)*1.1,ty,tz+Math.cos(a)*1.1,.018,.446,.01);
        lug.rotation.set(0,a,.19,'YXZ');
      }
      face(bay,shade,tx,.023,tz,3.8,3.8).rotation.x=-Math.PI/2;
    }
    for(const [z,w] of [[-.6,1],[1.9,.45]]) {
      const line=box(bay,z<0?accent:m.white,x,.01,z,6,.01,.095*w);
      line.rotation.y=s*.16;
    }
    const contact=face(bay,shade,x,.018,-2.2,7,5);
    contact.rotation.x=-Math.PI/2;
    const light=new T.PointLight(0xdbe7ff,.46,9);
    light.position.set(s*half,8.35,2); scene.add(light);
  }
  // Keep the workshop outside the bright inspection lights.
  const muted=new Map();
  for(const mesh of bay.children) {
    const mat=mesh.material;
    if(!mat.isMeshStandardMaterial) continue;
    if(!muted.has(mat)){
      const copy=own(mat.clone());
      copy.envMapIntensity=.11;
      if(mat!==wall && mat!==m.concrete) copy.color.multiplyScalar(.47);
      muted.set(mat,copy);
    }
    mesh.material=muted.get(mat);
  }
  for(let i=0;i<4;i++){
    const wallSet=bay.clone(),angle=i*Math.PI/2;
    wallSet.rotation.y=angle;
    wallSet.scale.setScalar(1.62);
    wallSet.position.set(-31*Math.sin(angle),0,-31*Math.cos(angle));
    for(const part of [...wallSet.children]) room.attach(part);
  }
  scene.remove(bay);
  batch(room);

  const boards=[m.board(-1),m.board(1),m.board(0)];
  function section(x,index){
    const w=pitch-.3;
    face(frame,shade,x,.025,0,pitch*1.8,6).rotation.x=-Math.PI/2;
    box(frame,black,x,3.78,-.2,pitch-.2,7.56,.16);
    face(frame,boards[index===0?0:index===sections-1?1:2],x,4.2,0,w,6.6);
    box(frame,edge,x,7.51,0,w,.035,.06);
    box(frame,dark,x,.41,.69,pitch-.07,.7,1.48);
    box(frame,steel,x,.74,.72,pitch,.27,1.7,.032).castShadow=true;
    box(frame,edge,x,.86,1.57,pitch-.04,.014,.014);
    box(frame,dark,x,.69,1.58,pitch-.02,.08,.02);
    box(frame,steel,x,7.66,.08,pitch,.14,.3);
    box(frame,bulb,x,7.615,.26,w,.022,.03);
    // Folded back plate, rails, diagonal stays and a low counterweight.
    box(frame,steel,x,4.55,-.33,pitch-.12,8.96,.1);
    face(frame,boards[2],x,4.2,-.39,w,6.6).rotation.y=Math.PI;
    for(const y of [.48,1.12,4.28,7.44,8.91]){
      box(frame,dark,x,y,-.46,pitch,.16,.13);
      box(frame,steel,x,y+.08,-.52,pitch,.02,.08);
    }
    for(const s of [-1,1]){
      const brace=box(frame,steel,x,4.28,-.585+s*.026,.104,Math.hypot(w,6.28),.046);
      brace.rotation.z=s*Math.atan2(w,6.28);
      for(const y of [1.12,7.44]) drum(frame,edge,x+s*(w/2-.05),y,-.635,.06,.045,.06,6).rotation.x=Math.PI/2;
    }
    box(frame,dark,x,.44,-.45,pitch-.12,.78,.28,.044);
    if(index>=0 && index%2!==0) basket(x,.88,pitch-.18,.35,1.61);
  }
  function bolt(x,y,z) {
    drum(frame,black,x,y,z,.057,.032).rotation.x=Math.PI/2;
    drum(frame,edge,x,y,z+.022,.044,.036,.044,6).rotation.x=Math.PI/2;
    box(frame,dark,x,y,z+.043,.042,.011,.003).rotation.z=.62;
  }
  function post(x){
    box(frame,dark,x,4.51,-.27,.26,9.02,.68,.028);
    box(frame,steel,x,4.51,-.63,.32,9.02,.12,.02);
    for(const y of [.46,4.28,8.92]) drum(frame,edge,x,y,-.705,.055,.06,.055,6).rotation.x=Math.PI/2;
    box(frame,steel,x,.09,.42,.33,.18,2.38,.03);
    box(frame,dark,x,.45,.73,.11,.14,1.85).rotation.x=.33;
    for(const s of [-1,1]){
      for(const y of [.37,1.25,4.3,7.66,8.85]){
        box(frame,steel,x+s*.145,y,-.18,.034,.22,.91,.01);
        for(const z of [-.49,.12]){
          drum(frame,edge,x+s*.174,y,z,.044,.035,.044,6).rotation.z=Math.PI/2;
        }
      }
      box(frame,steel,x+s*.13,1.19,.79,.055,.12,1.79).rotation.x=.77;
    }
    for(let i=0;i<5;i++){
      box(frame,accent,x,1.6+i*.14,-.704,.225,.053,.012).rotation.z=.34;
    }
    box(frame,steel,x,4.53,.1,.292,9.06,.38,.024);
    box(frame,edge,x-.138,4.53,.29,.012,9,.012);
    for(let i=0;i<26;i++) for(const offset of [-.055,.055]) {
      box(frame,black,x+offset,.15+i*.294,.295,.052,.17,.01);
    }
    for(const y of [7.95,8.9]) bolt(x,y,.33);
    for(const y of [1.32,4.69]) box(frame,accent,x,y,.304,.025,.22,.01).rotation.z=-.22;
  }
  function fascia(x,width,material){
    box(frame,steel,x,8.417,.035,width,1.28,.55,.026).castShadow=true;
    face(frame,material,x,8.42,.315,width-.045,1.24);
    box(frame,edge,x,9.05,.304,width,.012,.014);
  }
  for(let i=0;i<=sections;i++){
    const x=i*pitch-half;
    post(x);
    if(i<sections) section(x+pitch/2,i);
    if(i>0 && i<sections) for(const dx of [-.1,.1]) for(const y of [7.87,8.96]) bolt(x+dx,y,.323);
  }
  fascia(0,half*2-.28,m.sign(half*2-.28));

  function basket(x,y,w,h,d) {
    for(let i=0;i<=4;i++) {
      const yy=y+i*h/4, t=i===4?.028:.014;
      box(frame,steel,x,yy,d,w,t,t);
      for(const s of [-1,1]) box(frame,steel,x+s*w/2,yy,d/2,t,t,d);
    }
    const count=Math.ceil(w/.125);
    for(let i=0;i<=count;i++) {
      box(frame,dark,x-w/2+w*i/count,y+h/2,d,.02,h,.018);
      box(frame,steel,x-w/2+w*i/count,y,d/2,.016,.018,d);
    }
    box(frame,edge,x,y+h+.01,d,w,.012,.02);
    box(frame,steel,x,y,.65,w,.055,1.3);
  }
  function bin(x,y,width){
    basket(x,y,width,.42,1.31);
    const count=Math.floor(width/.44);
    for(let i=0;i<count;i++){
      const dx=x+(i-(count-1)/2)*.44;
      box(frame,i%2?steel:m.plastic,dx,y+.27,.61,.395,.5,.75,.035);
      box(frame,black,dx,y+.41,1,.21,.068,.025);
    }
  }
  const hook=group(frame);
  box(hook,dark,0,0,.035,.18,.14,.07,.012);
  box(hook,edge,0,0,.61,.046,.046,1.2,.01);
  pipe(hook,edge,[[0,0,1.19],[0,0,1.23],[0,.02,1.26],[0,.05,1.27]],.019);
  frame.remove(hook);
  function mount(item,slot,dimensions) {
    const [x,y,z]=slot.position;
    const {w,h,holeY}=dimensions;
    if(slot.mountingType==='hook'){
      const peg=hook.clone();
      peg.position.set(x,y+holeY*slot.scale,0);
      peg.scale.z=(z+.39)/1.27;
      frame.add(peg);
      for(const piece of [...peg.children]) frame.attach(piece);
      frame.remove(peg);
    } else {
      const stand=item?.display.modelType==='dock';
      if(item?.display.modelType==='module'){
        box(frame,dark,x,1.005,z,.69,.27,.68,.045);
        box(frame,edge,x,1.14,z,.66,.018,.64,.012);
      }
      if(stand){
        box(frame,dark,x,.922,z,1.72,.094,1.2,.032);
        box(frame,edge,x,.957,z+.599,1.65,.012,.014);
        for(const dx of [-.62,.62]) box(frame,black,x+dx,.98,z,.14,.026,.81,.01);
      }
      face(frame,shade,x,stand ? .972 : .898,z,w*1.52,1.42).rotation.x=-Math.PI/2;
    }
    if(!w) return;
    const shadow=face(frame,shade,x+.045,y-.22,.014,w*1.85,h*1.54);
    return shadow;
  }
  const endSign=maxExtraPairs?m.sign(pitch):null;
  // Workshop equipment is not part of the catalog or the picking layer.
  function toolRail(x,side){
    box(frame,dark,x,6.54,.12,pitch-.48,.15,.23,.024);
    const cableX=x+side*.88;
    for(let i=0;i<5;i++){
      ring(frame,m.rubber,cableX,5.78,.22+i*.064,.68-i*.015,.058);
    }
    box(frame,steel,cableX,6.46,.38,.16,.17,.55,.027);
    box(frame,accent,cableX,5.13,.37,.11,.21,.39,.025);
    for(let i=0;i<4;i++){
      const dx=x-side*(.25+i*.44),length=1.28-i*.15;
      box(frame,edge,dx,6.5-length/2,.27,.078,length,.082,.022);
      box(frame,i===1?accent:m.plastic,dx,6.51-length,.27,.146,.49,.185,.046);
      ring(frame,steel,dx,6.48,.28,.107,.041);
    }
  }
  for(let pair=0;pair<maxExtraPairs;pair++){
    frame=group(scene);
    for(const s of [-1,1]){
      const x=s*(half+(pair+.5)*pitch);
      section(x,-1);
      post(x+s*pitch/2);
      fascia(x,pitch-.04,endSign);
      bin(x,3.02,pitch-.5);
      bin(x,.89,pitch-.5);
      if(layout.decor) toolRail(x,s);
    }
    batch(frame);extensions.push(frame);
  }
  frame=core;
  return {mount,bin,finish:()=>batch(core),extend(pairs){
    extensions.forEach((g,i)=>{g.visible=i<pairs;});
  }};
}
