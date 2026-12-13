import InnerLayout from '@/components/InnerLayout'
import Link from 'next/link'
import ContentPage from '@/components/ContentPage'
import TexteEnLigne, { type Segment } from '@/components/TexteEnLigne'
import { assetPath } from '@/lib/asset-path'
import * as st from '@/components/stylesContenu'
import CatalogueSpecialisations, { type Fiche } from './CatalogueSpecialisations'
// Textes exacts extraits de Contenus/specialisations/specialisations/index.html (texte seulement)
import donnees from './specialisations.json'

export const metadata = { title: 'Spécialisations - Terres Perdues' }

const d = donnees as typeof donnees & { titre: Segment[]; regles: { titre: string; texte: Segment[] }[]; fiches: Fiche[]; note: Segment[] }

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Spécialisations"
        subtitle="Systèmes"
        // Image provisoire, en attendant une image propre à la page
        image={assetPath('/backgrounds/inscription.png')}
        imageSize={510}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Systèmes' },
          { label: 'Spécialisations' },
        ]}
        leftColumnMaxWidth={1000}
        leftText={
          <div className="font-body" style={{ fontSize: 16 }}>
            {/* Mention spéciale : lien avec les points de grade */}
            <aside style={{ ...st.encadre, backgroundColor: '#f3efe2', borderColor: '#d7ae5d', marginBottom: '1.75rem' }}>
              <strong className="font-title" style={{ fontSize: '1.15rem', color: '#425d34', fontWeight: 400 }}>
                Spécialisations, une autre manière de dépenser les PDGs
              </strong>
              <p style={{ ...st.paragraphe, fontSize: 15, marginTop: 4 }}>
                Vos{' '}
                <Link href="/systemes/points-de-grade" className="underline underline-offset-4" style={{ color: '#425d34', fontWeight: 600 }}>
                  points de grade
                </Link>{' '}
                ne servent pas qu&apos;à gravir les classes : vous pouvez aussi les investir dans une spécialisation pour donner à votre personnage un savoir-faire bien à lui.
              </p>
            </aside>

            {/* En-tête : accroche à gauche, citation à droite */}
            <div className="flex flex-col lg:flex-row gap-6 lg:gap-12">
              <div style={{ flex: '1 1 0' }}>
                <p style={st.surtitre}>{d.surtitre}</p>
                <p className="font-title" style={{ ...st.accroche, marginTop: '0.4rem' }}>
                  <TexteEnLigne segments={d.titre} />
                </p>
                <p style={{ ...st.paragraphe, fontSize: 18 }}>{d.accroche}</p>
              </div>
              <blockquote style={{ flex: '1 1 0', borderLeft: '2px solid #c0b89a', paddingLeft: '1.25rem' }}>
                <p className="italic" style={st.paragraphe}>{d.citation}</p>
                <p style={{ ...st.discret, fontSize: 14, marginTop: '0.75rem' }}>{d.citationNote}</p>
              </blockquote>
            </div>

            {/* Choisir et progresser */}
            <section aria-label="Choisir et progresser" className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: '2rem' }}>
              {d.regles.map((r) => (
                <div key={r.titre} style={st.encadre}>
                  <strong className="font-title" style={{ fontSize: '1.15rem', color: '#425d34', fontWeight: 400 }}>{r.titre}</strong>
                  <p style={{ ...st.paragraphe, fontSize: 15, marginTop: 4 }}>
                    <TexteEnLigne segments={r.texte} />
                  </p>
                </div>
              ))}
            </section>

            {/* Catalogue */}
            <section id="catalogue" style={st.section}>
              <h2 className="font-title" style={st.titreSection}>{d.catalogueTitre}</h2>
              <p style={st.discret}>{d.catalogueTexte}</p>
              <CatalogueSpecialisations fiches={d.fiches} recherche={d.recherche} />
            </section>

            <p className="italic" style={{ ...st.discret, fontSize: 13, marginTop: '1.5rem' }}>
              <TexteEnLigne segments={d.note} />
            </p>
          </div>
        }
      />
    </InnerLayout>
  )
}
