// Affiche les textes des carnets de métiers (carnets.json) avec les styles du site.
// Aucun HTML importé : uniquement du texte, des titres, du gras et des tableaux.

type Segment = { texte: string; gras?: boolean }
export type Bloc =
  | { type: 'p'; segments: Segment[]; italique?: boolean }
  | { type: 'h2'; id: string; texte: string }
  | { type: 'tableau'; entetes: string[]; lignes: string[][] }

const texte = { fontSize: 16, color: '#2a2a2a' }

export default function TexteCarnet({ blocs }: { blocs: Bloc[] }) {
  return (
    <div className="font-body leading-relaxed">
      {blocs.map((b, i) => {
        if (b.type === 'h2') {
          return (
            <h2
              key={i}
              id={b.id}
              className="font-title"
              style={{
                fontSize: '1.6rem',
                color: '#425d34',
                lineHeight: 1.3,
                margin: '2rem 0 0.75rem',
                paddingTop: '0.9rem',
                borderTop: '2px solid #c0b89a',
                scrollMarginTop: '1.5rem',
                // En mise en colonnes : ne pas laisser un titre seul en bas de colonne
                breakAfter: 'avoid',
                breakInside: 'avoid',
              }}
            >
              {b.texte}
            </h2>
          )
        }
        if (b.type === 'tableau') {
          return (
            // En mise en colonnes : un tableau n'est jamais coupé entre deux colonnes
            <div key={i} style={{ overflowX: 'auto', margin: '1.25rem 0 1.5rem', breakInside: 'avoid' }}>
              <table style={{ width: '100%', minWidth: 360, borderCollapse: 'collapse', fontSize: 15, textAlign: 'left' }}>
                <thead>
                  <tr>
                    {b.entetes.map((e, k) => (
                      <th
                        key={k}
                        className="font-body uppercase"
                        style={{
                          fontSize: 11,
                          letterSpacing: '0.18em',
                          fontWeight: 600,
                          color: '#7a7060',
                          padding: '0 14px 8px 0',
                          borderBottom: '2px solid #c0b89a',
                          verticalAlign: 'bottom',
                        }}
                      >
                        {e}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.lignes.map((ligne, r) => (
                    <tr key={r}>
                      {ligne.map((cellule, k) => (
                        <td
                          key={k}
                          style={{
                            padding: '10px 14px 10px 0',
                            borderBottom: '1px solid #c0b89a',
                            verticalAlign: 'top',
                            color: k === 0 ? '#425d34' : '#2a2a2a',
                            fontWeight: k === 0 ? 600 : 400,
                          }}
                        >
                          {cellule}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        return (
          <p
            key={i}
            className={b.italique ? 'italic' : undefined}
            style={{ ...texte, ...(b.italique ? { fontSize: 14, color: '#7a7060' } : {}), marginBottom: '1em' }}
          >
            {b.segments.map((s, k) => (s.gras ? <strong key={k}>{s.texte}</strong> : <span key={k}>{s.texte}</span>))}
          </p>
        )
      })}
    </div>
  )
}
