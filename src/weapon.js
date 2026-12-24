import * as T from 'three'
export function weapon() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(60, 1, 0.01, 4)
  const light = new T.DirectionalLight(0xffefd7, 2.4)
  light.position.set(-2, 4, 1)
  scene.add(light, new T.HemisphereLight(0xe4efff, 0x897566, 1.35))
  const grip = new T.Group(),
    left = new T.Group()
  scene.add(grip, left)
  const leather = 0x202126,
    seam = 0x101116,
    pad = 0x373738,
    sleeve = 0x54503e
  function segment(group, a, b, r, s, color, sides = 8) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b)
    const mesh = new T.Mesh(
      new T.CylinderGeometry(s, r, A.distanceTo(B), sides),
      new T.MeshStandardMaterial({ color, flatShading: true, roughness: 1 }),
    )
    mesh.position.copy(A).lerp(B, 0.5)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize())
    group.add(mesh)
  }
  for (const [group, k] of [
    [grip, 1],
    [left, -1],
  ]) {
    const limb = (a, b, r, s, c) => segment(group, a, b, r, s, c)
    limb([0.26 * k, -0.24, 0.39], [0.071 * k, -0.085, 0.11], 0.166, 0.11, sleeve)
    limb([0.115 * k, -0.122, 0.17], [0.04 * k, -0.063, 0.06], 0.113, 0.09, seam)
    limb([0.09 * k, -0.1, 0.131], [0.063 * k, -0.08, 0.09], 0.116, 0.114, pad)
    limb([0.048 * k, -0.065, 0.08], [0, 0.015, -0.05], 0.095, 0.108, leather)
    for (let i = 0; i < 4; i++) {
      const y = 0.072 - i * 0.044,
        x = i * 0.017 * k
      limb(
        [x + 0.048 * k, y, -0.02],
        [x - 0.048 * k, y + 0.006, -0.104],
        0.033,
        0.029,
        i % 2 ? leather : 0x292a2b,
      )
      limb([x - 0.048 * k, y + 0.006, -0.104], [x - 0.091 * k, y - 0.016, -0.05], 0.03, 0.024, seam)
      limb([x + 0.032 * k, y + 0.005, -0.014], [x + 0.017 * k, y + 0.01, -0.048], 0.034, 0.033, pad)
    }
    limb([-0.047 * k, -0.018, 0.044], [-0.103 * k, 0.044, -0.029], 0.046, 0.043, leather)
    limb([-0.103 * k, 0.044, -0.029], [-0.077 * k, 0.067, -0.104], 0.044, 0.03, 0x303033)
  }
  segment(grip, [0.06, -0.164, 0.01], [-0.057, 0.128, -0.11], 0.036, 0.033, seam)
  segment(grip, [-0.12, 0.091, -0.097], [0.023, 0.151, -0.114], 0.014, 0.016, 0x535350)
  const blade = new T.Group()
  grip.add(blade)
  blade.position.set(-0.057, 0.125, -0.11)
  blade.rotation.z = 0.51
  blade.rotation.x = -0.62
  function facet(points, color) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
    blade.add(new T.Mesh(g, new T.MeshBasicMaterial({ color, side: T.DoubleSide })))
  }
  const A = [-0.042, 0, 0],
    B = [0.04, 0, 0],
    C = [0.04, 0.39, 0],
    D = [0.025, 0.55, 0],
    E = [-0.043, 0.31, 0],
    F = [-0.016, 0.3, 0.012],
    G = [-0.015, 0, 0.012]
  facet([A, E, F, A, F, G, E, D, F], 0xe2dfcf)
  facet([G, F, B, B, F, C, F, D, C], 0x979e9f)
  facet([B, C, [0.032, 0.38, 0], B, [0.032, 0.38, 0], [0.032, 0, 0]], 0x565956)
  facet(
    [
      [0, 0.087, 0.016],
      [0.012, 0.302, 0.016],
      [0.018, 0.087, 0.016],
    ],
    0x626765,
  )
  return {
    scene,
    cam,
    update(a, t, start) {
      const f = Math.min(1, a.speed / 270),
        bob =
          Math.sin(13 * t) * 0.018 * f + (a.ground ? 0 : Math.min(0.045, a.v.y * 0.00013)) - a.land * 0.006
      const inspect = Math.sin(Math.PI * Math.min(1, (t - start) / 1.5))
      const x = Math.min(0.52, cam.aspect * 0.315)
      grip.position.set(x - 0.26 * inspect, -0.438 + bob + 0.154 * inspect + Math.sin(2 * t) * 0.005, -1)
      grip.rotation.set(0.18 * inspect, 1.1 * inspect, -0.08 + 0.72 * inspect)
      left.position.set(-x, -0.506 - bob, -1)
      left.rotation.set(0.18, -0.46, -0.68)
    },
  }
}
