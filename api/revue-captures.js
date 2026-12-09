import { list, put } from "@vercel/blob"

const WIDTHS = new Set(["320", "768", "1024", "1280", "1903"])
const PAGES = new Set([
  "accueil",
  "accueil--menu",
  "accueil--recherche",
  "histoires",
  "billet-ocean-liberty",
  "informations-pratiques",
  "collections",
  "collection-en-mer",
  "carte",
  "jeunesse",
  "jeu-puzzle-rade",
])
const TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
}
const MAX_BYTES = 4 * 1024 * 1024

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  })
}

export async function GET() {
  const captures = {}
  let cursor
  do {
    const result = await list({ prefix: "revue/", cursor, limit: 1000 })
    for (const blob of result.blobs) {
      const match = blob.pathname.match(/^revue\/(\d+)\/([a-z0-9-]+)\.(png|jpe?g|webp)$/)
      if (!match || !WIDTHS.has(match[1]) || !PAGES.has(match[2])) continue
      const key = `${match[1]}/${match[2]}`
      const stamp = new Date(blob.uploadedAt).getTime()
      if (!captures[key] || stamp > captures[key].stamp) {
        captures[key] = { url: `${blob.url}?v=${stamp}`, stamp }
      }
    }
    cursor = result.hasMore ? result.cursor : undefined
  } while (cursor)

  const flat = {}
  for (const [key, value] of Object.entries(captures)) {
    flat[key] = { url: value.url, updatedAt: value.stamp }
  }
  return json(flat)
}

export async function POST(request) {
  let form
  try {
    form = await request.formData()
  } catch {
    return json({ error: "Envoi illisible." }, 400)
  }

  const width = String(form.get("width") || "")
  const page = String(form.get("page") || "")
  const file = form.get("file")
  if (!WIDTHS.has(width) || !PAGES.has(page)) {
    return json({ error: "Cette vue n’a pas de capture d’intégration." }, 400)
  }
  if (!file || typeof file === "string") return json({ error: "Fichier manquant." }, 400)

  const ext = TYPES[file.type]
  if (!ext) return json({ error: "Le fichier doit être une image PNG, JPEG ou WebP." }, 400)
  if (file.size > MAX_BYTES) return json({ error: "L’image dépasse 4 Mo." }, 400)

  const blob = await put(`revue/${width}/${page}.${ext}`, file, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: file.type,
    cacheControlMaxAge: 60,
  })
  const stamp = Date.now()
  return json({ key: `${width}/${page}`, url: `${blob.url}?v=${stamp}`, updatedAt: stamp })
}
