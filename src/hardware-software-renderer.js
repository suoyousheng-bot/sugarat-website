import * as THREE from 'three';

// A real geometry renderer for devices on which WebGL is disabled. It shares
// the Three scene, camera, normals and textures, but rasterises to Canvas 2D.
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const normalise = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const materialsOf = mesh => Array.isArray(mesh.material) ? mesh.material : [mesh.material];

export class SoftwareRenderer {
  constructor({ canvas = document.createElement('canvas'), alpha = true, preserveDrawingBuffer = false } = {}) {
    this.isSoftwareRenderer = true;
    this.domElement = canvas;
    this.context = canvas.getContext('2d', { alpha });
    if (!this.context) throw new Error('Canvas 2D rendering is unavailable.');
    this._frameCanvas = document.createElement('canvas');
    this._frameContext = this._frameCanvas.getContext('2d', { alpha: true });
    this._fullQuality = preserveDrawingBuffer;
    this._pixelRatio = 1;
    this._width = this._height = 1;
    this._clear = new THREE.Color(0);
    this._alpha = alpha ? 0 : 1;
    this._geometry = new WeakMap(); this._textures = new WeakMap();
    this._signature = ''; this._disposed = false; this._settled = false;
    this._projection = new THREE.Matrix4(); this._normal = new THREE.Matrix3();
    this._eye = new THREE.Vector3();
    this.info = { render: { calls: 0, triangles: 0 }, memory: {} };
  }
  getContext() { return this.context; }
  getPixelRatio() { return this._pixelRatio; }
  setPixelRatio(value) {
    this._pixelRatio = Math.max(.1, Number(value) || 1);
    this.setSize(this._width, this._height, false);
  }
  setSize(width, height, updateStyle = true) {
    this._width = Math.max(1, Math.floor(width)); this._height = Math.max(1, Math.floor(height));
    const w = Math.round(this._width * this._pixelRatio), h = Math.round(this._height * this._pixelRatio);
    if (this.domElement.width !== w) this.domElement.width = w;
    if (this.domElement.height !== h) this.domElement.height = h;
    if (updateStyle) {
      this.domElement.style.width = `${this._width}px`; this.domElement.style.height = `${this._height}px`;
    }
    this._signature = '';
  }
  setClearColor(colour, alpha = 1) { this._clear.set(colour); this._alpha = clamp(alpha); this._signature = ''; }

  _source(texture) {
    if (!texture) return null;
    const source = texture.image || texture.source?.data;
    if (!source) return null;
    const old = this._textures.get(texture);
    if (old?.version === texture.version && old.source === source) return old;
    const width = source.naturalWidth || source.videoWidth || source.width;
    const height = source.naturalHeight || source.videoHeight || source.height;
    if (!width || !height || source.complete === false) return null;
    let pixels;
    if (source.data && ArrayBuffer.isView(source.data)) {
      if (source.data.length === width * height * 4) pixels = source.data;
      else {
        const stride = source.data.length / (width * height);
        pixels = new Uint8ClampedArray(width * height * 4);
        for (let i = 0; i < width * height; i++) for (let k = 0; k < 4; k++) pixels[i * 4 + k] = k < stride ? source.data[i * stride + k] : 255;
      }
    } else {
      const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(source, 0, 0); pixels = ctx.getImageData(0, 0, width, height).data;
    }
    const entry = { pixels, width, height, source, version: texture.version };
    this._textures.set(texture, entry); return entry;
  }

  _vertices(geometry) {
    const position = geometry.getAttribute('position');
    const cached = this._geometry.get(geometry);
    if (cached?.version === position.version && cached.count === position.count) return cached.vertices;
    if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
    const normal = geometry.getAttribute('normal'), uv = geometry.getAttribute('uv');
    const vertices = Array.from({ length: position.count }, (_, i) => ({
      p: [position.getX(i), position.getY(i), position.getZ(i)],
      n: [normal.getX(i), normal.getY(i), normal.getZ(i)],
      uv: uv ? [uv.getX(i), uv.getY(i)] : [0, 0]
    }));
    this._geometry.set(geometry, { vertices, count: position.count, version: position.version });
    return vertices;
  }

  _shade(vertex, material, back, lights) {
    if (material.isMeshBasicMaterial) return 1;
    const key = material.id * 2 + Number(back);
    if (vertex.shades.has(key)) return vertex.shades.get(key);
    const n = back ? vertex.n.map(v => -v) : vertex.n;
    const roughness = material.roughness ?? .45;
    const nv = Math.max(0, dot(n, vertex.eye));
    const reflected = [2 * nv * n[0] - vertex.eye[0], 2 * nv * n[1] - vertex.eye[1], 2 * nv * n[2] - vertex.eye[2]];
    let diffuse = .62 + n[1] * .12, highlight = 0;
    for (const light of lights) {
      diffuse += Math.max(0, dot(n, light.direction)) * Math.min(light.intensity, 4) * .045;
      const half = normalise(light.direction[0] + vertex.eye[0], light.direction[1] + vertex.eye[1], light.direction[2] + vertex.eye[2]);
      highlight += Math.pow(Math.max(0, dot(n, half)), 14 + (1 - roughness) * 80) * light.intensity * .08;
    }
    const softbox = Math.exp(-Math.pow((reflected[0] + .36) / .35, 2) - Math.pow((reflected[1] - .55) / .58, 2));
    const edge = Math.pow(1 - nv, 3) * .22;
    const metalness = material.metalness ?? 0;
    const shade = clamp(diffuse + .12 + highlight + softbox * .38 * metalness + edge * metalness, .36, 1.32);
    vertex.shades.set(key, shade); return shade;
  }

  render(scene, camera) {
    if (this._disposed) return;
    scene.updateMatrixWorld(); camera.updateMatrixWorld();
    const meshes = [], lights = [];
    scene.traverseVisible(object => {
      if (object.isMesh && object.geometry?.getAttribute('position')) meshes.push(object);
      if (object.isDirectionalLight) {
        const p = new THREE.Vector3().setFromMatrixPosition(object.matrixWorld);
        const t = new THREE.Vector3().setFromMatrixPosition(object.target.matrixWorld);
        p.sub(t).normalize(); lights.push({ direction: [p.x, p.y, p.z], intensity: object.intensity });
      }
    });
    const signature = [
      ...camera.matrixWorld.elements, ...camera.projectionMatrix.elements,
      ...meshes.flatMap(mesh => [mesh.id, ...mesh.matrixWorld.elements, mesh.geometry.getAttribute('position').version,
        ...materialsOf(mesh).flatMap(m => [m.id, m.version, m.opacity, m.map?.version || 0])]),
      ...lights.flatMap(light => [...light.direction, light.intensity])
    ].join(',');
    const now = performance.now();
    let settled = this._fullQuality;
    if (signature === this._signature) {
      if (this._settled || now - this._lastMotion < 160) return;
      settled = true;
    } else this._lastMotion = now;
    this._signature = signature; this._settled = settled;
    // Keep orbiting responsive, then resolve to high-DPI geometry and texture
    // detail once the camera settles. Export mode always renders at full size.
    const longest = Math.max(this.domElement.width, this.domElement.height);
    const scale = this._fullQuality ? 1 : Math.min(1, (settled ? 1600 : 800) / longest);
    const width = Math.max(1, Math.round(this.domElement.width * scale));
    const height = Math.max(1, Math.round(this.domElement.height * scale));
    if (!this._image || width !== this._rasterWidth || height !== this._rasterHeight) {
      this._rasterWidth = width; this._rasterHeight = height;
      this._image = this._frameContext.createImageData(width, height);
      this._depth = new Float64Array(width * height);
      this._frameCanvas.width = width; this._frameCanvas.height = height;
    }
    const output = this._image.data, depth = this._depth;
    output.fill(0); depth.fill(Infinity);
    if (this._alpha) {
      const c = this._clear.clone().convertLinearToSRGB();
      for (let i = 0; i < output.length; i += 4) {
        output[i] = c.r * 255; output[i + 1] = c.g * 255; output[i + 2] = c.b * 255; output[i + 3] = this._alpha * 255;
      }
    }
    this._projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this._eye.setFromMatrixPosition(camera.matrixWorld);
    const projection = this._projection.elements, eye = this._eye;
    const opaque = [], transparent = [];
    for (const mesh of meshes) {
      const geometry = mesh.geometry, local = this._vertices(geometry);
      const world = mesh.matrixWorld.elements, normals = this._normal.getNormalMatrix(mesh.matrixWorld).elements;
      const states = materialsOf(mesh).map(material => {
        const c = (material.color || new THREE.Color(0xffffff)).clone().convertLinearToSRGB();
        const map = this._source(material.map);
        if (material.map?.matrixAutoUpdate) material.map.updateMatrix();
        return { material, colour: [c.r * 255, c.g * 255, c.b * 255], map };
      });
      const vertices = local.map(vertex => {
        const [x, y, z] = vertex.p;
        const wx = world[0] * x + world[4] * y + world[8] * z + world[12];
        const wy = world[1] * x + world[5] * y + world[9] * z + world[13];
        const wz = world[2] * x + world[6] * y + world[10] * z + world[14];
        const w = projection[3] * wx + projection[7] * wy + projection[11] * wz + projection[15];
        const [nx, ny, nz] = vertex.n;
        return {
          x: (projection[0] * wx + projection[4] * wy + projection[8] * wz + projection[12]) / w * width / 2 + width / 2,
          y: -(projection[1] * wx + projection[5] * wy + projection[9] * wz + projection[13]) / w * height / 2 + height / 2,
          z: (projection[2] * wx + projection[6] * wy + projection[10] * wz + projection[14]) / w,
          w, inverseW: 1 / w,
          n: normalise(normals[0] * nx + normals[3] * ny + normals[6] * nz,
            normals[1] * nx + normals[4] * ny + normals[7] * nz,
            normals[2] * nx + normals[5] * ny + normals[8] * nz),
          eye: normalise(eye.x - wx, eye.y - wy, eye.z - wz), uv: vertex.uv, shades: new Map()
        };
      });
      const index = geometry.index, total = index ? index.count : local.length;
      const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count: total, materialIndex: 0 }];
      for (const group of groups) {
        const state = states[group.materialIndex || 0] || states[0];
        if (!state?.material.visible || state.material.opacity <= 0) continue;
        const start = Math.max(group.start, geometry.drawRange.start);
        const end = Math.min(group.start + group.count, total, geometry.drawRange.start + geometry.drawRange.count);
        for (let i = start; i + 2 < end; i += 3) {
          const a = vertices[index ? index.getX(i) : i], b = vertices[index ? index.getX(i + 1) : i + 1], c = vertices[index ? index.getX(i + 2) : i + 2];
          if (a.w <= 0 || b.w <= 0 || c.w <= 0) continue;
          const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
          const back = area > 0;
          if (Math.abs(area) < .002 || (state.material.side === THREE.FrontSide && back) || (state.material.side === THREE.BackSide && !back)) continue;
          const loX = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x) - .5));
          const hiX = Math.min(width - 1, Math.floor(Math.max(a.x, b.x, c.x) - .5));
          const loY = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y) - .5));
          const hiY = Math.min(height - 1, Math.floor(Math.max(a.y, b.y, c.y) - .5));
          if (loX > hiX || loY > hiY) continue;
          const triangle = { a, b, c, state, area, loX, hiX, loY, hiY,
            shades: [this._shade(a, state.material, back, lights), this._shade(b, state.material, back, lights), this._shade(c, state.material, back, lights)] };
          (state.material.transparent ? transparent : opaque).push(triangle);
        }
      }
    }
    transparent.sort((a, b) => (b.a.z + b.b.z + b.c.z) - (a.a.z + a.b.z + a.c.z));
    for (const triangle of opaque) this._rasterTriangle(triangle, width, output, depth);
    for (const triangle of transparent) this._rasterTriangle(triangle, width, output, depth);
    this._frameContext.putImageData(this._image, 0, 0);
    const ctx = this.context;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, this.domElement.width, this.domElement.height);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this._frameCanvas, 0, 0, this.domElement.width, this.domElement.height);
    this.info.render.calls = opaque.length + transparent.length;
    this.info.render.triangles = opaque.length + transparent.length;
  }

  _rasterTriangle(t, width, output, depth) {
    const { a, b, c, state, area, loX, hiX, loY, hiY, shades } = t;
    const { material, colour, map } = state;
    const inverseArea = 1 / area;
    const db0x = (b.y - c.y) * inverseArea, db0y = (c.x - b.x) * inverseArea;
    const db1x = (c.y - a.y) * inverseArea, db1y = (a.x - c.x) * inverseArea;
    let row0 = ((b.x - (loX + .5)) * (c.y - (loY + .5)) - (b.y - (loY + .5)) * (c.x - (loX + .5))) * inverseArea;
    let row1 = ((c.x - (loX + .5)) * (a.y - (loY + .5)) - (c.y - (loY + .5)) * (a.x - (loX + .5))) * inverseArea;
    const aw = a.inverseW, bw = b.inverseW, cw = c.inverseW;
    let au, av, bu, bv, cu, cv;
    if (map) {
      const m = material.map.matrix.elements;
      const uv = vertex => {
        const [u, v] = vertex.uv;
        const x = m[0] * u + m[3] * v + m[6], y = m[1] * u + m[4] * v + m[7];
        return [x * vertex.inverseW, (material.map.flipY ? 1 - y : y) * vertex.inverseW];
      };
      [au, av] = uv(a); [bu, bv] = uv(b); [cu, cv] = uv(c);
    }
    for (let y = loY; y <= hiY; y++) {
      // Clip each scanline to the three barycentric half-planes. Circle fans
      // contain very long, narrow triangles: walking their whole bounding box
      // would do millions of needless texture/depth tests during rotation.
      let first = loX, last = hiX;
      const row2 = 1 - row0 - row1, db2x = -db0x - db1x;
      if (db0x > 1e-14) first = Math.max(first, loX + Math.ceil(-row0 / db0x - 1e-7));
      else if (db0x < -1e-14) last = Math.min(last, loX + Math.floor(-row0 / db0x + 1e-7));
      else if (row0 < -1e-9) first = hiX + 1;
      if (db1x > 1e-14) first = Math.max(first, loX + Math.ceil(-row1 / db1x - 1e-7));
      else if (db1x < -1e-14) last = Math.min(last, loX + Math.floor(-row1 / db1x + 1e-7));
      else if (row1 < -1e-9) first = hiX + 1;
      if (db2x > 1e-14) first = Math.max(first, loX + Math.ceil(-row2 / db2x - 1e-7));
      else if (db2x < -1e-14) last = Math.min(last, loX + Math.floor(-row2 / db2x + 1e-7));
      else if (row2 < -1e-9) first = hiX + 1;
      let b0 = row0 + (first - loX) * db0x, b1 = row1 + (first - loX) * db1x, pixel = y * width + first;
      for (let x = first; x <= last; x++, pixel++, b0 += db0x, b1 += db1x) {
        const b2 = 1 - b0 - b1;
        if (b0 < -1e-9 || b1 < -1e-9 || b2 < -1e-9) continue;
        const z = b0 * a.z + b1 * b.z + b2 * c.z;
        if (z < -1 || z > 1 || (material.depthTest !== false && z > depth[pixel] + 1e-10)) continue;
        const inverseW = b0 * aw + b1 * bw + b2 * cw;
        const shade = (b0 * shades[0] * aw + b1 * shades[1] * bw + b2 * shades[2] * cw) / inverseW;
        let red = colour[0] * shade, green = colour[1] * shade, blue = colour[2] * shade;
        let alpha = material.opacity;
        if (map) {
          const u = clamp((b0 * au + b1 * bu + b2 * cu) / inverseW);
          const v = clamp((b0 * av + b1 * bv + b2 * cv) / inverseW);
          const sx = u * (map.width - 1), sy = v * (map.height - 1);
          const ix = Math.floor(sx), iy = Math.floor(sy), fx = sx - ix, fy = sy - iy;
          const x1 = Math.min(ix + 1, map.width - 1), y1 = Math.min(iy + 1, map.height - 1);
          const p00 = (iy * map.width + ix) * 4, p10 = (iy * map.width + x1) * 4;
          const p01 = (y1 * map.width + ix) * 4, p11 = (y1 * map.width + x1) * 4;
          const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
          const data = map.pixels;
          const texelAlpha = data[p00 + 3] * w00 + data[p10 + 3] * w10 + data[p01 + 3] * w01 + data[p11 + 3] * w11;
          if (texelAlpha < .5) continue;
          // Premultiplied filtering avoids dark/white fringes around the vector
          // logo's transparent contours. There are no triangle clip seams.
          const a00 = data[p00 + 3] * w00, a10 = data[p10 + 3] * w10;
          const a01 = data[p01 + 3] * w01, a11 = data[p11 + 3] * w11;
          const gain = shade / (texelAlpha * 255);
          red = (data[p00] * a00 + data[p10] * a10 + data[p01] * a01 + data[p11] * a11) * colour[0] * gain;
          green = (data[p00 + 1] * a00 + data[p10 + 1] * a10 + data[p01 + 1] * a01 + data[p11 + 1] * a11) * colour[1] * gain;
          blue = (data[p00 + 2] * a00 + data[p10 + 2] * a10 + data[p01 + 2] * a01 + data[p11 + 2] * a11) * colour[2] * gain;
          alpha *= texelAlpha / 255;
        }
        if (alpha <= 0) continue;
        const offset = pixel * 4;
        if (alpha >= .999) {
          output[offset] = red; output[offset + 1] = green; output[offset + 2] = blue; output[offset + 3] = 255;
        } else {
          const oldAlpha = output[offset + 3] / 255;
          const combined = alpha + oldAlpha * (1 - alpha);
          const behind = oldAlpha * (1 - alpha);
          output[offset] = (red * alpha + output[offset] * behind) / combined;
          output[offset + 1] = (green * alpha + output[offset + 1] * behind) / combined;
          output[offset + 2] = (blue * alpha + output[offset + 2] * behind) / combined;
          output[offset + 3] = combined * 255;
        }
        if (material.depthWrite !== false) depth[pixel] = z;
      }
      row0 += db0y; row1 += db1y;
    }
  }

  dispose() {
    this._disposed = true; this._geometry = new WeakMap(); this._textures = new WeakMap();
    this._image = null; this._depth = null;
    this.context.clearRect(0, 0, this.domElement.width, this.domElement.height);
    this._frameCanvas.width = this._frameCanvas.height = 1;
  }
  forceContextLoss() { /* Canvas 2D has no WebGL context to lose. */ }
}
