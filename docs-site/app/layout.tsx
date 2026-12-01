import type { Metadata } from "next"
import Link from "next/link"
import { Code2 } from "lucide-react"
import { DocNav } from "@/components/doc-nav"
import { getDocuments } from "@/lib/docs"
import "./globals.css"
import "./docs.css"
export const metadata: Metadata = { title: { default: "DevOps Lab · Documentação", template: "%s · DevOps Lab" }, description: "Guias e referência de um laboratório Azure com Terraform e GitHub Actions." }
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const entries = getDocuments().map(doc => ({ slug: doc.slug, title: doc.title, section: doc.section, description: doc.description, search: (doc.title + " " + doc.content).toLocaleLowerCase("pt") }))
  return <html lang="pt-BR" className="dark"><body><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><DocNav entries={entries} /><div className="docs-main"><header className="docs-topbar"><Link href="/">Biblioteca do projeto</Link><div><a href="https://github.com/matheusIACreator/devops-lab/actions">Automações</a><a href="https://github.com/matheusIACreator/devops-lab" aria-label="Repositório no GitHub"><Code2 size={19} /></a></div></header><main id="conteudo">{children}</main><footer className="docs-footer"><span>DevOps Lab · Documentação aberta</span><span>Next.js / shadcn / GitHub Pages</span></footer></div></body></html>
}
