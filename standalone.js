import { readFile, writeFile } from 'node:fs/promises'
const read = (path) => readFile('dist/' + path, 'utf8')
let html = await read('index.html')
const script = html.match(/<script[^>]+src="\/([^"]+)"[^>]*><\/script>/)
const css = html.match(/<link[^>]+href="\/(.+?\.css)"[^>]*>/)
const js = await read(script[1]),
  styles = await read(css[1])
const license = await readFile('node_modules/three/LICENSE', 'utf8')
html = html
  .replace(css[0], () => '<style>' + styles + '</style>')
  .replace(script[0], () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script>')
await writeFile('dist/VELOCITY.html', html + '\n<!--\n' + license + '\n-->')
