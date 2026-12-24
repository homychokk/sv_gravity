import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { material, palette, texture, sky } from './materials.js'
import { weapon } from './weapon.js'
const V = T.Vector3
function shape(o) {
  const { w, h, d, x, y, z, m, r = 0 } = o
  const g = new T.BoxGeometry(w, h, d)
  const { position: p, uv, normal } = g.attributes,
    colors = []
  const single = ['door', 'window', 'crate', 'vent'].includes(m)
  const scale =
    { stripe: 94, brick: 168, slab: 306, blue: 128, tile: 128, iron: 140, road: 198, window: 108 }[m] || 256
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i),
      Y = p.getY(i),
      Z = p.getZ(i)
    if (o.type === 'ramp' && X < 0 && Y > 0) p.setY(i, -h / 2)
    if (!single || (w > 180 && m === 'window')) {
      const a = normal.getX(i) ? d : w,
        b = normal.getY(i) ? d : h
      uv.setXY(i, (uv.getX(i) * a) / scale, (uv.getY(i) * b) / (m === 'window' ? h : scale))
    }
    const shade = (Y < 0 && h > 30 ? 0.69 : 1) * (y < -40 && m !== 'lamp' ? 0.38 : 1)
    colors.push(shade, shade, shade)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  if (o.type === 'ramp') g.computeVertexNormals()
  return g.rotateY((r * Math.PI) / 2).translate(x, y + h / 2, z)
}
export function display(map) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(70, 1, 1, 11000),
    renderer = new T.WebGLRenderer({ antialias: false })
  document.body.prepend(renderer.domElement)
  const gl = renderer.getContext(),
    ext = gl.getExtension('WEBGL_debug_renderer_info')
  const cpu = ext && /swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  const mats = Object.fromEntries(Object.keys(palette).map((k) => [k, material(k)]))
  if (cpu) for (const m of Object.values(mats)) if (m.map) m.map.anisotropy = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = cpu ? T.BasicShadowMap : T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  scene.fog = new T.FogExp2(0xcfdbe1, 0.00031)
  const dome = sky()
  scene.add(dome)
  scene.add(new T.HemisphereLight(0xc8ddff, 0xa7a0a0, 1.66))
  const sun = new T.DirectionalLight(0xffe6bc, 2.38)
  sun.position.set(-900, 1610, 680)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -2400, right: 2400, top: 2400, bottom: -2400, near: 1, far: 5300 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(cpu ? 1024 : 2048)
  sun.shadow.normalBias = 1.5
  sun.shadow.bias = -0.00015
  scene.add(sun)
  const bulbs = map.lights.map((pos) => new V(...pos))
  const lights = [0, 1].map(() => {
    const light = new T.PointLight(0xc5efff, 300, 330, 1)
    scene.add(light)
    return light
  })
  // A cloud deck becomes visible only high above the roofs.
  const deck = new T.Mesh(
    new T.PlaneGeometry(12500, 12500),
    new T.MeshBasicMaterial({
      map: dome.material.map,
      transparent: true,
      opacity: 0.9,
      color: 0xecf5ff,
      depthWrite: false,
    }),
  )
  deck.rotation.x = -Math.PI / 2
  deck.position.y = 1370
  scene.add(deck)
  const batches = {}
  function batch(m, g) {
    ;(batches[m] ??= []).push(g)
  }
  for (const b of map.blocks)
    if (b.type !== 'ladder') {
      const group =
        b.y < -45
          ? 'basement'
          : b.y > 1400
            ? 'sky'
            : b.x < -800
              ? 'west'
              : b.x > 850
                ? 'east'
                : b.z > 700
                  ? 'south'
                  : 'center'
      batch(b.m + ':' + group, shape(b))
    }
  for (const { a, b, r, m, bend } of map.lines) {
    const A = new V(...a),
      B = new V(...b),
      mid = A.clone().lerp(B, 0.5)
    mid.y -= bend * 2
    const g = new T.TubeGeometry(
      new T.QuadraticBezierCurve3(A, mid, B),
      bend ? 14 : 1,
      r,
      r > 10 ? 16 : 6,
      false,
    )
    const { uv, position } = g.attributes
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * A.distanceTo(B)) / 190)
    g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(position.count * 3).fill(0.84), 3))
    batch(m, g)
  }
  for (const [m, list] of Object.entries(batches)) {
    const mesh = new T.Mesh(mergeGeometries(list), mats[m.split(':')[0]])
    mesh.castShadow = !m.startsWith('paint')
    mesh.receiveShadow = true
    scene.add(mesh)
    list.forEach((g) => g.dispose())
  }
  for (const { x, y, z, w, h, str, color, bg, r } of map.signs) {
    const c = document.createElement('canvas').getContext('2d')
    c.canvas.width = Math.round((96 * w) / h)
    c.canvas.height = 96
    c.fillStyle = bg
    c.fillRect(0, 0, 800, 96)
    c.strokeStyle = color
    c.lineWidth = 3
    c.strokeRect(5, 5, c.canvas.width - 10, 86)
    c.fillStyle = color
    c.font = '900 72px Arial'
    c.textAlign = 'center'
    c.fillText(str, c.canvas.width / 2, 74, c.canvas.width - 20)
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: texture(c), side: T.DoubleSide }),
    )
    mesh.position.set(x, y, z)
    mesh.rotation.y = (r * Math.PI) / 2
    scene.add(mesh)
  }
  // Soft contact shadows around objects standing on the yard.
  const shade = document.createElement('canvas').getContext('2d')
  shade.canvas.width = shade.canvas.height = 128
  shade.filter = 'blur(6px)'
  shade.fillRect(12, 12, 104, 104)
  const pads = map.blocks.filter(
    (b) =>
      b.y === 0 &&
      b.type === 'block' &&
      b.w >= 40 &&
      b.d >= 40 &&
      Math.abs(b.x) < 1000 &&
      Math.abs(b.z) < 820,
  )
  const ao = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: texture(shade),
      color: 0x151321,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    }),
    pads.length,
  )
  pads.forEach((b, i) =>
    ao.setMatrixAt(i, new T.Matrix4().makeScale(b.w + 44, 1, b.d + 44).setPosition(b.x, 0.35, b.z)),
  )
  scene.add(ao)
  const custom = new T.Group()
  scene.add(custom)
  function rebuild(objects) {
    custom.children.forEach((b) => b.geometry.dispose())
    custom.clear()
    objects.forEach((o, i) => {
      if (o.type === 'ladder') return
      const b = new T.Mesh(shape(o), mats[o.m])
      b.userData.id = o.id ?? i
      b.castShadow = b.receiveShadow = true
      custom.add(b)
    })
    renderer.shadowMap.needsUpdate = true
  }
  function pick() {
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2(), cam)
    const hit = ray.intersectObjects(
      [...scene.children.filter((m) => m.isMesh && m !== dome && m !== deck && m !== ao), ...custom.children],
      false,
    )[0]
    if (hit && hit.distance < 1200)
      return {
        id: hit.object.userData.id,
        p: hit.point,
        n: hit.face.normal.clone().transformDirection(hit.object.matrixWorld),
      }
    return { p: ray.ray.at(180, new V()), n: new V() }
  }
  const hands = weapon()
  renderer.autoClear = false
  function resize() {
    renderer.setPixelRatio(cpu ? Math.min(1, 640 / innerWidth) : 1)
    cam.aspect = innerWidth / innerHeight
    renderer.setSize(innerWidth, innerHeight)
    hands.cam.aspect = cam.aspect
    hands.cam.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', resize)
  let roll = 0,
    eye = 64
  function draw(a, keys, opt, time, inspect) {
    const effects = opt.effects
    cam.fov =
      (360 / Math.PI) *
      Math.atan(
        Math.tan(
          ((opt.fov + (effects ? Math.min(7, Math.max(0, a.speed - 260) * 0.012) : 0)) * Math.PI) / 360,
        ) / cam.aspect,
      )
    cam.updateProjectionMatrix()
    eye += (a.height - 8 - eye) * 0.42
    cam.position.copy(a.p)
    cam.position.y += Math.min(a.height - 2, eye) - (effects ? a.land : 0)
    roll += (((keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0)) * 0.023 - roll) * 0.16
    cam.rotation.set(a.pitch, a.yaw, effects ? roll : 0, 'YXZ')
    bulbs.sort((a, b) => a.distanceToSquared(cam.position) - b.distanceToSquared(cam.position))
    lights.forEach((l, i) => l.position.copy(bulbs[i]))
    deck.visible = a.p.y > 1370
    deck.material.opacity = Math.min(0.97, (a.p.y - 1370) / 200)
    dome.position.copy(cam.position)
    renderer.clear()
    renderer.render(scene, cam)
    if (opt.hands) {
      renderer.clearDepth()
      hands.update(a, time, inspect)
      renderer.render(hands.scene, hands.cam)
    }
  }
  return { draw, canvas: renderer.domElement, pick, rebuild }
}
