// A small grid of occupied bounds covers every original vertex, including the side controls.
// Only the corners of those cells need projecting while the two parts move.
function framingCells(part, THREE) {
  const inverse = part.matrixWorld.clone().invert();
  const bounds = new THREE.Box3().setFromObject(part, true).applyMatrix4(inverse);
  const spans = bounds.getSize(new THREE.Vector3());
  const cells = new Array(64);
  const vertex = new THREE.Vector3();
  part.traverse(mesh => {
    if (!mesh.isMesh) return;
    const local = new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld);
    const position = mesh.geometry.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      vertex.fromBufferAttribute(position, i).applyMatrix4(local);
      const col = Math.min(7, Math.max(0, Math.floor(8 * (vertex.x - bounds.min.x) / spans.x)));
      const row = Math.min(7, Math.max(0, Math.floor(8 * (vertex.y - bounds.min.y) / spans.y)));
      const slot = 8 * row + col;
      cells[slot] ??= new THREE.Box3();
      cells[slot].expandByPoint(vertex);
    }
  });
  const corners = [];
  for (const box of cells) {
    if (!box) continue;
    for (const x of [box.min.x,box.max.x])
      for (const y of [box.min.y,box.max.y])
        for (const z of [box.min.z,box.max.z]) corners.push(new THREE.Vector3(x, y, z));
  }
  return {part,corners};
}

// Orbit the same assembly in both renderers; moving it into the inspector keeps its pose.
export function mountTwistViewer(section) {
  const host = section.querySelector('[data-set-picture]');
  const slot = host.parentElement;
  const dialog = section.querySelector('[data-twist-dialog]');
  const surface = host.querySelector('[data-twist-surface]');
  const action = name => host.querySelector('[data-twist-action="' + name + '"]');
  const expand = action('expand'), separate = action('separate'), photo = action('photo');
  const lifetime = new AbortController();
  const {signal} = lifetime;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let canvas = surface.querySelector('canvas');
  let assembly, scene, camera, pivot, engine, frameParts, sample, envelope;
  let finish = host.dataset.finish;
  let yaw = 0, pitch = 0, separation = 0;
  let targetYaw = 0, targetPitch = 0, targetSeparation = 0;
  let frame = 0, lastTime = 0, width = 1, height = 1;
  let drag = null, expanded = false, modelView = false, pending = false;
  let intersectionVisible = true;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function updateControls() {
    const split = targetSeparation === 1;
    host.dataset.expanded = String(expanded);
    host.dataset.separated = String(split);
    host.dataset.view = modelView ? 'model' : 'photo';
    surface.hidden = !modelView;
    expand.hidden = typeof dialog.showModal !== 'function';
    separate.hidden = !modelView;
    photo.hidden = !engine;
    expand.setAttribute('aria-expanded', String(expanded));
    separate.setAttribute('aria-pressed', String(split));
    photo.setAttribute('aria-pressed', String(!modelView));
    for (const [button, name] of [[expand,expanded ? 'Close enlarged view' : 'Enlarge view'], [separate,split ? 'Fit shell to Button' : 'Separate Button and shell'], [photo,modelView ? 'View photograph' : 'View 3D model']]) {
      button.setAttribute('aria-label', name);
      button.title = name;
    }
    canvas.setAttribute('aria-label', 'Twist Studio Shell in ' + finish + '. Drag or use the arrow keys to rotate.');
  }

  function requestDraw() {
    if (frame || signal.aborted || !modelView || !engine || document.hidden || (!intersectionVisible && !expanded)) return;
    frame = requestAnimationFrame(draw);
  }

  function draw(now) {
    frame = 0;
    if (signal.aborted || !modelView || !engine) return;
    const dt = lastTime ? clamp((now - lastTime) / 1000, .005, .12) : .036;
    lastTime = now;
    const ease = media.matches ? 1 : 1 - Math.exp(-dt * (drag ? 22 : 10));
    const step = (value, target) => Math.abs(target - value) < .001 ? target : value + (target - value) * ease;
    yaw = step(yaw, targetYaw);
    pitch = step(pitch, targetPitch);
    separation = step(separation, targetSeparation);
    assembly.setSeparation(separation);
    // The molded eyelet already lies directly above the glass in native CAD coordinates.
    pivot.rotation.set(pitch, yaw, 0, 'YXZ');
    const aspect = width / height;
    pivot.updateMatrixWorld(true);
    envelope.makeEmpty();
    for (const {part,corners} of frameParts) {
      for (const corner of corners) envelope.expandByPoint(sample.copy(corner).applyMatrix4(part.matrixWorld));
    }
    // Frame the wider of the intended close-up and the occupied bounds of both moving pieces.
    const wide = envelope.max.x - envelope.min.x;
    const high = envelope.max.y - envelope.min.y;
    const tall = Math.max(expanded ? .85 : .935, (.90 + .39 * separation) / aspect,
      high * 1.1, wide * 1.1 / aspect);
    const halfHeight = tall / 2, halfWidth = halfHeight * aspect;
    // Keep the normal pose anchored; pan only as far as required to clear the edges.
    const cx = clamp(0, envelope.max.x - halfWidth / 1.1, envelope.min.x + halfWidth / 1.1);
    const cy = clamp(0, envelope.max.y - halfHeight / 1.1, envelope.min.y + halfHeight / 1.1);
    camera.top = cy + halfHeight;
    camera.bottom = cy - halfHeight;
    camera.right = cx + halfWidth;
    camera.left = cx - halfWidth;
    camera.updateProjectionMatrix();
    canvas.dataset.yaw = yaw.toFixed(3);
    canvas.dataset.pitch = pitch.toFixed(3);
    canvas.dataset.separation = separation.toFixed(3);
    engine.render();
    if (yaw !== targetYaw || pitch !== targetPitch || separation !== targetSeparation) requestDraw();
    else lastTime = 0;
  }

  function size() {
    const rect = surface.hidden ? host.getBoundingClientRect() : surface.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    width = rect.width;
    height = rect.height;
    engine?.setSize(width, height, Math.min(window.devicePixelRatio || 1, 2));
    requestDraw();
  }

  function restoreSlot() {
    if (!expanded) return;
    expanded = false;
    slot.append(host);
    updateControls();
    size();
    if (host.isConnected) expand.focus({preventScroll:true});
  }

  function setFinish(name) {
    finish = name;
    assembly?.setFinish(name);
    updateControls();
    requestDraw();
  }

  host.addEventListener('click', event => {
    const key = event.target.closest('[data-twist-action]')?.dataset.twistAction;
    if (key === 'expand') {
      if (expanded) dialog.close();
      else {
        try { dialog.showModal(); } catch { return; }
        expanded = true;
        dialog.append(host);
        updateControls();
        size();
        expand.focus({preventScroll:true});
      }
    } else if (key === 'separate' && modelView) {
      targetSeparation = 1 - targetSeparation;
      updateControls();
      requestDraw();
    } else if (key === 'photo' && engine) {
      modelView = !modelView;
      updateControls();
      size();
    }
  }, {signal});
  dialog.addEventListener('close', restoreSlot, {signal});

  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !modelView) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, yaw:targetYaw, pitch:targetPitch, distance:0};
    try { surface.setPointerCapture(event.pointerId); } catch { /* Synthetic or already released. */ }
  }, {signal});
  surface.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    drag.distance = Math.max(drag.distance, Math.hypot(dx, dy));
    if (drag.distance < 4) return;
    targetYaw = drag.yaw + dx * 5.5 / Math.max(240, Math.min(width, 770));
    targetPitch = clamp(drag.pitch + dy * 3.5 / Math.max(240, Math.min(height, 750)), -1.45, 1.45);
    requestDraw();
  }, {signal});
  function endGesture(event) {
    if (!drag || drag.id !== event.pointerId) return;
    if (event.type === 'pointerup' && drag.distance < 4) targetYaw += Math.PI / 8;
    drag = null;
    requestDraw();
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) surface.addEventListener(type, endGesture, {signal});

  surface.addEventListener('keydown', event => {
    if (!modelView) return;
    switch (event.key) {
      case 'ArrowRight': targetYaw += Math.PI / 9; break;
      case 'ArrowLeft': targetYaw -= Math.PI / 9; break;
      case 'ArrowUp': targetPitch = clamp(targetPitch - Math.PI / 12, -1.45, 1.45); break;
      case 'ArrowDown': targetPitch = clamp(targetPitch + Math.PI / 12, -1.45, 1.45); break;
      case 'Home': targetYaw = 0; targetPitch = 0; break;
      case ' ': case 'Enter': targetSeparation = 1 - targetSeparation; updateControls(); break;
      default: return;
    }
    event.preventDefault();
    requestDraw();
  }, {signal});

  const resize = new ResizeObserver(size);
  resize.observe(host);
  const visibility = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => {
    intersectionVisible = entry.isIntersecting;
    if (intersectionVisible) requestDraw();
  }) : null;
  visibility?.observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestDraw(); }, {signal});

  function dispose() {
    if (signal.aborted) return;
    lifetime.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    visibility?.disconnect();
    if (dialog.open) dialog.close();
    engine?.dispose();
    assembly?.dispose();
  }
  window.addEventListener('bineu:route', () => { if (!section.isConnected) dispose(); }, {signal});
  let THREE;

  async function useCanvas() {
    if (pending || signal.aborted) return;
    pending = true;
    try {
      const {createTwistCpu} = await import('/assets/storefront/shop-twist-cpu.69654fa069f21792.js');
      if (signal.aborted) return;
      engine?.dispose();
      engine = null;
      // A canvas with a lost/claimed GL context cannot switch context types.
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
      engine = createTwistCpu(canvas, scene, camera);
      host.dataset.renderer = 'canvas';
      modelView = true;
      updateControls();
      size();
    } catch {
      modelView = false;
      host.dataset.renderer = 'poster';
      updateControls();
    } finally { pending = false; }
  }

  async function start() {
    const studio = await import('/shop-twist-assembly.js');
    if (signal.aborted) return;
    THREE = studio.THREE;
    const model = await studio.createTwistAssembly({finish, signal});
    if (signal.aborted || !section.isConnected) { model.dispose(); return; }
    assembly = model;
    assembly.setFinish(finish);
    scene = new THREE.Scene();
    pivot = new THREE.Group();
    pivot.add(assembly.group);
    scene.add(pivot);
    pivot.updateMatrixWorld(true);
    frameParts = [assembly.shell, assembly.device].map(part => framingCells(part, THREE));
    sample = new THREE.Vector3();
    envelope = new THREE.Box3();
    camera = new THREE.OrthographicCamera(-1,1,1,-1,.01,12);
    camera.position.set(0,0,3.5);
    camera.lookAt(0,0,0);
    // A neutral overhead bank and a low bounce card lift the underside of the silicone.
    scene.add(new THREE.HemisphereLight(0xfffcf8,0xf3eae3,1.52));
    const key = new THREE.DirectionalLight(0xfffaf3,1.48);
    key.position.set(-3.6,5.6,4.5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xfff9f2,1.02);
    fill.position.set(2.4,-3.3,2.2);
    scene.add(fill);
    const edge = new THREE.DirectionalLight(0xf1f5ff,.64);
    edge.position.set(3,1,1);
    scene.add(edge);
    let renderer, environment;
    try {
      const opts = {alpha:true, antialias:true, depth:true, stencil:false, powerPreference:'low-power', premultipliedAlpha:true};
      const context = canvas.getContext('webgl2',opts);
      if (!context) { await useCanvas(); return; }
      renderer = new THREE.WebGLRenderer({...opts,canvas,context});
      renderer.setClearColor(0,0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      const room = new studio.RoomEnvironment();
      const pmrem = new THREE.PMREMGenerator(renderer);
      try { environment = pmrem.fromScene(room,.025,.1,10); }
      finally { room.dispose(); pmrem.dispose(); }
      scene.environment = environment.texture;
      scene.environmentIntensity = .65;
      engine = {
        setSize(w,h,dpr) { renderer.setPixelRatio(dpr); renderer.setSize(w,h,false); },
        render() { renderer.render(scene,camera); },
        dispose() {
          environment?.dispose();
          renderer.dispose();
          if (!context.isContextLost()) renderer.forceContextLoss();
        }
      };
      modelView = true;
      host.dataset.renderer = 'webgl';
      updateControls();
      size();
      // Validate and present the properly framed hanging pose on the very first draw.
      cancelAnimationFrame(frame);
      draw(performance.now());
      canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        if (!signal.aborted) { cancelAnimationFrame(frame); frame = 0; void useCanvas(); }
      }, {signal,once:true});
    } catch {
      if (!engine) { environment?.dispose(); renderer?.dispose(); }
      await useCanvas();
    }
  }

  updateControls();
  start().catch(() => {
    if (!signal.aborted) { host.dataset.renderer = 'poster'; modelView = false; updateControls(); }
  });
  return {setFinish,dispose};
}
