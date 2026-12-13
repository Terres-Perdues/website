import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
// Texte exact extrait de Contenus/Mythologie.docx (ne pas modifier à la main : regénérer depuis le Word)
import blocs from './mythologie.json'
import { faveurs, effetsDe } from './faveurs'

export const metadata = { title: 'Religions - Terres Perdues' }

const textes = blocs.map((b) => b.text)

// Structure du document :
// 1 = titre « Système d'offrande aux divinités », 2 à 4 = intro, 5 à 14 = suite,
// 15 = titre « Les divinités », puis chaque divinité : un titre suivi de son texte.
const titreOffrandes = textes[1]
const intro = textes.slice(2, 5)
const offrandes = textes.slice(5, 15)
const titreDivinites = textes[15]

// Un titre de divinité est court et ne se termine pas par une ponctuation de phrase
const estTitre = (t: string) => t.length < 60 && !/[.!?…]$/.test(t.trim())

// Le titre « Illuvatar, le Créateur » est séparé à la première virgule : nom + épithète (texte inchangé)
const dieux: { titre: string; nom: string; epithete: string; paragraphes: string[] }[] = []
for (const t of textes.slice(16)) {
  if (estTitre(t)) {
    const virgule = t.indexOf(',')
    dieux.push({
      titre: t,
      nom: virgule === -1 ? t : t.slice(0, virgule),
      epithete: virgule === -1 ? '' : t.slice(virgule + 1).trim(),
      paragraphes: [],
    })
  } else dieux[dieux.length - 1].paragraphes.push(t)
}

const titreSection = { fontSize: '1.6rem', color: '#425d34', marginBottom: '0.5rem' }

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Religions"
        subtitle="Systèmes"
        extraTextGap={50}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Systèmes' },
          { label: 'Religions' },
        ]}
        leftText={<p>{intro[0]}</p>}
        rightText={
          <>
            {intro.slice(1).map((t, i) => (
              <p key={i} style={i > 0 ? { marginTop: '1em' } : undefined}>{t}</p>
            ))}
          </>
        }
        extraText={
          <div className="columns-1 md:columns-2 gap-x-12">
            <h3 className="font-title" style={titreSection}>{titreOffrandes}</h3>
            {offrandes.map((t, i) => (
              <p
                key={i}
                className="font-body leading-relaxed"
                style={{ fontSize: 15, color: '#2a2a2a', marginBottom: '1em' }}
              >
                {t}
              </p>
            ))}
          </div>
        }
      />

      {/* Les divinités */}
      <div style={{ padding: '0 5% 5%' }}>
        <h2
          className="font-title"
          style={{ fontSize: '2.5rem', color: '#425d34', letterSpacing: '-1px', marginBottom: '1.5rem' }}
        >
          {titreDivinites}
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))',
            gap: '2rem 2.5rem',
          }}
        >
          {dieux.map((d) => (
            <div key={d.titre} style={{ borderTop: '2px solid #c0b89a', paddingTop: '0.9rem' }}>
              <h3
                className="font-title"
                style={{ fontSize: '1.6rem', color: '#425d34', lineHeight: 1.2, marginBottom: '0.25rem' }}
              >
                {d.nom}
              </h3>
              {d.epithete && (
                <p
                  className="font-body uppercase"
                  style={{ fontSize: 11, letterSpacing: '0.2em', color: '#7a7060', marginBottom: '0.75rem' }}
                >
                  {d.epithete}
                </p>
              )}
              {d.paragraphes.map((t, i) => (
                <p
                  key={i}
                  className="font-body leading-relaxed"
                  style={{ fontSize: 15, color: '#2a2a2a', marginTop: i > 0 ? '0.75rem' : 0 }}
                >
                  {t}
                </p>
              ))}
              {faveurs[d.nom] && (
                <div style={{ marginTop: '1rem', backgroundColor: '#f3efe2', borderRadius: 10, padding: '0.75rem 1rem' }}>
                  <p className="font-body uppercase" style={{ fontSize: 11, letterSpacing: '0.18em', color: '#7a7060', marginBottom: 6 }}>
                    Faveurs à la sollicitation
                  </p>
                  <ul className="font-body list-disc pl-5" style={{ fontSize: 14, color: '#2a2a2a', lineHeight: 1.6 }}>
                    {effetsDe(faveurs[d.nom].effets).map((e) => (
                      <li key={e.effet}>{e.effet.charAt(0).toUpperCase() + e.effet.slice(1)}</li>
                    ))}
                  </ul>
                  {faveurs[d.nom].note && (
                    <p className="font-body italic" style={{ fontSize: 14, color: '#2a2a2a', marginTop: 6 }}>{faveurs[d.nom].note}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </InnerLayout>
  )
}
