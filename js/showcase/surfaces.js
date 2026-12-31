export async function surfaces(k, renderer) {
  const {T, own} = k;
  const lime = '#c4e538', chalk = '#e8e8e2';
  let seed = 1207;
  const random = () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296;
  function paint(w,h,draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    return canvas;
  }
  function texture(canvas, color = true) {
    const t = own(new T.CanvasTexture(canvas));
    t.encoding = color ? T.sRGBEncoding : T.LinearEncoding;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(),4);
    return t;
  }
  function standard(color, metalness = 0, roughness = .68, maps = {}) {
    return own(new T.MeshStandardMaterial({color,metalness,roughness,...maps}));
  }
  const art = {};
  await Promise.all(['asphalt-texture.webp','crown.svg','skull_team_react.svg','boxcut.svg','japansymbols.svg','react.svg','japan-historics.png','gamesir-universal.png'].map(async name => {
    const img = new Image();
    img.src = 'images/'+name;
    await img.decode();
    art[name === 'asphalt-texture.webp' ? 'asphalt' : name.split('.')[0]] = img;
  }));
  function stamp(c,key,x,y,w,h,tint,angle=0) {
    const ratio=art[key].naturalWidth/art[key].naturalHeight;
    const fit=Math.min(w/ratio,h);
    w=Math.round(fit*ratio); h=Math.round(fit);
    const ink = paint(w,h,ctx => {
      ctx.drawImage(art[key],0,0,w,h);
      if (tint) {
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = tint;
        ctx.fillRect(0,0,w,h);
      }
    });
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.drawImage(ink,0,0);
    c.restore();
  }
  function wear(c,w,h,amount = .2) {
    c.save();
    c.globalAlpha = amount;
    c.globalCompositeOperation = 'overlay';
    c.drawImage(art.asphalt,0,0,w,h);
    c.globalCompositeOperation = 'source-over';
    for (let i=0; i<w*h/4500; i++) {
      const x=random()*w, y=random()*h;
      c.strokeStyle = i%3 ? '#ffffff90' : '#000';
      c.lineWidth = random()*1.5;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+random()*54-27,y+random()*42-21); c.stroke();
    }
    c.restore();
  }
  function cross(c,x,y,size,color) {
    c.save(); c.translate(x,y); c.rotate(.73); c.fillStyle=color;
    c.fillRect(-size/2,-size/9,size,size/4.5);
    c.fillRect(-size/9,-size/2,size/4.5,size);
    c.restore();
  }
  function stripes(c,x,y,count,s,color) {
    c.save(); c.translate(x,y); c.transform(1,0,-1,1,0,0); c.fillStyle=color;
    for (let i=0;i<count;i++) c.fillRect(i*s*1.35,0,s*.76,s);
    c.restore();
  }
  function text(c,value,x,y,px,color,maxWidth,mono=false) {
    c.fillStyle=color;
    c.font=mono ? 'bold '+px+'px monospace' : '900 '+px+'px "Arial Black", Arial, sans-serif';
    c.fillText(value,x,y,maxWidth);
  }
  const grit = paint(256,256,(c,w,h)=>{
    const data=c.createImageData(w,h);
    for(let i=0;i<data.data.length;i+=4) {
      const v=145+random()*108;
      data.data.set([v,v,v,255],i);
    }
    c.putImageData(data,0,0);
  });
  const grain=texture(grit,false);
  const normal=texture(paint(256,256,(c,w,h)=>{
    const data=c.createImageData(w,h);
    for(let i=0;i<data.data.length;i+=4) data.data.set([100+random()*56,100+random()*56,251,255],i);
    c.putImageData(data,0,0);
  }),false);
  const worn={roughnessMap:grain, normalMap:normal, normalScale:new T.Vector2(.29,.29)};
  const steel=standard(0x393b3e,.51,.66,{...worn,envMapIntensity:.37});
  const dark=standard(0x151619,.44,.73,{...worn,envMapIntensity:.3});
  const edge=standard(0xb6bac1,.8,.42,worn);
  const rubber=standard(0x161617,.04,.86,{...worn,envMapIntensity:.24,normalScale:new T.Vector2(.88,.88)});
  const plastic=standard(0x242529,.16,.54,{...worn,envMapIntensity:.48});
  const white=standard(0xb2b4b1,.12,.53,{...worn,envMapIntensity:.57});
  const black=standard(0x09090b,.05,.87,{envMapIntensity:.14});
  const accent=standard(lime,.18,.56);
  const gold=standard(0xedbc5c,.73,.32);
  const clearRim=standard(0xe4f0ff,0,.3,{transparent:true,opacity:.32,depthWrite:false});
  const floorMap=texture(art.asphalt);
  floorMap.repeat.set(3,4);
  const concrete=standard(0x999999,.08,.92,{map:floorMap,...worn});
  function sign(width) {
    const map=texture(paint(Math.round(width*168),208,(c,w,h)=>{
      c.fillStyle='#414246';c.fillRect(0,0,w,h);
      stripes(c,24,0,4,70,chalk);
      stripes(c,w-268,h-54,5,54,lime);
      cross(c,w-72,65,90,lime);
      if(width>7){
        c.globalAlpha=.72;
        stamp(c,'crown',w*.15,52,136,135,null,-.14);
        stamp(c,'japansymbols',w*.76,62,256,98,chalk,.045);
        c.globalAlpha=.38;
        stamp(c,'react',w*.39,18,370,160,chalk,-.04);
        c.globalAlpha=.28;
        for(let i=0;i<36;i++) {
          const x=w*(.18+random()*.6);
          c.fillStyle=i%4?'#101316':chalk;
          c.fillRect(x,random()*h,random()*125,random()*2);
        }
        c.globalAlpha=1;
      }
      wear(c,w,h,.64);
    }));
    return standard(0xffffff,.39,.66,{...worn,map});
  }
  // A single perforation mask per bay; bright lower lips and a shaded cavity behind it.
  function board(side) {
    const map=texture(paint(960,1488,(c,w,h)=>{
      const light=c.createLinearGradient(0,0,0,h);
      light.addColorStop(0,'#56585c'); light.addColorStop(.58,'#353638'); light.addColorStop(1,'#26262a');
      c.fillStyle=light; c.fillRect(0,0,w,h);
      if(side<0) {
        stamp(c,'crown',28,18,142,138,null,-.12);
        cross(c,w-202,84,108,chalk); cross(c,w-86,84,108,chalk);
        stamp(c,'boxcut',w-380,1190,276,62,chalk,-.03);
      } else if(side>0) {
        cross(c,w-172,636,138,'#aaa9a1');
        stamp(c,'skull_team_react',42,1136,100,124,'#b8b8b6',.08);
      }
      wear(c,w,h,.31);
      for(let y=24;y<h;y+=48) for(let x=24;x<w;x+=48) {
        c.fillStyle='#98989b';
        c.beginPath(); c.arc(x,y+1.6,9,0,Math.PI*2); c.fill();
        c.fillStyle='#141417';
        c.beginPath(); c.arc(x,y-1,9,0,Math.PI*2); c.fill();
        c.clearRect(x-4,y-4,8,8);
        c.globalCompositeOperation='destination-out';
        c.beginPath(); c.arc(x,y,7.6,0,Math.PI*2); c.fill();
        c.globalCompositeOperation='source-over';
      }
    }));
    const aoMap=texture(paint(256,256,(c,w,h)=>{
      c.fillStyle='#fff'; c.fillRect(0,0,w,h);
      for(let i=0;i<20;i++) {
        c.strokeStyle='rgba(0,0,0,'+(.78*(1-i/20)**3)+')';
        c.strokeRect(i,i,w-2*i,h-2*i);
      }
    }),false);
    return standard(0xffffff,.42,.7,{map,alphaTest:.45,aoMap,...worn});
  }
  const soft=texture(paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,1,64,64,64);
    g.addColorStop(0,'#000');g.addColorStop(.56,'#0009');g.addColorStop(1,'#0000');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  }));
  const shade=own(new T.MeshBasicMaterial({map:soft,transparent:true,opacity:.84,depthWrite:false}));
  // Studio strips give steel edges and clear blisters something to reflect.
  const env=texture(paint(512,256,(c,w,h)=>{
    c.fillStyle='#111215'; c.fillRect(0,0,w,h);
    c.fillStyle='#68717b'; c.fillRect(0,40,w,22);
    c.fillStyle='#adb0bc'; c.fillRect(52,76,15,80); c.fillRect(253,78,32,63); c.fillRect(355,83,56,9);
    c.fillStyle='#171614'; c.fillRect(0,166,w,90);
  }));
  env.mapping=T.EquirectangularReflectionMapping;
  // Keep the rack's reflection map unchanged. Products see a broad key and
  // a narrow rim strip; their normals move the highlight as the item turns.
  const productEnv=texture(paint(512,256,(c,w,h)=>{
    c.fillStyle='#24262b';c.fillRect(0,0,w,h);
    c.fillStyle='#3b3d42';c.fillRect(0,140,w,58);
    const key=c.createLinearGradient(36,0,158,0);
    key.addColorStop(0,'#30343a');key.addColorStop(.24,'#a0a7b0');
    key.addColorStop(.62,'#b4bdc5');key.addColorStop(1,'#35383e');
    c.fillStyle=key;c.fillRect(36,52,122,103);
    c.fillStyle='#a1aab8';c.fillRect(231,66,23,120);
    c.fillStyle='#e8dfd1';c.fillRect(360,64,13,113);
  }));
  productEnv.mapping=T.EquirectangularReflectionMapping;
  const textile=texture(paint(64,64,(c,w,h)=>{
    c.fillStyle='#737373';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
      c.fillStyle='#9b9b9b';
      if((x+y)%16) c.fillRect(x+2,y,4,8);
      else c.fillRect(x,y+2,8,4);
    }
  }),false);
  textile.repeat.set(20,20);
  const finishes={
    matte:[0,.59,.79], gloss:[0,.27,.87], silicone:[0,.79,.51], rubber:[0,.87,.38],
    foam:[0,.96,.25], fabric:[0,.88,.40], eva:[0,.84,.39], paper:[0,.93,.25],
    paintedMetal:[.3,.52,.62], aluminum:[.78,.34,1.09], metal:[.84,.22,1.27],
    contact:[.73,.32,1.05], enamel:[.28,.31,1.23], autoGlass:[0,.21,.94], tire:[0,.91,.27]
  };
  const relief={
    molded:{bumpMap:grain,bumpScale:.00065},
    rubber:{bumpMap:grain,bumpScale:.00087},
    foam:{bumpMap:grain,bumpScale:.0046},
    fabric:{bumpMap:textile,bumpScale:.002},
    eva:{bumpMap:textile,bumpScale:.00125}
  };
  function finish(type,color,maps={}){
    const [metalness,roughness,envMapIntensity]=finishes[type==='molded'?'matte':type];
    const options={color,metalness,roughness,envMap:productEnv,envMapIntensity,...relief[type],...maps};
    return own(new T.MeshStandardMaterial(options));
  }
  const clear=new Map();
  function pet(opacity){
    if(!clear.has(opacity)) clear.set(opacity,own(new T.MeshPhysicalMaterial({
      color:0xbfcbd7,metalness:0,roughness:.29,transparent:true,opacity,depthWrite:false,
      envMap:productEnv,envMapIntensity:1.04,clearcoat:.51,clearcoatRoughness:.17
    })));
    return clear.get(opacity);
  }
  const product={
    finish,pet,
    plastic:finish('matte',0x292c31),
    white:finish('matte',0xb7b9ba,{roughness:.61}),
    dark:finish('matte',0x181a1d,{roughness:.58}),
    black:finish('matte',0x0c0d0f,{roughness:.7}),
    rubber:finish('rubber',0x1d1e20),
    steel:finish('aluminum',0x535962,{roughness:.42}),
    edge:finish('metal',0xb6bac1),
    gold:finish('contact',0xd1ae64),
    paperEdge:finish('paper',0xaaa79c),
    clearRim:pet(.37)
  };
  const carTire=finish('tire',0x141517,{envMap:env});
  const autoGlass=finish('autoGlass',0x19232b,{envMap:env});
  const alloy=finish('aluminum',0xcfd4d9,{envMap:env});
  return {steel,dark,edge,black,rubber,plastic,white,accent,gold,clearRim,concrete,sign,board,shade,env,
    art,paint,texture,standard,wear,stamp,text,stripes,cross,lime,chalk,worn,finish,pet,product,carTire,autoGlass,alloy};
}
