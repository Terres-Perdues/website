'use client'

import { useState } from 'react'
import Link from 'next/link'
import TexteEnLigne, { type Segment } from '@/components/TexteEnLigne'
import * as st from '@/components/stylesContenu'
import { couleurs } from './couleurs'

type BlocRegle =
  | { type: 'p' | 'legende'; s: Segment[] }
  | { type: 'ul' | 'ol'; items: Segment[][] }
  | { type: 'etapes' | 'trois'; items: { titre: string; texte: string }[] }
  | { type: 'calcul'; parts: { t: string; forme: string }[] }
  | { type: 'exemple'; titre: string; ps: Segment[][] }
type Bloc =
  | { type: 'scene'; s: Segment[] }
  | { type: 'parole'; qui: string; orateur: string; s: Segment[] }
  | { type: 'regle'; titre: string; blocs: BlocRegle[] }
  | { type: 'tableau'; legende: string; entetes: string[]; lignes: string[][] }
export type Chapitre = { id: string; surtitre: string; titre: string; blocs: Bloc[] }
export type Souverain = { qui: string; surtitre: string; titre: string; classe: string; texte: string }
type Donnees = {
  barre: { texte: string; bouton: string; lien: string }
  sommaireTitre: string
  retourHaut: string
  chapitres: Chapitre[]
  fin: { surtitre: string; titre: string; texte: Segment[]; bouton: string }
}


const ATLAS = '/systemes/territoires/atlas'
// Texte du bouton quand seules les règles sont affichées (page d'origine)

function RenduRegle({ b }: { b: BlocRegle }) {
  switch (b.type) {
    case 'p':
      return (
        <p style={{ ...st.paragraphe, marginBottom: '0.75rem' }}>
          <TexteEnLigne segments={b.s} />
        </p>
      )
    case 'legende':
      return (
        <p className="italic" style={{ ...st.discret, fontSize: 14, marginBottom: '0.75rem' }}>
          <TexteEnLigne segments={b.s} />
        </p>
      )
    case 'ul':
    case 'ol':
      return (
        <ul className={b.type === 'ol' ? 'list-decimal' : 'list-disc'} style={{ paddingLeft: '1.25rem', marginBottom: '0.75rem' }}>
          {b.items.map((s, k) => (
            <li key={k} style={{ ...st.paragraphe, marginBottom: '0.4rem' }}>
              <TexteEnLigne segments={s} />
            </li>
          ))}
        </ul>
      )
    case 'etapes':
      return (
        <ol style={{ borderLeft: '2px solid #c0b89a', margin: '0.5rem 0 1rem 0.4rem' }}>
          {b.items.map((e, k) => (
            <li key={k} className="relative" style={{ padding: '0 0 0.75rem 1.1rem' }}>
              <span aria-hidden="true" className="absolute rounded-full" style={{ left: -6, top: 7, width: 10, height: 10, backgroundColor: '#425d34' }} />
              <strong className="block" style={{ fontSize: 15, color: '#425d34' }}>{e.titre}</strong>
              <span style={st.paragraphe}>{e.texte}</span>
            </li>
          ))}
        </ol>
      )
    case 'trois':
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3" style={{ margin: '0.5rem 0 1rem' }}>
          {b.items.map((e) => (
            <div key={e.titre} style={{ ...st.encadre, backgroundColor: '#fff8', padding: '0.75rem 1rem' }}>
              <strong className="font-title block" style={{ fontSize: '1.05rem', color: '#425d34', fontWeight: 400 }}>{e.titre}</strong>
              <span style={{ ...st.paragraphe, fontSize: 15 }}>{e.texte}</span>
            </div>
          ))}
        </div>
      )
    case 'calcul':
      return (
        <div className="flex flex-wrap items-center gap-3" style={{ margin: '0.5rem 0 0.4rem' }}>
          {b.parts.map((p, k) =>
            p.forme === 'b' ? (
              <b key={k} aria-hidden="true" style={{ color: '#7a7060', fontSize: 18 }}>{p.t}</b>
            ) : (
              <span
                key={k}
                className={p.forme === 'strong' ? 'font-title' : ''}
                style={{
                  ...st.encadre,
                  padding: '0.35rem 0.8rem',
                  fontSize: p.forme === 'strong' ? '1.05rem' : 15,
                  color: p.forme === 'strong' ? '#fff' : '#2a2a2a',
                  backgroundColor: p.forme === 'strong' ? '#425d34' : '#fff8',
                }}
              >
                {p.t}
              </span>
            ),
          )}
        </div>
      )
    case 'exemple':
      return (
        <div style={{ ...st.encadre, backgroundColor: '#fff8', margin: '0.5rem 0 1rem' }}>
          <h4 style={{ ...st.surtitre, marginBottom: 6 }}>{b.titre}</h4>
          {b.ps.map((s, k) => (
            <p key={k} style={{ ...st.paragraphe, marginBottom: '0.4rem' }}>
              <TexteEnLigne segments={s} />
            </p>
          ))}
        </div>
      )
  }
}

function RenduBloc({ b, reglesSeules, sansTitre = false }: { b: Bloc; reglesSeules: boolean; sansTitre?: boolean }) {
  if (b.type === 'scene') {
    if (reglesSeules) return null
    return (
      <p className="italic" style={{ ...st.discret, fontSize: 16, margin: '0.5rem 0 1.25rem', paddingLeft: '1rem', borderLeft: '2px dotted #c0b89a' }}>
        <TexteEnLigne segments={b.s} />
      </p>
    )
  }
  if (b.type === 'parole') {
    if (reglesSeules) return null
    return (
      <div style={{ borderLeft: `3px solid ${couleurs[b.qui] ?? '#c0b89a'}`, paddingLeft: '1rem', margin: '0 0 1.1rem' }}>
        <p style={{ ...st.surtitre, color: couleurs[b.qui] ?? '#7a7060', marginBottom: 4 }}>{b.orateur}</p>
        <p style={st.paragraphe}>
          <TexteEnLigne segments={b.s} />
        </p>
      </div>
    )
  }
  if (b.type === 'regle') {
    return (
      <aside style={{ ...st.encadre, backgroundColor: '#f3efe2', margin: reglesSeules ? '1.25rem 0 0' : '1.5rem 0' }}>
        {!sansTitre && <h3 className="font-title" style={{ fontSize: '1.25rem', color: '#425d34', marginBottom: '0.6rem' }}>{b.titre}</h3>}
        {b.blocs.map((r, k) => (
          <RenduRegle key={k} b={r} />
        ))}
      </aside>
    )
  }
  return (
    <div style={{ overflowX: 'auto', margin: '1.5rem 0' }}>
      <table style={{ width: '100%', minWidth: 520, borderCollapse: 'collapse', fontSize: 15, textAlign: 'left' }}>
        <caption className="font-title" style={{ captionSide: 'top', textAlign: 'left', fontSize: '1.15rem', color: '#425d34', marginBottom: 8 }}>{b.legende}</caption>
        <thead>
          <tr>
            {b.entetes.map((e) => (
              <th key={e} scope="col" style={{ ...st.surtitre, fontWeight: 600, padding: '0 14px 8px 0', borderBottom: '2px solid #c0b89a', verticalAlign: 'bottom' }}>
                {e}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.lignes.map((l, r) => (
            <tr key={r}>
              {l.map((c, k) =>
                k === 0 ? (
                  <th key={k} scope="row" style={{ padding: '10px 14px 10px 0', borderBottom: '1px solid #c0b89a', verticalAlign: 'top', color: '#425d34', fontWeight: 600 }}>
                    {c}
                  </th>
                ) : (
                  <td key={k} style={{ padding: '10px 14px 10px 0', borderBottom: '1px solid #c0b89a', verticalAlign: 'top', color: '#2a2a2a', whiteSpace: k === 1 ? 'nowrap' : undefined }}>
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Partie pratique (règles, tableaux) d'abord, puis le récit ; le titre de la première règle devient le titre du chapitre
const estPratique = (b: Bloc) => b.type === 'regle' || b.type === 'tableau'
const titrePratique = (c: Chapitre) => c.blocs.find((b): b is Extract<Bloc, { type: 'regle' }> => b.type === 'regle')?.titre

// Récit du conseil, règles et sommaire, avec le mode « règles seules » de la page d'origine
export default function ChroniqueTerritoires({ d }: { d: Donnees }) {
  const [reglesSeules] = useState(false)
  // En mode « règles seules », le dernier chapitre (récit sans règle) est masqué, comme à l'origine
  const chapitres = reglesSeules ? d.chapitres.filter((c) => c.blocs.some((b) => b.type === 'regle' || b.type === 'tableau')) : d.chapitres

  return (
    <div>
      {/* Sommaire */}
      <nav aria-label={d.sommaireTitre} style={{ marginTop: '1.75rem' }}>
        <p style={{ ...st.surtitre, marginBottom: '0.5rem' }}>{d.sommaireTitre}</p>
        <ol style={{ borderLeft: '2px solid #c0b89a' }}>
          {chapitres.map((c, k) => (
            <li key={c.id}>
              <a href={`#${c.id}`} className="block hover:text-green-tp transition-colors" style={{ padding: '3px 0 3px 14px', color: '#2a2a2a', fontSize: 15 }}>
                <span style={{ ...st.surtitre, marginRight: 10 }}>{String(k + 1).padStart(2, '0')}</span>
                {titrePratique(c) ?? c.titre}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Chapitres */}
      {chapitres.map((c) => (
        <section key={c.id} id={c.id} style={st.section}>
          <p style={st.surtitre}>{c.surtitre}</p>
          <h2 className="font-title" style={st.titreSection}>{titrePratique(c) ?? c.titre}</h2>
          {titrePratique(c) ? (
            <>
              {c.blocs.filter(estPratique).map((b, k) => (
                <RenduBloc key={'p' + k} b={b} reglesSeules={reglesSeules} sansTitre={k === 0} />
              ))}
              {!reglesSeules && (
                <h3 className="font-title" style={{ fontSize: '1.2rem', color: '#7a7060', margin: '1.75rem 0 0.25rem' }}>{c.titre}</h3>
              )}
              {c.blocs.filter((b) => !estPratique(b)).map((b, k) => (
                <RenduBloc key={'r' + k} b={b} reglesSeules={reglesSeules} />
              ))}
            </>
          ) : (
            c.blocs.map((b, k) => <RenduBloc key={k} b={b} reglesSeules={reglesSeules} />)
          )}
        </section>
      ))}

      {/* Conclusion */}
      <div style={{ ...st.encadre, marginTop: '2.5rem', textAlign: 'center' }}>
        <p style={st.surtitre}>{d.fin.surtitre}</p>
        <h2 className="font-title" style={{ ...st.titreSection, margin: '0.3rem 0 0.4rem' }}>{d.fin.titre}</h2>
        <p style={st.paragraphe}>
          <TexteEnLigne segments={d.fin.texte} />
        </p>
        <Link href={ATLAS} className={st.classesBouton} style={{ ...st.bouton, marginTop: '1rem' }}>
          {d.fin.bouton}
        </Link>
      </div>

      <p style={{ marginTop: '1.25rem' }}>
        <a href="#titre" className="hover:underline underline-offset-4" style={{ fontSize: 14, fontWeight: 600, color: '#425d34' }}>
          ↑ {d.retourHaut}
        </a>
      </p>
    </div>
  )
}
