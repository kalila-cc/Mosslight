const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')

const root = path.resolve(__dirname, '..')
function appURL(html = process.argv[2]) {
  return pathToFileURL(html || path.join(root, 'dist/dev/app/index.html')).href
}
function artifact(name) {
  const dir = path.join(root, 'artifacts/tests')
  fs.mkdirSync(dir, {recursive: true})
  return path.join(dir, name)
}
module.exports = {root, appURL, artifact}
