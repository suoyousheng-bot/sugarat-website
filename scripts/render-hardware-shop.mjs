import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import * as THREE from 'three';
import { createButtonModel } from '../src/hardware-viewer.js';

// Render the Shop cutout from the exact website geometry, not a second model.
// Usage: node scripts/render-hardware-shop.mjs [output.png] [size] [samples]
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.resolve(process.argv[2] || path.join(root, 'public/assets/hardware/button-shop.png'));
const size = Number(process.argv[3] || 1600);
const samples = Number(process.argv[4] || 192);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'sugarat-hardware-'));
const model = await createButtonModel({ branding: new THREE.Texture(), screen: new THREE.Texture() });
model.updateMatrixWorld(true);
const meshes = [];
model.traverse(object => {
  if (!object.isMesh) return;
  const geometry = object.geometry;
  const material = object.material;
  meshes.push({
    name: object.name || `Part ${meshes.length + 1}`,
    position: Array.from(geometry.attributes.position.array),
    normal: Array.from(geometry.attributes.normal?.array || []),
    uv: Array.from(geometry.attributes.uv?.array || []),
    index: geometry.index ? Array.from(geometry.index.array) : null,
    matrix: object.matrixWorld.toArray(),
    material: {
      color: material.color.toArray(), metalness: material.metalness || 0,
      roughness: material.roughness ?? .5, clearcoat: material.clearcoat || 0,
      clearcoatRoughness: material.clearcoatRoughness || 0,
      bump: !!material.bumpMap,
      texture: object.name.includes('wordmark') ? 'branding' : object.name === 'Round screen' ? 'screen' : null
    }
  });
});
fs.writeFileSync(path.join(work, 'geometry.json'), JSON.stringify(meshes));
function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`${command} exited ${result.status}`);
}
run('python', [path.join(root, 'scripts/render-hardware-shop-branding.py'), root, work]);
run('blender', ['-b', '--threads', '6', '--python', path.join(root, 'scripts/render-hardware-shop.py'), '--', work, output, String(size), String(samples)]);
console.log(`Rendered ${output}\nSource geometry and texture: ${work}`);
