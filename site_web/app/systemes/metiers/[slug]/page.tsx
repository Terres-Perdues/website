import Link from 'next/link'
import { notFound } from 'next/navigation'
import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import { assetPath } from '@/lib/asset-path'
import TexteCarnet, { type Bloc } from '../TexteCarnet'
// Textes exacts extraits de Contenus/metiers/metiers/*.html (texte seulement, regénérer depuis les fichiers HTML)
import carnets from '../carnets.json'

const { metiers, note } = carnets

// Site exporté en pages statiques : une page par métier
export function generateStaticParams() {
  return metiers.map((m) => ({ slug: m.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const metier = metiers.find((m) => m.slug === params.slug)
  return { title: `${metier?.titre ?? 'Métiers'} - Terres Perdues` }
}

// Image ronde de chaque métier (les autres utilisent l'image provisoire)
const imagesMetiers: Record<string, string> = {
  armurier: '/backgrounds/Nain-page-derace.png',
  'fabricant-armes': '/backgrounds/Nain-page-derace.png',
  'fabricant-arcs': '/backgrounds/metier-fabricant-arcs.jpg',
  menuisier: '/backgrounds/metier-menuisier.jpg',
  bijoutier: '/backgrounds/metier-bijoutier.jpg',
  agriculteur: '/backgrounds/metier-agriculteur.jpg',
  alchimiste: '/backgrounds/metier-alchimiste.jpg',
}

const petit = { fontSize: 11, letterSpacing: '0.18em', color: '#7a7060' }

export default function Page({ params }: { params: { slug: string } }) {
  const i = metiers.findIndex((m) => m.slug === params.slug)
  if (i === -1) notFound()
  const metier = metiers[i]
  const corps = metier.corps as Bloc[]
  const sommaire = corps.filter((b): b is Extract<Bloc, { type: 'h2' }> => b.type === 'h2')
  // Ordre de la grille : pas de précédent pour le premier, pas de suivant pour le dernier (comme les carnets d'origine)
  const precedent = i > 0 ? metiers[i - 1] : null
  const suivant = i < metiers.length - 1 ? metiers[i + 1] : null

  return (
    <InnerLayout>
      <ContentPage
        title={metier.titre}
        subtitle={metier.surtitre}
        // Image propre au métier si elle existe, sinon image provisoire (inscription.png)
        image={assetPath(imagesMetiers[metier.slug] ?? '/backgrounds/inscription.png')}
        imageSize={510}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Systèmes' },
          { label: 'Métiers', href: '/systemes/metiers' },
          { label: metier.titre },
        ]}
        // Deux colonnes : l'image à gauche, tout le contenu du carnet à droite (sous le titre)
        leftColumnMaxWidth={1000}
        leftText={
          <div style={{ fontSize: 16 }}>
            <p className="italic" style={{ fontSize: 20, color: '#425d34' }}>{metier.narrateur}</p>
            <p style={{ color: '#7a7060', marginTop: '0.5rem' }}>{metier.accroche}</p>

            {/* Sommaire */}
            <nav aria-label={metier.sommaireTitre} style={{ margin: '1.75rem 0 0.5rem' }}>
              <p className="font-body uppercase" style={{ ...petit, marginBottom: '0.5rem' }}>{metier.sommaireTitre}</p>
              <ol style={{ borderLeft: '2px solid #c0b89a', marginBottom: '1rem' }}>
                {sommaire.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="block hover:text-green-tp transition-colors" style={{ padding: '4px 0 4px 14px', color: '#2a2a2a' }}>
                      {s.texte}
                    </a>
                  </li>
                ))}
              </ol>
              <Link href='/systemes/metiers' className="hover:underline underline-offset-4" style={{ fontWeight: 600, color: '#425d34' }}>
                ← Choisir un autre métier
              </Link>
            </nav>

            {/* Texte du carnet */}
            <TexteCarnet blocs={corps} />

            {/* Métier précédent / suivant */}
            <nav
              className="flex flex-wrap justify-between gap-6"
              style={{ marginTop: '2.5rem', paddingTop: '1.25rem', borderTop: '2px solid #c0b89a' }}
              aria-label='Autres carnets'
            >
              {precedent ? (
                <Link href={`/systemes/metiers/${precedent.slug}`} className="group">
                  <span className="font-body uppercase block" style={petit}>Métier précédent</span>
                  <span className="font-title group-hover:underline underline-offset-4" style={{ fontSize: '1.3rem', color: '#425d34' }}>
                    ← {precedent.titre}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {suivant && (
                <Link href={`/systemes/metiers/${suivant.slug}`} className="group text-right">
                  <span className="font-body uppercase block" style={petit}>Métier suivant</span>
                  <span className="font-title group-hover:underline underline-offset-4" style={{ fontSize: '1.3rem', color: '#425d34' }}>
                    {suivant.titre} →
                  </span>
                </Link>
              )}
            </nav>

            <p className="font-body italic" style={{ marginTop: '1.5rem', fontSize: 13, color: '#7a7060' }}>{note}</p>
          </div>
        }
      />
    </InnerLayout>
  )
}
