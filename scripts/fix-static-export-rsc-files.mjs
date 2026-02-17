import fs from "node:fs"
import path from "node:path"

const projectRoot = process.cwd()
const outDir = path.join(projectRoot, "out")

const isFile = (p) => {
  try {
    return fs.statSync(p).isFile()
  } catch {
    return false
  }
}

const ensureDir = (dir) => {
  fs.mkdirSync(dir, { recursive: true })
}

const copyFileSafe = (src, dest) => {
  ensureDir(path.dirname(dest))
  fs.copyFileSync(src, dest)
}

const walkDirs = (root) => {
  /** @type {string[]} */
  const stack = [root]
  /** @type {string[]} */
  const dirs = []

  while (stack.length) {
    const current = stack.pop()
    if (!current) continue
    dirs.push(current)

    const entries = fs.readdirSync(current, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory()) {
        stack.push(path.join(current, entry.name))
      }
    }
  }

  return dirs
}

if (!fs.existsSync(outDir)) {
  console.error("Missing out/ directory. Run your export build first.")
  process.exit(1)
}

// For each route folder, Next export produces:
// - __next.<route>.txt
// - __next.<route>/$d$param.txt
// - __next.<route>/$d$param/__PAGE__.txt
// But the runtime sometimes requests:
// - __next.<route>.$d$param.txt
// - __next.<route>.$d$param.__PAGE__.txt
// This script creates the dot-named files by copying from the existing folder structure.

let created = 0

const dirs = walkDirs(outDir)
for (const dir of dirs) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isDirectory()) continue

    // Match directories like: __next.category or __next.product or __next.cart or __next.contact
    if (!entry.name.startsWith("__next.")) continue

    const baseName = entry.name // e.g. __next.category
    const basePath = path.join(dir, baseName)

    // Look for dynamic param dirs inside, e.g. $d$slug, $d$id
    const inner = fs.readdirSync(basePath, { withFileTypes: true }).filter((e) => e.isDirectory())

    for (const innerDir of inner) {
      if (!innerDir.name.startsWith("$d$")) continue

      const param = innerDir.name // e.g. $d$slug
      const srcParamTxt = path.join(basePath, `${param}.txt`)
      const srcPageTxt = path.join(basePath, param, "__PAGE__.txt")

      // Create dot-named equivalents in the route folder.
      const destParamTxt = path.join(dir, `${baseName}.${param}.txt`)
      const destPageTxt = path.join(dir, `${baseName}.${param}.__PAGE__.txt`)

      if (isFile(srcParamTxt) && !fs.existsSync(destParamTxt)) {
        copyFileSafe(srcParamTxt, destParamTxt)
        created++
      }

      if (isFile(srcPageTxt) && !fs.existsSync(destPageTxt)) {
        copyFileSafe(srcPageTxt, destPageTxt)
        created++
      }
    }
  }
}

console.log(`Created ${created} missing RSC export file(s) in out/.`)
