import { Link } from "react-router"
import { useRemote } from "@/features/workspace/application/useRemote"
import type { LegalDocument } from "@/features/workspace/domain/contracts"
import {
  Loading,
  Notice,
  Panel,
} from "@/features/workspace/presentation/components"

export function PublicLegalPage() {
  const documents = useRemote<LegalDocument[]>("/legal/documents/current")
  return (
    <main className="real-app">
      <Link to="/" className="real-link">
        ← Volver al inicio
      </Link>
      <Panel title="Términos y privacidad">
        {documents.loading ? (
          <Loading />
        ) : documents.error ? (
          <Notice error>{documents.error}</Notice>
        ) : documents.data?.length ? (
          documents.data.map((document) => (
            <article key={document.id}>
              <h2>{document.title}</h2>
              <p>Versión {document.version}</p>
              <div className="real-legal-body">{document.body}</div>
            </article>
          ))
        ) : (
          <Notice>
            No hay documentos legales disponibles. Contacta al equipo antes de
            registrarte.
          </Notice>
        )}
      </Panel>
    </main>
  )
}
