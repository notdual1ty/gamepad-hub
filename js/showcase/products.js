import {diecast} from './cars.js';

// Dimensions of the demonstration packs, in rack units.
const packs={
  caps:    {w:1.13,h:1.68,paper:'#262d37',ink:'#c4e538',rubber:0x37383b},
  clear:   {w:1.12,h:1.58,paper:'#546272',ink:'#f3f5f6'},
  galaxy:  {w:1.34,h:1.38,paper:'#392850',ink:'#e5d7ff',rubber:0x7550b9},
  battery: {w:1.04,h:1.52,paper:'#deddd5',ink:'#20523a'},
  grips:   {w:1.01,h:1.24,paper:'#b06430',ink:'#fff5da',rubber:0x343a42},
  rings:   {w:1.04,h:1.38,paper:'#28453c',ink:'#e3f6e8'},
  skin:    {w:1.28,h:1.62,paper:'#404955',ink:'#e7edf5'},
  paddles: {w:1.34,h:1.52,paper:'#283b58',ink:'#e7edf5'},
  car:     {w:1.22,h:1.54}
};

// Crop artwork before the photographed pocket so only the mesh fills the new one.
const printedCards={
  'kontrolfreek-galaxy': [1024,841,144,122,586,372,'#141217'],
  'kontrolfreek-inferno': [1024,841,144,122,586,372,'#191211'],
  'kontrolfreek-omni': [1024,841,219,106,461,266,'#efeef0'],
  'kontrolfreek-precision-rings': [1024,841,147,100,438,286,'#dedee2']
};
// Frame an installed view or a single enlarged material detail, not another set.
const detailCrops={
  'flydigi-caps': [.392,.112,.216,.188],
  'xbox-battery-pack': [.35,.05,.6,.87],
  'kontrolfreek-edge': [.60,.23,.27,.25],
  'extremerate-thumbsgear-v3': [.03,.56,.94,.44],
  'extremerate-edge-sticks': [.02,.66,.96,.34],
  'playvital-raised-dots': [.64,.143,.17,.22],
  'playvital-razor-thumbs': [0,.48,1,.52],
  'skull-co-pro-thumb-grip': [.45,.29,.21,.17],
  'gamesir-detachable-caps': [.54,.113,.23,.067],
  'playvital-donut-rings': [0,.68,1,.32],
  'playvital-guardian': [0,.19,1,.51],
  'talongames-classic-grips': [.10,.34,.62,.56],
  'powera-battery-pack': [.31,.30,.41,.45],
  'powera-play-and-charge': [.29,.31,.36,.33],
  'extremerate-rise4-ypfp3003': [.02,.26,.96,.66]
};

function cover(c,img,W,H,[x,y,w,h]=[0,0,1,1]){
  const sw=w*img.naturalWidth,sh=h*img.naturalHeight;
  const scale=Math.max(W/sw,H/sh),cw=W/scale,ch=H/scale;
  c.drawImage(img,x*img.naturalWidth+(sw-cw)/2,y*img.naturalHeight+(sh-ch)/2,cw,ch,0,0,W,H);
}

function originalCard(c,img,W,H,[refW,refH,x,y,w,h,base],ink){
  const sx=img.naturalWidth/refW,sy=img.naturalHeight/refH;
  // Extend the edge artwork through the model area; no white studio surround,
  // printed hanger hole, loose item or old pocket is carried over.
  c.fillStyle=base;c.fillRect(0,0,W,H);
  const top=70,artHeight=Math.min(H*.54,W*h/w);
  c.globalAlpha=.22;
  c.drawImage(img,x*sx,(y+h-4)*sy,w*sx,4*sy,0,top+artHeight,W,H-top-artHeight);
  c.globalAlpha=1;
  c.drawImage(img,x*sx,y*sy,w*sx,h*sy,0,top,W,artHeight);
  c.fillStyle=ink;c.fillRect(0,H-15,W,15);
}

function print(m,item,kind,back,photo) {
  const {w,h,paper,ink}=packs[kind];
  const canvas=m.paint(Math.round(w*432),Math.round(h*432),()=>{});
  const map=m.texture(canvas);
  function language(lang){
    const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
    const model=item.model?.[lang] || item.model || item[lang].title;
    const limit=W-48;
    function lines(text,y,size,color,rows=3){
      c.font='bold '+size+'px Arial';
      c.fillStyle=color;
      let line='';
      for(const word of text.split(' ')){
        if(line && rows>1 && c.measureText(line+' '+word).width>limit){
          c.fillText(line,24,y,limit);y+=size*1.12;rows--;line='';
        }
        line+=(line?' ':'')+word;
      }
      c.fillText(line,24,y,limit);
    }
    const car=kind==='car',kit=item.id==='thumb-grips';
    const light=kind==='battery' || car || kit;
    c.fillStyle=back?'#e6e5df':light?'#f1f0eb':paper;c.fillRect(0,0,W,H);
    if(back){
      const dark='#1e2229';
      c.fillStyle=dark;c.fillRect(0,0,W,94);
      m.text(c,item.brand,24,69,28,m.chalk,W*.29);
      lines(model,150,38,dark,2);
      c.fillRect(24,213,limit,3);
      if(car){
        m.text(c,'JAPAN HISTORICS 5',24,267,36,'#842f2a',limit);
        m.text(c,item.number+' / 5',24,325,42,dark,limit,true);
        const sheet=m.art['japan-historics'];
        for(const [i,[x,y]] of [[78,395],[487,395],[78,890],[487,890]].entries()){
          c.drawImage(sheet,x,y,270,65,24+(i%2)*W*.46,370+Math.floor(i/2)*83,W*.43,56);
        }
      }else{
        lines(item[lang].summary,259,23,dark,4);
        const fits=item.compatibility.map(d=>d.model).join('   /   ');
        lines(fits,H*.7,21,dark,3);
      }
      c.fillRect(24,H-84,limit,2);
      m.text(c,item.specifications.sku||item.brand,24,H-33,24,dark,limit,true);
    }else if(car){
      // Use the supplied card art above the blister and the printed name strip below.
      // Keep the entire pocket free of photographic wheels and bodywork.
      const sheet=m.art['japan-historics'];
      const x=item.number===1||item.number===4?21:425,y=item.number<3?12:508;
      c.drawImage(sheet,x,y,393,365,0,0,W,H*.63);
      c.fillStyle='#dedfe2';c.fillRect(0,H*.63-1,W,H*.31);
      c.drawImage(sheet,x,y+458,393,28,0,H*.93,W,H*.07);
      c.drawImage(sheet,x,y+396,43,61,0,H*.78,W*.111,H*.15);
    }else if(kit){
      const photo=m.art['gamesir-universal'];
      c.fillStyle='#dededc';c.fillRect(0,0,W,H);
      c.drawImage(photo,624,474,112,29,19,80,170,44);
      c.drawImage(photo,848,474,65,29,W-120,80,98,44);
      c.drawImage(photo,835,548,86,174,W*.75,192,W*.25,H*.45);
      c.drawImage(photo,834,721,87,59,0,H-170,W,96);
      c.drawImage(photo,624,780,298,41,0,H-74,W,74);
    }else if(photo && printedCards[item.id]){
      originalCard(c,photo,W,H,printedCards[item.id],ink);
    }else{
      c.fillStyle=paper;c.fillRect(0,0,W,H);
      if(photo){
        c.globalAlpha=kind==='battery'?.5:.43;
        cover(c,photo,W,H,detailCrops[item.id]);
        c.globalAlpha=1;
      }
      c.fillStyle='rgba(16, 20, 25, .92)';c.fillRect(0,0,W,206);
      c.fillStyle=kind==='battery'?'#b8d5b9':ink;
      c.fillRect(24,78,40,4);c.fillRect(0,H-12,W,12);
      m.text(c,item.brand,24,112,26,c.fillStyle,limit);
      lines(model,152,34,m.chalk,2);
    }
    if(!car && !kit) m.wear(c,W,H,.12);
    map.needsUpdate=true;
  }
  language('ru');
  return {map,language};
}

function blister(k,m,wrapper,item,kind,photo) {
  const {T,own,mesh,box}=k;
  const {w,h}=packs[kind],a=w/2,b=h/2;
  const shape=new T.Shape();
  const cut=kind==='battery' ? .16 : .052;
  shape.moveTo(-a+.05,-b);shape.lineTo(a-.05,-b);
  shape.quadraticCurveTo(a,-b,a,-b+.05);shape.lineTo(a,b-cut);
  shape.lineTo(a-cut,b);shape.lineTo(-a+cut,b);
  shape.quadraticCurveTo(-a,b,-a,b-cut);shape.lineTo(-a,-b+.05);
  shape.quadraticCurveTo(-a,-b,-a+.05,-b);
  const slot=new T.Path();
  const hole=kind==='car'?.048:.108;
  slot.absarc(-hole,b-.106,.046,Math.PI/2,1.5*Math.PI);
  slot.absarc(hole,b-.106,.046,1.5*Math.PI,2.5*Math.PI);
  shape.holes.push(slot);
  const geo=own(new T.ExtrudeGeometry(shape,{depth:.027,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:8}));
  const {position,uv,normal}=geo.attributes;
  for(let i=0;i<position.count;i++){
    uv.setXY(i,.5+position.getX(i)/w*(normal.getZ(i)<0?-1:1),.5+position.getY(i)/h);
  }
  const frontArt=print(m,item,kind,false,photo),rearArt=print(m,item,kind,true);
  const car=kind==='car';
  const front=car?m.standard(0xffffff,.08,.68,{map:frontArt.map,...m.worn}):m.finish('paper',0xffffff,{map:frontArt.map});
  const back=car?m.standard(0xffffff,.08,.77,{map:rearArt.map}):m.finish('paper',0xffffff,{map:rearArt.map});
  const count=geo.groups[0].count;
  geo.clearGroups();
  geo.addGroup(0,count/2,1);geo.addGroup(count/2,count/2,0);
  geo.addGroup(count,position.count-count,2);
  const card=mesh(wrapper,geo,[front,back,m.steel],0,0,-.03);
  const cover=car?own(new T.MeshPhysicalMaterial({
    color:0x9ca9b9,transparent:true,opacity:.042,roughness:.23,metalness:.08,
    depthWrite:false,clearcoat:.17,clearcoatRoughness:.12,envMapIntensity:.64
  })):m.pet(kind==='grips'?.105:.065);
  const pouch=kind==='grips',wide=kind==='galaxy',carton=kind==='battery';
  const sw=w-(pouch ? .022 : .08);
  const sh=car ? .48 : pouch ? .78 : wide ? .79 : carton ? .92 : 1.01;
  const y=car?-.372:-.18, depth=car?.48:.338;
  if(car) cover.opacity=.09;
  const shell=box(wrapper,cover,0,y,depth/2,sw,sh,depth,carton ? .024 : .075,7);
  const rim=m.clearRim;
  for(const s of [-1,1]){
    box(wrapper,rim,(sw/2-.034)*s,y,depth-.04,.007,sh*.78,.008);
    box(wrapper,rim,0,y+s*(sh/2-.035),depth-.025,sw*.81,.008,.006);
  }
  if(carton){
    const trim=m.standard(0xd9d8d1,.04,.68,m.worn);
    for(const s of [-1,1]){
      box(wrapper,trim,s*(sw/2-.022),y,.156,.074,sh,.366,.01);
      box(wrapper,trim,0,y+s*(sh/2-.022),.156,sw,.06,.366,.01);
    }
  }
  const stock=new T.Group();
  stock.add(card.clone(),shell.clone());
  return {stock,language(lang){frontArt.language(lang);rearArt.language(lang);}};
}

function diamondTread(m,columns,rows){
  return m.texture(m.paint(columns*8,rows*8,(c,w,h)=>{
    c.fillStyle='#252525';c.fillRect(0,0,w,h);
    for(let y=0;y<=h;y+=4)for(let x=(y%8?4:0)-8;x<=w;x+=8){
      c.fillStyle='#c1c1c1';
      c.beginPath();c.moveTo(x,y-3.5);c.lineTo(x+3.5,y);
      c.lineTo(x,y+3.5);c.lineTo(x-3.5,y);c.closePath();c.fill();
      c.fillStyle='#e2e2e2';
      c.beginPath();c.moveTo(x,y-3.5);c.lineTo(x,y);c.lineTo(x-3.5,y);c.closePath();c.fill();
    }
  }),false);
}

const treadBySurface=new WeakMap();
function sharedTread(m){
  if(!treadBySurface.has(m)){
    const sticks=diamondTread(m,32,8);
    sticks.repeat.set(3,1);
    treadBySurface.set(m,{sticks,panels:diamondTread(m,62,62)});
  }
  return treadBySurface.get(m);
}

function metalSticks(k,m,part,item){
  const {T,own,mesh,group,box,drum}=k;
  const white=item.id==='flydigi-caps';
  const color=item.display.color,r=.135;
  const pad=m.finish('silicone',white?new T.Color(color).multiplyScalar(.65):color);
  const crown=m.finish('silicone',color,{bumpMap:sharedTread(m).sticks,bumpScale:.0018});
  const steel=m.finish('metal',0xd0d5da);
  const insert=m.finish('matte',white?0x92979d:0x1b1c1f);
  const lathe=profile=>own(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x*r,y*r)),48));
  const rim=lathe([[.48,0],[.81,0],[.95,.065],[1,.17],[.985,.29],[.91,.4],[.79,.49],[.68,.54]]);
  const wells=[
    lathe([[.68,.54],[.60,.52],[.48,.43],[.28,.39],[0,.385]]),
    lathe([[.68,.54],[.55,.59],[.34,.63],[0,.64]])
  ];
  const lengths=white?[.178,.128,.093]:[.121,.083,.061];
  for(const [row,length] of lengths.entries()){
    // The bottom opening is indicative; the reference shows the sleeve from the side.
    const socket=lathe([[.39,-.08],[.39,-length/r-.19],[.48,-length/r-.19],[.51,-length/r+.02],[.51,0]]);
    for(const side of [-1,1]){
      const stick=group(part,side*.206,(1-row)*.309,.047);
      stick.rotation.set(.49,0,side*.14);
      mesh(stick,rim,crown,0,0,0);
      mesh(stick,wells[!white && row<2?1:0],pad,0,0,0);
      drum(stick,steel,0,-length/2,0,r*.525,length,r*.525,48);
      mesh(stick,socket,insert,0,0,0);
      if(white) box(stick,insert,r*.38,-length-.017,r*.32,.027,.039,.017,.004);
    }
  }
}

function sticks(k,m,part,wrapper,stock,type,item) {
  const {T,own,mesh,group,drum,ring,box,face}=k;
  const {id,specifications:spec}=item;
  const gear=id==='extremerate-thumbsgear-v3',edge=id==='extremerate-edge-sticks';
  const star=id==='kontrolfreek-edge',omni=id==='kontrolfreek-omni',inferno=id==='kontrolfreek-inferno';
  const raised=id==='playvital-raised-dots',razor=id==='playvital-razor-thumbs',skull=id==='skull-co-pro-thumb-grip';
  const kit=id==='thumb-grips',clip=spec.mount==='clipOn',cap=spec.type==='replacement';
  const rows=raised?5:type==='caps'?Math.min(4,Math.ceil((spec.quantity||6)/2)):1;
  const r=gear?.091:raised?.101:edge?.113:rows>3?.109:rows>1?.143:.199;
  const pigment=raised||razor?0x191a1d:item.display.color??packs[type].rubber;
  const top=m.finish('silicone',pigment);
  const light=m.finish('silicone',new T.Color(pigment).multiplyScalar(1.25));
  const textured=gear||edge||skull||kit;
  const gripRelief=textured?{bumpMap:sharedTread(m).sticks,bumpScale:.0014}:{};
  const knurl=textured?m.finish('silicone',pigment,gripRelief):top;
  const greenPad=skull?m.finish('silicone',0x54a84b):null;
  const greenTread=skull?m.finish('silicone',greenPad.color,gripRelief):null;
  for(let row=0;row<rows;row++){
    const tall=rows>1?1-row/(rows-1):0;
    const dome=gear?row===0||row===2:edge?row<2:raised?row<3:kit?row===0||row===3:
      razor||spec.surface?.includes('convex') && row!==1;
    const studded=raised&&row<3 || (kit && row===3);
    const rim=.42, middle=dome?rim+.16:rim-.11;
    const shape=points=>own(new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(a*r,b*r)),48));
    const skin=shape([[.79,.04],[.96,.1],[1,.18],[1,.32],[.975,.39],[.92,rim],[.82,rim]]);
    const pad=shape([[.82,rim],[.72,rim],[.57,rim+(middle-rim)*.49],[.36,middle],[0,middle]]);
    if(star||razor){
      const positions=pad.attributes.position;
      for(let i=0;i<positions.count;i++){
        const x=positions.getX(i),z=positions.getZ(i),radius=Math.hypot(x,z)/r;
        const angle=Math.atan2(z,x);
        const groove=Math.max(0,Math.cos(angle*8-radius*2.6))**4;
        const depth=Math.sin(Math.PI*Math.min(1,radius/.72))*groove*r*.14;
        positions.setY(i,positions.getY(i)-depth);
      }
      pad.computeVertexNormals();
    }
    const stem=gear||cap;
    const bottom=stem?-.69-.64*tall:raised?[-1.02,-.64,-.26,-1.02,-.64][row]:
      razor||skull?-.21-.68*tall:kit&&row===2?-.68:-.29;
    const skirt=shape(clip||cap?
      [[0,.09],[.43,.09],[.46,-.01],[.82,.04],[.87,.14]]:
      [[0,.09],[.58,.09],[.76,.04],[.78,bottom+.12],[.62,bottom+.06],[.66,bottom],
        [.82,bottom],[.9,bottom+.09],[.85,.04],[.94,.13]]);
    for(const side of [-1,1]){
      const x=side*(raised?(row<3?.139:.385):kit?.162:gear?.183:edge?.196:.226);
      const y=raised?(row<3?(1-row)*.31:(3.5-row)*.36):(row-(rows-1)/2)*(rows>3?.234:.317);
      const p=group(part,x,y,0);
      p.rotation.x=stem?.42:Math.PI/2;
      if(clip) p.rotation.x=1.22;
      if(razor||raised||skull) p.rotation.x=.82;
      if(kit) p.rotation.z=side*.095;
      mesh(p,skin,knurl,0,0,0);
      mesh(p,pad,top,0,0,0);
      mesh(p,skirt,clip?m.black:top,0,0,0);
      if(!star&&!razor&&!skull) ring(p,light,0,r*rim,0,r*.806,r*.027).rotation.x=Math.PI/2;
      if(clip){
        const h=omni?.16:inferno||side>0?.48:star?.19:.31;
        const mount=id==='kontrolfreek-galaxy'||omni?m.white:m.plastic;
        drum(p,mount,0,-r*h/2,0,r*.64,r*h,r*.53,36);
        for(let i=0;i<3;i++){
          const a=Math.PI*2*i/3;
          box(p,mount,Math.cos(a)*r*.687,-r*(h+.12),Math.sin(a)*r*.687,r*.15,r*.35,r*.39,.009).rotation.y=-a;
          box(p,mount,Math.cos(a)*r*.632,-r*(h+.275),Math.sin(a)*r*.632,r*.18,r*.068,r*.34,.006).rotation.y=-a;
        }
      }else if(gear||edge){
        const shaft=shape([[.32,.04],[.32,bottom],[.51,bottom],[.51,.07]]);
        mesh(p,shaft,top,0,0,0);
        for(let i=0;i<4;i++){
          const a=Math.PI*i/2;
          box(p,top,Math.cos(a)*r*.41,r*(bottom-.072),Math.sin(a)*r*.41,.017,.024,.022,.004).rotation.y=-a;
        }
      }else ring(p,top,0,bottom*r,0,r*.702,r*.047).rotation.x=Math.PI/2;
      if(studded){
        for(let j=0;j<3;j++)for(let i=0;i<1+j*8;i++){
          const a=i*Math.PI*2/(1+j*8);
          drum(p,light,Math.cos(a)*r*j*.24,(j===2?(middle+rim)/2:middle)*r,Math.sin(a)*r*j*.24,r*.062,r*.092,r*.052,8);
        }
      }else if(raised){
        for(let i=0;i<4;i++){
          const a=Math.PI*i/2;
          drum(p,light,Math.cos(a)*r*.69,r*(rim-.024),Math.sin(a)*r*.69,r*.047,r*.05,r*.039,8);
        }
      }else if(omni){
        for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
          if(x*x+y*y>7) continue;
          const across=(x+y)%2!==0;
          for(let offset=-1;offset<=1;offset++){
            const dx=x*.257+(across?offset*.059:0),dz=y*.257+(across?0:offset*.059);
            const weave=box(p,light,r*dx,r*(middle+.022),r*dz,r*.21,r*.022,r*.032,.002);
            weave.rotation.y=across?Math.PI/2:0;
          }
        }
      }else if(id==='kontrolfreek-galaxy'){
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          const points=[[.14,0],[.28,.22],[.45,0],[.65,.21],[.72,-.025]]
            .map(([radius,offset])=>[Math.cos(a+offset)*radius*r,r*(middle+.12*radius),Math.sin(a+offset)*radius*r]);
          k.pipe(p,top,points,r*.028);
        }
      }else if(inferno){
        for(let i=0;i<6;i++){
          const points=[];
          for(let j=0;j<6;j++){
            const t=j/5,a=i*Math.PI/3+t*1.32;
            points.push([Math.cos(a)*r*(.12+t*.6),r*(middle+(rim-middle)*Math.max(0,t-.4)/.6+.012),Math.sin(a)*r*(.12+t*.6)]);
          }
          k.pipe(p,light,points,r*.044);
        }
      }else if(kit && row===0){
        const map=m.texture(m.paint(256,64,c=>m.text(c,'GAMESIR',5,52,54,'#ccccd0',246)));
        face(p,m.standard(0xffffff,0,.72,{map,alphaTest:.5}),0,r*(middle+.012),0,r*.88,r*.24).rotation.x=-Math.PI/2;
      }else if(!stem && !skull && !razor && !clip){
        for(let i=1;i<=3;i++)ring(p,light,0,r*(i<3?middle:(middle+rim)/2),0,r*i*.18,r*.016).rotation.x=Math.PI/2;
      }
      if(skull && side===1){
        for(const piece of p.children)piece.material=piece.material===knurl?greenTread:greenPad;
      }
      for(const piece of [...p.children]) part.attach(piece);
      part.remove(p);
      const px=x+part.position.x,py=y+part.position.y;
      face(wrapper,m.shade,px,py,.008,r*2.52,r*2.52);
      if(!stem)ring(wrapper,m.clearRim,px,py,.31,r*1.04,.006);
      drum(stock,top,px,py,.133,r,.21).rotation.x=Math.PI/2;
    }
  }
  if(gear||edge) for(const side of [-1,1]){
    const base=group(part,side*.397,-.32,0);
    base.rotation.x=.65;
    drum(base,top,0,0,0,.105,.115,.073,40);
    drum(base,m.dark,0,.058,0,.057,.006);
    ring(base,top,0,.059,0,.061,.012).rotation.x=Math.PI/2;
  }
  k.batch(part);
}

function battery(k,m,p,item) {
  const {box,face,ring,drum,group,pipe}=k;
  const {quantity,sku,capacityMah}=item.specifications;
  const pair=quantity===2, xbox=item.brand==='Microsoft';
  const label=m.texture(m.paint(384,162,(c,w,h)=>{
    c.fillStyle='#212226';c.fillRect(0,0,w,h);
    m.text(c,xbox?'XBOX':item.brand,14,62,54,m.chalk,352);
    m.text(c,sku||item.brand,16,104,27,'#bfc4c7',352,true);
    if(capacityMah)m.text(c,capacityMah+' mAh',16,139,23,'#bfc4c7',352,true);
  }));
  const print=m.standard(0xffffff,.07,.61,{map:label});
  const cell=group(p);
  const housing=xbox?m.plastic:m.standard(0x489c63,.05,.5);
  for(const s of [-1,1]){
    drum(cell,housing,0,s*.088,0,.101,.592,.101,36).rotation.z=Math.PI/2;
    box(cell,housing,s*.292,0,0,.029,.332,.178,.014);
    box(cell,m.dark,s*.304,.026,-.036,.022,.21,.062,.007);
    box(cell,m.gold,s*.316,.089,-.033,.004,.046,.048);
    box(cell,m.black,s*.309,-.083,.054,.018,.072,.036);
    box(cell,m.plastic,s*.261,-.177,-.02,.049,.04,.063,.006);
    for(let i=0;i<5;i++)box(cell,m.steel,s*.248,.014-i*.024,-.1,.068,.011,.008,.003);
    ring(cell,m.steel,s*.248,.113,-.103,.016,.005);
    box(cell,m.black,s*.248,.113,-.109,.021,.005,.004);
  }
  box(cell,housing,0,0,0,.576,.331,.197,.025,5);
  box(cell,m.dark,0,0,0,.62,.365,.019,.009);
  box(cell,m.black,0,.119,.099,.313,.094,.014,.006);
  for(let i=-1;i<=1;i++)box(cell,m.gold,i*.087,.119,.108,.055,.061,.009,.004);
  if(!xbox){
    box(cell,m.edge,0,-.191,0,.122,.017,.058,.008);
    box(cell,m.black,0,-.201,0,.103,.005,.04,.002);
    box(cell,m.steel,0,-.205,0,.071,.004,.009);
  }
  face(cell,print,0,-.039,.103,.463,.195);
  face(cell,print,0,-.007,-.103,.38,.16).rotation.y=Math.PI;
  for(let i=0;i<3;i++) box(cell,m.steel,0,-.114-i*.015,-.103,.32,.005,.004);
  k.batch(cell);
  cell.position.set(xbox?-.097:-.11,pair?.21:.06,0);
  if(pair){const second=cell.clone();second.position.y=-.21;p.add(second);}
  if(!xbox){
    const doors=group(p,.315,pair?0:.027,0);
    for(let j=0;j<(pair?4:2);j++){
      const offset=(j%2-.5)*.406,z=pair?(.5-Math.floor(j/2))*.095:0;
      for(const s of [-1,1]){
        box(doors,m.plastic,s*.108,offset,z,.093,.37,.056,.025);
        box(doors,m.plastic,0,offset+s*.111,z,.254,.149,.061,.023);
        box(doors,m.dark,s*.095,offset-.18,z-.034,.049,.041,.045,.009);
      }
      for(let i=0;i<3;i++)box(doors,m.steel,0,offset-.082-i*.023,z+.032,.102,.008,.004);
    }
    k.batch(doors);
  }
  if(pair||xbox){
    const cable=group(p,0,pair?0:-.272,pair?.128:0);
    if(pair) cable.rotation.z=Math.PI/2;
    for(let i=0;i<3;i++){
      const r=.057+i*.017;
      pipe(cable,m.rubber,[[0,r,0],[.195,r,0],[.24,0,0],[.195,-r,0],[-.195,-r,0],[-.24,0,0],[-.195,r,0],[0,r,0]],.009);
    }
    box(cable,m.dark,0,0,0,.046,.203,.023,.005);
    for(const s of [-1,1]){
      box(cable,m.plastic,s*.14,0,.008,.104,.06,.044,.009);
      box(cable,m.edge,s*.22,0,.008,.061,s>0?.05:.031,.026,.008);
      box(cable,m.black,s*.251,0,.008,.004,s>0?.038:.021,.013);
    }
  }
}

function caseUV(geometry, halfDepth){
  const {position,uv}=geometry.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const radius=Math.hypot(x,y);
    // Unroll the shoulder so the weave does not bunch up beside the zip.
    const roll=1+.64*Math.max(0,halfDepth-Math.abs(z))*radius;
    uv.setXY(i,.5+x*roll,.5+y*roll);
  }
  geometry.computeVertexNormals();
}

function classicCase(k,m,p){
  const {T,own,mesh,pipe,ring,box,face}=k;
  const w=.806,h=.598;
  const curve=v=>Math.sign(v)*Math.pow(Math.abs(v),.63);
  const section=[
    [0,-.285],[.54,-.284],[.76,-.267],[.88,-.232],[.957,-.17],[.991,-.102],
    [1,-.018],[1,.018],[.991,.092],[.957,.164],[.89,.226],[.76,.268],[.54,.285],[0,.287]
  ];
  const shell=own(new T.LatheGeometry(section.map(([radius,z])=>new T.Vector2(radius,z)),80));
  shell.rotateX(Math.PI/2);
  const pos=shell.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),radius=Math.hypot(x,y);
    if(radius>1e-6) pos.setXYZ(i,w*radius*curve(x/radius),h*radius*curve(y/radius),pos.getZ(i));
  }
  caseUV(shell,.287);
  // LatheGeometry duplicates the first meridian for UVs. Smooth the joined
  // normals as well so that only the actual zipper reads as a seam.
  const normal=shell.attributes.normal, axis=new T.Vector3(), other=new T.Vector3();
  for(let i=0;i<section.length;i++){
    const last=normal.count-section.length+i;
    axis.fromBufferAttribute(normal,i).add(other.fromBufferAttribute(normal,last)).normalize();
    normal.setXYZ(i,axis.x,axis.y,axis.z);
    normal.setXYZ(last,axis.x,axis.y,axis.z);
  }
  const cloth=m.finish('fabric',0x353639);
  mesh(p,shell,cloth,0,0,0);
  const seam=Array.from({length:65},(_,i)=>{
    const angle=Math.PI*i/32;
    return [w*curve(Math.cos(angle)),h*curve(Math.sin(angle)),0];
  });
  const zip=m.finish('fabric',0x222326);
  pipe(p,zip,seam,.023);
  for(const z of [-.024,.024]) pipe(p,m.dark,seam.map(([x,y])=>[x*.998,y*.998,z]),.010);
  const slider=k.group(p,.812,.308,0);
  slider.rotation.z=.19;
  box(slider,m.dark,.011,0,0,.076,.056,.041,.016);
  ring(slider,m.edge,.063,0,.013,.024,.007);
  box(slider,m.dark,.136,0,.016,.143,.044,.024,.011);
  const logo=m.texture(m.paint(96,96,c=>{
    c.fillStyle='#494a4d';
    for(const [x,y] of [[0,0],[1,0],[0,1],[1,1],[2,1],[0,2],[1,2]]){
      const a=26+16*x+8*y,b=24+12*y;
      c.beginPath();c.moveTo(a,b);c.lineTo(a+12,b);c.lineTo(a+19,b+8);c.lineTo(a+7,b+8);c.fill();
    }
  }));
  face(p,m.finish('matte',0xffffff,{map:logo,alphaTest:.5}),0,.01,.289,.20,.20);
}

function hardCase(k,m,p,item) {
  if(item.id==='8bitdo-classic-case') return classicCase(k,m,p);
  const {box,pipe,face,ring}=k;
  const gamesir=item.brand==='GameSir';
  const cloth=m.finish('fabric',gamesir?0x202124:0x262733);
  const shell=k.own(new k.T.SphereGeometry(1,80,48));
  const pos=shell.attributes.position;
  const curve=v=>Math.sign(v)*Math.pow(Math.abs(v),.48);
  for(let i=0;i<pos.count;i++){
    const y=curve(pos.getY(i)),z=curve(pos.getZ(i));
    pos.setXYZ(i,.785*curve(pos.getX(i))*(1-(gamesir?.055:.18)*y),.565*y,.366*z*(1-.12*y));
  }
  caseUV(shell,.366);
  k.mesh(p,shell,cloth,0,0,0);
  const seam=[];
  for(let i=0;i<=96;i++){
    const a=i*Math.PI/48,y=curve(Math.sin(a));
    seam.push([.785*curve(Math.cos(a))*(1-(gamesir?.055:.18)*y),.565*y,0]);
  }
  pipe(p,m.black,seam,.024);
  pipe(p,m.plastic,seam.map(([x,y])=>[x,y,.026]),.01);
  if(!gamesir){
    pipe(p,cloth,[[-.56,.441,0],[-.747,.525,0],[-.691,.72,0],[-.51,.477,0]],.025);
    ring(p,m.edge,-.61,.408,.023,.025,.007);
    box(p,m.edge,-.643,.371,.021,.047,.073,.018,.008).rotation.z=-.49;
    const logo=m.texture(m.paint(160,160,c=>{
      c.strokeStyle='#93959b';c.lineWidth=7;
      c.beginPath();c.moveTo(12,18);c.lineTo(80,144);c.lineTo(148,18);c.lineTo(80,56);c.closePath();c.stroke();
      c.beginPath();c.moveTo(80,56);c.lineTo(80,144);c.stroke();
    }));
    face(p,m.standard(0xffffff,.2,.6,{map:logo,alphaTest:.5}),0,-.045,.375,.235,.235);
    return;
  }
  const strap=pipe(p,m.rubber,[[.611,.492,0],[.824,.39,0],[.948,-.035,0],[.893,-.33,0],[.777,-.306,0]],.02);
  strap.scale.z=2.3;
  ring(p,m.steel,.719,.358,.024,.036,.009);
  box(p,m.black,.753,.273,.036,.044,.154,.018,.009).rotation.z=.34;
  const logo=m.texture(m.paint(512,96,c=>{
    c.drawImage(m.art['gamesir-universal'],347,64,368,53,0,0,512,96);
    const pixels=c.getImageData(0,0,512,96);
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data[i+3]=255-pixels.data[i];
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=72;
    }
    c.putImageData(pixels,0,0);
  }));
  face(p,m.standard(0xffffff,.12,.58,{map:logo,alphaTest:.5}),0,-.045,.375,.664,.126);
}

function dockProfile(k,parent,material,depth,bevel,outline){
  const shape=new k.T.Shape();
  outline(shape);
  shape.closePath();
  const geometry=k.own(new k.T.ExtrudeGeometry(shape,{
    depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,steps:6,curveSegments:12
  }));
  return k.mesh(parent,geometry,material,0,0,-depth/2);
}

function usbSocket(k,m,parent,x,y,z){
  k.box(parent,m.edge,x,y,z,.097,.034,.012,.014);
  k.box(parent,m.black,x,y,z+Math.sign(z)*.008,.078,.023,.009,.009);
  k.box(parent,m.dark,x,y,z+Math.sign(z)*.014,.054,.006,.003);
}

function hyperxDock(k,m,p){
  const {box,face,drum}=k;
  dockProfile(k,p,m.white,.98,.03,s=>{
    s.moveTo(-.765,-.086);
    s.lineTo(-.735,-.246);
    s.quadraticCurveTo(-.69,-.455,-.552,-.411);
    s.lineTo(-.335,-.325);s.quadraticCurveTo(0,-.27,.335,-.325);
    s.lineTo(.552,-.411);s.quadraticCurveTo(.69,-.455,.735,-.246);
    s.lineTo(.765,-.086);s.quadraticCurveTo(.762,-.042,.729,-.059);
    s.quadraticCurveTo(.66,-.082,.625,-.241);
    s.quadraticCurveTo(.532,-.35,.463,-.16);
    s.lineTo(.333,.131);s.bezierCurveTo(.245,.336,.182,.398,0,.4);
    s.bezierCurveTo(-.182,.398,-.245,.336,-.333,.131);
    s.lineTo(-.463,-.16);s.quadraticCurveTo(-.532,-.35,-.625,-.241);
    s.quadraticCurveTo(-.66,-.082,-.729,-.059);
    s.quadraticCurveTo(-.762,-.042,-.765,-.086);
  });
  for(const side of [-1,1]){
    const seat=k.group(p,side*.353,.117,0);
    seat.rotation.z=-side*1.14;
    const pad=dockProfile(k,seat,m.finish('matte',0x17181a,{roughness:.83,envMapIntensity:.35}),.021,.009,s=>{
      s.moveTo(-.22,-.241);s.quadraticCurveTo(-.22,-.335,-.145,-.335);
      s.lineTo(.145,-.335);s.quadraticCurveTo(.22,-.335,.22,-.241);
      s.lineTo(.22,.241);s.quadraticCurveTo(.22,.335,.145,.335);
      s.lineTo(-.145,.335);s.quadraticCurveTo(-.22,.335,-.22,.241);
    });
    pad.rotation.x=-Math.PI/2;
    pad.position.set(0,.01,0);
    box(seat,m.dark,side*.181,.026,0,.091,.022,.184,.010);
    drum(seat,m.white,side*.182,.044,0,.019,.027);
    for(const z of [-.068,-.042,.042,.068])drum(seat,m.gold,side*.182,.044,z,.009,.023);
    box(p,m.rubber,side*.574,-.438,0,.055,.022,.83,.009);
  }
  usbSocket(k,m,p,0,-.269,-.52);
  const label=m.texture(m.paint(256,96,c=>m.text(c,'HyperX',7,70,62,'#232329',242)));
  face(p,m.finish('matte',0xffffff,{map:label,alphaTest:.5}),0,.01,.521,.32,.12);
}

function sonyDock(k,m,p){
  const {box,drum}=k;
  for(const side of [-1,1]){
    const cheek=dockProfile(k,p,m.white,.042,.017,s=>{
      s.moveTo(-.79,-.415);s.lineTo(.79,-.415);
      s.quadraticCurveTo(.82,-.412,.79,-.337);
      s.lineTo(.76,.035);s.quadraticCurveTo(.75,.091,.70,.074);
      s.lineTo(-.72,.074);s.quadraticCurveTo(-.785,.086,-.79,.02);
      s.lineTo(-.82,-.38);
    });
    cheek.position.z+=side*.242;
    cheek.rotation.x=side*.16;
  }
  dockProfile(k,p,m.dark,.414,.028,s=>{
    s.moveTo(-.774,-.405);s.lineTo(.774,-.405);
    s.lineTo(.756,.142);s.quadraticCurveTo(.734,.185,.695,.18);
    s.lineTo(.568,.18);s.quadraticCurveTo(.526,.178,.507,.121);
    s.lineTo(.432,-.031);s.quadraticCurveTo(.373,-.113,.292,-.073);
    s.lineTo(.216,.11);s.quadraticCurveTo(.181,.153,.134,.153);
    s.lineTo(-.128,.153);s.quadraticCurveTo(-.18,.15,-.221,.082);
    s.lineTo(-.294,-.067);s.quadraticCurveTo(-.377,-.119,-.432,-.047);
    s.lineTo(-.56,.126);s.quadraticCurveTo(-.581,.16,-.631,.16);
    s.lineTo(-.721,.157);s.quadraticCurveTo(-.748,.151,-.755,.099);
  });
  for(const x of [-.36,.36]){
    box(p,m.plastic,x,-.081,0,.156,.036,.184,.016);
    drum(p,m.black,x,-.053,0,.021,.017);
    for(const z of [-.071,-.042,.042,.071])drum(p,m.gold,x,-.052,z,.008,.015);
  }
  const input=drum(p,m.black,.783,-.29,0,.045,.028);
  input.rotation.z=Math.PI/2;
}

function eightBitDoDock(k,m,p){
  const {box,drum,ring}=k;
  const shell=dockProfile(k,p,m.finish('matte',0x292c31,{roughness:.7,envMapIntensity:.54}),.88,.042,s=>{
    s.moveTo(-.743,-.417);s.quadraticCurveTo(-.808,-.39,-.759,-.279);
    s.lineTo(-.535,.18);s.quadraticCurveTo(-.453,.411,-.308,.415);
    s.lineTo(.308,.415);s.quadraticCurveTo(.453,.411,.535,.18);
    s.lineTo(.759,-.279);s.quadraticCurveTo(.808,-.39,.743,-.417);
  });
  const position=shell.geometry.attributes.position;
  for(let i=0;i<position.count;i++){
    const y=position.getY(i),z=position.getZ(i);
    const t=(z+.48)/.96;
    const rise=.95-.36*t;
    position.setXYZ(i,position.getX(i)*(1-.075*(1-t)),(y+.417)*rise-.417,z);
  }
  shell.geometry.computeVertexNormals();
  const cradle=k.group(p,0,.213,.04);
  cradle.rotation.x=.30;
  box(cradle,m.dark,0,0,0,.65,.032,.62,.015,7);
  const coil=ring(cradle,m.black,0,.018,-.045,.139,.005);
  coil.rotation.x=Math.PI/2;
  box(p,m.finish('matte',0xb17032),0,-.402,.487,1.18,.011,.012,.004);
  for(let i=-5;i<=5;i++)box(p,m.black,i*.044,.058,-.484,.023,.154,.014,.006);
  usbSocket(k,m,p,.059,-.215,-.484);
  const button=drum(p,m.dark,-.103,-.215,-.486,.025,.014);
  button.rotation.x=Math.PI/2;
}

function dock(k,m,p,item){
  if(item.id==='hyperx-chargeplay-duo') hyperxDock(k,m,p);
  else if(item.id==='dualsense-station') sonyDock(k,m,p);
  else eightBitDoDock(k,m,p);
  const bounds=new k.T.Box3().setFromObject(p);
  k.batch(p);
  return {center:bounds.getCenter(new k.T.Vector3()),half:bounds.getSize(new k.T.Vector3()).multiplyScalar(.5)};
}

function adhesiveGrips(k,m,part){
  const {T,own,mesh}=k;
  const rubber=m.finish('silicone',0x303235,{bumpMap:sharedTread(m).panels,bumpScale:.003});
  const adhesive=m.standard(0x222326,0,.91);
  // Front panels taper around the handle. The rear wraps turn inward under the
  // trigger and leave a fork at the heel, as in the installed DualSense photo.
  const front=new T.Shape();
  front.moveTo(-.12,.211);
  front.bezierCurveTo(-.065,.164,.035,.16,.099,.125);
  front.bezierCurveTo(.144,.102,.107,.041,.087,-.01);
  front.bezierCurveTo(.053,-.085,.06,-.164,.036,-.205);
  front.bezierCurveTo(.011,-.245,-.062,-.229,-.093,-.206);
  front.bezierCurveTo(-.177,-.141,-.145,.01,-.131,.099);
  front.quadraticCurveTo(-.121,.164,-.12,.211);
  const rear=new T.Shape();
  rear.moveTo(-.146,.174);
  rear.bezierCurveTo(-.103,.228,-.037,.169,.003,.198);
  rear.bezierCurveTo(.044,.229,.08,.269,.113,.237);
  rear.bezierCurveTo(.19,.178,.152,.073,.113,.044);
  rear.bezierCurveTo(.083,.012,.055,.05,.037,.036);
  rear.bezierCurveTo(.036,-.054,-.02,-.197,-.064,-.237);
  rear.bezierCurveTo(-.076,-.251,-.08,-.118,-.098,-.105);
  rear.bezierCurveTo(-.12,-.093,-.138,-.191,-.178,-.214);
  rear.bezierCurveTo(-.207,-.151,-.212,.082,-.146,.174);
  for(const [outline,y] of [[front,-.248],[rear,.235]]){
    const sheet=own(new T.ExtrudeGeometry(outline,{depth:.006,bevelEnabled:false,curveSegments:12}));
    const {position,uv}=sheet.attributes;
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i);
      uv.setXY(i,.5+x,.5+y);
      // Shallow shaping to suggest the installed curve without a thick shell.
      position.setZ(i,position.getZ(i)+.022-.8*(x+.035)**2+.028*y);
    }
    sheet.computeVertexNormals();
    const faceCount=sheet.groups[0].count/2;
    sheet.clearGroups();
    sheet.addGroup(0,faceCount,0);
    sheet.addGroup(faceCount,faceCount,1);
    sheet.addGroup(2*faceCount,position.count-2*faceCount,0);
    for(const side of [-1,1]){
      const grip=mesh(part,sheet,[adhesive,rubber],side*.305,y,0);
      grip.scale.x=side;
    }
  }
}

function controllerShell(k,m,p,item){
  const {T,mesh,box,own,ring,drum}=k;
  const paddles=item.display.modelType==='paddles';
  const skin=item.specifications.mount==='bodyCover';
  const outline=new T.Shape();
  outline.moveTo(0,.27);
  outline.lineTo(.31,.304);
  outline.bezierCurveTo(.47,.32,.49,.19,.52,.025);
  outline.bezierCurveTo(.55,-.094,.62,-.419,.48,-.415);
  outline.bezierCurveTo(.368,-.42,.311,-.163,.165,-.137);
  outline.lineTo(-.165,-.137);
  outline.bezierCurveTo(-.311,-.163,-.368,-.42,-.48,-.415);
  outline.bezierCurveTo(-.62,-.419,-.55,-.094,-.52,.025);
  outline.bezierCurveTo(-.49,.19,-.47,.32,-.31,.304);
  outline.lineTo(0,.27);
  const surface=paddles?m.dark:m.rubber;
  if(skin){
    const touchpad=new T.Path();
    touchpad.moveTo(-.15,.095);touchpad.lineTo(.15,.095);
    touchpad.lineTo(.21,.235);touchpad.lineTo(-.21,.235);touchpad.closePath();
    outline.holes.push(touchpad);
    for(const s of [-1,1])for(const [x,y,r] of [[.155,-.016,.093],[.349,.132,.107]]){
      const cut=new T.Path();cut.absarc(s*x,y,r,0,Math.PI*2);outline.holes.push(cut);
      ring(p,m.plastic,s*x,y,.07,r+.013,.009);
    }
  }
  if(skin||paddles){
    const g=own(new T.ExtrudeGeometry(outline,{depth:.112,bevelThickness:.014,bevelSize:.012,bevelSegments:3}));
    mesh(p,g,surface,0,0,-.056);
  }
  const flake=paddles?m.texture(m.paint(256,256,(c,w,h)=>{
    c.fillStyle='#18191b';c.fillRect(0,0,w,h);
    for(let i=0;i<1300;i++){
      const x=(i*89+i*i*3)%w,y=(i*177+i*i*7)%h;
      c.fillStyle=['#a2a3a6','#45474b','#d5d4ce'][i%3];
      c.beginPath();c.moveTo(x,y);c.lineTo(x+2+i%8,y-3);
      c.lineTo(x+1,y+2+i%5);c.lineTo(x-3,y+1);c.fill();
    }
  })):null;
  const gripMaterial=paddles?m.standard(0xffffff,.09,.75,{map:flake}):surface;
  for(const s of [-1,1]){
    const handle=box(p,gripMaterial,s*.421,-.132,0,.196,.518,.184,.087,7);
    handle.rotation.z=s*.25;
    if(skin) for(const side of [-1,1])for(let i=0;i<8;i++){
      const y=.013-i*.048;
      box(p,m.plastic,s*(.389-y*.25),y,side*.092,.093,.008,.007,.003).rotation.z=s*.25;
    }
    if(!paddles)continue;
    box(p,m.black,s*.259,.272,0,.179,.092,.146,.039);
    box(p,m.black,s*.136,-.064,.122,.091,.206,.066,.025).rotation.z=s*-.18;
    box(p,m.plastic,s*.234,-.076,.108,.112,.202,.063,.026).rotation.z=s*.52;
    for(const x of [.151,.295]){
      drum(p,m.plastic,s*x,.214,-.089,.027,.049).rotation.x=Math.PI/2;
      box(p,m.edge,s*x,.214,-.115,.018,.005,.004);
    }
  }
  if(skin) for(const side of [-1,1]){
    const cap=k.group(p,side*.237,-.297,.106);
    cap.rotation.x=1.09;
    drum(cap,m.plastic,0,0,0,.08,.043,.085,32);
    ring(cap,m.rubber,0,.025,0,.07,.012).rotation.x=Math.PI/2;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      drum(cap,m.rubber,Math.cos(a)*.044,.023,Math.sin(a)*.044,.007,.013,.005,8);
    }
  }
  if(paddles){
    box(p,m.plastic,0,.065,.103,.461,.218,.064,.023);
    box(p,m.steel,0,.093,.137,.107,.04,.008,.004);
    box(p,m.black,0,.044,.138,.049,.01,.006);
    const pcb=m.standard(0x26272b);
    box(p,pcb,0,.02,-.081,.407,.224,.022,.008);
    box(p,m.black,0,.043,-.104,.094,.084,.025,.009);
    for(let i=0;i<10;i++)box(p,m.gold,(i-4.5)*.021,-.054,-.096,.014,.052,.007);
    for(const s of [-1,1])box(p,m.dark,s*.149,.035,-.106,.048,.083,.029,.008);
  }
}

function specialty(k,m,part,item) {
  const {T,own,mesh,box,drum,ring}=k;
  const type=item.display.modelType;
  if(type==='rings'){
    const foam=item.id==='kontrolfreek-precision-rings';
    const palette=(foam?[0x70a13d,0x8264a6,0x22262a]:[0x264f9f,0x6844af,0x922d29])
      .map(color=>m.standard(color,.02,.83,{...m.worn,normalScale:new T.Vector2(.97,.97)}));
    const section=foam?
      [[.058,-.044],[.116,-.044],[.125,-.036],[.125,.036],[.116,.044],[.058,.044],[.053,.035],[.053,-.035],[.058,-.044]]:
      [[.058,-.014],[.101,-.019],[.12,-.012],[.125,0],[.118,.014],[.102,.021],[.068,.022],[.057,.011],[.058,-.014]];
    const gasket=own(new T.LatheGeometry(section.map(pt=>new T.Vector2(...pt)),40));
    for(let i=0;i<3;i++)for(const side of [-1,1]){
      const x=side*.19,y=(1-i)*.29;
      mesh(part,gasket,palette[i],x,y,0).rotation.x=foam?Math.PI/2:1.04;
    }
  }else if(type==='skin'||type==='paddles'){
    controllerShell(k,m,part,item);
  }else if(type==='module'){
    box(part,m.dark,0,-.177,0,.507,.141,.49,.056,7);
    box(part,m.black,0,-.242,0,.531,.028,.503,.013);
    const housing=[[0,-.14],[.218,-.14],[.238,-.107],[.236,-.056],[.225,.015],[.205,.068],
      [.183,.106],[.162,.125],[.143,.127],[.115,.103],[0,.103]];
    const shell=own(new T.LatheGeometry(housing.map(pt=>new T.Vector2(...pt)),56));
    mesh(part,shell,m.plastic,0,0,0);
    for(const [radius,y] of [[.155,.123],[.169,.119]]) ring(part,m.black,0,y,0,radius,.007).rotation.x=Math.PI/2;
    drum(part,m.dark,0,.156,0,.077,.101,.065);
    const top=[[0,.192],[.129,.192],[.159,.206],[.172,.233],[.162,.256],[.14,.271],
      [.118,.271],[.099,.257],[.065,.249],[0,.249]];
    const cap=own(new T.LatheGeometry(top.map(pt=>new T.Vector2(...pt)),56));
    mesh(part,cap,m.finish('silicone',0x22262b,{bumpMap:sharedTread(m).sticks,bumpScale:.00125}),0,0,0);
    for(const s of [-1,1]){
      box(part,m.dark,s*.243,-.158,0,.044,.069,.397,.012);
    }
    const fn=k.group(part,0,-.145,.241);
    fn.rotation.x=-.24;
    box(fn,m.plastic,0,0,.011,.222,.171,.067,.028,5);
    for(let j=0;j<6;j++)box(fn,m.dark,0,.06-j*.014,.047,.177-j*.006,.006,.006,.002);
    const label=m.texture(m.paint(64,40,c=>m.text(c,'Fn',13,31,28,'#b8bbc0',38)));
    k.face(fn,m.finish('matte',0xffffff,{map:label,alphaTest:.5}),0,-.05,.046,.069,.044);
  }
  k.batch(part);
}

export async function makeProduct(k,m,item,kind=item.display.modelType) {
  const {modelPath,modelType:type}=item.display;
  const root=new k.T.Group();
  const part=k.group(root);
  const packaged=!['dock','case','module'].includes(type);
  const wrapper=k.group(root);
  let stock,language,dockBounds;
  if (packaged) {
    let photo;
    if(item.display.photo && item.id!=='thumb-grips'){
      const img=new Image();
      img.src=item.display.photo;
      try{await img.decode();photo=img;}catch{ /* Printed title remains usable. */ }
    }
    ({stock,language}=blister(k,m,wrapper,item,kind,photo));
    part.position.set(item.id==='thumb-grips'?-.13:0,-.18,.15);
    if(type==='car') {
      part.position.set(0,-.372,.241);
      part.scale.setScalar(.91);
    }
  }
  if (modelPath) {
    // Optional adapter for a future local GLTFLoader matching the vendored Three build.
    if (!k.T.GLTFLoader) throw new Error('GLTFLoader required: '+modelPath);
    const {scene}=await new k.T.GLTFLoader().loadAsync(modelPath);
    scene.traverse(node=>{
      if(!node.isMesh) return;
      k.own(node.geometry);
      for(const mat of [].concat(node.material)){
        k.own(mat);
        for(const value of Object.values(mat)) if(value?.isTexture) k.own(value);
      }
    });
    part.add(scene);
  } else if(type==='car') diecast(k,m,part,item);
  else if(type==='case') hardCase(k,m,part,item);
  else if(type==='dock') dockBounds=dock(k,m,part,item);
  else if(type==='battery') {
    battery(k,m,part,item);
    for(const piece of part.children){
      const copy=piece.clone();
      copy.position.add(part.position);
      stock.add(copy);
    }
  } else if(['flydigi-caps','gamesir-detachable-caps'].includes(item.id)){
    metalSticks(k,m,part,item);
    const copy=part.clone();
    stock.add(copy);
  } else if(['caps','galaxy','grips'].includes(type)) sticks(k,m,part,wrapper,stock,type,item);
  else if(type==='skin' && item.specifications.mount==='adhesive') adhesiveGrips(k,m,part);
  else specialty(k,m,part,item);
  root.traverse(node=>{if(node.isMesh && !node.material.transparent) node.castShadow=true;});
  const dims=type==='dock' ? [1.59,.86,0] : type==='case' ? [1.86,1.22,.69] : type==='module' ? [.56,.56,0] :
    [packs[kind].w,packs[kind].h,packs[kind].h/2-.106];
  const bare=new k.T.Vector3();
  if(packaged){
    // Three r147's Box3.setFromObject doesn't account for individual instances.
    const bounds=new k.T.Box3(),box=new k.T.Box3(),matrix=new k.T.Matrix4();
    part.updateMatrixWorld(true);
    part.traverse(node=>{
      if(!node.isMesh)return;
      if(!node.geometry.boundingBox)node.geometry.computeBoundingBox();
      const local=node.geometry.boundingBox;
      if(!node.isInstancedMesh) bounds.union(box.copy(local).applyMatrix4(node.matrixWorld));
      else for(let i=0;i<node.count;i++){
        node.getMatrixAt(i,matrix);
        bounds.union(box.copy(local).applyMatrix4(matrix.premultiply(node.matrixWorld)));
      }
    });
    bounds.getSize(bare);
  }
  return {root,stock,language,packaged,bare,dockBounds,w:dims[0],h:dims[1],holeY:dims[2]};
}
