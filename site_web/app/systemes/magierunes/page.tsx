import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import { assetPath } from '@/lib/asset-path'
import * as st from '@/components/stylesContenu'
import { lireSorts } from '@/lib/sorts'
import CatalogueSorts from './CatalogueSorts'

export const metadata = { title: 'Magie et runes - Terres Perdues' }

export default function Page() {
  // Lu directement dans les pages de races : toute modification des pouvoirs y apparaît ici
  const races = lireSorts().filter((r) => r.classes.length)
  const parRace = races.map((r) => ({
    ...r,
    nombre: r.classes.reduce((n, c) => n + c.ecoles.reduce((m, e) => m + e.sorts.length, 0), 0),
  }))

  return (
    <InnerLayout>
      <ContentPage
        title="Magie et runes"
        subtitle="Systèmes"
        // Image provisoire, en attendant une image propre à la page
        image={assetPath('/backgrounds/inscription.png')}
        imageSize={510}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Systèmes' },
          { label: 'Magie et runes' },
        ]}
        leftColumnMaxWidth={1000}
        leftText={
          <div className="font-body" style={{ fontSize: 16 }}>
            <p style={st.surtitre}>Grimoire des races</p>
            <p className="font-title" style={{ ...st.accroche, marginTop: '0.4rem' }}>
              Tous les sorts, <em>classe par classe.</em>
            </p>
            <p style={{ ...st.paragraphe, fontSize: 18 }}>
              Retrouvez ici les sorts, prières, malerunes, runes et chansons de chaque race, regroupés selon la classe qui les obtient.
            </p>

            {/* Repères par race */}
            <section aria-label="Sorts par race" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4" style={{ marginTop: '2rem' }}>
              {parRace.map((r) => (
                <a key={r.slug} href={`#${r.slug}`} className="hover:bg-[#f3efe2] transition-colors" style={st.encadre}>
                  <strong className="font-title" style={{ fontSize: '1.15rem', color: '#425d34', fontWeight: 400 }}>{r.nom}</strong>
                  <p style={{ ...st.discret, fontSize: 14, marginTop: 2 }}>
                    {r.nombre} sorts · {r.classes.length} classes
                  </p>
                </a>
              ))}
            </section>

            {/* Catalogue */}
            <section id="catalogue" style={st.section}>
              <h2 className="font-title" style={st.titreSection}>Le grimoire</h2>
              <p style={st.discret}>Filtrez par race ou cherchez un sort, une classe ou une école de magie.</p>
              <CatalogueSorts races={races} />
            </section>
          </div>
        }
      />
    </InnerLayout>
  )
}
