import Link from 'next/link'
import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import TexteEnLigne, { type Segment } from '@/components/TexteEnLigne'
import { assetPath } from '@/lib/asset-path'
import * as st from '@/components/stylesContenu'
// Textes exacts extraits de Contenus/reglements et formulaire d'inscription/reglements.html (texte seulement)
import donnees from './reglements.json'

export const metadata = { title: 'Règlements - Terres Perdues' }

const d = donnees as typeof donnees & { titre: Segment[]; articles: { id: string; numero: string; titre: string; regles: Segment[][] }[] }

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Règlements"
        subtitle="Général"
        image={assetPath('/backgrounds/reglements.jpg')}
        imageSize={510}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Général' },
          { label: 'Règlements' },
        ]}
        leftColumnMaxWidth={1000}
        leftText={
          <div className="font-body" style={{ fontSize: 16 }}>
            {/* En-tête */}
            <p style={st.surtitre}>{d.surtitre}</p>
            <p className="font-title" style={{ ...st.accroche, marginTop: '0.4rem' }}>
              <TexteEnLigne segments={d.titre} />
            </p>
            <p style={{ ...st.paragraphe, fontSize: 18 }}>{d.intro}</p>

            {/* Repères : comptes et personnages */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" style={{ marginTop: '1.5rem' }}>
              {d.reperes.map((r) => (
                <div key={r.texte} style={{ ...st.encadre, textAlign: 'center' }}>
                  <p className="font-title" style={{ fontSize: '2rem', lineHeight: 1.1, color: '#425d34' }}>{r.nombre}</p>
                  <p style={st.discret}>{r.texte}</p>
                </div>
              ))}
            </div>

            {/* Sommaire */}
            <nav aria-label="Sommaire du règlement" style={{ marginTop: '2rem' }}>
              <ol style={{ borderLeft: '2px solid #c0b89a' }}>
                {d.articles.map((a) => (
                  <li key={a.id}>
                    <a href={`#${a.id}`} className="block hover:text-green-tp transition-colors" style={{ padding: '4px 0 4px 14px', color: '#2a2a2a' }}>
                      <span style={{ ...st.surtitre, marginRight: 10 }}>{a.numero.replace(/^\D+/, '')}</span>
                      {a.titre}
                    </a>
                  </li>
                ))}
              </ol>
              <Link href="/inscriptions" className={st.classesBouton} style={{ ...st.bouton, marginTop: '1.25rem' }}>
                {d.boutonInscription}
              </Link>
            </nav>

            {/* Articles */}
            {d.articles.map((a) => (
              <section key={a.id} id={a.id} style={st.section}>
                <p style={st.surtitre}>{a.numero}</p>
                <h2 className="font-title" style={st.titreSection}>{a.titre}</h2>
                <ul className="list-disc" style={{ paddingLeft: '1.25rem' }}>
                  {a.regles.map((r, k) => (
                    <li key={k} style={{ ...st.paragraphe, marginBottom: '0.5rem' }}>
                      <TexteEnLigne segments={r} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {/* Conclusion */}
            <section style={{ ...st.section, ...st.encadre, borderTop: '1px solid #c0b89a', marginTop: '2.5rem', textAlign: 'center' }}>
              <h2 className="font-title" style={{ ...st.titreSection, margin: '0 0 0.4rem' }}>{d.fin.titre}</h2>
              <p style={st.paragraphe}>{d.fin.texte}</p>
              <Link href="/inscriptions" className={st.classesBouton} style={{ ...st.bouton, marginTop: '1rem' }}>
                {d.fin.bouton}
              </Link>
            </section>

            <p className="italic" style={{ ...st.discret, fontSize: 13, marginTop: '1.5rem' }}>{d.version}</p>
          </div>
        }
      />
    </InnerLayout>
  )
}
