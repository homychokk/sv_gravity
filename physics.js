import { Vector3 as V } from 'three'
export const dt = 1 / 128,
  defaults = {
    gravity: 800,
    speed: 250,
    jump: 270,
    accel: 10,
    air: 100,
    cap: 30,
    friction: 4,
    stop: 75,
    slide: 1,
    auto: true,
  }
const cell = 256,
  R = 16,
  up = new V(0, 1, 0)
function cells(x, z, X, Z, fn) {
  for (let i = Math.floor(x / cell); i <= Math.floor(X / cell); i++)
    for (let j = Math.floor(z / cell); j <= Math.floor(Z / cell); j++) fn(i * 65536 + j)
}
export class World {
  grid = new Map()
  add(o) {
    let { x, y, z, w, h, d, r = 0 } = o
    if (r % 2) [w, d] = [d, w]
    const planes = [
      [1, 0, 0, x + w / 2],
      [-1, 0, 0, w / 2 - x],
      [0, 1, 0, y + h],
      [0, -1, 0, -y],
      [0, 0, 1, z + d / 2],
      [0, 0, -1, d / 2 - z],
    ]
    if (o.type === 'ramp') {
      let a = ([-1, 0, 1, 0][r] * h) / o.w,
        b = ([0, 1, 0, -1][r] * h) / o.w
      planes.push([a, 1, b, y + h / 2 + a * x + b * z])
    }
    const item = {
      o,
      planes: planes.map(([a, b, c, k]) => ({ n: new V(a, b, c).normalize(), k: k / Math.hypot(a, b, c) })),
    }
    cells(x - w / 2, z - d / 2, x + w / 2, z + d / 2, (id) => {
      if (!this.grid.has(id)) this.grid.set(id, [])
      this.grid.get(id).push(item)
    })
  }
  near(p, v, pad = R) {
    const found = new Set()
    cells(
      p.x - pad + Math.min(0, v.x),
      p.z - pad + Math.min(0, v.z),
      p.x + pad + Math.max(0, v.x),
      p.z + pad + Math.max(0, v.z),
      (id) => {
        this.grid.get(id)?.forEach((i) => found.add(i))
      },
    )
    return found
  }
  // Sweep the feet point against hulls expanded by the player's bounds.
  trace(p, v, height, radius = R) {
    let t = 1,
      normal = null,
      inside = false
    outer: for (const { planes, o } of this.near(p, v, radius)) {
      if (o.type === 'ladder') continue
      let enter = -Infinity,
        exit = 1,
        face,
        deep = true
      for (const { n, k } of planes) {
        const s = p.dot(n) - k - radius * (Math.abs(n.x) + Math.abs(n.z)) + Math.min(n.y, 0) * height
        const rate = v.dot(n)
        if (s >= -1e-6) {
          deep = false
          if (rate >= -1e-8) continue outer
        }
        if (rate < 0 && -s / rate > enter) {
          enter = -s / rate
          face = n
        }
        if (rate > 0) exit = Math.min(exit, -s / rate)
        if (enter > exit) continue outer
      }
      if (deep) inside = true
      if (enter >= -1e-6 && enter < t && exit > 0) {
        t = Math.max(0, enter)
        normal = face
      }
    }
    return { t, normal, inside }
  }
}
export class Player {
  p = new V()
  v = new V()
  yaw = 0
  pitch = 0
  height = 72
  cfg = { ...defaults }
  ground = false
  fly = false
  buffer = 0
  grace = 0
  peak = 0
  last = 0
  sync = 0
  land = 0
  cool = 0
  get speed() {
    return Math.hypot(this.v.x, this.v.z)
  }
  reset({ p, yaw = 0, pitch = 0 }) {
    this.p.copy(p)
    this.yaw = yaw
    this.pitch = pitch
    this.v.setScalar(0)
    this.tucked = false
    this.height = 72
    this.takeoff = null
    this.ground = false
    this.buffer = this.grace = this.land = this.cool = 0
  }
  step(world, keys, turn = 0) {
    const c = this.cfg,
      p = this.p,
      v = this.v,
      duck = keys.ControlLeft || keys.ControlRight
    const forward = new V(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)),
      right = new V(-forward.z, 0, forward.x)
    const side = +!!keys.KeyD - !!keys.KeyA,
      f = +!!keys.KeyW - !!keys.KeyS
    const wish = right.multiplyScalar(side).addScaledVector(forward, f).normalize()
    this.land *= 0.91
    this.cool -= dt
    this.buffer -= dt
    if (this.fly) {
      wish.y = +!!keys.Space - !!duck - f * Math.sin(this.pitch)
      v.copy(wish.normalize()).multiplyScalar(keys.ShiftLeft ? 1500 : 560)
      p.addScaledVector(v, dt)
      this.ground = false
      return
    }
    if (duck && this.height === 72) {
      if (!this.ground) {
        p.y += 34
        this.tucked = true
      }
      this.height = 38
    } else if (!duck && this.height === 38) {
      if (this.tucked && !this.ground) {
        const lower = new V(0, -34, 0)
        p.addScaledVector(lower, world.trace(p, lower, this.height).t)
      }
      this.tucked = false
      if (!world.trace(p, new V(), 72).inside) this.height = 72
    }
    if (this.ground) this.tucked = false
    const ladder =
      this.cool <= 0 &&
      [...world.near(p, new V(), 24)].find(
        ({ o }) =>
          o.type === 'ladder' &&
          p.y < o.y + o.h &&
          p.y + this.height > o.y &&
          Math.abs(p.x - o.x) < 24 + (o.r % 2 ? o.d : o.w) / 2 &&
          Math.abs(p.z - o.z) < 24 + (o.r % 2 ? o.w : o.d) / 2,
      )
    const jump = this.buffer > 0 || (keys.Space && c.auto)
    this.sliding = duck && this.speed > 230
    if (this.ground) this.grace = 0.045
    else this.grace -= dt
    if (jump && (this.grace > 0 || ladder)) {
      this.takeoff = p.clone()
      this.good = this.frames = 0
      if (this.sliding) v.multiplyScalar(1 + 0.035 * c.slide)
      v.y = c.jump
      this.buffer = this.grace = 0
      this.ground = false
      this.cool = 0.24
    } else if (ladder && f) {
      v.copy(wish).multiplyScalar(110)
      v.y = 190 * f * (this.pitch < -0.65 ? -1 : 1)
      this.move(world)
      this.grace = 0
      return
    }
    if (this.ground && this.speed) {
      const initial = this.speed,
        loss = Math.max(this.speed, c.stop) * c.friction * dt * (this.sliding ? 0.08 / c.slide : 1)
      const damping = 1 - Math.min(1, loss / initial)
      v.x *= damping
      v.z *= damping
    }
    const speed = c.speed * (this.ground ? (duck ? 0.36 : keys.ShiftLeft ? 0.48 : 1) : 1)
    const gain = Math.min(
      (this.ground ? c.accel : c.air) * speed * dt,
      (this.ground ? speed : c.cap) - v.dot(wish),
    )
    if (gain > 0) v.addScaledVector(wish, gain)
    if (!this.ground && side && this.takeoff) {
      this.frames++
      if (turn * side < 0 && gain > 0) this.good++
      this.sync = Math.round((100 * this.good) / this.frames)
    }
    v.y -= (c.gravity * dt) / 2
    this.move(world)
    if (!this.ground) v.y -= (c.gravity * dt) / 2
    this.peak = Math.max(this.speed, this.peak)
  }
  move(world) {
    const p = this.p,
      v = this.v,
      was = this.ground
    this.ground = false
    let left = dt
    for (let i = 0; i < 5 && left > 1e-7; i++) {
      const delta = v.clone().multiplyScalar(left),
        { t, normal: n } = world.trace(p, delta, this.height)
      p.addScaledVector(delta, t)
      if (!n) break
      left *= 1 - t
      p.addScaledVector(n, 0.0001)
      if (n.y === 0 && was && v.y <= 0) {
        const lift = up.clone().multiplyScalar(18)
        const raised = p.clone().add(lift),
          run = new V(v.x, 0, v.z).multiplyScalar(left)
        if (!world.trace(p, lift, this.height).normal && !world.trace(raised, run, this.height).normal) {
          raised.add(run)
          const down = world.trace(raised, lift.negate(), this.height)
          if (down.normal?.y > 0.7) {
            p.copy(raised).addScaledVector(lift, down.t)
            v.y = 0
            this.ground = true
            break
          }
        }
      }
      if (n.y > 0.7) {
        if (!was) this.land = Math.min(6, -v.y * 0.015)
        this.ground = true
        v.y = 0
        if (n.y < 1) v.y = -(v.x * n.x + v.z * n.z) / n.y
      } else v.addScaledVector(n, -v.dot(n))
    }
    if (this.ground && this.takeoff) {
      this.last = Math.round(Math.hypot(p.x - this.takeoff.x, p.z - this.takeoff.z))
      this.takeoff = null
    }
  }
}
