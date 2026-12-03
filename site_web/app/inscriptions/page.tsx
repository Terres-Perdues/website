import InnerLayout from '@/components/InnerLayout'
import ContentPage from '@/components/ContentPage'
import { assetPath } from '@/lib/asset-path'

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
          <p>
            Les inscriptions ouvriront leurs portes avec le lancement officiel du serveur.
            Rejoins notre <strong><a href="https://discord.gg/9549RWNZPa" target="_blank" rel="noopener noreferrer">serveur Discord</a></strong> pour être informé dès que les portes de Tyleene s&apos;ouvriront et ne manquer aucune annonce.
          </p>

          {/* Téléchargement du client TP */}
          <p style={{ marginTop: '1.5rem' }}>Voici l&apos;installation du client TP :</p>
          <a
            href="https://drive.google.com/file/d/1fDkNB9A4LVafqQACvHCfKGsI2vXplHQ6/view"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-body font-semibold rounded transition-all duration-200 hover:scale-105 hover:bg-[#2d4022]"
            style={{ marginTop: '0.75rem', padding: '0.7rem 1.6rem', fontSize: 16, color: '#fff', backgroundColor: '#425d34' }}
          >
            Télécharger le client TP
          </a>
          </>
        }
      />
    </InnerLayout>
  )
}
