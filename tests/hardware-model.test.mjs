import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createButtonModel, applyButtonFinish, HARDWARE_FINISHES } from '../src/hardware-viewer.js';

test('hardware is a complete rotatable scene with branding attached to the rear', async () => {
  const branding = new THREE.Texture(), screen = new THREE.Texture();
  const model = await createButtonModel({ branding, screen });
  const back = model.getObjectByName('Sugar at wordmark and curved signature');
  const front = model.getObjectByName('Round screen');
  assert.equal(back.material.map, branding);
  assert.equal(front.material.map, screen);
  assert.equal(back.parent, model);
  assert.equal(front.parent, model);
  const before = back.getWorldPosition(new THREE.Vector3());
  model.rotation.y = Math.PI;
  const after = back.getWorldPosition(new THREE.Vector3());
  assert.ok(before.z < -4.5 && after.z > 4.5, 'logo must rotate to the opposite side with the hardware');
  model.rotation.y = 0; model.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
  assert.ok(size.x > 57.9 && size.x < 58.2);
  assert.ok(size.y > 57.9 && size.y < 58.2);
  assert.ok(size.z > 8.9 && size.z < 9.2, 'no separate protruding base');
  const hook = model.getObjectByName('Inset cord bar');
  const hookBounds = new THREE.Box3().setFromObject(hook);
  assert.ok(hookBounds.min.z >= -4.5, 'fastening bar stays inside the rear surface');
  let triangles = 0;
  model.traverse(object => {
    if (!object.isMesh) return;
    const positions = object.geometry.attributes.position;
    assert.ok([...positions.array].every(Number.isFinite));
    triangles += (object.geometry.index?.count || positions.count) / 3;
  });
  assert.ok(triangles > 5000, 'must be real mesh geometry, not a rotating flat photo');
});


test('all four finishes recolour the same geometry and keep a blank black screen', async () => {
  const branding = new THREE.Texture();
  const model = await createButtonModel({ branding, finish: 'Lilac + Grape' });
  const rear = model.getObjectByName('Flat rear plate with recessed fastening');
  const back = model.getObjectByName('Sugar at wordmark and curved signature');
  const front = model.getObjectByName('Round screen');
  const geometries = [], maps = [];
  model.traverse(child => { if (child.isMesh) { geometries.push(child.geometry); maps.push(child.material.map); } });
  assert.deepEqual([...front.material.map.image.data], [0, 0, 0, 255]);
  model.rotation.set(.2, -.8, .1);
  const orientation = model.quaternion.clone();
  const colours = new Set();
  for (const [name, finish] of Object.entries(HARDWARE_FINISHES)) {
    const previousVersion = rear.material.version;
    assert.equal(applyButtonFinish(model, name), name);
    assert.equal(model.userData.finish, name);
    assert.equal(rear.material.color.getHexString(), finish.body.slice(1));
    assert.equal(back.material.color.getHexString(), finish.accent.slice(1));
    assert.ok(rear.material.version > previousVersion, 'invalidate software-renderer material cache');
    assert.ok(model.quaternion.equals(orientation), 'finish changes must preserve orbit orientation');
    assert.equal(back.material.map, branding);
    assert.deepEqual([...front.material.map.image.data], [0, 0, 0, 255]);
    const currentGeometry = [], currentMaps = [];
    model.traverse(child => { if (child.isMesh) { currentGeometry.push(child.geometry); currentMaps.push(child.material.map); } });
    assert.deepEqual(currentGeometry, geometries, 'do not rebuild meshes when a swatch changes');
    assert.deepEqual(currentMaps, maps, 'do not reload textures when a swatch changes');
    colours.add(rear.material.color.getHexString());
  }
  assert.equal(colours.size, 4);
  assert.equal(applyButtonFinish(model, 'Unknown finish'), 'Moon Silver');
});
