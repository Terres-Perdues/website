import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import Atlas, { type Donnees, type Textes } from './Atlas'
// Textes exacts et données de Contenus/territoires-site/atlas (index.html et data.js)
import atlas from './atlas.json'

export const metadata = { title: 'Atlas des royaumes - Terres Perdues' }

export default function Page() {
  return (
    <InnerLayout>
      <ContentPage
        title="Atlas des royaumes"
        subtitle="Territoires"
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Systèmes' },
          { label: 'Territoires', href: '/systemes/territoires' },
          { label: 'Atlas' },
        ]}
        // Pas d'image ronde : la carte occupe toute la largeur
        leftColumnMaxWidth="none"
        leftText={<Atlas textes={atlas.textes as Textes} donnees={atlas.donnees as Donnees} />}
      />
    </InnerLayout>
  )
}
