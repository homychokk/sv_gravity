import test from 'node:test'
import assert from 'node:assert/strict'
import { World, Player } from './physics.js'
function setup() {
  const w = new World(),
    a = new Player()
  w.add({ x: 0, y: -16, z: 0, w: 8192, h: 16, d: 8192 })
  a.step(w, {})
  return [a, w]
}
test('run, jump before friction, auto bhop', () => {
  const [a, w] = setup()
  for (let i = 0; i < 60; i++) a.step(w, { KeyW: true })
  assert.equal(a.speed, 250)
  a.v.z = -600
  for (let i = 0; i < 95; i++) a.step(w, { Space: true })
  assert.equal(a.speed, 600)
  assert.ok(a.last >= 400 && a.v.y > 0)
})
test('right strafe gains speed', () => {
  const [a, w] = setup()
  a.v.z = -250
  for (let i = 0; i < 70; i++) {
    a.yaw -= 0.022
    a.step(w, { Space: true, KeyD: true }, -0.022)
  }
  assert.ok(a.speed > 280)
})
test('thin wall slides', () => {
  const [a, w] = setup()
  w.add({ x: 60, y: 0, z: 0, w: 1, d: 200, h: 100 })
  a.v.set(20000, 0, 500)
  a.step(w, { Space: true })
  assert.ok(a.p.x < 44 && a.p.x > 43 && a.v.z === 500)
})
test('step', () => {
  const [a, w] = setup()
  w.add({ x: 60, y: 0, z: 0, w: 40, d: 200, h: 16 })
  for (let i = 0; i < 30; i++) a.step(w, { KeyD: true })
  assert.ok(a.p.y >= 16 && a.p.x > 30)
})
test('steep surf deflects falling player', () => {
  const [a, w] = setup()
  w.add({ type: 'ramp', x: 0, y: 0, z: 0, w: 160, d: 200, h: 240 })
  a.p.y = 155
  a.v.y = -500
  a.step(w, {})
  a.step(w, {})
  a.step(w, {})
  assert.ok(a.v.x < -100 && !a.ground)
})
import { industrial, spots } from './map.js'
import { validate } from './editor.js'
test('all route starts have clearance and stable footing', () => {
  const w = new World()
  for (const b of industrial().blocks) if (b.type !== 'detail') w.add(b)
  for (const [name, x, y, z] of spots) {
    const a = new Player()
    a.p.set(x, y + 0.01, z)
    assert.ok(!w.trace(a.p, a.v, 72).inside, name)
    for (let i = 0; i < 32; i++) a.step(w, {})
    assert.ok(a.ground && Math.abs(a.p.y - y) < 0.01, name)
  }
})
test('manual hop and crouch do not add altitude on repeated taps', () => {
  const [a, w] = setup()
  a.cfg.auto = false
  a.buffer = 0.1
  for (let i = 0; i < 100; i++) a.step(w, { Space: true, ControlLeft: i < 50 && i % 2 === 1 })
  assert.ok(a.ground && a.height === 72 && a.p.y < 0.01)
})
test('reject malformed builds', () => {
  const item = { type: 'block', m: 'metal', x: 0, y: 0, z: 0, w: 64, h: 64, d: 64, r: 0 }
  assert.equal(validate([item]).length, 1)
  for (const patch of [{ r: 4 }, { x: Infinity }, { d: -1 }, { m: 'unknown' }])
    assert.throws(() => validate([{ ...item, ...patch }]))
})
