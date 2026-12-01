import { notFound } from "next/navigation"
import { Article } from "@/components/article"
import { getDocuments } from "@/lib/docs"
export const dynamicParams = false
export function generateStaticParams() { return getDocuments().filter(doc => doc.slug).map(doc => ({ slug: doc.slug.split("/") })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const value = (await params).slug.join("/")
  return { title: getDocuments().find(item => item.slug === value)?.title || "Documentação" }
}
export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const slug = (await params).slug.join("/")
  const doc = getDocuments().find(item => item.slug === slug)
  if (!doc) notFound()
  return <Article doc={doc} />
}
