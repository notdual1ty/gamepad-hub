// Japan Historics 5. Section coordinates are illustrative rack units, not vehicle specs.
// Each cross section runs across the car from sill to roof. The nose points to +X.
const castings={
  'hw-skyline':{axles:[-.314,.318],pillar:-.066,
    waist:[[-.5,.035,.16],[-.47,.07,.19],[-.33,.084,.2],[-.14,.067,.182],[.12,.06,.182],[.31,.064,.198],[.48,.038,.18],[.5,.007,.17]],
    roof:[[-.377,.075,.16],[-.182,.203,.139],[-.115,.212,.14],[.04,.205,.135],[.186,.06,.159]]},
  'hw-ae86':{axles:[-.317,.313],pillar:-.081,
    waist:[[-.5,.059,.174],[-.46,.079,.186],[-.28,.071,.19],[.16,.045,.183],[.4,.025,.18],[.497,-.005,.168]],
    roof:[[-.46,.079,.166],[-.219,.203,.14],[.04,.201,.135],[.212,.041,.161]]},
  'hw-datsun':{axles:[-.32,.336],pillar:-.02,
    waist:[[-.503,.062,.174],[-.074,.062,.178],[-.055,.046,.179],[.226,.07,.18],[.47,.059,.167],[.501,.032,.162]],
    roof:[[-.058,.051,.172],[-.051,.222,.139],[.095,.226,.139],[.21,.067,.165]]},
  'hw-crx':{axles:[-.312,.28],pillar:-.076,
    waist:[[-.465,.038,.163],[-.442,.086,.18],[-.31,.09,.19],[-.14,.056,.19],[.22,.034,.185],[.41,.006,.178],[.47,-.027,.157]],
    roof:[[-.442,.086,.164],[-.211,.209,.144],[-.125,.222,.146],[.002,.215,.136],[.246,.029,.155]]}
};

export function diecast(k,m,car,item){
  const {T,box,pipe,mesh,own,drum,ring,face}=k;
  const {waist,roof,axles,pillar}=castings[item.id];
  const pickup=item.id==='hw-datsun',sky=item.id==='hw-skyline',crx=item.id==='hw-crx';
  const paint=m.finish('enamel',item.display.color,{envMap:m.env});
  const {autoGlass:glass,alloy:chrome,carTire}=m;
  const red=m.standard(0xcb1417,.16,.22),amber=m.standard(0xff9f16,.17,.22);
  const tail=waist[0][0],nose=waist.at(-1)[0];
  function shell(rows,material){
    const vertices=[],indices=[],n=rows[0].length;
    rows.forEach((row,i)=>{
      row.forEach((pt,j)=>{
        vertices.push(...pt);
        const a=i*n+j,b=i*n+(j+1)%n;
        if(i) indices.push(a-n,b,b-n,b,a-n,a);
      });
    });
    const end=(rows.length-1)*n;
    for(let i=1;i<n-1;i++)indices.push(0,i,i+1,end,end+i+1,end+i);
    const g=own(new T.BufferGeometry());
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(indices);g.computeVertexNormals();
    mesh(car,g,material,0,0,0);
  }
  shell(waist.map(([x,y,w])=>[
    [x,-.1,-w+.014],[x,-.1,w-.014],[x,-.065,w],[x,y-.025,w],
    [x,y,w-.022],[x,y,-w+.022],[x,y-.025,-w],[x,-.065,-w]
  ]),paint);
  shell(roof.map(([x,y,w])=>[
    [x,.024,-.158],[x,.024,.158],[x,y,w],[x,y,-w]
  ]),glass);
  const top=roof.slice(1,-1);
  shell(top.map(([x,y,w])=>[
    [x,y-.009,-w],[x,y-.009,w],[x,y+.006,w-.008],[x,y+.006,-w+.008]
  ]),paint);
  box(car,m.black,0,-.106,0,.852,.035,.311,.012);
  box(car,m.steel,.044,-.129,0,.42,.026,.13,.012);
  for(const x of axles)drum(car,m.steel,x,-.094,0,.024,.386).rotation.x=Math.PI/2;
  for(const s of [-1,1]){
    const path=roof.map(([x,y,w])=>[x,y,s*w]);
    for(let i=1;i<path.length;i++)pipe(car,paint,[path[i-1],path[i]],.008);
    pipe(car,pickup?paint:m.black,[[pillar,.055,s*.16],[pillar,.209,s*.14]],pickup?.017:.01);
    pipe(car,chrome,waist.slice(1,-1).map(([x,y,w])=>[x,y-.012,s*(w-.009)]),.003);
    const back=pickup?-.056:crx?-.18:-.14;
    pipe(car,m.dark,[[back,.057,s*.184],[back,-.066,s*.188],[.16,-.065,s*.186],[.186,.04,s*.184]],.0024);
    box(car,m.black,back+.058,.016,s*.19,.052,.013,.007,.003);
    box(car,chrome,back+.057,.018,s*.194,.038,.005,.004);
    box(car,m.black,.152,.083,s*.182,.016,.035,.033,.005);
    box(car,sky?paint:m.black,.161,.101,s*.203,.047,.03,.046,.01);
    box(car,chrome,.136,.101,s*.203,.003,.022,.038);
    box(car,crx?m.black:paint,0,-.09,s*.177,.459,.037,.025,.008);
    if(!sky)box(car,pickup?chrome:m.black,0,-.03,s*.191,.888,pickup?.006:.018,.006);
    for(const x of axles){
      const arc=[];
      for(let j=0;j<=12;j++){
        const a=j*Math.PI/12;
        arc.push([x+.112*Math.cos(a),-.096+.113*Math.sin(a),s*.192]);
      }
      pipe(car,sky?paint:m.black,arc,sky?.014:.006);
      const wheel=(mat,z,r,h,n=36)=>drum(car,mat,x,-.095,s*z,r,h,r,n).rotation.x=Math.PI/2;
      wheel(carTire,.176,.1,.074);
      ring(car,carTire,x,-.095,s*.209,.085,.014);
      wheel(m.black,.217,.074,.009);
      const alloy=sky?m.gold:crx?chrome:m.steel;
      ring(car,alloy,x,-.095,s*.224,.068,.005);
      if(crx) wheel(chrome,.223,.048,.01);
      const spokes=crx?14:8;
      for(let j=0;j<spokes;j++){
        const a=j*Math.PI*2/spokes;
        box(car,alloy,x+.043*Math.cos(a),-.095+.043*Math.sin(a),s*.223,.051,.011,.01).rotation.z=a+.13;
      }
      wheel(alloy,.227,.021,.009,8);
      wheel(m.black,.233,.008,.004,6);
    }
    if(sky || pickup) for(let j=0;j<2;j++){
      drum(car,chrome,nose+.004,-.007,s*(.092+.048*j),.023,.012).rotation.z=Math.PI/2;
      if(sky) drum(car,red,tail-.006,.008,s*(.097+.048*j),.021,.014).rotation.z=Math.PI/2;
    }
    else box(car,m.white,nose+.003,crx?-.039:-.024,s*.118,.012,.026,.077,.005);
    box(car,amber,nose-.014,-.056,s*.147,.062,.015,.029,.004);
    if(!sky){
      box(car,red,tail-.006,pickup?-.061:.007,s*.108,.02,.046,.118,.007);
      box(car,amber,tail-.017,pickup?-.06:.004,s*.156,.007,.029,.026,.004);
    }
    if(!pickup)box(car,m.rubber,tail+.026,-.058,s*.158,.098,.039,.037,.008);
  }
  box(car,m.black,nose,-.029,0,.005,.048,.162);
  for(let i=0;i<4;i++) box(car,m.steel,nose+.004,-.044+i*.01,0,.005,.004,.151);
  box(car,sky?paint:m.black,nose-.012,-.083,0,.059,.037,.355,.009);
  box(car,m.black,nose+.018,-.083,0,.006,.024,.176);
  box(car,pickup?chrome:m.dark,tail,-.085,0,.034,.026,.342,.007);
  box(car,m.white,tail-.018,-.037,0,.005,.042,.092);
  box(car,m.dark,tail-.021,-.035,0,.003,.012,.065);
  pipe(car,chrome,[[.25,-.13,-.055],[-.21,-.135,-.06],[tail,-.112,-.104]],.014);
  drum(car,m.black,tail-.002,-.112,-.104,.011,.004).rotation.z=Math.PI/2;
  if(pickup){
    box(car,m.dark,-.282,.065,0,.406,.01,.318);
    for(let i=-5;i<=5;i++)box(car,m.steel,-.282,.074,i*.026,.37,.008,.013);
    for(const s of [-1,1])box(car,paint,-.282,.083,s*.168,.441,.055,.024,.009);
    box(car,paint,tail,.071,0,.025,.074,.347,.006);
    const map=m.texture(m.paint(256,48,c=>m.text(c,'D A T S U N',5,39,42,'#373335',244)));
    face(car,m.standard(0xffffff,.2,.6,{map,alphaTest:.4}),tail-.014,.06,0,.248,.047).rotation.y=-Math.PI/2;
  }else{
    box(car,sky?paint:m.black,tail+.01,sky?.084:.091,0,.052,.019,.36,.006);
    if(sky)for(const z of [-.126,.126])box(car,paint,tail+.02,.057,z,.017,.05,.016);
    if(crx)box(car,red,tail-.008,.007,0,.018,.041,.139);
  }
  k.batch(car);
}
