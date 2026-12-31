// All dimensions are in rack units. Geometry and GPU objects live with one scene.
export function kit(T) {
  const resources = new Set();
  const shapes = new Map();
  function own(object) {
    resources.add(object);
    return object;
  }
  function cached(key, create) {
    if (!shapes.has(key)) shapes.set(key, own(create()));
    return shapes.get(key);
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const node = new T.Group();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  function mesh(parent, geometry, material, x, y, z) {
    const node = new T.Mesh(geometry, material);
    node.position.set(x, y, z);
    node.receiveShadow = !material.transparent;
    parent.add(node);
    return node;
  }

  // Project the outer subdivisions onto a fillet, retaining UVs on each face.
  function rounded(w, h, d, radius, n) {
    const g = new T.BoxGeometry(w, h, d, n, n, n);
    const {position, normal, uv} = g.attributes;
    const half = new T.Vector3(w/2, h/2, d/2);
    const core = half.clone().subScalar(radius);
    const p = new T.Vector3(), q = new T.Vector3(), dir = new T.Vector3();
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i);
      for (const axis of ['x','y','z']) {
        const t = p[axis] / half[axis];
        p[axis] = Math.sign(t) * (core[axis] + radius * (Math.abs(t)*n-1)/(n-1));
      }
      q.copy(p).clamp(core.clone().negate(), core);
      dir.subVectors(p, q).normalize();
      p.copy(q).addScaledVector(dir, radius);
      const side = normal.getX(i), top = normal.getY(i);
      uv.setXY(i, .5 + (side ? -side*p.z/d : (top || normal.getZ(i) > 0 ? 1 : -1)*p.x/w),
        .5 + (top ? -top*p.z/d : p.y/h));
      position.setXYZ(i, p.x, p.y, p.z);
      normal.setXYZ(i, dir.x, dir.y, dir.z);
    }
    return g;
  }
  function box(parent, mat, x, y, z, w, h, d, radius = 0, n = 3) {
    const g = cached([w,h,d,radius,n].join(), () => radius ?
      rounded(w,h,d,Math.min(radius,w*.49,h*.49,d*.49),n) : new T.BoxGeometry(w,h,d));
    return mesh(parent,g,mat,x,y,z);
  }
  function face(parent, mat, x, y, z, w, h) {
    const g = cached('plane'+[w,h], () => new T.PlaneGeometry(w,h));
    if (mat.aoMap && !g.attributes.uv2) g.setAttribute('uv2',g.attributes.uv);
    return mesh(parent,g,mat,x,y,z);
  }
  function drum(parent, mat, x,y,z, r,h, top = r, n = 24) {
    const g = cached('drum'+[r,h,top,n], () => new T.CylinderGeometry(top,r,h,n));
    return mesh(parent,g,mat,x,y,z);
  }
  function ring(parent, mat, x,y,z, r,t) {
    return mesh(parent,cached('ring'+[r,t], () => new T.TorusGeometry(r,t,6,36)),mat,x,y,z);
  }
  function pipe(parent, mat, points, radius) {
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    return mesh(parent,own(new T.TubeGeometry(curve,points.length*4,radius,8)),mat,0,0,0);
  }

  // Batch repeated rigid parts (rivets, framing, basket wires, rubber treads).
  function batch(parent) {
    const sets = new Map();
    for (const node of parent.children) {
      if (!node.isMesh || Array.isArray(node.material) || node.material.transparent) continue;
      const key = node.geometry.uuid + node.material.uuid;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push(node);
    }
    for (const set of sets.values()) {
      if (set.length < 2) continue;
      const {geometry, material} = set[0];
      const inst = own(new T.InstancedMesh(geometry,material,set.length));
      inst.receiveShadow = true;
      inst.castShadow = set[0].castShadow;
      inst.frustumCulled = false;
      set.forEach((node,i) => {
        node.updateMatrix();
        inst.setMatrixAt(i,node.matrix);
        parent.remove(node);
      });
      parent.add(inst);
    }
  }
  return {T, own, group, mesh, box, face, drum, ring, pipe, batch,
    dispose() { resources.forEach(o => o.dispose()); resources.clear(); shapes.clear(); }};
}
