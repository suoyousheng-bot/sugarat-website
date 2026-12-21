/** Sugarat website's circular metal enclosure, with project-native pixels as the display texture. */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

/** A screen coordinate in normalized top-left space; enclosure hits never become touch input. */
export interface ScreenPoint { x: number; y: number }

/** Owns one WebGL renderer and its GPU resources; rotation comes only from explicit controls. */
export class DeviceScene {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(32, 1, .1, 50)
  private readonly model = new THREE.Group()
  private readonly ray = new THREE.Raycaster()
  private readonly texture = new THREE.Texture()
  private readonly environment: THREE.WebGLRenderTarget
  private readonly observer: ResizeObserver
  private readonly materials = new Set<THREE.Material>()
  private readonly geometries = new Set<THREE.BufferGeometry>()
  private readonly textures = new Set<THREE.Texture>()
  private disposed = false
  private image: HTMLImageElement | undefined
  private live: THREE.CanvasTexture | undefined
  private angle = -24
  private zoom = 1
  private width = 0
  private height = 0
  private screen: THREE.Mesh
  private readonly key = new THREE.Group()
  private readonly keyMaterial: THREE.MeshPhysicalMaterial
  private keyHover = false
  private keyTravel = 0
  private keyTarget = 0
  private keyVelocity = 0
  private keyAnimation: number | undefined

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false })
    const gl = this.renderer.getContext()
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const rendererName = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''
    const software = /swiftshader|llvmpipe|software/i.test(rendererName)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, software ? 1 : 1.5))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    const room = new RoomEnvironment(), generator = new THREE.PMREMGenerator(this.renderer)
    this.environment = generator.fromScene(room, .04)
    room.dispose(); generator.dispose()
    this.scene.environment = this.environment.texture
    this.scene.add(this.model, new THREE.HemisphereLight(0xffffff, 0x60646b, 2))
    const light = new THREE.DirectionalLight(0xffffff, 3)
    light.position.set(-3, 5, 6); this.scene.add(light)
    const metal = new THREE.MeshPhysicalMaterial({ color: '#85878c', metalness: .86, roughness: .29, clearcoat: .3 })
    const dark = new THREE.MeshStandardMaterial({ color: '#202226', roughness: .45, metalness: .4 })
    const chrome = new THREE.MeshStandardMaterial({ color: '#d6d8dc', metalness: 1, roughness: .18 })
    const profile = [[.89,-.17],[.91,-.17],[.943,-.165],[.967,-.15],[.989,-.125],
      [1.004,-.085],[1.009,-.04],[1.009,.035],[1.004,.085],[.992,.123],[.978,.148],[.964,.163],[.95,.17],[0,.17]]
    const geometry = new THREE.LatheGeometry(profile.map(([r = 0, z = 0]) => new THREE.Vector2(r, z)), 128)
    geometry.rotateX(Math.PI / 2)
    this.add(geometry, metal)
    // The rear face closes the shell on its flat annulus without a projecting rim.
    const back = this.add(new THREE.CircleGeometry(.89, 128), this.backMaterial(metal))
    back.position.z = -.17; back.rotation.y = Math.PI
    for (const [radius, tube, z, material] of [[.963,.0055,.173,chrome],[.953,.006,.175,dark]] as const) {
      this.add(new THREE.TorusGeometry(radius, tube, 12, 128), material).position.z = z
    }
    const display = new THREE.MeshBasicMaterial({ color: 0x08090b, toneMapped: false })
    this.screen = this.add(new THREE.CircleGeometry(.948, 128), display)
    this.screen.name = 'display'; this.screen.position.z = .181
    this.sideKey(.102, .275, .003, dark.clone())
    this.keyMaterial = metal.clone(); this.keyMaterial.roughness = .25
    const cap = this.sideKey(.087, .255, 0, this.keyMaterial)
    this.key.add(cap)
    // The invisible hit margin improves manipulation without enlarging the product's keycap.
    this.sideKey(.14, .31, .017,
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }))
    this.model.add(this.key)
    this.model.scale.z = .72
    this.placeKey()
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.scene.updateMatrixWorld(true)
    this.observer = new ResizeObserver(() => { this.render() })
    this.observer.observe(canvas)
    this.render()
  }

  private add(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
    this.materials.add(material)
    this.geometries.add(geometry)
    const mesh = new THREE.Mesh(geometry, material)
    this.model.add(mesh)
    return mesh
  }

  private sideKey(width: number, length: number, offset: number, material: THREE.Material): THREE.Mesh {
    const vertices: number[] = [], indices: number[] = []
    const radius = width / 2, straight = length / 2 - radius, rows = 48, columns = 8
    for (let row = 0; row <= rows; row++) {
      const arc = -length / 2 + length * row / rows
      const cap = Math.max(0, Math.abs(arc) - straight)
      const halfWidth = Math.sqrt(Math.max(1e-10, radius * radius - cap * cap))
      const theta = .28 + arc / 1.009
      for (let column = 0; column <= columns; column++) {
        vertices.push((1.009 + offset) * Math.cos(theta), (1.009 + offset) * Math.sin(theta), halfWidth * (2 * column / columns - 1))
        if (row < rows && column < columns) {
          const a = row * (columns + 1) + column, b = a + 1, c = a + columns + 1, d = c + 1
          indices.push(a, c, b, b, c, d)
        }
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    geometry.setIndex(indices); geometry.computeVertexNormals()
    material.side = THREE.DoubleSide
    const mesh = this.add(geometry, material)
    mesh.name = 'side-key'
    return mesh
  }

  private backMaterial(metal: THREE.MeshPhysicalMaterial): THREE.MeshPhysicalMaterial {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1024
    const paint = canvas.getContext('2d')
    if (paint === null) throw new Error('The rear-cover texture needs a 2D canvas context')
    paint.fillStyle = '#ffffff'; paint.fillRect(0, 0, 1024, 1024)
    paint.strokeStyle = 'rgba(80, 80, 80, .025)'; paint.lineWidth = 1
    for (let radius = 8; radius < 710; radius += 3) {
      paint.beginPath(); paint.arc(512, 512, radius, 0, Math.PI * 2); paint.stroke()
    }
    // Neutral engraving keeps the rear cover in the enclosure's own metal palette.
    paint.textAlign = 'center'; paint.textBaseline = 'middle'
    paint.font = '500 56px sans-serif'; paint.fillStyle = '#a5a5a5'
    paint.fillText('Sugarat', 512, 512)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4
    this.textures.add(texture)
    const material = metal.clone()
    material.map = texture
    return material
  }

  /** Set a controlled viewing angle and magnification without injecting device input.
   * @param angle - Rotation around the vertical axis in degrees.
   * @param zoom - Camera magnification, constrained by the UI slider.
   */
  view(angle: number, zoom: number): void { this.angle = angle; this.zoom = zoom; this.render() }

  /** Depress the visible side key while a physical-key gesture owns the pointer.
   * @param pressed - Whether the pointer currently holds the key.
   */
  keyPressed(pressed: boolean): void {
    this.keyTarget = pressed ? 1 : 0
    if (this.keyAnimation !== undefined || this.disposed) return
    let previous = performance.now()
    const step = (now: number) => {
      if (this.disposed) return
      const dt = Math.min((now - previous) / 1000, 1 / 30)
      previous = now
      this.keyVelocity += ((this.keyTarget - this.keyTravel) * 520 - this.keyVelocity * 24) * dt
      this.keyTravel += this.keyVelocity * dt
      if (Math.abs(this.keyTarget - this.keyTravel) < .001 && Math.abs(this.keyVelocity) < .01) {
        this.keyTravel = this.keyTarget; this.keyVelocity = 0; this.keyAnimation = undefined
      } else this.keyAnimation = requestAnimationFrame(step)
      this.placeKey(); this.render()
    }
    this.keyAnimation = requestAnimationFrame(step)
  }

  /** Give the curved keycap a restrained highlight while the pointer can manipulate it.
   * @param hovered - Whether the pointer currently hits the key or its hit margin.
   */
  keyHovered(hovered: boolean): void {
    if (this.disposed || this.keyHover === hovered) return
    this.keyHover = hovered
    this.keyMaterial.roughness = hovered ? .18 : .25
    this.render()
  }

  private placeKey(): void {
    const radius = .012 - this.keyTravel * .011
    this.key.position.set(radius * Math.cos(.28), radius * Math.sin(.28), 0)
  }

  /** Upload one encoded native frame as the display texture.
   * @param frame - Complete image bytes written by the renderer.
   * @returns Resolves after the frame is shown, or once a later frame, a cleared display or disposal supersedes it;
   * rejects when the bytes cannot be decoded.
   */
  async showFrame(frame: Blob): Promise<void> {
    const image = new Image(); this.image = image
    const url = URL.createObjectURL(frame)
    image.src = url
    try {
      await image.decode()
    } catch (error: unknown) {
      if (this.disposed || this.image !== image) return
      throw error
    } finally {
      URL.revokeObjectURL(url)
    }
    const material = this.screen.material
    if (this.disposed || this.image !== image || !(material instanceof THREE.MeshBasicMaterial)) return
    this.texture.image = image; this.texture.needsUpdate = true
    if (material.map !== this.texture) { material.map = this.texture; material.color.set(0xffffff); material.needsUpdate = true }
    this.render()
  }

  /** Show a canvas the caller redraws as the display and render the given view, in one pass per animation frame.
   * Pending frame decodes no longer replace it.
   * @param canvas - Square display pixels, read again on every call.
   * @param angle - Rotation around the vertical axis in degrees.
   * @param zoom - Camera magnification.
   */
  showCanvas(canvas: HTMLCanvasElement, angle: number, zoom: number): void {
    if (this.disposed) return
    this.image = undefined
    if (this.live?.image === canvas) this.live.needsUpdate = true
    else {
      this.live?.dispose()
      this.live = new THREE.CanvasTexture(canvas)
      this.live.colorSpace = THREE.SRGBColorSpace
      this.live.generateMipmaps = false
      this.live.minFilter = THREE.LinearFilter
    }
    const material = this.screen.material
    if (material instanceof THREE.MeshBasicMaterial && material.map !== this.live) {
      material.map = this.live; material.color.set(0xffffff); material.needsUpdate = true
    }
    this.angle = angle; this.zoom = zoom
    this.render()
  }

  /** Show the powered-off display; pending frame decodes no longer replace it. */
  clearFrame(): void {
    this.image = undefined
    const material = this.screen.material
    if (!(material instanceof THREE.MeshBasicMaterial)) return
    material.map = null
    material.color.set(0x08090b)
    material.needsUpdate = true
    this.render()
  }

  /** Raycast through the rendered camera, respecting enclosure occlusion and round-screen clipping.
   * @param clientX - Pointer horizontal viewport coordinate.
   * @param clientY - Pointer vertical viewport coordinate.
   * @returns Top-left screen coordinate, side-key hit, or no interactive hit.
   */
  hit(clientX: number, clientY: number): ScreenPoint | 'key' | undefined {
    const bounds = this.canvas.getBoundingClientRect()
    if (bounds.width !== this.width || bounds.height !== this.height) this.render()
    this.ray.setFromCamera(new THREE.Vector2(
      (clientX - bounds.left) / bounds.width * 2 - 1, 1 - (clientY - bounds.top) / bounds.height * 2,
    ), this.camera)
    const hit = this.ray.intersectObjects(this.model.children, true)[0]
    if (hit?.object.name === 'side-key') return 'key'
    return hit?.object === this.screen && hit.uv ? { x: hit.uv.x, y: 1 - hit.uv.y } : undefined
  }

  private render(): void {
    if (this.disposed) return
    const { width, height } = this.canvas.getBoundingClientRect()
    if (width <= 0 || height <= 0) return
    if (width !== this.width || height !== this.height) {
      this.width = width; this.height = height
      this.renderer.setSize(width, height, false)
    }
    this.camera.aspect = width / height
    this.camera.position.z = Math.max(5.3, 4.2 / this.camera.aspect) / this.zoom
    this.camera.updateProjectionMatrix()
    this.model.rotation.set(.06, THREE.MathUtils.degToRad(this.angle), -.03)
    this.renderer.render(this.scene, this.camera)
  }

  /** Supersede pending frame decodes and release observers and all GPU allocations. */
  dispose(): void {
    this.disposed = true; this.image = undefined; this.observer.disconnect()
    if (this.keyAnimation !== undefined) cancelAnimationFrame(this.keyAnimation)
    for (const geometry of this.geometries) geometry.dispose()
    for (const material of this.materials) material.dispose()
    for (const texture of this.textures) texture.dispose()
    this.live?.dispose(); this.texture.dispose(); this.environment.dispose(); this.renderer.dispose()
  }
}
