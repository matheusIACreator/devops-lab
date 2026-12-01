import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

export type Doc = { slug: string; title: string; section: string; content: string; description: string }
const root = path.resolve(process.cwd(), "../docs")
const order = ["", "guides/quickstart", "guides/architecture", "guides/delivery", "guides/drift", "guides/operations", "reference/terraform"]
export function getDocuments(): Doc[] {
  function walk(directory: string): string[] {
    return readdirSync(directory, { withFileTypes: true }).flatMap(entry =>
      entry.isDirectory() ? walk(path.join(directory, entry.name)) : entry.name.endsWith(".md") ? [path.join(directory, entry.name)] : []
    )
  }
  return walk(root).map(file => {
    const content = readFileSync(file, "utf8")
    const slug = path.relative(root, file).replaceAll("\\", "/").replace(/\.md$/, "").replace(/^index$/, "")
    const title = content.match(/^# (.+)$/m)?.[1] || slug
    const description = content.split("\n").find(line => line.trim() && !line.startsWith("#") && !line.startsWith("<!--")) || ""
    return { slug, title, section: slug.startsWith("reference/") ? "Referência" : slug ? "Guias" : "Visão geral", content, description }
  }).sort((a, b) => {
    const ai = order.indexOf(a.slug), bi = order.indexOf(b.slug)
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi) || a.title.localeCompare(b.title)
  })
}
export function headingId(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}
