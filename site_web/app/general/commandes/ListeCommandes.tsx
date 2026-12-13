'use client'

import { useState } from 'react'
import TexteEnLigne, { type Segment, styleCommande } from '@/components/TexteEnLigne'
import * as st from '@/components/stylesContenu'

type Commande = { code: string; copie: string; texte: Segment[]; acces?: string }
type Section = { id: string; numero: string; titre: string; texte: string; commandes: Commande[] }
type Outils = { label: string; placeholder: string; options: { valeur: string; texte: string }[]; vide: string }

const normaliser = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const texteDe = (c: Commande) => [c.code, ...c.texte.map((s) => s.t ?? ''), c.acces ?? ''].join(' ')

// Recherche, filtre par accès et copie des commandes (comme la page d'origine)
export default function ListeCommandes({ sections, outils }: { sections: Section[]; outils: Outils }) {
  const [recherche, setRecherche] = useState('')
  const [groupe, setGroupe] = useState('all')
  const [copiee, setCopiee] = useState<string | null>(null)

  const termes = normaliser(recherche).trim().split(/\s+/).filter(Boolean)
  const visibles = sections.map((s) => ({
    ...s,
    commandes: s.commandes.filter((c) => (groupe === 'all' || s.id === groupe) && termes.every((t) => normaliser(texteDe(c)).includes(t))),
  }))
  const total = sections.reduce((n, s) => n + s.commandes.length, 0)
  const nombre = visibles.reduce((n, s) => n + s.commandes.length, 0)

  async function copier(texte: string) {
    try {
      await navigator.clipboard.writeText(texte)
      setCopiee(texte)
      setTimeout(() => setCopiee((c) => (c === texte ? null : c)), 1600)
    } catch {
      setCopiee(null)
    }
  }

  return (
    <div>
      {/* Outils de recherche */}
      <div style={{ ...st.encadre, marginTop: '2rem' }}>
        <label htmlFor="recherche-commande" style={{ ...st.surtitre, display: 'block', marginBottom: 6 }}>{outils.label}</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="recherche-commande"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder={outils.placeholder}
            autoComplete="off"
            className="flex-1 rounded border border-[#c0b89a] bg-[#f3efe2] px-3 py-2 outline-none focus:border-[#425d34]"
            style={{ fontSize: 15, color: '#2a2a2a' }}
          />
          <select
            value={groupe}
            onChange={(e) => setGroupe(e.target.value)}
            aria-label="Filtrer les commandes"
            className="rounded border border-[#c0b89a] bg-[#f3efe2] px-3 py-2 outline-none focus:border-[#425d34]"
            style={{ fontSize: 15, color: '#2a2a2a' }}
          >
            {outils.options.map((o) => (
              <option key={o.valeur} value={o.valeur}>{o.texte}</option>
            ))}
          </select>
        </div>
        <p role="status" aria-live="polite" style={{ ...st.discret, fontSize: 13, marginTop: 8 }}>
          {nombre} commande{nombre === 1 ? '' : 's'} sur {total}
        </p>
      </div>

      {/* Sections de commandes */}
      {visibles.map(
        (s) =>
          s.commandes.length > 0 && (
            <section key={s.id} id={s.id} style={st.section}>
              <div className="flex items-baseline gap-4">
                <span className="font-title" style={{ fontSize: '1.6rem', color: '#c0b89a' }}>{s.numero}</span>
                <div>
                  <h2 className="font-title" style={{ ...st.titreSection, margin: 0 }}>{s.titre}</h2>
                  <p style={st.discret}>{s.texte}</p>
                </div>
              </div>
              <div style={{ marginTop: '1rem' }}>
                {s.commandes.map((c) => (
                  <article
                    key={c.code}
                    className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6"
                    style={{ padding: '0.8rem 0', borderBottom: '1px solid #c0b89a' }}
                  >
                    <div className="flex items-start gap-2 flex-wrap">
                      <code style={{ ...styleCommande, fontSize: 15 }}>{c.code}</code>
                      <button
                        type="button"
                        onClick={() => copier(c.copie)}
                        aria-label={`Copier ${c.copie}`}
                        className="font-body uppercase rounded border border-[#c0b89a] hover:border-[#425d34] hover:bg-[#f3efe2] transition-colors"
                        style={{ fontSize: 10, letterSpacing: '0.14em', color: '#7a7060', padding: '2px 7px' }}
                      >
                        {copiee === c.copie ? 'Copiée' : 'Copier'}
                      </button>
                    </div>
                    <div>
                      <p style={st.paragraphe}>
                        <TexteEnLigne segments={c.texte} />
                      </p>
                      {c.acces && (
                        <p style={{ ...st.surtitre, marginTop: 4, color: '#425d34' }}>{c.acces}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ),
      )}

      {nombre === 0 && <p style={{ ...st.discret, marginTop: '1.5rem' }}>{outils.vide}</p>}
    </div>
  )
}
