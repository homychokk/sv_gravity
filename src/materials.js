import * as T from 'three'
let seed = 3341
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
function canvas(w = 256, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
export function texture(ctx) {
  const t = new T.CanvasTexture(ctx.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
function noise(c, n, opacity) {
  const g = canvas(n),
    s = c.canvas.width / n
  const pixels = g.createImageData(n, n)
  const data = new Uint32Array(pixels.data.buffer)
  for (let i = 0; i < data.length; i++) data[i] = rand() < 0.5 ? 0xff000000 : 0xffffffff
  g.putImageData(pixels, 0, 0)
  c.globalAlpha = opacity
  c.drawImage(g.canvas, 0, 0, n * s, n * s)
  c.globalAlpha = 1
}
export const palette = {
  cement: '#a59f92',
  stucco: '#d5b16a',
  brick: '#8b4832',
  metal: '#63564a',
  tile: '#dddccf',
  blue: '#6eacbc',
  road: '#585755',
  crate: '#a67947',
  iron: '#65777a',
  door: '#345955',
  vent: '#626465',
  stripe: '#ecae2b',
  window: '#273842',
  white: '#e5dfcb',
  red: '#b44028',
  black: '#222421',
  paint: '#eca828',
  water: '#30777f',
  lamp: '#ffffef',
  slab: '#b5ac99',
}
export function material(name) {
  const c = canvas()
  function rect(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function line(x, y, X, Y, width, color) {
    c.lineWidth = width
    c.strokeStyle = color
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    c.stroke()
  }
  const base = palette[name]
  rect(0, 0, 256, 256, base)
  if (name === 'lamp') return new T.MeshBasicMaterial({ color: base })
  if (['brick', 'tile', 'blue', 'cement', 'slab'].includes(name)) {
    const w = name === 'brick' ? 64 : name === 'cement' ? 256 : name === 'slab' ? 128 : 32,
      h = name === 'brick' ? 24 + 8 : name === 'cement' ? 128 : w
    for (let j = 0; j < 256 / h; j++)
      for (let i = -1; i < 256 / w; i++) {
        let x = i * w + (name === 'brick' ? (j % 2) * 32 : 0),
          y = j * h
        rect(x, y, w, h, 'rgba(20,14,9,' + rand() * 0.19 + ')')
        rect(x, y, w, 2, '#26201b98')
        rect(x, y, 2, h, '#332e2588')
        rect(x, y + 2, w, 1, '#fffae78a')
        rect(x + 2, y, 1, h, '#fffae760')
        if (name === 'brick') {
          rect(x, y, w, 2, '#b19e88')
          rect(x, y, 2, h, '#aa9480')
        }
      }
  }
  if (name === 'stripe') for (let x = -256; x < 512; x += 64) line(x, 0, x - 256, 256, 23, '#211f1a')
  if (name === 'crate') {
    for (let i = 0; i < 256; i += 32) {
      rect(i, 0, 3, 256, '#412916')
      rect(i + 3, 0, 2, 256, '#d7aa69')
    }
    for (let i = 0; i < 750; i++) rect(rand() * 256, rand() * 256, 1, rand() * 80, '#3a1c0640')
    for (let i = 0; i < 4; i++) {
      c.translate(256, 0)
      c.rotate(Math.PI / 2)
      if (i < 2) {
        line(12, 12, 244, 244, 31, '#4e3019')
        line(12, 12, 244, 244, 24, '#c89456')
      }
      rect(0, 0, 256, 24, '#51311d')
      rect(0, 2, 256, 18, '#c3955c')
      for (let j = 10; j < 256; j += 58) rect(j, 8, 4, 4, '#35291e')
    }
    rect(89, 86, 78, 32, '#dfc99e')
    c.fillStyle = '#322510'
    c.font = 'bold 22px monospace'
    c.fillText('↑↑ 04', 94, 110)
  }
  if (name === 'window') {
    for (let i = 0; i < 2; i++) {
      rect(6 + i * 124, 6, 118, 242, i ? '#33424b' : '#42515a')
      for (let j = 0; j < 9; j++) rect(8 + i * 124, rand() * 220, 114, rand() * 12, '#b2c5cf11')
    }
    for (const x of [0, 118, 244]) rect(x, 0, 12, 256, '#dccfb3')
    for (const y of [0, 64, 244]) rect(0, y, 256, 12, '#beb598')
    rect(10, 82, 107, 160, '#191a1966')
  }
  if (['vent', 'iron', 'door', 'water'].includes(name)) {
    if (['vent', 'water'].includes(name)) {
      c.translate(256, 0)
      c.rotate(Math.PI / 2)
    }
    for (let i = 0; i < 256; i += 16) {
      rect(i, 0, 6, 256, '#15192155')
      rect(i, 0, 2, 256, '#0e121b72')
      rect(i + 6, 0, 2, 256, '#f8f6df60')
    }
    if (name === 'door') {
      for (let i = 0; i < 4; i++) {
        c.translate(256, 0)
        c.rotate(Math.PI / 2)
        rect(0, 0, 256, 6, '#162220')
      }
      rect(124, 0, 8, 256, '#122522')
      rect(112, 122, 32, 8, '#928068')
    }
  }
  for (let i = 0; i < 115; i++) {
    const x = rand() * 256,
      y = rand() * 256
    rect(x, y, rand() * 9, rand() * 55, '#2317060c')
  }
  if (['road', 'cement', 'stucco', 'slab'].includes(name))
    for (let i = 0; i < 4; i++) {
      let x = rand() * 256,
        y = rand() * 256
      for (let j = 0; j < 18; j++) {
        let X = x + rand() * 12 - 5,
          Y = y + rand() * 6
        line(x, y, X, Y, 1, '#271d1190')
        x = X
        y = Y
      }
    }
  c.globalCompositeOperation = 'overlay'
  for (const [n, a] of [
    [4, 0.15],
    [8, 0.11],
    [16, 0.09],
    [32, 0.09],
    [64, 0.1],
    [128, 0.09],
    [256, 0.135],
  ])
    noise(c, n, a)
  c.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 2300; i++)
    rect(rand() * 256, rand() * 256, rand() * 3, rand() * 2, rand() < 0.45 ? '#fffbd633' : '#1b100d38')
  return new T.MeshLambertMaterial({ map: texture(c), vertexColors: true, side: T.FrontSide })
}
export function sky() {
  const c = canvas(2048, 1024),
    g = c.createLinearGradient(0, 120, 0, 615)
  g.addColorStop(0, '#16478b')
  g.addColorStop(0.48, '#498ed0')
  g.addColorStop(0.78, '#dae5e3')
  g.addColorStop(1, '#fdfaf0')
  c.fillStyle = g
  c.fillRect(0, 0, 2048, 1024)
  const clouds = canvas(2048, 1024)
  clouds.fillStyle = '#808080'
  clouds.fillRect(0, 0, 2048, 1024)
  for (let i = 0; i < 8; i++) noise(clouds, 16 * 2 ** i, 0.46 * 0.55 ** i)
  let pixels = clouds.getImageData(0, 0, 2048, 620),
    a = pixels.data
  for (let i = 0; i < a.length; i += 4) {
    const n = a[i],
      y = Math.floor(i / 8192)
    a[i] = n + 91
    a[i + 1] = n + 93
    a[i + 2] = n + 98
    a[i + 3] = (n - 118) * 7 * Math.min(1, (610 - y) / 130)
  }
  clouds.putImageData(pixels, 0, 0)
  c.drawImage(clouds.canvas, 0, 0, 2048, 620, 280, 0, 2048, 620)
  c.drawImage(clouds.canvas, 0, 0, 2048, 620, -1768, 0, 2048, 620)
  for (let j = 0; j < 3; j++) {
    c.fillStyle = ['#a4b3bd', '#8597a1', '#73848a'][j]
    let r = 0
    for (let i = 0; i < 2048; i++) {
      r = r * 0.95 + rand() * 5 - 2.5
      c.fillRect(i, 477 + 12 * j + Math.sin(i * 0.022 + j) * 13 + Math.sin(i * 0.071) * 4 + r, 1, 190)
    }
  }
  const mesh = new T.Mesh(
    new T.SphereGeometry(8800, 48, 32),
    new T.MeshBasicMaterial({ map: texture(c), side: T.BackSide, fog: false, depthWrite: false }),
  )
  mesh.renderOrder = -10
  mesh.scale.y = 0.72
  return mesh
}
