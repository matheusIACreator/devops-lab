"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { BookOpen, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
type Entry = { slug: string; title: string; section: string; description: string; search: string }
export function DocNav({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("")
  const pathname = usePathname().replace(/\/$/, "") || "/"
  const normalized = query.toLocaleLowerCase("pt")
  const filtered = entries.filter(entry => entry.search.includes(normalized))
  return <aside className="docs-sidebar">
    <Link href="/" className="docs-brand"><span className="brand-icon"><BookOpen size={22} /></span><span>devops<span className="brand-divider">/</span>lab<small>DOCUMENTAÇÃO</small></span></Link>
    <div className="search-field"><Search size={16} /><Input aria-label="Buscar documentação" placeholder="Buscar nos guias..." value={query} onChange={event => setQuery(event.target.value)} /></div>
    <nav aria-label="Documentação">
      {["Visão geral", "Guias", "Referência"].map(section => {
        const group = filtered.filter(entry => entry.section === section)
        return group.length ? <div className="nav-section" key={section}><p>{section}</p>{group.map(entry => {
          const href = entry.slug ? "/" + entry.slug + "/" : "/"
          const active = pathname === href.replace(/\/$/, "") || (href === "/" && pathname === "/")
          return <Link key={entry.slug} href={href} aria-current={active ? "page" : undefined} className={active ? "nav-link selected" : "nav-link"}>{entry.title}</Link>
        })}</div> : null
      })}
      {!filtered.length && <p className="no-results" role="status">Nenhum guia encontrado.</p>}
    </nav>
    <div className="sidebar-note"><strong>Do código para o guia.</strong><p>Referências geradas do Terraform e guias versionados com o projeto.</p><a href="https://github.com/matheusIACreator/devops-lab" target="_blank" rel="noreferrer">Ver repositório</a></div>
  </aside>
}
