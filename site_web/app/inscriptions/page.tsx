import InnerLayout from '@/components/InnerLayout'
import Link from 'next/link'
import ContentPage from '@/components/ContentPage'
import { assetPath } from '@/lib/asset-path'
import FormulaireInscription, { type Textes } from './FormulaireInscription'
import formulaire from './formulaire.json'

export const metadata = { title: 'Inscription et téléchargement - Terres Perdues' }

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Inscription et téléchargement"
        subtitle="Général"
        image={assetPath('/backgrounds/inscriptions-intro.png')}
        imageSize={510}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Général' },
          { label: 'Inscription et téléchargement' },
        ]}
        leftText={
          <>
          {/* Les Terres Perdues en chiffres */}
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3" style={{ marginBottom: '1.75rem' }}>
            {[
              ['5', 'races jouables', ''],
              ['99', 'classes', ''],
              ['14', 'métiers', '/systemes/metiers'],
              ['13', 'spécialisations', '/systemes/specialisations'],
              ['20', 'religions', '/systemes/religions'],
              ['58', 'territoires', '/systemes/territoires/atlas'],
            ].map(([nombre, libelle, lien]) => {
              const contenu = (
                <>
                  <span className="font-title" style={{ fontSize: 30, lineHeight: 1.1, color: '#425d34' }}>{nombre}</span>
                  <span className={lien ? 'group-hover:underline underline-offset-4' : undefined} style={{ fontSize: 16, color: '#2a2a2a' }}>{libelle}</span>
                </>
              )
              return (
                <li key={libelle}>
                  {lien ? (
                    <Link href={lien} className="group flex items-baseline gap-2">{contenu}</Link>
                  ) : (
                    <div className="flex items-baseline gap-2">{contenu}</div>
                  )}
                </li>
              )
            })}
          </ul>

          <p>Une version à jour du client sera disponible prochainement.</p>

          {/* Téléchargement du client TP */}
          <p style={{ marginTop: '1.5rem' }}>Voici l&apos;installation du client TP :</p>
          {/* Téléchargement désactivé en attendant la nouvelle version du client */}
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-block font-body font-semibold rounded cursor-not-allowed"
            style={{ marginTop: '0.75rem', padding: '0.7rem 1.6rem', fontSize: 16, color: '#fff', backgroundColor: '#425d34', opacity: 0.5 }}
          >
            Téléchargement à venir
          </button>
          </>
        }
        bottomContent={<FormulaireInscription t={formulaire as Textes} />}
      />
    </InnerLayout>
  )
}
