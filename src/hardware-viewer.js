import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoftwareRenderer } from './hardware-software-renderer.js';

// Website presentation geometry follows the approved Moon Silver reference.
// See docs/hardware-viewer.md for the distinction from the original source STL.
const TAU = Math.PI * 2;
const ASSET = '/assets/hardware/';

export const HARDWARE_FINISHES = Object.freeze({
  'Moon Silver': Object.freeze({ body: '#bbc0c4', accent: '#18202a', metalness: .92, roughness: .32 }),
  'Butter + Cherry': Object.freeze({ body: '#f3dc9e', accent: '#a32536', metalness: .72, roughness: .3 }),
  'Ice + Cocoa': Object.freeze({ body: '#a3c8da', accent: '#57382f', metalness: .72, roughness: .3 }),
  'Lilac + Grape': Object.freeze({ body: '#c6abd5', accent: '#50325f', metalness: .72, roughness: .3 })
});
const finishName = name => Object.hasOwn(HARDWARE_FINISHES, name) ? name : 'Moon Silver';

// Recolour existing materials, so a finish change keeps the same mesh, camera,
// orbit, branding map and GPU resources. No texture-loading race is possible.
export function applyButtonFinish(unit, name) {
  const selected = finishName(name), finish = HARDWARE_FINISHES[selected];
  const body = new THREE.Color(finish.body), white = new THREE.Color('#ffffff');
  const materials = new Set();
  unit.traverse(child => {
    for (const material of (Array.isArray(child.material) ? child.material : [child.material])) {
      if (!material || materials.has(material)) continue;
      materials.add(material);
      switch (material.userData.hardwareRole) {
        case 'body': material.color.copy(body); material.metalness = finish.metalness; material.roughness = finish.roughness; break;
        case 'polish': material.color.copy(body).lerp(white, .23); break;
        case 'seam': material.color.copy(body).multiplyScalar(.18); break;
        case 'branding': material.color.set(finish.accent); break;
        default: continue;
      }
      // The software renderer also keys its scene cache on material.version.
      material.needsUpdate = true;
    }
  });
  unit.name = `The Button / ${selected}`;
  unit.userData.finish = selected;
  return selected;
}

function roundedPath(w, h, radius, cx = 0, cy = 0, Path = THREE.Shape) {
  const p = new Path(), x = cx - w / 2, y = cy - h / 2, r = radius;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); p.closePath();
  return p;
}

function silverTexture() {
  const size = 256, bytes = new Uint8Array(size * size * 4);
  let seed = 42;
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const value = 214 + Math.floor((seed / 4294967296) * 35);
    bytes.set([value, value, value, 255], i * 4);
  }
  const texture = new THREE.DataTexture(bytes, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 7); texture.needsUpdate = true;
  return texture;
}

async function brandingTexture() {
  await document.fonts.load('400 32px "Sugar Rounded Text"').catch(() => {});
  const logo = new Image();
  logo.src = ASSET + 'sugarat-stacked.svg';
  await logo.decode();
  const size = 3072, canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  // Vector logo is sampled at high resolution and mapped to the back face.
  const width = size * .51, height = width * 305 / 506;
  ctx.drawImage(logo, (size - width) / 2, size * .34, width, height);
  // Use a white alpha mask: the material supplies each finish's ink colour.
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffffff';
  ctx.font = '400 85px "Sugar Rounded Text", Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const text = 'Design, Craft, Code · SugarAt.ai';
  const radius = size * .428;
  const widths = [...text].map(letter => ctx.measureText(letter).width);
  const total = widths.reduce((a, b) => a + b, 0);
  let cursor = -total / 2;
  [...text].forEach((letter, i) => {
    const angle = (cursor + widths[i] / 2) / radius;
    ctx.save();
    ctx.translate(size / 2 + Math.sin(angle) * radius, size / 2 + Math.cos(angle) * radius);
    ctx.rotate(-angle); ctx.fillText(letter, 0, 0); ctx.restore();
    cursor += widths[i];
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function screenTexture() {
  // Blank black glass in every finish; screen art belongs in the separate Studio.
  const texture = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  texture.colorSpace = THREE.SRGBColorSpace; texture.needsUpdate = true;
  return texture;
}

export async function createButtonModel({ branding, screen, finish = 'Moon Silver' } = {}) {
  const unit = new THREE.Group(); unit.name = 'The Button / Moon Silver';
  const grain = silverTexture();
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xc7cbd0, metalness: .92, roughness: .32, clearcoat: .18, clearcoatRoughness: .3, bumpMap: grain, bumpScale: .009 });
  const polish = new THREE.MeshStandardMaterial({ color: 0xd7dce1, metalness: 1, roughness: .19 });
  const seam = new THREE.MeshStandardMaterial({ color: 0x444c55, metalness: .8, roughness: .45 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x151c23, metalness: .5, roughness: .42 });
  metal.userData.hardwareRole = 'body';
  polish.userData.hardwareRole = 'polish';
  seam.userData.hardwareRole = 'seam';
  // Lathed rim: flat front and rear, gently radiused edge, 58 by 9 reference envelope.
  const profile = [
    [27.15,-4.5],[27.55,-4.45],[28,-4.18],[28.45,-3.65],[28.78,-2.9],
    [28.95,-1.7],[29,0],[28.95,1.7],[28.78,2.9],[28.45,3.65],[28,4.18],[27.55,4.45],[27.15,4.5]
  ].map(([r,z]) => new THREE.Vector2(r,z));
  const rimGeometry = new THREE.LatheGeometry(profile, 256);
  rimGeometry.rotateX(Math.PI / 2);
  const shell = new THREE.Mesh(rimGeometry, metal); shell.name = 'Radiused silver enclosure'; unit.add(shell);

  const rearShape = new THREE.Shape(); rearShape.absarc(0, 0, 27.18, 0, TAU, false);
  rearShape.holes.push(roundedPath(11.6, 3.8, .6, 0, 17.8, THREE.Path));
  rearShape.holes.push(roundedPath(1.8, 3.7, .85, -11.1, 17.8, THREE.Path));
  rearShape.holes.push(roundedPath(6.4, 2.25, 1.05, 0, 24, THREE.Path));
  const rearGeometry = new THREE.ExtrudeGeometry(rearShape, { depth: .65, bevelEnabled: false, curveSegments: 48 });
  const rear = new THREE.Mesh(rearGeometry, metal);
  rear.rotation.y = Math.PI; rear.position.z = -3.85; rear.name = 'Flat rear plate with recessed fastening'; unit.add(rear);
  // Recess floor and crossbar remain inside the rear envelope.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(27.1, 256), seam);
  floor.rotation.y = Math.PI; floor.position.z = -3.78; floor.renderOrder = -2; unit.add(floor);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.63, .63, 10.45, 48), polish);
  bar.rotation.z = Math.PI / 2; bar.position.set(0, 17.8, -3.84); bar.name = 'Inset cord bar'; unit.add(bar);
  const rearEdge = new THREE.Mesh(new THREE.TorusGeometry(27.19, .045, 8, 256), seam);
  rearEdge.position.z = -4.495; unit.add(rearEdge);

  const decal = new THREE.Mesh(new THREE.CircleGeometry(26.9, 256), new THREE.MeshBasicMaterial({ map: branding || await brandingTexture(), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1 }));
  decal.material.userData.hardwareRole = 'branding';
  decal.rotation.y = Math.PI; decal.position.z = -4.51; decal.renderOrder = 1; decal.name = 'Sugar at wordmark and curved signature'; unit.add(decal);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(27.15, 256), new THREE.MeshPhysicalMaterial({ map: screen || screenTexture(), color: 0xffffff, metalness: .05, roughness: .23, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: .26 }));
  glass.position.z = 4.51; glass.renderOrder = 1; glass.name = 'Round screen'; unit.add(glass);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(27.3, .15, 16, 256), polish);
  lip.position.z = 4.42; unit.add(lip);

  // Side inserts sit flush against the curved rim rather than on a raised housing.
  function sideInsert(degrees, width, height, insertMaterial, inset = true) {
    const a = degrees * Math.PI / 180;
    const normal = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
    const tangent = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0);
    const group = new THREE.Group(); group.position.copy(normal.clone().multiplyScalar(28.98));
    group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tangent, new THREE.Vector3(0,0,1), normal));
    const outline = new THREE.Mesh(new THREE.ShapeGeometry(roundedPath(width, height, height / 2), 24), seam); group.add(outline);
    if (inset) {
      const face = new THREE.Mesh(new THREE.ShapeGeometry(roundedPath(width - .19, height - .19, (height - .19) / 2), 24), insertMaterial);
      face.position.z = .012; group.add(face);
    }
    unit.add(group);
  }
  sideInsert(168, 5.4, 1.8, metal);
  sideInsert(188, 5.4, 1.8, metal);
  sideInsert(23, 5.2, 2.25, polish);
  sideInsert(208, 3.9, 1.15, dark);
  applyButtonFinish(unit, finish);
  return unit;
}

const VIEWS = {
  back: new THREE.Vector3(-30, 15, -115),
  front: new THREE.Vector3(17, 8, 118),
  side: new THREE.Vector3(-119, 4, -9)
};

function disposeModel(object) {
    const materials = new Set(), geometries = new Set(), textures = new Set();
  object?.traverse(child => {
    if (child.geometry) geometries.add(child.geometry);
    const list = Array.isArray(child.material) ? child.material : [child.material];
    list.filter(Boolean).forEach(material => {
      materials.add(material);
      Object.values(material).forEach(value => { if (value?.isTexture) textures.add(value); });
    });
  });
  textures.forEach(texture => texture.dispose());
  materials.forEach(material => material.dispose()); geometries.forEach(geometry => geometry.dispose());
}

export async function mountHardwareViewer(host, options = {}) {
  let destroyed = false, frame = 0, active = true, targetPosition = null, dirty = true;
  let renderer, unit, environment;
  let selectedFinish = finishName(options.finish || host.dataset.hardwareFinish);
  const canvasHost = host.querySelector('[data-hardware-canvas]');
  const status = host.querySelector('[data-hardware-status]');
  const buttons = [...host.querySelectorAll('[data-hardware-view]')];
  const controller = new AbortController();
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: Boolean(options.exportable) });
  } catch {
    try { renderer = new SoftwareRenderer({ alpha: true, preserveDrawingBuffer: Boolean(options.exportable) }); }
    catch {
      host.dataset.viewerState = 'fallback';
      if (status) status.textContent = 'Interactive view is unavailable on this device.';
      return { dispose() {} };
    }
  }
  host.dataset.renderer = renderer.isSoftwareRenderer ? 'canvas' : 'webgl';
  renderer.setPixelRatio(renderer.isSoftwareRenderer ? 2 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0; canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `Interactive ${selectedFinish} Button. Drag to rotate, or use arrow keys.`);
  canvasHost.append(canvas);
  const scene = new THREE.Scene();
  if (!renderer.isSoftwareRenderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    environment = pmrem.fromScene(room, .035);
    scene.environment = environment.texture;
    room.dispose(); pmrem.dispose();
  }
  scene.add(new THREE.HemisphereLight(0xf1f6ff, 0x61748a, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 3.8); key.position.set(-65, 80, -70); scene.add(key);
  const fill = new THREE.DirectionalLight(0xc7deff, 2); fill.position.set(65, 20, 75); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 2.5); rim.position.set(30, -30, -45); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 500);
  camera.position.copy(VIEWS.back);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false; controls.enableZoom = false;
  controls.enableDamping = !renderer.isSoftwareRenderer; controls.dampingFactor = .12; controls.rotateSpeed = .65;
  controls.minPolarAngle = .15; controls.maxPolarAngle = Math.PI - .15;
  controls.touches.ONE = THREE.TOUCH.ROTATE;
  controls.update();
  controls.addEventListener('change', () => { dirty = true; });
  function tick() {
    if (destroyed || !active) return;
    if (targetPosition) {
      const from = new THREE.Spherical().setFromVector3(camera.position);
      const to = new THREE.Spherical().setFromVector3(targetPosition);
      const delta = THREE.MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, TAU) - Math.PI;
      from.theta += delta * .14; from.phi += (to.phi - from.phi) * .14;
      from.radius += (to.radius - from.radius) * .14;
      camera.position.setFromSpherical(from); dirty = true;
      if (camera.position.distanceTo(targetPosition) < .02) { camera.position.copy(targetPosition); targetPosition = null; }
    }
    const changed = controls.update();
    if (renderer.isSoftwareRenderer || changed || dirty) { renderer.render(scene, camera); dirty = false; }
    frame = requestAnimationFrame(tick);
  }
  function resize() {
    const w = canvasHost.clientWidth, h = canvasHost.clientHeight;
    if (!w || !h || destroyed) return;
    camera.aspect = w / h;
    // Fit the whole circular silhouette including its edge at narrow viewports.
    camera.fov = Math.max(36, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(18)) / camera.aspect)));
    camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
    renderer.render(scene, camera);
  }
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(canvasHost);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting && !document.hidden;
    cancelAnimationFrame(frame); if (active) tick();
  }); visibilityObserver.observe(host);
  document.addEventListener('visibilitychange', () => {
    active = !document.hidden && host.getBoundingClientRect().bottom > 0;
    cancelAnimationFrame(frame); if (active) tick();
  }, { signal: controller.signal });
  function select(name, immediate = false) {
    if (!VIEWS[name]) return;
    controls.enableDamping = false; controls.update(); controls.enableDamping = !renderer.isSoftwareRenderer;
    if (immediate || renderer.isSoftwareRenderer || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(VIEWS[name]); targetPosition = null; controls.update(); renderer.render(scene, camera); }
    else targetPosition = VIEWS[name].clone();
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.hardwareView === name)));
    host.dataset.view = name;
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.hardwareView), { signal: controller.signal }));
  controls.addEventListener('start', () => {
    targetPosition = null; host.dataset.view = 'free';
    buttons.forEach(button => button.setAttribute('aria-pressed', 'false'));
  });
  canvas.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') { select('back'); return; }
    targetPosition = null;
    const spherical = new THREE.Spherical().setFromVector3(camera.position);
    if (event.key === 'ArrowLeft') spherical.theta -= .12;
    if (event.key === 'ArrowRight') spherical.theta += .12;
    if (event.key === 'ArrowUp') spherical.phi = Math.max(.15, spherical.phi - .12);
    if (event.key === 'ArrowDown') spherical.phi = Math.min(Math.PI - .15, spherical.phi + .12);
    camera.position.setFromSpherical(spherical); controls.update();
    host.dataset.view = 'free'; buttons.forEach(button => button.setAttribute('aria-pressed', 'false'));
  }, { signal: controller.signal });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault(); active = false; cancelAnimationFrame(frame);
    host.dataset.viewerState = 'fallback';
    if (status) status.textContent = 'The 3D view was paused. Reload to try again.';
  }, { signal: controller.signal });
  function dispose() {
    if (destroyed) return; destroyed = true;
    cancelAnimationFrame(frame); controller.abort();
    resizeObserver.disconnect(); visibilityObserver.disconnect(); controls.dispose();
    disposeModel(unit); environment?.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
  }
  function setFinish(name) {
    if (destroyed) return;
    selectedFinish = finishName(name);
    host.dataset.hardwareFinish = selectedFinish;
    canvas.setAttribute('aria-label', `Interactive ${selectedFinish} Button. Drag to rotate, or use arrow keys.`);
    if (unit) {
      applyButtonFinish(unit, selectedFinish);
      dirty = true;
      if (active) renderer.render(scene, camera);
    }
    return selectedFinish;
  }
  host.addEventListener('hardware:finish', event => setFinish(event.detail?.finish), { signal: controller.signal });
  // Make route cleanup available before asynchronous texture preparation completes.
  host.addEventListener('hardware:dispose', dispose, { once: true });
  try {
    unit = await createButtonModel({ finish: selectedFinish });
    if (destroyed || !host.isConnected) { disposeModel(unit); dispose(); return { dispose }; }
    // The requested finish may have changed while the branding texture loaded.
    applyButtonFinish(unit, selectedFinish);
    host.dataset.hardwareFinish = selectedFinish;
    scene.add(unit);
    resize(); select('back', true);
    host.dataset.viewerState = 'ready';
    if (status) status.textContent = 'Drag to rotate';
    tick();
  } catch (error) {
    dispose(); host.dataset.viewerState = 'fallback';
    if (status) status.textContent = 'Interactive view is unavailable. Please try reloading.';
    console.warn('Hardware viewer could not initialize.', error);
  }
  return {
    dispose,
    setFinish,
    setView: (name) => select(name, true),
    // Only used by the local asset-rendering tool, never exposed in the storefront UI.
    exportPNG(size = 1600) {
      const width = canvasHost.clientWidth, height = canvasHost.clientHeight;
      const oldRatio = renderer.getPixelRatio(), oldAspect = camera.aspect, oldFov = camera.fov;
      renderer.setPixelRatio(1); renderer.setSize(size, size, false); camera.aspect = 1; camera.fov = 36; camera.updateProjectionMatrix();
      renderer.render(scene, camera); const data = canvas.toDataURL('image/png');
      renderer.setPixelRatio(oldRatio); renderer.setSize(width, height, false); camera.aspect = oldAspect; camera.fov = oldFov; camera.updateProjectionMatrix();
      renderer.render(scene, camera); return data;
    }
  };
}
