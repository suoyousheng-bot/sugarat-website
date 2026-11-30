// Software path for the same orthographic product scene on browsers without WebGL.
const clamp01 = n => Math.max(0, Math.min(1, n));
const srgb = value => 255 * (value < .0031308 ? value * 12.92 : 1.055 * Math.pow(value, 1 / 2.4) - .055);

function texels(texture, cache) {
  if (!texture) return null;
  const source = texture.image;
  const width = source?.naturalWidth || source?.width;
  const height = source?.naturalHeight || source?.height;
  if (!width || !height) return null;
  const prior = cache.get(texture);
  if (prior?.version === texture.version) return prior;
  let pixels = source.data;
  if (!pixels) {
    let context = source.getContext?.('2d', {willReadFrequently:true});
    if (!context) {
      const copy = document.createElement('canvas');
      copy.width = width; copy.height = height;
      context = copy.getContext('2d', {willReadFrequently:true});
      context.drawImage(source, 0, 0);
    }
    pixels = context.getImageData(0, 0, width, height).data;
  }
  if (pixels.length !== 4 * width * height) return null;
  const result = {pixels, width, height, version:texture.version, flipY:texture.flipY};
  cache.set(texture, result);
  return result;
}

function shading(mesh, camera, geo, shade, reflection) {
  const normals = geo.getAttribute('normal');
  if (!normals) { shade.fill(1); reflection.fill(0); return; }
  const world = mesh.matrixWorld.elements;
  const view = camera.matrixWorld.elements;
  const scale = 1 / Math.max(1e-9, Math.hypot(world[0],world[1],world[2]));
  // Put the fixed key, low fill and view direction in the normal's local frame.
  // Factoring out the uniform scale also handles the millimeter-scale metal components.
  function localDirection(x, y, z) {
    const lx = x*view[0] + y*view[4] + z*view[8];
    const ly = x*view[1] + y*view[5] + z*view[9];
    const lz = x*view[2] + y*view[6] + z*view[10];
    return [0,4,8].map(i => (world[i]*lx + world[i+1]*ly + world[i+2]*lz) /
      (scale * (world[i]*world[i] + world[i+1]*world[i+1] + world[i+2]*world[i+2]) || 1));
  }
  const [kx,ky,kz] = localDirection(-.45,.70,.56);
  const [fx,fy,fz] = localDirection(.51,-.71,.48);
  const [vx,vy,vz] = localDirection(0,0,1);
  for (let i=0; i<normals.count; i++) {
    const x=normals.getX(i), y=normals.getY(i), z=normals.getZ(i);
    const key = Math.max(0, kx*x + ky*y + kz*z);
    const fill = Math.max(0, fx*x + fy*y + fz*z);
    const grazing = 1 - Math.min(1, Math.abs(vx*x + vy*y + vz*z));
    shade[i] = .80 + .39*key + .10*fill;
    reflection[i] = .020 + .040*fill + .055*grazing*grazing;
  }
}

function paintGroup(mesh, group, projected, material, texture, surface, zBuffer) {
  const {xyzd, shade, reflection} = projected;
  const {width, height, data} = surface;
  const geo = mesh.geometry, uv = geo.getAttribute('uv');
  const indices = geo.index?.array;
  const end = Math.min(group.start + group.count, indices?.length ?? xyzd.length / 3, geo.drawRange.start + geo.drawRange.count);
  const color = material.color;
  const red = color ? srgb(color.r) : 255, green = color ? srgb(color.g) : 255, blue = color ? srgb(color.b) : 255;
  const alpha = material.opacity ?? 1;
  const metallic = material.metalness || 0;
  const matte = (1-metallic) * (material.roughness || 0) ** 2;
  const colorLimit = 255 / Math.max(1, red, green, blue);
  for (let tri=Math.max(group.start,geo.drawRange.start); tri+2<end; tri+=3) {
    const ia=indices ? indices[tri] : tri, ib=indices ? indices[tri+1] : tri+1, ic=indices ? indices[tri+2] : tri+2;
    const a=ia*3,b=ib*3,c=ic*3;
    const x0=xyzd[a], y0=xyzd[a+1], z0=xyzd[a+2];
    const x1=xyzd[b], y1=xyzd[b+1], z1=xyzd[b+2];
    const x2=xyzd[c], y2=xyzd[c+1], z2=xyzd[c+2];
    const area=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);
    if (Math.abs(area)<.012 || (area>0 && material.side===0) || (area<0 && material.side===1)) continue;
    const xMin=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)), xMax=Math.min(width-1,Math.floor(Math.max(x0,x1,x2)-.5));
    const yMin=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)), yMax=Math.min(height-1,Math.floor(Math.max(y0,y1,y2)-.5));
    if(xMin>xMax || yMin>yMax) continue;
    const dx1=(y2-y0)/area, dy1=(x0-x2)/area;
    const dx2=(y0-y1)/area, dy2=(x1-x0)/area;
    const s0=shade[ia], s1=shade[ib]-s0, s2=shade[ic]-s0;
    const r0=reflection[ia], r1=reflection[ib]-r0, r2=reflection[ic]-r0;
    const textured = texture && uv;
    const u0 = textured ? uv.getX(ia) : 0, v0 = textured ? uv.getY(ia) : 0;
    const du1 = textured ? uv.getX(ib)-u0 : 0, dv1 = textured ? uv.getY(ib)-v0 : 0;
    const du2 = textured ? uv.getX(ic)-u0 : 0, dv2 = textured ? uv.getY(ic)-v0 : 0;
    for(let y=yMin; y<=yMax; y++) {
      let w1=(xMin+.5-x0)*dx1+(y+.5-y0)*dy1, w2=(xMin+.5-x0)*dx2+(y+.5-y0)*dy2;
      for(let x=xMin; x<=xMax; x++,w1+=dx1,w2+=dx2) {
        if(w1 < -.000001 || w2 < -.000001 || w1+w2 > 1.000001) continue;
        const z=z0+(z1-z0)*w1+(z2-z0)*w2, pixel=y*width+x;
        if(z< -1 || z>1 || (material.depthTest!==false && z>zBuffer[pixel]+1e-7)) continue;
        let light=material.isMeshBasicMaterial ? 1 : s0 + s1*w1 + s2*w2;
        light += metallic * Math.max(0,light-.83)*.32;
        // A soft, broad reflection reveals rounded edges. Protect the color ratios of pale dyes.
        light = Math.min(light, colorLimit);
        const bounce = matte * (r0 + r1*w1 + r2*w2);
        let r=red*light, g=green*light, bl=blue*light, opacity=alpha;
        r += (255-r)*bounce; g += (255-g)*bounce; bl += (255-bl)*bounce;
        if(textured) {
          const u=clamp01(u0+du1*w1+du2*w2), v=clamp01(v0+dv1*w1+dv2*w2);
          const index=(Math.round((texture.flipY?1-v:v)*(texture.height-1))*texture.width+Math.round(u*(texture.width-1)))*4;
          opacity*=texture.pixels[index+3]/255;
          if(opacity<.005 || opacity<material.alphaTest) continue;
          r*=texture.pixels[index]/255; g*=texture.pixels[index+1]/255; bl*=texture.pixels[index+2]/255;
        }
        const offset=pixel*4;
        if(opacity>=.995) {
          data[offset]=r; data[offset+1]=g; data[offset+2]=bl; data[offset+3]=255;
        } else {
          const old=data[offset+3]/255*(1-opacity), combined=opacity+old;
          if(combined<=0) continue;
          data[offset]=(r*opacity+data[offset]*old)/combined;
          data[offset+1]=(g*opacity+data[offset+1]*old)/combined;
          data[offset+2]=(bl*opacity+data[offset+2]*old)/combined;
          data[offset+3]=combined*255;
        }
        if(material.depthWrite!==false) zBuffer[pixel]=z;
      }
    }
  }
}

export function createTwistCpu(canvas, scene, camera) {
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) throw new Error('Canvas 2D unavailable');
  const geometryCache = new WeakMap(), textureCache = new WeakMap();
  const transform = camera.projectionMatrix.clone(), viewProjection = camera.projectionMatrix.clone();
  let width=1, height=1, density=1, surface, depth, idleTimer, disposed=false;
  function draw(idle) {
    if(disposed) return;
    const scale=Math.min(density, (idle ? 920 : 440)/Math.max(width,height));
    const w=Math.max(1,Math.round(width*scale)), h=Math.max(1,Math.round(height*scale));
    if(surface?.width!==w || surface?.height!==h) {
      canvas.width=w; canvas.height=h;
      surface=ctx.createImageData(w,h); depth=new Float32Array(w*h);
    }
    surface.data.fill(0); depth.fill(Infinity);
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const layers=[];
    scene.traverseVisible(mesh=>{
      const geo=mesh.geometry, pos=geo?.getAttribute('position');
      if(!mesh.isMesh || !pos) return;
      let projected=geometryCache.get(mesh);
      if(!projected || projected.shade.length!==pos.count) {
        projected={xyzd:new Float32Array(pos.count*3),shade:new Float32Array(pos.count),reflection:new Float32Array(pos.count)};
        geometryCache.set(mesh,projected);
      }
      const m=transform.multiplyMatrices(viewProjection,mesh.matrixWorld).elements;
      const points=projected.xyzd;
      for(let i=0; i<pos.count; i++) {
        const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i), j=i*3;
        points[j]=(1+m[0]*x+m[4]*y+m[8]*z+m[12])*w*.5;
        points[j+1]=(1-m[1]*x-m[5]*y-m[9]*z-m[13])*h*.5;
        points[j+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
      }
      shading(mesh,camera,geo,projected.shade,projected.reflection);
      const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
      const groups=geo.groups.length?geo.groups:[{start:0,count:geo.index?.count??pos.count,materialIndex:0}];
      for(const group of groups) {
        const material=materials[group.materialIndex] || materials[0];
        if(!material?.visible || material.opacity<=0) continue;
        const texture=texels(material.map,textureCache);
        layers.push({mesh,projected,group,material,texture,order:(material.transparent?10000:0)+mesh.renderOrder});
      }
    });
    layers.sort((a,b)=>a.order-b.order);
    for(const layer of layers) paintGroup(layer.mesh, layer.group, layer.projected, layer.material, layer.texture, surface, depth);
    ctx.putImageData(surface,0,0);
  }
  return {
    setSize(w,h,dpr=1) {width=Math.max(1,w); height=Math.max(1,h); density=Math.min(2,Math.max(1,dpr));},
    render() {if(disposed)return; clearTimeout(idleTimer); draw(false); idleTimer=setTimeout(()=>draw(true),170);},
    dispose() {disposed=true; clearTimeout(idleTimer); surface=null; depth=null;}
  };
}
