import Link from 'next/link'
import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import { assetPath } from '@/lib/asset-path'
import TexteCarnet, { type Bloc } from './TexteCarnet'
// Textes exacts extraits de Contenus/metiers/metiers/*.html (texte seulement, regénérer depuis les fichiers HTML)
import carnets from './carnets.json'

export const metadata = { title: 'Métiers - Terres Perdues' }

const { accueil, metiers } = carnets

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Métiers"
        subtitle="Savoirs et savoir-faire"
        image={assetPath('/backgrounds/Nain-page-derace.png')}
        imageSize={510}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Systèmes' },
          { label: 'Métiers' },
        ]}
        // La grille des métiers s'affiche directement sous le titre, sur toute la largeur restante
        leftColumnMaxWidth="none"
        leftText={
          <>
            {/* En-tête de l'index des carnets : accroche à gauche, citation à droite */}
            <div className="flex flex-col lg:flex-row gap-6 lg:gap-12" style={{ marginBottom: '2.5rem' }}>
              <div style={{ flex: '1 1 0' }}>
                {/* « Savoirs & savoir-faire » est déjà affiché en sous-titre de la page */}
                <p className="font-title" style={{ fontSize: '1.9rem', lineHeight: 1.3, color: '#425d34', marginBottom: '0.6rem' }}>
                  {accueil.titre}
                </p>
                <p className="font-body" style={{ fontSize: 18, color: '#2a2a2a' }}>
                  {accueil.accroche}
                </p>
              </div>
              <blockquote style={{ flex: '1 1 0', borderLeft: '2px solid #c0b89a', paddingLeft: '1.25rem' }}>
                <p className="font-body italic leading-relaxed" style={{ fontSize: 16, color: '#2a2a2a' }}>
                  {accueil.citation}
                </p>
                <p
                  className="font-body uppercase"
                  style={{ fontSize: 11, letterSpacing: '0.18em', color: '#7a7060', marginTop: '0.75rem' }}
                >
                  {accueil.citationSurtitre}
                </p>
              </blockquote>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '1.25rem',
              }}
            >
              {metiers.map((m) => (
                // Carte cliquable : contour beige, au survol contour vert, fond éclairci et légère élévation
                <Link
                  key={m.slug}
                  href={`/systemes/metiers/${m.slug}`}
                  className="group flex flex-col rounded-xl border border-[#c0b89a] transition-all duration-200
                             hover:border-[#425d34] hover:bg-[#f3efe2] hover:-translate-y-0.5 hover:shadow-md
                             focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#425d34]"
                  style={{ padding: '1.1rem 1.25rem 1rem' }}
                >
                  <h2
                    className="font-title"
                    style={{ fontSize: '1.4rem', color: '#425d34', marginBottom: '0.2rem', lineHeight: 1.2 }}
                  >
                    {m.titre}
                  </h2>
                  <p
                    className="font-body uppercase"
                    style={{ fontSize: 11, letterSpacing: '0.18em', color: '#7a7060', marginBottom: '0.4rem' }}
                  >
                    {m.maitre}
                  </p>
                  <p className="font-body leading-relaxed" style={{ fontSize: 15, color: '#7a7060' }}>
                    {m.resume}
                  </p>
                  <p
                    className="font-body mt-auto group-hover:underline underline-offset-4"
                    style={{ fontSize: 13, fontWeight: 600, color: '#425d34', paddingTop: '0.75rem' }}
                  >
                    {accueil.lienCarte} →
                  </p>
                </Link>
              ))}
            </div>

            {/* Avant votre premier ouvrage */}
            <section style={{ marginTop: '3rem', maxWidth: 820 }}>
              <p
                className="font-body uppercase"
                style={{ fontSize: 12, letterSpacing: '0.2em', color: '#7a7060', marginBottom: '0.3rem' }}
              >
                {accueil.basesSurtitre}
              </p>
              <h2 className="font-title" style={{ fontSize: '1.75rem', color: '#425d34', marginBottom: '0.75rem' }}>
                {accueil.basesTitre}
              </h2>
              <TexteCarnet blocs={accueil.bases as Bloc[]} />
            </section>
          </>
        }
      />
    </InnerLayout>
  )
}
