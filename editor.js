import { palette } from './materials.js'
const presets = {
  block: ['Блок', 96, 64, 96, 'cement'],
  platform: ['Платформа', 160, 12, 120, 'slab'],
  ramp: ['Рампа', 144, 92, 140, 'iron'],
  crate: ['Ящик', 64, 64, 64, 'crate'],
  wall: ['Стена', 192, 144, 16, 'brick'],
  stairs: ['Ступени', 96, 96, 156, 'cement'],
  ladder: ['Лестница', 44, 192, 6, 'metal'],
}
const $ = (id) => document.getElementById(id)
const dims = ['x', 'y', 'z', 'w', 'h', 'd'],
  names = ['X', 'Y', 'Z', 'Шир.', 'Выс.', 'Глуб.']
export function validate(data) {
  if (
    !Array.isArray(data) ||
    data.length > 500 ||
    data.some(
      (o) =>
        !o ||
        !Object.hasOwn(presets, o.type) ||
        !Object.hasOwn(palette, o.m) ||
        ![0, 1, 2, 3].includes(o.r) ||
        dims.some(
          (k, i) => !Number.isFinite(o[k]) || (i < 3 ? Math.abs(o[k]) > 12000 : o[k] < 2 || o[k] > 1024),
        ),
    )
  )
    throw Error('Неверные данные карты')
  return data
}
function parts(o, id) {
  const { x, y, z, w, h, d, r, type } = o
  if (type !== 'stairs' && type !== 'ladder') return [{ ...o, id }]
  const n = Math.ceil(h / 16)
  return Array.from({ length: n }, (_, i) => {
    let offset = ((i + 0.5) / n - 0.5) * d
    return type === 'stairs'
      ? {
          ...o,
          id,
          x: x + offset * [0, 1, 0, -1][r],
          z: z + offset * [1, 0, -1, 0][r],
          d: d / n,
          h: (h * (i + 1)) / n,
          type: 'block',
        }
      : { ...o, id, y: y + (i * h) / n, h: 4, type: 'detail' }
  }).concat(type === 'ladder' ? [{ ...o, id }] : [])
}
export function editor(view, change, open) {
  let objects = [],
    history = [],
    selected,
    hit
  const key = 'velocity-build-v1'
  $('build').innerHTML = `<label>Объект<select id="type">${Object.entries(presets)
    .map(([v, [s]]) => '<option value="' + v + '">' + s + '</option>')
    .join('')}</select></label>
 <label>Текстура<select id="m">${Object.keys(palette)
   .map((v) => '<option>' + v + '</option>')
   .join('')}</select></label>
 <div class="fields">${dims.map((k, i) => '<label>' + names[i] + '<input type="number" id="' + k + '"></label>').join('')}</div>
 <label>Поворот<select id="r"><option value="0">0°</option><option value="1">90°</option><option value="2">180°</option><option value="3">270°</option></select></label>
 <label>Сетка<select id="snap"><option>8</option><option>16</option><option>32</option><option value="1">Выкл.</option></select></label>
 <div id="actions"><button id="save"></button><button id="new">Новый у прицела</button><button id="delete">Удалить</button><button id="undo">Отменить</button><button id="export">Экспорт JSON</button><button id="import">Импорт JSON</button></div>
 <input type="file" id="file" accept=".json" hidden><p id="feedback"></p><p>Наведите прицел на постройку и нажмите E для изменения. Y — высота основания. Автосохранение в этом браузере.</p>`
  function refresh() {
    change(objects.flatMap(parts))
    $('feedback').textContent = 'Объектов: ' + objects.length
    $('undo').disabled = !history.length
  }
  try {
    objects = validate(JSON.parse(localStorage.getItem(key) || '[]'))
    refresh()
  } catch {
    refresh()
    $('feedback').textContent = 'Ошибка чтения сохранения'
  }
  function commit(next) {
    validate(next)
    localStorage.setItem(key, JSON.stringify(next))
    history.push(objects)
    if (history.length > 60) history.shift()
    objects = next
    refresh()
    form()
  }
  function form(id) {
    selected = id
    $('delete').disabled = id == null
    $('save').textContent = id == null ? 'Создать' : 'Применить №' + (id + 1)
    if (id != null) for (const k of [...dims, 'type', 'm', 'r']) $(k).value = objects[id][k]
    else preset()
  }
  function preset() {
    const [, w, h, d, m] = presets[$('type').value]
    Object.entries({ w, h, d, m }).forEach(([k, v]) => ($(k).value = v))
    if (selected == null) position()
  }
  const snap = (v) => Math.round(v / +$('snap').value) * +$('snap').value
  function position() {
    const { p, n } = hit,
      r = +$('r').value % 2
    $('x').value = snap(p.x + (n.x * +$(r ? 'd' : 'w').value) / 2)
    $('z').value = snap(p.z + (n.z * +$(r ? 'w' : 'd').value) / 2)
    $('y').value = snap(p.y + (n.y < 0 ? -$('h').value : 0))
  }
  $('snap').onchange = () => {
    if (selected == null) position()
  }
  $('new').onclick = () => form()
  $('type').onchange = preset
  $('save').onclick = () => {
    const next = objects.slice(),
      o = { type: $('type').value, m: $('m').value, r: +$('r').value }
    dims.forEach((k, i) => (o[k] = i < 3 ? snap(+$(k).value) : +$(k).value))
    next[selected ?? next.length] = o
    try {
      commit(next)
    } catch {
      $('feedback').textContent = 'Проверьте размер (2–1024), координаты и лимит 500 объектов.'
    }
  }
  $('delete').onclick = () => commit(objects.filter((_, i) => i !== selected))
  $('undo').onclick = () => {
    objects = history.pop()
    localStorage.setItem(key, JSON.stringify(objects))
    refresh()
    form()
  }
  $('export').onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(objects)], { type: 'application/json' }))
    a.download = 'industrial-summer.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  $('import').onclick = () => $('file').click()
  $('file').onchange = async (e) => {
    try {
      const file = e.target.files[0]
      if (file.size > 500000) throw Error()
      commit(JSON.parse(await file.text()))
    } catch {
      $('feedback').textContent = 'Импорт отменён. Проверьте формат JSON.'
    }
    e.target.value = ''
  }
  return (select = false) => {
    hit = view.pick()
    if (select && hit.id == null) return false
    form(select ? hit.id : undefined)
    open('build')
    return true
  }
}
