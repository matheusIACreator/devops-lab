import Link from "next/link"
import path from "node:path"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Children, isValidElement, type ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { headingId, type Doc } from "@/lib/docs"
function textOf(children: ReactNode): string {
  return Children.toArray(children).map(child => typeof child === "string" || typeof child === "number" ? String(child) : isValidElement<{ children?: ReactNode }>(child) ? textOf(child.props.children) : "").join("")
}
export function Article({ doc }: { doc: Doc }) {
  const headings = [...doc.content.matchAll(/^## (.+)$/gm)].map(match => match[1])
  function localHref(href: string) {
    if (!/^[^:]+\.md(?:#.*)?$/.test(href)) return href
    const [file, fragment] = href.split("#")
    const slug = path.posix.normalize(path.posix.join(path.posix.dirname((doc.slug || "index") + ".md"), file)).replace(/\.md$/, "").replace(/^index$/, "")
    return "/" + (slug ? slug + "/" : "") + (fragment ? "#" + fragment : "")
  }
  return <div className="reading-grid"><article className="article">
    <div className="article-meta"><span>{doc.section}</span><Badge variant="outline">DevOps Lab</Badge></div>
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
      h2: ({ children }) => <h2 id={headingId(textOf(children))}>{children}</h2>,
      h3: ({ children }) => <h3 id={headingId(textOf(children))}>{children}</h3>,
      a: ({ href, children }) => { const destination = localHref(href || "#"); return destination.startsWith("/") ? <Link href={destination}>{children}</Link> : <a href={destination}>{children}</a> },
      table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
    }}>{doc.content}</ReactMarkdown>
    {!doc.slug && <div className="guide-cards">{[
      { href: "/guides/quickstart/", label: "Primeiros passos", detail: "Da instalação ao primeiro teste local." },
      { href: "/guides/drift/", label: "Operação contínua", detail: "Encontre mudanças fora do código." },
      { href: "/reference/terraform/", label: "Referência técnica", detail: "Consulte inputs, recursos e outputs." },
    ].map(item => <Card key={item.href}><CardContent><Link href={item.href}><strong>{item.label}</strong><p>{item.detail}</p></Link></CardContent></Card>)}</div>}
    <div className="article-end"><span>Conteúdo versionado no repositório</span><a href={"https://github.com/matheusIACreator/devops-lab/blob/main/docs/" + (doc.slug || "index") + ".md"}>Editar esta página</a></div>
  </article><aside className="contents"><p>NESTA PÁGINA</p><nav aria-label="Nesta página">{headings.map(heading => <a href={"#" + headingId(heading)} key={heading}>{heading}</a>)}</nav><div className="contents-note">Este portal explica o projeto.<br />O estado real está nas execuções do Actions.</div></aside></div>
}
