import Link from 'next/link'

// Morceau de texte extrait des contenus : gras, italique, commande (code), lien ou saut de ligne
export type Segment = { t?: string; b?: boolean; i?: boolean; code?: boolean; href?: string; br?: boolean }

// Style commun des commandes en jeu (.statut, .territoire…) dans le style du site
export const styleCommande: React.CSSProperties = {
  fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
  fontSize: '0.88em',
  color: '#425d34',
  backgroundColor: '#f3efe2',
  border: '1px solid #c0b89a',
  borderRadius: 4,
  padding: '1px 5px',
  whiteSpace: 'nowrap',
}

export default function TexteEnLigne({ segments }: { segments: Segment[] }) {
  return (
    <>
      {segments.map((s, k) => {
        if (s.br) return <br key={k} />
        let el: React.ReactNode = s.t
        if (s.code) el = <code style={styleCommande}>{el}</code>
        if (s.i) el = <em>{el}</em>
        if (s.b) el = <strong>{el}</strong>
        if (s.href) {
          el = s.href.startsWith('/') ? (
            <Link href={s.href} className="underline underline-offset-4 hover:text-green-tp" style={{ color: '#425d34' }}>
              {el}
            </Link>
          ) : (
            <a href={s.href} className="underline underline-offset-4 hover:text-green-tp" style={{ color: '#425d34' }}>
              {el}
            </a>
          )
        }
        return <span key={k}>{el}</span>
      })}
    </>
  )
}
