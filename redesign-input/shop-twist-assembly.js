// The Twist sleeve uses the original 11.17 sculpt, including its embossed lettering.
// Moon Silver uses the previous site's approved 58 × 9 presentation geometry.
import { THREE, RoomEnvironment } from './assets/hardware/three-studio.js';
export { THREE, RoomEnvironment };

const CAD = '/playground/wolf/variants/case-mesh.bin';
const BRAND = '/assets/hardware/moon-silver-rear-mark.webp';
const TAU = Math.PI * 2;

function moldedSleeve(bytes, base, marks) {
  const header = new DataView(bytes);
  const vertices = header.getUint32(0, true), faces = header.getUint32(4, true);
  const maskOffset = 8 + 10 * vertices + 6 * faces;
  if (vertices !== 58254 || faces !== 75536 || bytes.byteLength !== maskOffset + Math.ceil(vertices / 8)) {
    throw new Error('Unknown Twist sculpture');
  }
  const q = new Int16Array(bytes, 8, vertices * 3);
  const oct = new Int8Array(bytes, 8 + 6 * vertices, vertices * 2);
  const part = new Uint8Array(bytes, 8 + 9 * vertices, vertices);
  const triangles = new Uint16Array(bytes, 8 + 10 * vertices, faces * 3);
  const ink = new Uint8Array(bytes, maskOffset);
  const positions = new THREE.BufferAttribute(Float32Array.from(q, n => n / 62000), 3);
  const normals = new Float32Array(vertices * 3);
  for (let i = 0; i < vertices; i++) {
    let x = oct[2*i] / 127, y = oct[2*i+1] / 127;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const previousX = x;
      x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1);
      y = (1 - Math.abs(previousX)) * (y < 0 ? -1 : 1);
    }
    const length = Math.hypot(x, y, z) || 1;
    normals[3*i] = x / length;
    normals[3*i+1] = y / length;
    normals[3*i+2] = z / length;
  }

  const faceGroups = [[], []];
  for (let j = 0; j < triangles.length; j += 3) {
    const first = triangles[j];
    // Parts 2 and 3 are the empty wolf viewer's planar bezel and video surface.
    // Remove those placeholders so separating the actual device exposes the cavity.
    if (part[first] >= 2) continue;
    const dye = (ink[first >> 3] >> (first & 7)) & 1;
    faceGroups[dye].push(first, triangles[j+1], triangles[j+2]);
  }

  const normal = new THREE.BufferAttribute(normals, 3);
  const shell = new THREE.Group();
  shell.name = 'Twist / 11.17 silicone mold';
  for (const [index, material] of [base, marks].entries()) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', positions);
    geometry.setAttribute('normal', normal);
    geometry.setIndex(new THREE.BufferAttribute(Uint16Array.from(faceGroups[index]), 1));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = index ? 'Raised clouds and Sugar At lettering' : 'Molded silicone shell';
    shell.add(mesh);
  }
  return shell;
}

function roundedRect(width, height, radius, cx = 0, cy = 0, Path = THREE.Shape) {
  const path = new Path(), x = cx - width/2, y = cy - height/2;
  path.moveTo(x + radius, y);
  path.lineTo(x + width - radius, y);
  path.quadraticCurveTo(x + width, y, x + width, y + radius);
  path.lineTo(x + width, y + height - radius);
  path.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  path.lineTo(x + radius, y + height);
  path.quadraticCurveTo(x, y + height, x, y + height - radius);
  path.lineTo(x, y + radius);
  path.quadraticCurveTo(x, y, x + radius, y);
  path.closePath();
  return path;
}

function silverButton(branding) {
  const device = new THREE.Group();
  device.name = 'Moon Silver Button';
  const metal = new THREE.MeshStandardMaterial({ color: 0xbbc0c4, metalness: .76, roughness: .36 });
  const polish = new THREE.MeshStandardMaterial({ color: 0xd7dce1, metalness: .86, roughness: .24 });
  const seam = new THREE.MeshStandardMaterial({ color: 0x383e47, metalness: .35, roughness: .48 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x131a20, metalness: .22, roughness: .43 });
  const add = (name, geometry, material, parent = device) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    parent.add(mesh);
    return mesh;
  };

  const profile = [
    [27.15,-4.5], [27.55,-4.45], [28,-4.18], [28.45,-3.65], [28.78,-2.9],
    [28.95,-1.7], [29,0], [28.95,1.7], [28.78,2.9], [28.45,3.65],
    [28,4.18], [27.55,4.45], [27.15,4.5]
  ].map(([radius, depth]) => new THREE.Vector2(radius, depth));
  add('Radiused silver enclosure', new THREE.LatheGeometry(profile, 112).rotateX(Math.PI/2), metal);

  const rear = new THREE.Shape();
  rear.absarc(0, 0, 27.18, 0, TAU, false);
  rear.holes.push(roundedRect(11.6, 3.8, .6, 0, 17.8, THREE.Path));
  rear.holes.push(roundedRect(1.8, 3.7, .85, -11.1, 17.8, THREE.Path));
  rear.holes.push(roundedRect(6.4, 2.25, 1.05, 0, 24, THREE.Path));
  const plate = add('Flat rear plate with recessed fastening', new THREE.ExtrudeGeometry(rear, {depth:.65, bevelEnabled:false, curveSegments:30}), metal);
  plate.rotation.y = Math.PI;
  plate.position.z = -3.85;
  const floor = add('Fastener recess floor', new THREE.CircleGeometry(27.1, 112), seam);
  floor.rotation.y = Math.PI;
  floor.position.z = -3.78;
  const bar = add('Inset cord bar', new THREE.CylinderGeometry(.63, .63, 10.45, 24), polish);
  bar.rotation.z = Math.PI/2;
  bar.position.set(0, 17.8, -3.84);
  add('Rear edge', new THREE.TorusGeometry(27.19, .045, 6, 112), seam).position.z = -4.495;

  const decal = add('Sugar at wordmark and curved signature', new THREE.CircleGeometry(26.9,112), new THREE.MeshBasicMaterial({
    map:branding, color:0x18202a, transparent:true, depthWrite:false, toneMapped:false,
    polygonOffset:true, polygonOffsetFactor:-1
  }));
  decal.rotation.y = Math.PI;
  decal.position.z = -4.515;
  decal.renderOrder = 1;
  add('Round screen', new THREE.CircleGeometry(27.15,128), new THREE.MeshPhysicalMaterial({
    color:0x0c0e11, roughness:.30, metalness:.04, clearcoat:.5, clearcoatRoughness:.28, envMapIntensity:.23
  })).position.z = 4.51;
  add('Polished front lip', new THREE.TorusGeometry(27.3,.15,10,112), polish).position.z = 4.42;

  function sideInsert(degrees, width, height, surface) {
    const angle = degrees * Math.PI/180;
    const normal = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
    const tangent = new THREE.Vector3(-Math.sin(angle), Math.cos(angle), 0);
    const group = new THREE.Group();
    group.position.copy(normal).multiplyScalar(28.98);
    group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tangent, new THREE.Vector3(0,0,1), normal));
    device.add(group);
    add('Side detail / boundary', new THREE.ShapeGeometry(roundedRect(width,height,height/2),12), seam, group);
    add('Side detail / insert', new THREE.ShapeGeometry(roundedRect(width-.19,height-.19,(height-.19)/2),12), surface, group).position.z = .012;
  }
  sideInsert(168,5.4,1.8,metal);
  sideInsert(188,5.4,1.8,metal);
  sideInsert(23,5.2,2.25,polish);
  sideInsert(208,3.9,1.15,dark);
  return device;
}

export async function createTwistAssembly({
  finish, signal, finishes = globalThis.SugarOffer?.twist?.variants, brandingTexture
} = {}) {
  if (!finishes?.length) throw new Error('Twist finish catalogue unavailable');
  const response = await fetch(CAD, {signal});
  if (!response.ok) throw new Error('Twist sculpture unavailable');
  const [bytes, branding] = await Promise.all([
    response.arrayBuffer(), brandingTexture || new THREE.TextureLoader().loadAsync(BRAND)
  ]);
  if (signal?.aborted) {
    if (!brandingTexture) branding.dispose();
    signal.throwIfAborted();
  }
  branding.colorSpace = THREE.SRGBColorSpace;
  branding.anisotropy = 4;
  const base = new THREE.MeshStandardMaterial({roughness:.80, metalness:0});
  const marks = new THREE.MeshStandardMaterial({roughness:.77, metalness:0});
  const shell = moldedSleeve(bytes, base, marks);
  const device = silverButton(branding);
  const group = new THREE.Group();
  group.name = 'Button + Twist';
  group.add(shell, device);
  // Front of the screen aligns with the original CAD's calibrated glass plane.
  const scale = .2644 / 29;
  device.scale.setScalar(scale);
  const x = -.00238364, y = -.00583760, z = .04524 - 4.51 * scale;
  function setSeparation(value) {
    const t = THREE.MathUtils.clamp(value, 0, 1);
    const slide = THREE.MathUtils.smoothstep(t,.32,1);
    const lift = THREE.MathUtils.smoothstep(t,0,.70);
    shell.position.x = -.20 * slide;
    device.position.set(x + .48 * slide, y + .10 * slide, z + .25 * lift);
    device.rotation.set(-.20 * slide,-.38 * slide,.12 * slide);
    group.updateMatrixWorld(true);
  }
  function setFinish(name) {
    const variant = finishes.find(f => f.name === name) || finishes[0];
    base.color.set(variant.color);
    marks.color.set(variant.accent);
    group.userData.finish = variant.name;
    // The fallback renderer keys surface caches by material version.
    base.needsUpdate = true;
    marks.needsUpdate = true;
    return variant.name;
  }
  function dispose() {
    const materials = new Set();
    group.traverse(part => {
      if (!part.isMesh) return;
      part.geometry.dispose();
      materials.add(part.material);
    });
    for (const material of materials) material.dispose();
    if (!brandingTexture) branding.dispose();
  }
  setFinish(finish);
  setSeparation(0);
  return {group, shell, device, setFinish, setSeparation, dispose};
}
