'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { RaceSorts } from '@/lib/sorts'
import * as st from '@/components/stylesContenu'

const normaliser = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const compter = (races: RaceSorts[]) => races.reduce((n, r) => n + r.classes.reduce((m, c) => m + c.ecoles.reduce((k, e) => k + e.sorts.length, 0), 0), 0)

// Filtre par race, recherche et fiches de sorts par classe (même esprit que Spécialisations et Commandes)
export default function CatalogueSorts({ races }: { races: RaceSorts[] }) {
  const [race, setRace] = useState('')
  const [recherche, setRecherche] = useState('')
  const q = normaliser(recherche.trim())
  const total = compter(races)

  // Une recherche sur le nom de la classe ou de l'école garde tous ses sorts ; sinon seuls les sorts trouvés restent
  const visibles: RaceSorts[] = races
    .filter((r) => !race || r.slug === race)
    .map((r) => ({
      ...r,
      classes: r.classes
        .map((c) => {
          const classeTrouvee = normaliser(`${c.nom} ${c.rang} ${c.parcours}`).includes(q)
          return {
            ...c,
            ecoles: c.ecoles
              .map((e) => ({
                ...e,
                sorts: classeTrouvee || normaliser(e.nom).includes(q) ? e.sorts : e.sorts.filter((s) => normaliser(s).includes(q)),
              }))
              .filter((e) => e.sorts.length),
          }
        })
        .filter((c) => c.ecoles.length),
    }))
    .filter((r) => r.classes.length)
  const n = compter(visibles)

  const puce = (actif: boolean) =>
    `rounded-full border transition-colors ${actif ? 'border-[#425d34] bg-[#425d34] text-white' : 'border-[#c0b89a] text-[#2a2a2a] hover:border-[#425d34] hover:bg-[#f3efe2]'}`

  return (
    <div>
      {/* Filtres */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par race" style={{ marginTop: '1rem' }}>
        {[{ slug: '', nom: 'Toutes les races' }, ...races].map((r) => (
          <button key={r.slug} type="button" aria-pressed={race === r.slug} onClick={() => setRace(r.slug)} className={puce(race === r.slug)} style={{ padding: '4px 14px', fontSize: 14 }}>
            {r.nom}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3" style={{ marginTop: '1rem' }}>
        <label htmlFor="recherche-sorts" className="sr-only">Chercher un sort</label>
        <input
          id="recherche-sorts"
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Chercher un sort, une classe, une école…"
          className="rounded border border-[#c0b89a] bg-[#f3efe2] px-3 py-2 outline-none focus:border-[#425d34]"
          style={{ fontSize: 15, color: '#2a2a2a', flex: '1 1 280px', maxWidth: 420 }}
        />
        <p aria-live="polite" style={{ ...st.discret, fontSize: 14 }}>
          {n} sort{n > 1 ? 's' : ''} sur {total}
        </p>
      </div>

      {n === 0 && <p style={{ ...st.discret, marginTop: '1.5rem' }}>Aucun sort ne correspond à cette recherche.</p>}

      {/* Sorts par race, puis par classe */}
      {visibles.map((r) => (
        <section key={r.slug} id={r.slug} style={st.section}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-title" style={{ ...st.titreSection, margin: 0 }}>{r.nom}</h2>
            <Link href={`/royaumes/${r.slug}`} className="hover:underline underline-offset-4" style={{ fontSize: 14, fontWeight: 600, color: '#425d34' }}>
              Voir la page des {r.nom.toLowerCase()} →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ marginTop: '1rem' }}>
            {r.classes.map((c) => (
              <article key={c.nom + c.rang} style={st.encadre}>
                <p style={st.surtitre}>
                  {c.rang} · {c.parcours}
                </p>
                <h3 className="font-title" style={{ fontSize: '1.25rem', color: '#425d34', margin: '2px 0 6px' }}>{c.nom}</h3>
                {c.ecoles.map((e) => (
                  <div key={e.nom} style={{ marginTop: 8 }}>
                    <p style={{ fontSize: 14, fontWeight: 600, color: '#2a2a2a' }}>{e.nom}</p>
                    <ul className="flex flex-wrap gap-1.5" style={{ marginTop: 6 }}>
                      {e.sorts.map((s) => (
                        <li key={s} className="rounded-full" style={{ padding: '2px 10px', fontSize: 14, color: '#2a2a2a', backgroundColor: '#f3efe2', border: '1px solid #e2dccb' }}>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
