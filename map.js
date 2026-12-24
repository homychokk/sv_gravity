export const spots = [
  ['FREESTYLE', 0, 0, 520],
  ['BHOP', -1400, 24, 830],
  ['KZ', -980, 0, -550],
  ['SURF', 1430, 510, 860],
  ['LONGJUMP', -306, 16, 1450],
  ['БАССЕЙН', 0, -174, -1040],
  ['ПОДЗЕМЕЛЬЕ', 790, -310, 1000],
  ['ОБЛАКА', 200, 1760, -1550],
]
export function industrial() {
  const blocks = [],
    lines = [],
    signs = [],
    lights = [],
    portals = []
  function box(x, y, z, w, h, d, m = 'cement', type = 'block', r = 0) {
    const o = { x, y, z, w, h, d, m, type, r }
    blocks.push(o)
    return o
  }
  const trim = (x, y, z, w, h, d, m) => box(x, y, z, w, h, d, m, 'detail')
  function sign(x, y, z, w, h, str, color = '#f2e8cc', bg = '#22404a', r = 0) {
    signs.push({ x, y, z, w, h, str, color, bg, r })
  }
  function line(a, b, r = 2, m = 'metal', bend = 0) {
    lines.push({ a, b, r, m, bend })
  }
  function ladder(x, y, z, h, r = 0) {
    box(x, y, z, 42, h, 8, 'metal', 'ladder', r)
    for (let i = 0; i < h; i += 14) trim(x, y + i, z, r ? 6 : 42, 4, r ? 42 : 6, 'metal')
    for (let i of [-20, 20]) trim(x + (r ? 0 : i), y, z + (r ? i : 0), 5, h + 18, 5, 'metal')
  }
  function crate(x, y, z, s = 54) {
    box(x, y, z, s, s, s, 'crate')
  }
  function lamp(x, z) {
    box(x, 0, z, 9, 221, 9, 'metal')
    line([x, 220, z], [x + 38, 236, z], 4)
    trim(x + 45, 231, z, 30, 7, 14, 'black')
    trim(x + 45, 229, z, 26, 2, 12, 'lamp')
  }
  function stair(x, y, z, n, dir = 1) {
    for (let i = 0; i < n; i++) box(x, y, z + dir * i * 24, 104, (i + 1) * 15, 24, 'slab')
  }
  function gate(x, y, z, to, label) {
    box(x, y, z, 92, 4, 70, 'stripe')
    sign(x, y + 24, z - 29, 90, 20, label)
    portals.push({ x, y, z, to })
  }
  // Basement entrances in the south and the empty pool
  box(0, -40, 100, 4000, 40, 2000, 'slab')
  box(-710, -40, 1450, 2580, 40, 700, 'road')
  box(1510, -40, 1450, 980, 40, 700, 'road')
  box(0, -40, -1650, 4000, 40, 300, 'road')
  for (let x of [-1200, 1200]) box(x, -40, -1200, 1600, 40, 600, 'road')
  for (let s of [-1, 1]) {
    box(s * 1990, 0, 0, 20, 280, 3600, 'brick')
    box(0, 0, s * 1790, 4000, 280, 20, 'cement')
    for (let j = -4; j <= 4; j++) {
      let H = 320 + ((j * j * 173) % 406)
      trim(j * 520, -80, s * 2300, 420, H, 370, 'cement')
      for (let y = 10; y < H - 110; y += 88) trim(j * 520, y, s * 2110, 398, 41, 10, 'window')
    }
  }
  // Residential facades facing the square
  for (let z of [220, -540]) {
    box(-564, 0, z, 328, 520, 650, 'stucco')
    box(-564, 520, z, 350, 18, 670, 'cement')
    for (let i = 0; i < 5; i++) {
      let y = i * 102
      trim(-399, y, z, 4, 6, 650, 'white')
      for (let j = -3; j <= 3; j++) {
        let Z = z + j * 88
        trim(-398, y + 30, Z, 6, 54, 46, 'window')
        box(-394, y + 26, Z, 12, 5, 52, 'cement')
        if (j === 2 || j === -2) {
          box(-369, y + 12, Z, 66, 8, 86)
          trim(-337, y + 20, Z, 4, 32, 86, i % 2 ? 'iron' : 'white')
          for (let k of [-42, 42]) trim(-368, y + 20, Z + k, 60, 32, 4, 'iron')
        } else if ((j + i) % 3 === 0) {
          box(-382, y + 35, Z + 33, 34, 25, 36, 'white')
          trim(-364, y + 38, Z + 33, 3, 19, 29, 'vent')
        }
      }
    }
    ladder(-386, 0, z - 293, 542, 1)
    for (let j of [-300, 120]) line([-390, 0, z + j], [-390, 520, z + j], 5)
    for (let k = 0; k < 4; k++) trim(-600, 30 + k * 108, z + 327, 205, 50, 5, 'window')
    box(-510, 538, z, 114, 50, 96, 'iron')
  }
  box(-510, 527, -160, 80, 10, 140, 'metal')
  // Factory and loading bay
  box(614, 0, 30, 388, 372, 1040, 'brick')
  box(614, 372, 30, 410, 14, 1060, 'cement')
  for (let i = -5; i <= 5; i++) {
    const z = 30 + i * 94
    trim(417, 0, z - 42, 14, 372, 12, 'cement')
    for (let j = 0; j < 3; j++) trim(416, 60 + j * 103, z, 9, 68, 66, 'window')
  }
  for (let z of [300, -240]) {
    trim(409, 0, z, 22, 121, 165, 'door')
    box(375, 121, z, 90, 8, 204, 'iron')
    trim(329, 121, z, 3, 8, 204, 'stripe')
  }
  sign(406, 308, 60, 240, 56, 'ЗАВОД   №  7', '#fff2cc', '#983426', -1)
  ladder(399, 0, 489, 388, 1)
  for (let z of [-470, -130, 440]) {
    box(375, 0, z, 15, 192, 15, 'metal')
    line([375, 195, z], [415, 195, z], 10)
  }
  line([364, 198, -496], [364, 198, 544], 21, 'metal')
  box(364, 210, 25, 34, 8, 1040, 'metal')
  for (let z of [-330, 370]) {
    line([-395, 300, z], [420, 253, z - 160], 1.7, 'black', 63)
    line([-395, 321, z], [420, 277, z - 160], 1.4, 'black', 60)
  }
  // Central warehouse, open at ground level
  box(20, 215, -742, 624, 16, 310, 'metal')
  box(20, 146, -596, 624, 70, 16, 'iron')
  for (let x of [-284, 324]) box(x, 0, -742, 16, 215, 310, 'brick')
  for (let x of [-194, 234]) box(x, 0, -597, 182, 146, 18, 'brick')
  for (let x of [-105, 145]) trim(x, 0, -585, 12, 146, 6, 'stripe')
  sign(20, 181, -585, 315, 47, 'СКЛАД   •   03', '#f6e5bb', '#893326')
  sign(-206, 77, -586, 86, 86, '03', '#f0dec0', '#663629')
  for (let i = 0; i < 14; i++) crate(i % 2 ? -194 : 230, Math.floor(i / 6) * 55, -660 - (i % 6) * 34, 55)
  for (let x of [-130, 160]) {
    trim(x, 209, -742, 86, 5, 18, 'lamp')
    lights.push([x, 170, -742])
  }
  ladder(308, 0, -574, 233)
  box(372, 225, -540, 144, 12, 62, 'iron')
  for (let x of [180, 286, 956]) {
    const h = x === 180 ? 840 : 654
    line([x, 0, -1120], [x, h, -1120], 45, 'brick')
    for (let i = 0; i < 3; i++) line([x, h - i * 92, -1120], [x, h - i * 92 - 46, -1120], 46, 'white')
    line([x, h, -1120], [x, h + 12, -1120], 49, 'metal')
  }
  // Yard furniture, paint, utility shed
  for (let x of [-140, 140]) {
    for (let i = -5; i < 6; i++) trim(x, 0.55, i * 113, 5, 0.25, 82, 'paint')
    trim(x * 1.52, 0.55, 174, 144, 0.2, 5, 'paint')
  }
  for (let [x, z] of [
    [-234, 290],
    [-163, 280],
    [-240, 217],
    [250, -330],
    [194, -325],
    [214, 400],
    [-262, -299],
  ])
    crate(x, 0, z, 66)
  crate(-230, 66, 286, 61)
  crate(247, 66, -332, 57)
  for (let [x, z] of [
    [-290, -64],
    [272, 205],
    [320, -450],
    [-880, 740],
    [1010, 830],
  ])
    lamp(x, z)
  box(230, 0, 42, 158, 96, 160, 'cement')
  trim(230, 8, 123, 136, 80, 4, 'door')
  box(230, 96, 42, 178, 10, 180, 'metal')
  sign(230, 68, 127, 68, 22, 'ОПАСНО', '#22231e', '#e8af38')
  crate(176, 0, 161, 45)
  box(-248, 0, -241, 176, 46, 54, 'cement')
  box(-281, 46, -288, 92, 38, 70, 'iron')
  box(-265, 84, -371, 130, 38, 60, 'cement')
  // Garage cooperative and scaffolding
  for (let i = 0; i < 6; i++) {
    let x = -1110 + i * 177
    box(x, 0, 946, 176, 125, 236, 'brick')
    trim(x, 0, 826, 150, 108, 8, i % 2 ? 'door' : 'iron')
    sign(x, 87, 820, 30, 16, '0' + (i + 1))
    box(x, 125, 946, 180, 7, 250, 'cement')
  }
  ladder(-1000, 0, 813, 136)
  for (let i = 0; i < 9; i++) {
    box(-790, i * 42, 540 - i * 120, 103, 10, 76, 'metal')
    for (let k of [-40, 40]) trim(-790 + k, 0, 540 - i * 120, 6, 425, 6, 'iron')
  }
  // A narrow service catwalk between the garage and the factory
  box(376, 156, 705, 68, 9, 364, 'iron')
  for (let z of [540, 860]) box(376, 0, z, 12, 156, 12, 'metal')
  ladder(325, 0, 800, 168, 1)
  for (let i = 0; i < 8; i++) {
    box(1110, 0, -400 + i * 116, 10, 86, 10, 'metal')
    if (i < 7) box(1110, 0, -342 + i * 116, 6, 66, 106, 'iron')
  }
  // Court
  box(684, 0, 843, 505, 1, 440, 'road')
  for (let s of [-1, 1]) {
    trim(684 + s * 205, 1, 843, 4, 1, 416, 'white')
    trim(684, 1, 843 + s * 206, 412, 1, 4, 'white')
  }
  box(684, 0, 650, 8, 165, 8, 'metal')
  box(684, 120, 660, 96, 56, 8, 'white')
  for (let i = 0; i < 16; i++) {
    const pt = (j) => [684 + 16 * Math.sin((j * Math.PI) / 8), 128, 685 + 16 * Math.cos((j * Math.PI) / 8)]
    line(pt(i), pt(i + 1), 2, 'red')
  }
  // Bhop
  box(-1400, 0, 830, 310, 24, 168, 'iron')
  for (let i = 0; i < 12; i++) {
    const x = -1400 + Math.sin(i * 1.5) * 65,
      z = 665 - 145 * i,
      y = 22 + (i % 4) * 10
    box(x, 0, z, 99, y, 82)
    box(x, y, z, 101, 5, 84, 'stripe')
  }
  sign(-1400, 90, -1090, 212, 54, 'BHOP')
  // KZ tower
  box(-1070, 0, -890, 180, 728, 180, 'brick')
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 4,
      x = -1070 + 165 * Math.sin(a),
      z = -890 + 165 * Math.cos(a)
    box(x, 34 + i * 40, z, 70, 9, 70, i % 2 ? 'iron' : 'slab')
  }
  gate(-1070, 728, -890, 7, '↑ SKY')
  sign(-1070, 188, -797, 122, 60, 'KZ')
  // Surf, high edges toward outside
  stair(1430, 0, 1720, 34, -1)
  box(1430, 0, 863, 510, 510, 128, 'cement')
  sign(1430, 564, 794, 190, 42, 'SURF')
  for (let i = 0; i < 3; i++) {
    let x = 1430 + (i % 2 ? 70 : -70)
    for (let s of [-1, 1])
      box(
        x + s * 154,
        186 - i * 90,
        530 - 548 * i,
        142,
        294,
        545,
        i % 2 ? 'stucco' : 'blue',
        'ramp',
        s < 0 ? 2 : 0,
      )
  }
  box(1430, 0, -1070, 630, 35, 342, 'iron')
  // Long jump with marked takeoff
  for (let x of [-306, 306]) box(x, 0, 1440, 404, 16, 320, 'cement')
  for (let i = 0; i < 9; i++) {
    trim(-104 - i * 32, 16, 1440, 3, 1, 320, 'paint')
    trim(104 + i * 32, 16, 1440, 3, 1, 320, 'paint')
  }
  sign(0, 78, 1230, 298, 48, 'LONGJUMP   /   208')
  // Drained pool and tunnels
  box(0, -190, -1200, 800, 16, 600, 'blue')
  for (let x of [-390, 390]) box(x, -174, -1200, 20, 174, 600, 'blue')
  for (let z of [-910, -1490]) box(0, -174, z, 760, 174, 20, 'tile')
  ladder(0, -174, -932, 180)
  gate(-300, -174, -1400, 6, '↓  B2')
  box(0, -336, 0, 3990, 16, 3590, 'cement')
  box(0, -320, 0, 3988, 10, 3588, 'water')
  stair(841, -310, 1130, 21)
  for (let x of [585, 1009]) box(x, -310, 400, 20, 310, 2760, 'tile')
  for (let z = -980; z <= 1020; z += 250) {
    trim(790, -53, z, 126, 13, 16, 'lamp')
    lights.push([790, -110, z])
    line([632, -92, z], [632, -92, z + 250], 25, 'metal')
  }
  for (let x of [-1988, 1988]) box(x, -320, 0, 20, 320, 3596)
  for (let z of [-1788, 1788]) box(0, -320, z, 3990, 320, 20)
  gate(1400, -310, -1490, 5, 'POOL')
  gate(-1650, -310, 1250, 7, '?')
  for (let x of [-1760, -1510]) box(x, -310, 1240, 22, 260, 364, 'tile')
  box(-1635, -310, 1411, 244, 260, 22, 'tile')
  box(-1696, -310, 1065, 124, 260, 22, 'tile')
  trim(-1635, -58, 1240, 112, 12, 22, 'lamp')
  lights.push([-1635, -120, 1240])
  // Stairway and floating course
  for (let i = 0; i < 98; i++) box(-1850, 15 * i, 1420 - i * 28, 104, 15, 28, 'slab')
  gate(-1850, 1470, -1296, 7, 'SKY')
  for (let i = 0; i < 21; i++) {
    const x = 200 + Math.sin(i * 0.72) * 122,
      z = -1550 + 145 * i,
      y = 1744 + i * 22
    box(x, y, z, 112, 16, 92, 'slab')
    if (i === 20) gate(x, y + 16, z, 0, 'HOME')
  }
  // Rooftop air duct with two openings
  for (let x of [504, 602]) box(x, 386, 5, 8, 66, 360, 'iron')
  box(553, 452, 5, 106, 8, 360, 'vent')
  // Distant skyline
  for (let s of [-1, 1])
    for (let i = -6; i <= 6; i++) {
      const h = 265 + (Math.abs(i * 341) % 550)
      trim(s * 2430, 0, i * 395, 560, h, 368, 'stucco')
      for (let j = 50; j < h - 60; j += 100) trim(s * 2145, j, i * 395, 12, 48, 320, 'window')
    }
  for (let x of [1130, -1640]) {
    for (let s of [-1, 1])
      for (let k of [-1, 1]) line([x + s * 90, 0, -1470 + k * 90], [x + s * 37, 860, -1470 + k * 37], 7)
    for (let i = 0; i < 8; i++) {
      let a = 90 - i * 6
      for (let s of [-1, 1])
        line([x + s * a, i * 106, -1470 + a], [x - s * (a - 6), 106 * (i + 1), -1476 + a], 5)
    }
    box(x, 855, -1470, 171, 13, 171, 'metal')
  }
  return { blocks, lines, lights, signs, portals }
}
