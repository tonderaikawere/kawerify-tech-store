import fs from "node:fs"
import path from "node:path"

const projectRoot = process.cwd()

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://store.kawerifytech.com").replace(/\/$/, "")

const catalogPath = path.join(projectRoot, "data", "catalog.json")
const publicDir = path.join(projectRoot, "public")

/** @type {{ categories: Array<{slug:string}>, products: Array<{id:string}> }} */
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"))

const hashString = (s) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const mulberry32 = (seed) => {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const generateVariantIds = (baseProducts, targetCount = 120) => {
  const templates = baseProducts
  if (!templates.length) return []

  const ids = []
  for (let i = 0; i < targetCount; i++) {
    const template = templates[i % templates.length]
    const variant = Math.floor(i / templates.length) + 1
    const seed = hashString(`${template.id}:${variant}`)
    const rand = mulberry32(seed)

    // Keep deterministic behavior (even though sitemap only needs the id)
    rand()
    ids.push(`${template.id}-V${variant}`)
  }
  return ids
}

const now = new Date().toISOString()

const staticPaths = [
  "/",
  "/search",
  "/cart",
  "/wishlist",
  "/checkout",
  "/contact",
  "/about",
  "/shipping",
  "/returns",
  "/faq",
  "/legal",
  "/terms",
  "/privacy",
  "/cookies",
  "/payments",
  "/security",
  "/warranty",
  "/accessibility",
  "/disclaimer",
  "/sitemap",
]

const categoryUrls = (catalog.categories || []).map((c) => `${baseUrl}/category/${c.slug}/`)

const baseProductIds = (catalog.products || []).map((p) => p.id)
const variantProductIds = generateVariantIds(catalog.products || [], 120)

const productUrls = [...baseProductIds, ...variantProductIds].map((id) => `${baseUrl}/product/${id}/`)

const urls = [
  ...staticPaths.map((p) => `${baseUrl}${p === "/" ? "/" : `${p}/`}`),
  ...categoryUrls,
  ...productUrls,
]

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map((u) => {
      return `  <url>\n    <loc>${u}</loc>\n    <lastmod>${now}</lastmod>\n  </url>`
    })
    .join("\n") +
  `\n</urlset>\n`

const robots = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`

fs.mkdirSync(publicDir, { recursive: true })
fs.writeFileSync(path.join(publicDir, "sitemap.xml"), xml, "utf8")
fs.writeFileSync(path.join(publicDir, "robots.txt"), robots, "utf8")

console.log("Generated public/sitemap.xml and public/robots.txt")
