'use client'

import { useEffect, useState } from 'react'
import TexteEnLigne, { type Segment, styleCommande } from '@/components/TexteEnLigne'
import { assetPath } from '@/lib/asset-path'
import * as st from '@/components/stylesContenu'

export type Fiche = {
  id: string
  icone: string
  nom: string
  etiquette?: string
  devise: string
  voix: string
  temoignage: string[]
  auteur: string
  auteurClasse: string
  pratiqueTitre: string
  commande: string
  points: Segment[][]
}
type Recherche = { label: string; placeholder: string; effacer: string; vide: string }

const normaliser = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const texteDe = (f: Fiche) =>
  [f.nom, f.etiquette, f.devise, f.voix, ...f.temoignage, f.auteur, f.auteurClasse, f.pratiqueTitre, f.commande, ...f.points.flat().map((s) => s.t ?? '')].join(' ')
const icone = (f: Fiche) => assetPath(`/specialisations/${f.icone}`)

// Index, recherche et fiches dépliables des spécialisations (comme la page d'origine)
export default function CatalogueSpecialisations({ fiches, recherche: textes }: { fiches: Fiche[]; recherche: Recherche }) {
  const [recherche, setRecherche] = useState('')
  // La première fiche est ouverte au départ, comme dans la page d'origine
  const [ouvertes, setOuvertes] = useState<Set<string>>(() => new Set([fiches[0].id]))

  const q = normaliser(recherche.trim())
  const visibles = fiches.filter((f) => normaliser(texteDe(f)).includes(q))
  const n = visibles.length

  const ouvrir = (id: string) => setOuvertes((o) => new Set(o).add(id))
  const basculer = (id: string, ouverte: boolean) =>
    setOuvertes((o) => {
      const s = new Set(o)
      if (ouverte) s.add(id)
      else s.delete(id)
      return s
    })

  // Un lien vers #fiche ouvre la fiche correspondante
  useEffect(() => {
    const reveler = () => {
      const id = decodeURIComponent(location.hash.slice(1))
      if (fiches.some((f) => f.id === id)) {
        setRecherche('')
        ouvrir(id)
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
      }
    }
    reveler()
    addEventListener('hashchange', reveler)
    return () => removeEventListener('hashchange', reveler)
  }, [fiches])

  return (
    <div>
      {/* Index des treize spécialisations */}
      <nav aria-label="Les treize spécialisations" className="flex flex-wrap gap-2" style={{ marginTop: '1rem' }}>
        {fiches.map((f) => (
          <a
            key={f.id}
            href={`#${f.id}`}
            onClick={() => {
              setRecherche('')
              ouvrir(f.id)
            }}
            className="flex items-center gap-2 rounded-full border border-[#c0b89a] hover:border-[#425d34] hover:bg-[#f3efe2] transition-colors"
            style={{ padding: '4px 12px 4px 6px', fontSize: 14, color: '#2a2a2a' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={icone(f)} alt="" width={25} height={25} />
            {f.nom}
          </a>
        ))}
      </nav>

      {/* Recherche */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-3" style={{ marginTop: '1.5rem' }}>
        <label className="flex-1" style={{ ...st.surtitre, display: 'block' }}>
          {textes.label}
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder={textes.placeholder}
            autoComplete="off"
            className="block w-full mt-2 rounded border border-[#c0b89a] bg-[#f3efe2] px-3 py-2 outline-none focus:border-[#425d34] normal-case"
            style={{ fontSize: 15, color: '#2a2a2a', letterSpacing: 'normal' }}
          />
        </label>
        <button type="button" onClick={() => setRecherche('')} className={st.classesBoutonContour} style={st.boutonContour}>
          {textes.effacer}
        </button>
      </div>
      <p role="status" aria-live="polite" style={{ ...st.discret, fontSize: 13, marginTop: 8 }}>
        {n} spécialisation{n > 1 ? 's' : ''} affichée{n > 1 ? 's' : ''}
      </p>
      {n === 0 && <p style={{ ...st.discret, marginTop: '1rem' }}>{textes.vide}</p>}

      {/* Fiches */}
      <div style={{ marginTop: '1rem' }}>
        {visibles.map((f) => (
          <details
            key={f.id}
            id={f.id}
            open={ouvertes.has(f.id)}
            onToggle={(e) => basculer(f.id, (e.currentTarget as HTMLDetailsElement).open)}
            className="group rounded-xl border border-[#c0b89a] open:border-[#425d34]"
            style={{ marginBottom: '0.75rem', scrollMarginTop: '1.5rem' }}
          >
            <summary className="flex items-center gap-4 cursor-pointer list-none hover:bg-[#f3efe2] rounded-xl transition-colors" style={{ padding: '0.8rem 1rem' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icone(f)} alt="" width={54} height={54} className="flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-title flex flex-wrap items-center gap-x-3" style={{ fontSize: '1.4rem', color: '#425d34', lineHeight: 1.2 }}>
                  {f.nom}
                  {f.etiquette && (
                    <span className="font-body rounded-full" style={{ ...st.surtitre, fontSize: 10, color: '#fff', backgroundColor: '#425d34', padding: '2px 8px' }}>
                      {f.etiquette}
                    </span>
                  )}
                </h3>
                <span className="italic" style={st.discret}>{f.devise}</span>
              </div>
              <span aria-hidden="true" className="transition-transform group-open:rotate-90" style={{ color: '#425d34', fontSize: 18 }}>›</span>
            </summary>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" style={{ padding: '0.5rem 1.25rem 1.25rem' }}>
              {/* Témoignage */}
              <figure>
                <span style={st.surtitre}>{f.voix}</span>
                <blockquote style={{ borderLeft: '2px solid #c0b89a', paddingLeft: '1rem', margin: '0.5rem 0' }}>
                  {f.temoignage.map((p, k) => (
                    <p key={k} className="italic" style={st.paragraphe}>{p}</p>
                  ))}
                </blockquote>
                <figcaption style={{ paddingLeft: '1rem' }}>
                  <strong className="font-title" style={{ color: '#425d34', fontWeight: 400 }}>{f.auteur}</strong>
                  <span style={{ ...st.surtitre, display: 'block', marginTop: 2 }}>{f.auteurClasse}</span>
                </figcaption>
              </figure>

              {/* En pratique */}
              <section aria-label={`Pratique de ${f.nom}`} style={{ ...st.encadre, backgroundColor: '#f3efe2' }}>
                <h4 style={{ ...st.surtitre, marginBottom: 8 }}>{f.pratiqueTitre}</h4>
                <div style={{ marginBottom: 10 }}>
                  {f.commande.startsWith('.') ? (
                    <code style={{ ...styleCommande, fontSize: 15, whiteSpace: 'normal' }}>{f.commande}</code>
                  ) : (
                    <span className="font-semibold" style={{ fontSize: 15, color: '#425d34' }}>{f.commande}</span>
                  )}
                </div>
                <ul className="list-disc" style={{ paddingLeft: '1.1rem' }}>
                  {f.points.map((p, k) => (
                    <li key={k} style={{ ...st.paragraphe, fontSize: 15, marginBottom: '0.4rem' }}>
                      <TexteEnLigne segments={p} />
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
