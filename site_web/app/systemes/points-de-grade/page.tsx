import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import { assetPath } from '@/lib/asset-path'

export const metadata = { title: 'Points de grade - Terres Perdues' }

const espace = { marginTop: '1em' }

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Les Points de grade (PDG)"
        subtitle="Systèmes"
        image={assetPath('/backgrounds/evolutions.png')}
        imageSize={510}
        // Le titre s'étend sur 2 lignes : décale la colonne de droite d'une ligne de plus (115 + 60)
        rightTextOffset={175}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Systèmes' },
          { label: 'Points de grade' },
        ]}
        leftText={
          <p>
            La progression des personnages sur Terres-Perdues repose sur l&apos;accumulation de Points de grade
            (PDG). Ceux-ci s&apos;acquièrent principalement de deux façons :
          </p>
        }
        rightText={
          <>
            <p>
              <strong>La cote RP :</strong> Évaluée par les maîtres de jeu (MJ) sur une échelle de 1 à 10, cette
              cote reflète la qualité du jeu de rôle du joueur, la cohérence de son interprétation et son respect
              de l&apos;univers de Tyleene et des préceptes de sa race. Un jeu de rôle de qualité se distingue
              notamment par la capacité du joueur à interagir avec le monde et à prendre des décisions à travers
              les valeurs, les perspectives et les émotions de son personnage. Cette cote évolue au fil des
              évaluations et détermine la fraction de PDG octroyée à intervalles réguliers.
            </p>
            <p style={espace}>
              <strong>Le point de chasse :</strong> Chaque joueur peut obtenir quotidiennement une fraction
              supplémentaire de PDG grâce à l&apos;expérience acquise en combattant des monstres.
            </p>
            <p style={espace}>
              Les MJ peuvent également octroyer spontanément des fractions de PDG pour souligner une scène de jeu
              de rôle particulièrement réussie ou la participation à un événement marquant.
            </p>
            <p style={espace}>La progression entre les classes s&apos;effectue selon les seuils suivants :</p>
            <ul className="list-disc" style={{ paddingLeft: '1.25em', marginTop: '0.5em' }}>
              <li>
                <strong>Première à deuxième classe :</strong> 50 PDG.
              </li>
              <li>
                <strong>Deuxième à troisième classe :</strong> 100 PDG supplémentaires.
              </li>
            </ul>
          </>
        }
      />
    </InnerLayout>
  )
}
