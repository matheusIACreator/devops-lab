import { Article } from "@/components/article"
import { getDocuments } from "@/lib/docs"
export default function Page() { return <Article doc={getDocuments().find(doc => !doc.slug)!} /> }
