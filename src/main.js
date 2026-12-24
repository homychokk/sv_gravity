import { Vector3 } from 'three'
import { industrial, spots } from './map.js'
import { Player, World, dt, defaults } from './physics.js'
import { display } from './render.js'
import { editor } from './editor.js'
const $ = (id) => document.getElementById(id)
const map = industrial(),
  view = display(map),
  player = new Player()
let world,
  checkpoint,
  active = false,
  keys = {},
  turn = 0,
  inspect = -10,
  stamp = 0,
  elapsed = 0,
  running = false,
  message = '',
  until = 0
const initial = { fov: 105, effects: true, hands: true, sensitivity: 2 }
const options = { ...initial }
function notify(text) {
  message = text
  until = performance.now() + 2200
}
function spawn(i) {
  const [name, x, y, z] = spots[i]
  checkpoint = { p: new Vector3(x, y + 0.01, z), yaw: [4, 7].includes(i) ? -Math.PI / 2 : 0, pitch: 0 }
  if (i === 7) checkpoint.yaw = Math.PI
  if (i === 4 || i === 7 || i === 3) checkpoint.pitch = -0.28

  player.fly = false
  player.reset(checkpoint)
  running = false
  elapsed = 0
  notify(name)
}
spawn(0)
until = 0
function open(tab) {
  active = false
  keys = {}
  $('score').hidden = true
  if (document.pointerLockElement) document.exitPointerLock()
  $('panel').hidden = false
  $('start').hidden = true
  document.querySelectorAll('article').forEach((el) => (el.hidden = el.id !== tab))
  document
    .querySelectorAll('[data-tab]')
    .forEach((el) => el.classList.toggle('active', el.dataset.tab === tab))
}
const build = editor(
  view,
  (objects) => {
    world = new World()
    for (const b of [...map.blocks, ...objects]) if (b.type !== 'detail') world.add(b)
    view.rebuild(objects)
    if (world.trace(player.p, new Vector3(), player.height).inside) player.fly = true
  },
  open,
)
function lock() {
  $('panel').hidden = true
  view.canvas.requestPointerLock()?.catch(() => {
    $('start').hidden = false
    notify('Щёлкните по игре для захвата мыши')
  })
}
view.canvas.onclick = () => {
  if (!active && $('panel').hidden) lock()
}
$('resume').onclick = $('close').onclick = lock
document.addEventListener('pointerlockchange', () => {
  const was = active
  active = document.pointerLockElement === view.canvas
  keys = {}
  turn = 0
  acc = 0
  prev = performance.now()
  if (was && !active) open('options')
  if (active) $('panel').hidden = $('start').hidden = true
})
document.addEventListener('pointerlockerror', () => {
  $('start').hidden = false
})
document
  .querySelectorAll('[data-tab]')
  .forEach((b) => (b.onclick = () => (b.dataset.tab === 'build' ? build() : open(b.dataset.tab))))
spots.forEach(([name], i) => {
  const b = document.createElement('button')
  b.textContent = name
  b.onclick = () => {
    spawn(i)
    lock()
  }
  $('spots').append(b)
})
function settings() {
  $('sliders').replaceChildren()
  for (const [k, name, min, max, step] of [
    ['gravity', 'Гравитация', 100, 1800],
    ['speed', 'Скорость бега', 80, 800],
    ['jump', 'Сила прыжка', 100, 800],
    ['air', 'Разгон в воздухе', 1, 300],
    ['friction', 'Трение', 0, 12, 0.1],
    ['slide', 'Скольжение', 0.2, 4, 0.1],
    ['fov', 'Поле зрения', 75, 130],
    ['sensitivity', 'Чувствительность', 0.2, 6, 0.1],
    ['auto', 'Auto bhop'],
    ['effects', 'Эффекты камеры'],
    ['hands', 'Руки и нож'],
  ]) {
    const obj = k in options ? options : player.cfg
    const label = document.createElement('label')
    label.innerHTML = '<span>' + name + '</span><input><output></output>'
    const el = label.querySelector('input'),
      out = label.lastChild
    if (min == null) {
      el.type = 'checkbox'
      el.checked = obj[k]
      el.onchange = () => (obj[k] = el.checked)
    } else {
      Object.assign(el, { type: 'range', min, max, step: step || 1, value: obj[k] })
      el.oninput = () => {
        out.value = el.value
        obj[k] = +el.value
      }
      el.oninput()
    }
    $('sliders').append(label)
  }
}
settings()
$('reset').onclick = () => {
  Object.assign(options, initial)
  Object.assign(player.cfg, defaults)
  settings()
}
addEventListener('mousemove', (e) => {
  if (!active) return
  const factor = 0.001 * options.sensitivity
  turn -= e.movementX * factor
  player.yaw -= e.movementX * factor
  player.pitch = Math.max(-1.55, Math.min(1.55, player.pitch - e.movementY * factor))
})
addEventListener(
  'wheel',
  (e) => {
    if (active) {
      e.preventDefault()
      player.buffer = 0.12
    }
  },
  { passive: false },
)
addEventListener('keyup', (e) => {
  keys[e.code] = false
  if (e.code === 'Tab') $('score').hidden = true
})
addEventListener('blur', () => {
  keys = {}
  $('score').hidden = true
})
addEventListener('keydown', (e) => {
  const k = e.code
  if (e.repeat && (k === 'KeyQ' || k === 'Escape')) return
  if (!active && !$('panel').hidden) {
    if (k === 'Escape' || (k === 'KeyQ' && e.target.tagName !== 'INPUT')) lock()
    return
  }
  if (k === 'KeyQ') {
    build()
    return
  }
  if (k === 'Escape') {
    open('options')
    return
  }
  if (!active) return
  e.preventDefault()
  if (e.repeat) return
  keys[k] = true
  switch (k) {
    case 'Space':
      player.buffer = 0.1
      break
    case 'KeyH':
      $('hud').hidden = !$('hud').hidden
      break
    case 'KeyF':
      inspect = performance.now() / 1000
      break
    case 'Tab':
      $('score').hidden = false
      break
    case 'KeyV':
      if (player.fly && world.trace(player.p, new Vector3(), 72).inside) {
        notify('Вылетите за пределы объекта')
        break
      }
      player.fly = !player.fly
      player.v.setScalar(0)
      player.takeoff = null
      break
    case 'KeyC':
      checkpoint = { p: player.p.clone(), yaw: player.yaw, pitch: player.pitch }
      notify('Точка сохранена')
      break
    case 'KeyR':
      player.reset(checkpoint)
      player.fly = world.trace(player.p, new Vector3(), 72).inside
      elapsed = 0
      break
    case 'KeyT':
      running = !running
      if (running) elapsed = 0
      break
    case 'KeyE': {
      const gate = nearGate()
      if (gate) spawn(gate.to)
      else if (!build(true)) notify('Наведитесь на постройку или площадку перехода')
    }
  }
})
function nearGate() {
  return map.portals.find((g) => player.p.distanceTo(new Vector3(g.x, g.y, g.z)) < 92)
}
const keycaps = [...document.querySelectorAll('kbd')]
function hud(now) {
  const a = player,
    time = new Date(elapsed * 1000).toISOString().slice(14, 23)
  $('timer').textContent = time
  $('timer').style.color = running ? '#ffbf48' : ''
  $('velocity').textContent = Math.round(a.speed)
  $('meter').style.setProperty('--fill', Math.min(100, a.speed / 8) + '%')
  $('peak').textContent = Math.round(a.peak)
  $('last').textContent = a.last
  $('sync').textContent = a.sync + '%'
  $('mode').textContent = a.fly ? 'NOCLIP' : a.sliding ? 'SLIDE' : ''
  $('notice').textContent = now < until ? message : nearGate() ? '[ E ]  ' + spots[nearGate().to][0] : ''
  keycaps.forEach((el) => el.classList.toggle('on', !!keys['Key' + el.textContent]))
  if (!$('score').hidden)
    $('score').textContent = `INDUSTRIAL SUMMER     /     128 Hz
Время   ${time}
Пик     ${Math.round(a.peak)} units/s
Прыжок  ${a.last} units
Sync    ${a.sync}%
XYZ     ${a.p.toArray().map(Math.round).join(' ')}`
}
let prev = 0,
  acc = 0,
  frames = 0
function frame(now) {
  const delta = Math.max(0, Math.min(0.5, (now - prev) / 1000))
  prev = now
  if (active) {
    acc += delta
    while (acc >= dt) {
      player.step(world, keys, turn)
      acc -= dt
      if (running) elapsed += dt
      if (!player.fly && player.p.y < -600) player.reset(checkpoint)
    }
    if (acc < delta) turn = 0
  }
  frames++
  if (now - stamp > 600) {
    $('fps').textContent = ((frames * 1000) / (now - stamp)).toFixed(
      (frames * 1000) / (now - stamp) < 1 ? 1 : 0,
    )
    stamp = now
    frames = 0
  }
  hud(now)
  view.draw(player, keys, options, now / 1000, inspect)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
