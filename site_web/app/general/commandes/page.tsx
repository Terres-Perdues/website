import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import TexteEnLigne, { type Segment } from '@/components/TexteEnLigne'
import { assetPath } from '@/lib/asset-path'
import * as st from '@/components/stylesContenu'
import ListeCommandes from './ListeCommandes'
// Textes exacts extraits de Contenus/commandes-site/commandes/index.html (texte seulement)
import donnees from './commandes.json'

export const metadata = { title: 'Commandes - Terres Perdues' }

const d = donnees as typeof donnees & { titre: Segment[]; instruction: Segment[]; compagnon: { paragraphes: Segment[][] } }

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Commandes"
        subtitle="Général"
        // Image provisoire, en attendant une image propre à la page
        image={assetPath('/backgrounds/inscription.png')}
        imageSize={510}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Général' },
          { label: 'Commandes' },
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

            {/* Mode d'emploi : le point devant chaque commande */}
            <div className="flex gap-4 items-start" style={{ ...st.encadre, marginTop: '1.25rem', backgroundColor: '#f3efe2' }}>
              <span aria-hidden="true" className="font-title" style={{ fontSize: '2.5rem', lineHeight: 0.8, color: '#425d34' }}>.</span>
              <p style={st.paragraphe}>
                <TexteEnLigne segments={d.instruction} />
              </p>
            </div>

            <ListeCommandes sections={d.sections} outils={d.outils} />

            {/* Voyager avec un compagnon */}
            <aside id="statuette" style={{ ...st.encadre, marginTop: '2.5rem' }}>
              <p style={st.surtitre}>{d.compagnon.surtitre}</p>
              <h2 className="font-title" style={{ ...st.titreSection, marginTop: '0.3rem' }}>{d.compagnon.titre}</h2>
              {d.compagnon.paragraphes.map((p, k) => (
                <p key={k} style={{ ...st.paragraphe, marginBottom: '0.75rem' }}>
                  <TexteEnLigne segments={p} />
                </p>
              ))}
            </aside>

            <p className="font-title" style={{ fontSize: '1.1rem', color: '#425d34', marginTop: '2rem', textAlign: 'center' }}>{d.fin}</p>
          </div>
        }
      />
    </InnerLayout>
  )
}
