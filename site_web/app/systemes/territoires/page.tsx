import Link from 'next/link'
import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import TexteEnLigne, { type Segment } from '@/components/TexteEnLigne'
import { assetPath } from '@/lib/asset-path'
import * as st from '@/components/stylesContenu'
import ChroniqueTerritoires, { type Chapitre, type Souverain } from './ChroniqueTerritoires'
import { couleurs } from './couleurs'
// Textes exacts extraits de Contenus/territoires-site/index.html (texte seulement)
import donnees from './territoires.json'

export const metadata = { title: 'Territoires - Terres Perdues' }

const d = donnees as typeof donnees & {
  titre: Segment[]
  accroche: Segment[]
  souverains: Souverain[]
  chapitres: Chapitre[]
  fin: { surtitre: string; titre: string; texte: Segment[]; bouton: string }
}

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Territoires"
        subtitle="Systèmes"
        image={assetPath('/TP-CARTE copy.jpg')}
        imageSize={510}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Systèmes' },
          { label: 'Territoires' },
        ]}
        leftColumnMaxWidth={1000}
        leftText={
          <div className="font-body" style={{ fontSize: 16 }}>
            {/* En-tête */}
            <div id="titre" style={{ scrollMarginTop: '1.5rem' }}>
              <p style={st.surtitre}>{d.surtitre}</p>
              <p className="font-title" style={{ ...st.accroche, marginTop: '0.4rem' }}>
                <TexteEnLigne segments={d.titre} />
              </p>
              <p className="font-title italic" style={{ fontSize: '1.1rem', lineHeight: 1.6, color: '#7a7060', margin: '0.5rem 0 0.75rem' }}>
                <TexteEnLigne segments={d.accroche} />
              </p>
              <p style={{ ...st.paragraphe, fontSize: 18 }}>{d.intro}</p>
            </div>

            {/* Accès à l'atlas et au récit */}
            <div className="flex flex-wrap items-center gap-4" style={{ marginTop: '1.25rem' }}>
              <Link
                href="/systemes/territoires/atlas"
                className="flex items-center gap-3 rounded-xl bg-[#425d34] hover:bg-[#2d4022] hover:-translate-y-0.5 shadow-md hover:shadow-lg transition-all"
                style={{ padding: '0.85rem 1.4rem' }}
              >
                {/* Boussole */}
                <svg viewBox="0 0 40 40" width={40} height={40} aria-hidden="true" style={{ color: '#d7ae5d', flexShrink: 0 }}>
                  <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="m26 10-3 13-13 7 7-13Z" fill="none" stroke="currentColor" strokeWidth="2" />
                  <circle cx="20" cy="20" r="2" fill="currentColor" />
                </svg>
                <span>
                  <strong className="block" style={{ fontSize: 17, color: '#fff' }}>{d.lienAtlas.titre} →</strong>
                  <small style={{ fontSize: 14, color: '#e9e2cc' }}>{d.lienAtlas.texte}</small>
                </span>
              </Link>
              <a href="#conseil" className="hover:underline underline-offset-4" style={{ fontSize: 15, fontWeight: 600, color: '#425d34' }}>
                {d.lienLecture} ↓
              </a>
            </div>

            <p className="font-title italic" style={{ fontSize: '1.05rem', color: '#7a7060', marginTop: '1.75rem', textAlign: 'center' }}>{d.devise}</p>

            {/* Les trois souverains */}
            <section aria-label="Les trois souverains" className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: '1.25rem' }}>
              {d.souverains.map((s) => (
                <article key={s.qui} style={{ ...st.encadre, borderTop: `4px solid ${couleurs[s.qui] ?? '#c0b89a'}` }}>
                  <p style={st.surtitre}>{s.surtitre}</p>
                  <h2 className="font-title" style={{ fontSize: '1.5rem', color: '#425d34', lineHeight: 1.2, marginTop: 4 }}>{s.titre}</h2>
                  <p style={{ ...st.surtitre, color: couleurs[s.qui], marginBottom: 8 }}>{s.classe}</p>
                  <p style={{ ...st.paragraphe, fontSize: 15 }}>{s.texte}</p>
                </article>
              ))}
            </section>

            <ChroniqueTerritoires d={d} />

            {/* Note de bas de page */}
            <div style={{ marginTop: '2rem' }}>
              {d.note.map((n) => (
                <p key={n} className="italic" style={{ ...st.discret, fontSize: 13, marginBottom: 4 }}>{n}</p>
              ))}
            </div>
          </div>
        }
      />
    </InnerLayout>
  )
}
