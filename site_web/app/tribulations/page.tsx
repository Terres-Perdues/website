import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import { assetPath } from '@/lib/asset-path'
// Textes exacts extraits des documents Word (ne pas modifier à la main : regénérer depuis le Word)
// - Contenus/Les tribulations - L_avènement du Déchu.docx
// - Contenus/Les tribulations - L_impact chez les différents peuples.docx
import blocsAvenement from './avenement.json'
import blocsPeuples from './peuples.json'

export const metadata = { title: 'Les tribulations - Terres Perdues' }

// Structure du récit : 0 = titre, 1 = sous-titre, 2 = intro gauche, 3 à 5 = intro droite, 6 et suivants = suite
const avenement = blocsAvenement.map((b) => b.text)
const sousTitre = avenement[1]
const introGauche = avenement[2]
const introDroite = avenement.slice(3, 6)
const suite = avenement.slice(6)

// Impact chez les peuples : chaque titre (Heading3) ouvre une section
const peuples: { nom: string; paragraphes: string[] }[] = []
for (const b of blocsPeuples) {
  if (b.style === 'Heading3') peuples.push({ nom: b.text, paragraphes: [] })
  else peuples[peuples.length - 1].paragraphes.push(b.text)
}

const texte = { fontSize: 15, color: '#2a2a2a' }

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Les tribulations"
        subtitle={sousTitre}
        image={assetPath('/backgrounds/Accueil-arriere-plan-Brujamonte.jpg')}
        imageSize={510}
        extraTextGap={50}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Les tribulations' },
        ]}
        leftText={<p>{introGauche}</p>}
        rightText={
          <>
            {introDroite.map((t, i) => (
              <p key={i} style={i > 0 ? { marginTop: '1em' } : undefined}>{t}</p>
            ))}
          </>
        }
        extraText={
          <>
            {/* Suite du récit */}
            <div className="columns-1 md:columns-2 gap-x-12" style={{ marginBottom: '2rem' }}>
              {suite.map((t, i) =>
                t.trim() === '**' ? (
                  // Séparateur de scène du document
                  <p key={i} className="font-body text-center" style={{ ...texte, color: '#7a7060', margin: '1.5em 0' }}>
                    {t}
                  </p>
                ) : (
                  <p key={i} className="font-body leading-relaxed" style={{ ...texte, marginBottom: '1em' }}>
                    {t}
                  </p>
                )
              )}
            </div>

            {/* L'impact chez les différents peuples */}
            <h2
              className="font-title"
              style={{ fontSize: '2.25rem', color: '#425d34', letterSpacing: '-1px', margin: '2rem 0 1.5rem' }}
            >
              L&apos;impact chez les différents peuples
            </h2>
            <div className="columns-1 md:columns-2 gap-x-12">
              {peuples.map((peuple) => (
                <section key={peuple.nom} style={{ breakInside: 'avoid', marginBottom: '2rem' }}>
                  <h3 className="font-title" style={{ fontSize: '1.6rem', color: '#425d34', marginBottom: '0.5rem' }}>
                    {peuple.nom}
                  </h3>
                  {peuple.paragraphes.map((t, i) => (
                    <p
                      key={i}
                      className="font-body leading-relaxed"
                      style={{ ...texte, marginBottom: i < peuple.paragraphes.length - 1 ? '1em' : 0 }}
                    >
                      {t}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </>
        }
      />
    </InnerLayout>
  )
}
