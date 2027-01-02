// Generic standard-layout controller. Only loaded when a 3D view is requested.
export async function createController(canvas, onLost) {
  await import('./vendor/three.min.js');
  const T = window.THREE;
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!gl || gl.isContextLost()) throw new Error('WebGL 2 unavailable');
  const renderer = new T.WebGLRenderer({canvas, context:gl, alpha:true, antialias:true});
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.setClearColor(0, 0);
  renderer.localClippingEnabled = true;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3.85, 3.85, 2.79, -2.79, 0.1, 40);
  camera.position.z = 12;
  const pad = new T.Group();
  scene.add(pad);
  scene.add(new T.HemisphereLight(0xe4efff, 0x95a3b8, 0.76));
  for (const [x,y,z,color,power] of [[-5,7,5,0xffffff,1.05],[5,4,-3,0xaccfff,1.35],[4,-2,4,0xffffff,0.36]]) {
    const light = new T.DirectionalLight(color, power);
    light.position.set(x,y,z);
    scene.add(light);
  }

  function finish(color, roughness = 0.6, metalness = 0.08) {
    return new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(), roughness, metalness});
  }
  const ivory = finish(0xc0cad6, 0.5, 0.22);
  const seam = finish(0x0b1017);
  const graphite = finish(0x26303c);
  const rubber = finish(0x171e26, 0.86);
  const steel = finish(0x7d8c9f, 0.34, 0.56);
  const blue = new T.MeshBasicMaterial({color:new T.Color(0x38bdf8).convertSRGBToLinear()});
  const ink = new T.MeshBasicMaterial({color:0xf3f5f7});
  const pressedInk = new T.MeshBasicMaterial({color:0x05080d});
  const keys = [], sticks = [], triggers = [];
  function mesh(parent, geo, mat, x, y, z) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x,y,z);
    parent.add(m);
    return m;
  }
  function disk(parent, mat, x,y,z, r,h, top = r) {
    const m = mesh(parent, new T.CylinderGeometry(top,r,h,48),mat,x,y,z);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function ring(parent, mat, x,y,z, r,t) {
    return mesh(parent,new T.TorusGeometry(r,t,8,56),mat,x,y,z);
  }
  function mould(parent, shape, mat, x,y,z, depth, bevel) {
    return mesh(parent,new T.ExtrudeGeometry(shape, {
      depth, bevelThickness:bevel, bevelSize:bevel, bevelSegments:10, curveSegments:18
    }),mat,x,y,z);
  }
  function rounded(w,h) {
    const path = new T.Shape(), r = Math.min(w,h)*0.3;
    w /= 2; h /= 2;
    path.moveTo(-w+r,-h);
    path.lineTo(w-r,-h); path.quadraticCurveTo(w,-h,w,-h+r);
    path.lineTo(w,h-r); path.quadraticCurveTo(w,h,w-r,h);
    path.lineTo(-w+r,h); path.quadraticCurveTo(-w,h,-w,h-r);
    path.lineTo(-w,-h+r); path.quadraticCurveTo(-w,-h,-w+r,-h);
    return path;
  }
  function label(parent, text, x,y,z, height, color = '#f3f5f7') {
    const bitmap = document.createElement('canvas');
    bitmap.width = 256; bitmap.height = 128;
    const ctx = bitmap.getContext('2d');
    ctx.fillStyle = color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 96px Arial, sans-serif';
    ctx.fillText(text,128,69,248);
    const map = new T.CanvasTexture(bitmap);
    map.encoding = T.sRGBEncoding;
    const mat = new T.MeshBasicMaterial({map, transparent:true, depthWrite:false});
    return mesh(parent,new T.PlaneGeometry(height*2,height),mat,x,y,z);
  }

  // The front and rear shells share one outline with a recessed joint.
  const body = new T.Shape();
  body.moveTo(0,1.35);
  body.bezierCurveTo(1.7,1.35,2.24,1.59,2.55,0.94);
  body.bezierCurveTo(2.94,0.1,3.35,-1.85,2.74,-1.91);
  body.bezierCurveTo(2.13,-2.02,1.98,-0.88,1.37,-0.82);
  body.quadraticCurveTo(0,-0.68,-1.37,-0.82);
  body.bezierCurveTo(-1.98,-0.88,-2.13,-2.02,-2.74,-1.91);
  body.bezierCurveTo(-3.35,-1.85,-2.94,0.1,-2.55,0.94);
  body.bezierCurveTo(-2.24,1.59,-1.7,1.35,0,1.35);
  mould(pad,body,graphite,0,0,-0.52,0.21,0.24);
  mould(pad,body,seam,0,0,-0.29,0.15,0.215);
  mould(pad,body,ivory,0,0,0.08,0.16,0.24);
  const grip = new T.Shape();
  grip.moveTo(2.67,0.34);
  grip.bezierCurveTo(2.91,-0.35,3.15,-1.8,2.72,-1.82);
  grip.bezierCurveTo(2.4,-1.86,2.21,-1.31,1.98,-1.04);
  grip.quadraticCurveTo(2.18,-0.25,2.67,0.34);
  for (const side of [-1,1]) {
    const inset = mould(pad,grip,rubber,0,0,0.475,0.016,0.032);
    inset.scale.x = side;
    for (let i=0; i<10; i++) {
      const dash = mesh(pad,new T.BoxGeometry(0.029,0.24+0.14*Math.sin(i/9*Math.PI),0.014),
        i < 2 ? blue : graphite,side*(2.45+i*0.026),-0.32-i*0.133,0.525);
      dash.rotation.z = side*0.86;
    }
  }
  // Twin analog assemblies pivot around the base of each shaft.
  for (const [x,y,index] of [[-1.86,0.66,10],[0.93,-0.15,11]]) {
    disk(pad,seam,x,y,0.50,0.625,0.05);
    ring(pad,steel,x,y,0.515,0.605,0.028);
    ring(pad,blue,x,y,0.545,0.529,0.018);
    const pivot = new T.Group();
    pad.add(pivot); pivot.position.set(x,y,0.49);
    disk(pivot,graphite,0,0,0.11,0.425,0.20,0.24);
    disk(pivot,steel,0,0,0.245,0.225,0.18);
    disk(pivot,rubber,0,0,0.394,0.34,0.16,0.435);
    ring(pivot,graphite,0,0,0.47,0.385,0.054);
    ring(pivot,seam,0,0,0.477,0.289,0.012);
    const light = ring(pivot,steel,0,0,0.486,0.332,0.012);
    sticks.push({pivot,light,index});
  }

  function button(x,y,r,index,text) {
    disk(pad,seam,x,y,0.505,r+0.047,0.05);
    const face = disk(pad,graphite,x,y,0.59,r,0.16,r*0.93);
    const mark = label(pad,text,x,y,0.675,r*1.35);
    keys.push({index,face,mark,off:graphite});
  }
  button(1.87,0.19,0.205,0,'A');
  button(2.34,0.66,0.205,1,'B');
  button(1.4,0.66,0.205,2,'X');
  button(1.87,1.13,0.205,3,'Y');
  button(-0.49,0.63,0.126,8,'−');
  button(0.49,0.63,0.126,9,'≡');
  button(0,1.03,0.202,16,'GH');
  for (let i=-1; i<=1; i++) {
    const stripe = mesh(pad,new T.BoxGeometry(0.067,0.24,0.016),i===1?blue:graphite,i*0.115,0.07,0.49);
    stripe.rotation.z = -0.33;
  }
  // Adjacent keys illuminate together for diagonal D-pad input.
  disk(pad,graphite,-0.93,-0.15,0.5,0.555,0.053);
  ring(pad,steel,-0.93,-0.15,0.53,0.537,0.017);
  for (const [index,angle] of [[12,0],[13,Math.PI],[14,Math.PI/2],[15,-Math.PI/2]]) {
    const face = mould(pad,rounded(0.235,0.294),rubber,-0.93-0.303*Math.sin(angle),-0.15+0.303*Math.cos(angle),0.545,0.08,0.026);
    face.rotation.z = angle;
    const mark = mesh(pad,new T.CircleGeometry(0.056,3,Math.PI/2),ink,
      -0.93-0.377*Math.sin(angle),-0.15+0.377*Math.cos(angle),0.659);
    mark.rotation.z = angle;
    keys.push({index,face,mark,off:rubber});
  }
  disk(pad,rubber,-0.93,-0.15,0.59,0.157,0.12);

  // The shoulder view exposes independent bumper presses and trigger travel.
  for (const side of [-1,1]) {
    const x = side*1.85, left = side < 0;
    const shoulder = new T.Group();
    shoulder.position.set(x,1.53,0);
    shoulder.rotation.x = -Math.PI/2;
    pad.add(shoulder);
    const face = mould(shoulder,rounded(0.95,0.255),graphite,0,-0.072,0,0.13,0.065);
    const mark = label(shoulder,left?'LB':'RB',0,-0.072,0.20,0.245);
    keys.push({index:left?4:5,face,mark,off:graphite});
    const lever = new T.Group();
    shoulder.add(lever); lever.position.set(0,0.23,0.005);
    mould(lever,rounded(0.82,0.71),seam,0,0.41,0,0.18,0.09);
    const contact = mould(lever,rounded(0.77,0.64),graphite,0,0.42,0.20,0.084,0.05);
    const legend = label(lever,left?'LT':'RT',0,0.40,0.346,0.29);
    legend.material.polygonOffset = true;
    legend.material.polygonOffsetUnits = -4;
    // Clip the accent to the actual cap in its own coordinates, including when rotated.
    const plane = new T.Plane();
    const material = blue.clone();
    material.clippingPlanes = [plane];
    material.polygonOffset = true;
    material.polygonOffsetFactor = 0;
    material.polygonOffsetUnits = -2;
    const fill = mesh(lever,contact.geometry,material,0,0.42,0.20);
    // Invert the part of the glyph above the blue fill, even at half travel.
    const dark = legend.clone();
    dark.material = legend.material.clone();
    dark.material.color.setHex(0x05080d);
    dark.material.clippingPlanes = [plane];
    dark.renderOrder = 1;
    lever.add(dark);
    triggers.push({lever,contact,fill,plane});
  }
  const socket = mould(pad,rounded(0.48,0.135),seam,0,1.589,-0.11,0.03,0.025);
  socket.rotation.x = -Math.PI/2;

  let dirty = true, visible = true;
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    dirty = true;
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(() => { dirty = true; });
  resize.observe(canvas);
  let previous = '';
  const anchor = new T.Vector3();
  function draw(mode, yaw, points, cells, channels) {
    if (!visible || (dirty && !canvas.clientWidth)) return;
    let pressed = 0;
    for (let i=0; i<cells.length; i++) if (cells[i].pressed) pressed |= 1 << i;
    const signal = [mode,yaw,points[0]?.x,points[0]?.y,points[1]?.x,points[1]?.y,
      pressed,channels[0].state.value,channels[1].state.value].join('|');
    if (!dirty && signal === previous) return;
    previous = signal;
    if (dirty) {
      const ratio = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
      renderer.setSize(Math.round(canvas.clientWidth*ratio),Math.round(canvas.clientHeight*ratio),false);
      dirty = false;
    }
    pad.rotation.set(mode === 'shoulders' ? 1.18 : 0.50,yaw,0,'YXZ');
    pad.position.y = mode === 'shoulders' ? -0.32 : -0.04;
    keys.forEach(({face,mark,off,index}) => {
      const down = cells[index].pressed;
      face.material = down ? blue : off;
      if (mark.material.map) mark.material.color.setHex(down ? 0x05080d : 0xffffff);
      else mark.material = down ? pressedInk : ink;
      for (const part of [face,mark]) {
        if (part.userData.rest === undefined) part.userData.rest = part.position.z;
        part.position.z = part.userData.rest - (down ? 0.045 : 0);
      }
    });
    sticks.forEach(({pivot,light,index},i) => {
      const p = points[i];
      pivot.rotation.set((p?.y || 0)*0.46,(p?.x || 0)*0.46,0);
      light.material = cells[index].pressed ? blue : steel;
    });
    camera.updateMatrixWorld();
    triggers.forEach(({lever,contact,fill,plane}, i) => {
      const {state,label} = channels[i];
      const travel = state.value ?? 0;
      lever.rotation.x = -0.31 * travel;
      lever.position.z = 0.005 - 0.075 * travel;
      contact.updateWorldMatrix(true, false);
      fill.visible = travel > 0;
      plane.normal.set(0,-1,0);
      plane.constant = 0.74 * travel - 0.37;
      plane.applyMatrix4(contact.matrixWorld);
      // Pin the readout above the housing, without obscuring a moving trigger.
      lever.parent.localToWorld(anchor.set(0,0.99,0.38)).project(camera);
      label.style.setProperty('--tx', (50 + anchor.x * 50) + '%');
      label.style.setProperty('--ty', Math.max(7, 49 - anchor.y * 50) + '%');
    });
    renderer.render(scene,camera);
  }
  function dispose() {
    observer.disconnect();
    resize.disconnect();
    canvas.removeEventListener('webglcontextlost',onLost);
    const resources = new Set([ivory,seam,graphite,rubber,steel,blue,ink,pressedInk]);
    scene.traverse(m => {
      if (!m.isMesh) return;
      resources.add(m.geometry);
      resources.add(m.material);
      if (m.material.map) resources.add(m.material.map);
    });
    resources.forEach(item => item.dispose());
    renderer.dispose();
  }
  canvas.addEventListener('webglcontextlost',onLost);
  return {draw,dispose};
}
