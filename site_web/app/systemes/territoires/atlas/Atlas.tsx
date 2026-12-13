'use client'

// Atlas interactif des royaumes : reprise en React de Contenus/territoires-site/atlas/atlas.js.
// Mêmes données (atlas.json), mêmes fonctions : registre filtrable, carte zoomable, fiche du territoire,
// voisins et sens de passage, calcul du parcours le plus court. Style du site.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { assetPath } from '@/lib/asset-path'
import TexteEnLigne, { type Segment } from '@/components/TexteEnLigne'
import * as st from '@/components/stylesContenu'

type Territoire = { id: string; name: string; owner: string; kind: string; position: number[]; rects: number[][]; regions: string[] }
type Liaison = { id: string; a: string; b: string; kind: string; directions: string[][] }
type Option = { valeur: string; texte: string }
export type Textes = {
  surtitre: string
  titre: Segment[]
  intro: string
  sceau: Segment[]
  registre: string
  rechercheLabel: string
  recherchePlaceholder: string
  peupleLabel: string
  peupleTous: string
  paysageLabel: string
  paysages: Option[]
  effacerFiltres: string
  vues: { vue: string; texte: string }[]
  zoomPlus: string
  zoomMoins: string
  vueEntiere: string
  options: { id: string; texte: string }[]
  carteAria: string
  astuce: string
  legende: string[]
  parcoursSurtitre: string
  parcoursTitre: string
  parcoursTexte: string
  depart: string
  destination: string
  parcoursLabel: string
  parcoursTypes: Option[]
  tracer: string
  effacer: string
  parcoursAide: string
  parcoursNote: string
  guideSurtitre: string
  guideTitre: string
  guide: { titre: string; texte: string }[]
  pied: string[]
}
export type Donnees = { territories: Territoire[]; edges: Liaison[] }

// Libellés et couleurs repris du script d'origine
const NOMS: Record<string, string> = { race_humain: 'Humains', race_elf: 'Elfes', race_nain: 'Nains', race_drow: 'Drows', race_mort: 'Morts-vivants', race_unset: 'Libres' }
const COULEURS: Record<string, string> = { race_humain: '#35679e', race_elf: '#298443', race_nain: '#aa812b', race_drow: '#814da7', race_mort: '#a73342', race_unset: '#84928c' }
const TYPES: Record<string, string> = { terrestre: 'Frontière terrestre', maritime: 'Liaison maritime', souterrain: 'Passage souterrain', passage: 'Autre passage' }
const PAYSAGES: Record<string, string> = { continent: 'Continent', ile: 'Île', souterrain: 'Souterrain' }
const COULEURS_LIENS: Record<string, string> = { terrestre: '#e7c988', maritime: '#6dc6dd', souterrain: '#c6a7ef', passage: '#eea681' }
const VUES: Record<string, number[]> = { world: [0, 0, 6144, 4096], surface: [0, 0, 5120, 4096], underground: [5120, 0, 1024, 2304] }
const AIDE_PARCOURS = 'Choisissez deux territoires pour préparer votre parcours.'

const normaliser = (v: string) => String(v).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const Point = ({ owner }: { owner: string }) => (
  <span aria-hidden="true" className="inline-block rounded-full flex-shrink-0" style={{ width: 10, height: 10, backgroundColor: COULEURS[owner] ?? COULEURS.race_unset, border: '1px solid #fff8' }} />
)

const champ = 'rounded border border-[#c0b89a] bg-[#f3efe2] px-2 py-1.5 outline-none focus:border-[#425d34]'

export default function Atlas({ textes: x, donnees: D }: { textes: Textes; donnees: Donnees }) {
  const T = useMemo(() => new Map(D.territories.map((t) => [t.id, t])), [D])
  const liens = useCallback((id: string) => D.edges.filter((e) => e.a === id || e.b === id), [D])
  const autre = (e: Liaison, id: string) => (e.a === id ? e.b : e.a)

  const parDefaut = (D.territories.find((t) => t.name === 'Zeidenburg') ?? D.territories[0]).id
  const [selection, setSelection] = useState(parDefaut)
  const [recherche, setRecherche] = useState('')
  const [race, setRace] = useState('')
  const [paysage, setPaysage] = useState('')
  const [vue, setVue] = useState('world')
  const [boite, setBoite] = useState<number[]>([...VUES.world])
  const [opts, setOpts] = useState<Record<string, boolean>>({ 'show-regions': true, 'show-all': false, 'show-names': false })
  const [depart, setDepart] = useState(parDefaut)
  const [arrivee, setArrivee] = useState(D.territories[Math.min(1, D.territories.length - 1)].id)
  const [typeParcours, setTypeParcours] = useState('all')
  const [parcours, setParcours] = useState<{ noeuds: string[]; liaisons: Liaison[] } | null | 'aucun'>(null)
  const [message, setMessage] = useState('')
  const [taille, setTaille] = useState({ l: 1, h: 1 })

  const carte = useRef<SVGSVGElement>(null)
  const glisse = useRef<{ x: number; y: number; boite: number[]; m: DOMMatrix } | null>(null)
  const bouge = useRef(false)
  const parcoursRef = useRef<HTMLElement>(null)
  const arriveeRef = useRef<HTMLSelectElement>(null)

  const filtres = useMemo(() => {
    const q = normaliser(recherche)
    return D.territories.filter((t) => (!q || normaliser(t.name + ' ' + t.regions.join(' ')).includes(q)) && (!race || t.owner === race) && (!paysage || t.kind === paysage))
  }, [D, recherche, race, paysage])
  const visibles = useMemo(() => new Set(filtres.map((t) => t.id)), [filtres])
  const aretesParcours = useMemo(() => new Set(parcours && parcours !== 'aucun' ? parcours.liaisons.map((e) => e.id) : []), [parcours])
  const noeudsParcours = parcours && parcours !== 'aucun' ? parcours.noeuds : []

  // Taille affichée de la carte (pour garder les repères à taille constante)
  useEffect(() => {
    const svg = carte.current
    if (!svg) return
    const mesure = () => setTaille({ l: Math.max(1, svg.clientWidth), h: Math.max(1, svg.clientHeight) })
    mesure()
    const ro = new ResizeObserver(mesure)
    ro.observe(svg)
    return () => ro.disconnect()
  }, [])

  const cadrer = useCallback(
    (r: number[]) => {
      let [px, py, w, h] = r
      w = Math.max(180, w)
      h = Math.max(180, h)
      const svg = carte.current
      const rapport = svg ? svg.clientWidth / Math.max(1, svg.clientHeight) : 1.5
      if (w / h < rapport) {
        const n = h * rapport
        px -= (n - w) / 2
        w = n
      } else {
        const n = w / rapport
        py -= (n - h) / 2
        h = n
      }
      setBoite([px, py, w, h])
    },
    [],
  )
  const centrer = useCallback(
    (t: Territoire) => {
      const rs = t.rects.length ? t.rects : [[t.position[0] - 150, t.position[1] - 150, t.position[0] + 150, t.position[1] + 150]]
      const x1 = Math.min(...rs.map((r) => r[0])), y1 = Math.min(...rs.map((r) => r[1]))
      const x2 = Math.max(...rs.map((r) => r[2])), y2 = Math.max(...rs.map((r) => r[3]))
      cadrer([x1 - 90, y1 - 90, x2 - x1 + 180, y2 - y1 + 180])
    },
    [cadrer],
  )
  const choisir = useCallback(
    (id: string, focus = true) => {
      const t = T.get(id)
      if (!t) return
      setSelection(id)
      try {
        history.replaceState(null, '', '#' + id)
      } catch {}
      if (focus) centrer(t)
    },
    [T, centrer],
  )

  // Lien direct vers un territoire (#identifiant)
  useEffect(() => {
    const lire = () => {
      const id = location.hash.slice(1)
      if (T.has(id)) choisir(id)
    }
    lire()
    addEventListener('hashchange', lire)
    return () => removeEventListener('hashchange', lire)
  }, [T, choisir])

  const zoomer = useCallback((f: number, cx?: number, cy?: number) => {
    setBoite((b) => {
      const x0 = cx ?? b[0] + b[2] / 2, y0 = cy ?? b[1] + b[3] / 2
      const w = Math.max(180, Math.min(11000, b[2] * f)), r = w / b[2]
      return [x0 + (b[0] - x0) * r, y0 + (b[1] - y0) * r, w, b[3] * r]
    })
  }, [])

  // Molette : zoom autour du pointeur
  useEffect(() => {
    const svg = carte.current
    if (!svg) return
    const roue = (e: WheelEvent) => {
      e.preventDefault()
      const m = svg.getScreenCTM()
      if (!m) return
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
      zoomer(e.deltaY > 0 ? 1.15 : 0.87, p.x, p.y)
    }
    svg.addEventListener('wheel', roue, { passive: false })
    return () => svg.removeEventListener('wheel', roue)
  }, [zoomer])

  // Glisser pour déplacer la carte
  useEffect(() => {
    const fin = () => {
      glisse.current = null
      setTimeout(() => (bouge.current = false), 0)
    }
    addEventListener('pointerup', fin)
    addEventListener('pointercancel', fin)
    return () => {
      removeEventListener('pointerup', fin)
      removeEventListener('pointercancel', fin)
    }
  }, [])
  const appui = (e: React.PointerEvent) => {
    if (e.button !== 0 || !carte.current) return
    const m = carte.current.getScreenCTM()
    if (!m) return
    glisse.current = { x: e.clientX, y: e.clientY, boite: [...boite], m: m.inverse() }
    bouge.current = false
  }
  const deplacement = (e: React.PointerEvent) => {
    const g = glisse.current
    if (!g) return
    const dx = e.clientX - g.x, dy = e.clientY - g.y
    if (Math.abs(dx) + Math.abs(dy) < 5 && !bouge.current) return
    bouge.current = true
    const a = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.m), b = new DOMPoint(g.x, g.y).matrixTransform(g.m)
    setBoite([g.boite[0] - (a.x - b.x), g.boite[1] - (a.y - b.y), g.boite[2], g.boite[3]])
  }

  const changerVue = (v: string) => {
    setVue(v)
    setBoite([...VUES[v]])
  }

  // Parcours le plus court (en nombre de liaisons), en respectant le sens des passages
  const autorise = (e: Liaison) => typeParcours === 'all' || (typeParcours === 'land' && e.kind !== 'maritime') || e.kind === 'terrestre'
  function trouver(debut: string, fin: string) {
    const file = [debut]
    const vus = new Map<string, { de: string; liaison: Liaison } | null>([[debut, null]])
    const permises = D.edges.filter(autorise)
    for (let n = 0; n < file.length; n++) {
      const id = file[n]
      if (id === fin) break
      for (const e of permises)
        for (const [a, b] of e.directions)
          if (a === id && !vus.has(b)) {
            vus.set(b, { de: a, liaison: e })
            file.push(b)
          }
    }
    if (!vus.has(fin)) return null
    const noeuds = [fin], liaisons: Liaison[] = []
    let id = fin
    while (id !== debut) {
      const p = vus.get(id)!
      liaisons.unshift(p.liaison)
      id = p.de
      noeuds.unshift(id)
    }
    return { noeuds, liaisons }
  }
  const tracer = (e: React.FormEvent) => {
    e.preventDefault()
    const r = trouver(depart, arrivee)
    if (!r) return setParcours('aucun')
    setParcours(r)
    const ps = r.noeuds.map((id) => T.get(id)!.position), xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1])
    cadrer([Math.min(...xs) - 160, Math.min(...ys) - 160, Math.max(...xs) - Math.min(...xs) + 320, Math.max(...ys) - Math.min(...ys) + 320])
  }
  const effacerParcours = () => setParcours(null)

  const t = T.get(selection)!
  const liensSel = liens(t.id)
  const echelle = Math.max(boite[2] / taille.l, boite[3] / taille.h)
  const rayon = 7 * echelle

  return (
    <div className="font-body" style={{ fontSize: 16 }}>
      {/* En-tête */}
      <div className="flex flex-col lg:flex-row gap-6 lg:items-center">
        <div style={{ flex: '1 1 0' }}>
          <p style={st.surtitre}>{x.surtitre}</p>
          <p className="font-title" style={{ ...st.accroche, marginTop: '0.4rem' }}>
            <TexteEnLigne segments={x.titre} />
          </p>
          <p style={{ ...st.paragraphe, fontSize: 18 }}>{x.intro}</p>
        </div>
        <div aria-hidden="true" className="font-title text-center" style={{ color: '#425d34', fontSize: 14, letterSpacing: '0.2em', lineHeight: 1.5 }}>
          ✧ <TexteEnLigne segments={x.sceau} /> ✧
        </div>
        <div className="flex gap-3">
          {[
            [T.size, 'territoires'],
            [D.edges.length, 'liaisons'],
            [D.territories.filter((v) => v.kind === 'souterrain').length, 'souterrains'],
          ].map(([n, l]) => (
            <span key={l} style={{ ...st.encadre, textAlign: 'center', padding: '0.5rem 0.9rem' }}>
              <b className="font-title block" style={{ fontSize: '1.6rem', color: '#425d34', fontWeight: 400, lineHeight: 1.1 }}>{n}</b>
              <span style={st.surtitre}>{l}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Espace de travail : registre | carte | fiche */}
      <section aria-label="Atlas interactif" className="grid grid-cols-1 xl:grid-cols-[260px_1fr_320px] gap-5" style={{ marginTop: '2rem' }}>
        {/* Registre des terres */}
        <aside className="flex flex-col" style={{ ...st.encadre, maxHeight: 760 }}>
          <p style={{ ...st.surtitre, marginBottom: 8 }}>{x.registre}</p>
          <label htmlFor="atlas-recherche" style={{ fontSize: 13, color: '#2a2a2a' }}>{x.rechercheLabel}</label>
          <input
            id="atlas-recherche"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder={x.recherchePlaceholder}
            autoComplete="off"
            className={champ + ' mt-1'}
            style={{ fontSize: 14 }}
          />
          <div className="grid grid-cols-2 gap-2" style={{ marginTop: 8 }}>
            <label style={{ fontSize: 13 }}>
              {x.peupleLabel}
              <select value={race} onChange={(e) => setRace(e.target.value)} className={champ + ' w-full mt-1'} style={{ fontSize: 13 }}>
                <option value="">{x.peupleTous}</option>
                {Object.entries(NOMS).map(([id, nom]) => (
                  <option key={id} value={id}>{nom}</option>
                ))}
              </select>
            </label>
            <label style={{ fontSize: 13 }}>
              {x.paysageLabel}
              <select value={paysage} onChange={(e) => setPaysage(e.target.value)} className={champ + ' w-full mt-1'} style={{ fontSize: 13 }}>
                {x.paysages.map((o) => (
                  <option key={o.valeur} value={o.valeur}>{o.texte}</option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              setRecherche('')
              setRace('')
              setPaysage('')
            }}
            className="self-start hover:underline underline-offset-4"
            style={{ fontSize: 13, fontWeight: 600, color: '#425d34', marginTop: 8 }}
          >
            {x.effacerFiltres}
          </button>
          <p aria-live="polite" style={{ ...st.discret, fontSize: 13, margin: '6px 0' }}>
            {filtres.length} territoire{filtres.length > 1 ? 's' : ''}
          </p>
          <div className="overflow-y-auto flex-1" style={{ minHeight: 160 }}>
            {filtres.length ? (
              filtres.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={selection === v.id}
                  onClick={() => choisir(v.id)}
                  className={`flex items-center gap-2 w-full text-left rounded transition-colors hover:bg-[#f3efe2] ${selection === v.id ? 'bg-[#f3efe2]' : ''}`}
                  style={{ padding: '5px 6px', borderLeft: selection === v.id ? '3px solid #425d34' : '3px solid transparent' }}
                >
                  <Point owner={v.owner} />
                  <span style={{ fontSize: 14, color: '#2a2a2a' }}>
                    {v.name}
                    <small className="block" style={{ fontSize: 11, color: '#7a7060' }}>
                      {PAYSAGES[v.kind]} · {liens(v.id).length} liens
                    </small>
                  </span>
                </button>
              ))
            ) : (
              <p style={{ ...st.discret, fontSize: 14 }}>Aucun territoire ne correspond à votre recherche.</p>
            )}
          </div>
        </aside>

        {/* Carte */}
        <section aria-label="Carte du monde" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2" style={{ marginBottom: 8 }}>
            <div className="flex rounded overflow-hidden border border-[#c0b89a]">
              {x.vues.map((v) => (
                <button
                  key={v.vue}
                  type="button"
                  aria-pressed={vue === v.vue}
                  onClick={() => changerVue(v.vue)}
                  className={`transition-colors ${vue === v.vue ? 'bg-[#425d34] text-white' : 'hover:bg-[#f3efe2] text-[#425d34]'}`}
                  style={{ padding: '5px 12px', fontSize: 13, fontWeight: 600 }}
                >
                  {v.texte}
                </button>
              ))}
            </div>
            <div className="flex gap-1">
              {[
                [x.zoomPlus, '+', () => zoomer(0.75)],
                [x.zoomMoins, '−', () => zoomer(1.3)],
              ].map(([label, signe, f]) => (
                <button
                  key={label as string}
                  type="button"
                  aria-label={label as string}
                  onClick={f as () => void}
                  className="rounded border border-[#c0b89a] hover:bg-[#f3efe2] text-[#425d34]"
                  style={{ width: 32, height: 30, fontSize: 18, lineHeight: 1 }}
                >
                  {signe as string}
                </button>
              ))}
              <button type="button" onClick={() => changerVue(vue)} className="rounded border border-[#c0b89a] hover:bg-[#f3efe2] text-[#425d34]" style={{ padding: '0 10px', fontSize: 13, fontWeight: 600 }}>
                {x.vueEntiere}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-4" style={{ fontSize: 13, color: '#2a2a2a', marginBottom: 8 }}>
            {x.options.map((o) => (
              <label key={o.id} className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={opts[o.id]} onChange={(e) => setOpts((p) => ({ ...p, [o.id]: e.target.checked }))} className="accent-[#425d34]" />
                {o.texte}
              </label>
            ))}
          </div>

          <div className="relative rounded-xl overflow-hidden border border-[#c0b89a]" style={{ backgroundColor: '#0d2c3f' }}>
            <svg
              ref={carte}
              viewBox={boite.join(' ')}
              role="group"
              aria-label={x.carteAria}
              onPointerDown={appui}
              onPointerMove={deplacement}
              className="block w-full select-none touch-none cursor-grab active:cursor-grabbing"
              style={{ height: 'min(68vh, 640px)' }}
            >
              <defs>
                <marker id="direction" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
                </marker>
              </defs>
              {/* La carte d'origine (3072 × 2048) est étirée sur le repère de 6144 × 4096 */}
              <image
                href={assetPath('/atlas/monde.jpg')}
                x="0"
                y="0"
                width="6144"
                height="4096"
                onError={() => setMessage('Le fond de carte n’a pas pu être chargé. Le registre, les fiches et les liens restent disponibles.')}
              />
              {/* Zones */}
              {opts['show-regions'] &&
                D.territories
                  .filter((v) => visibles.has(v.id) || v.id === selection)
                  .flatMap((v) =>
                    v.rects.map((r, k) => {
                      const actif = v.id === selection
                      return (
                        <rect
                          key={v.id + k}
                          x={r[0]}
                          y={r[1]}
                          width={r[2] - r[0]}
                          height={r[3] - r[1]}
                          fill={actif ? '#f5d58c' : COULEURS[v.owner]}
                          fillOpacity={actif ? 0.24 : 0.09}
                          stroke={actif ? '#fff0b9' : COULEURS[v.owner]}
                          strokeOpacity={0.9}
                          strokeWidth={actif ? 2.5 : 1}
                          vectorEffect="non-scaling-stroke"
                        />
                      )
                    }),
                  )}
              {/* Liaisons */}
              {D.edges
                .filter((e) => aretesParcours.has(e.id) || e.a === selection || e.b === selection || (opts['show-all'] && (visibles.has(e.a) || visibles.has(e.b))))
                .map((e) => {
                  const [a, b] = e.directions[0], pa = T.get(a)!.position, pb = T.get(b)!.position, route = aretesParcours.has(e.id)
                  return (
                    <line
                      key={e.id}
                      x1={pa[0]}
                      y1={pa[1]}
                      x2={pb[0]}
                      y2={pb[1]}
                      stroke={route ? '#ffffff' : COULEURS_LIENS[e.kind]}
                      strokeWidth={route ? 4 : 2}
                      strokeOpacity={route || e.a === selection || e.b === selection ? 1 : 0.5}
                      strokeDasharray={e.kind === 'maritime' ? '7 5' : undefined}
                      markerEnd={e.directions.length === 1 ? 'url(#direction)' : undefined}
                      vectorEffect="non-scaling-stroke"
                    >
                      <title>{`${T.get(a)!.name} - ${T.get(b)!.name} : ${TYPES[e.kind]}`}</title>
                    </line>
                  )
                })}
              {/* Repères */}
              {D.territories.map((v) => {
                const actif = v.id === selection, voir = visibles.has(v.id) || actif || noeudsParcours.includes(v.id), [px, py] = v.position
                return (
                  <g
                    key={v.id}
                    transform={`translate(${px} ${py})`}
                    opacity={voir ? 1 : 0.2}
                    role="button"
                    tabIndex={voir ? 0 : -1}
                    aria-label={`${v.name} - ${NOMS[v.owner]}`}
                    aria-pressed={actif}
                    className="cursor-pointer outline-none"
                    onClick={() => !bouge.current && choisir(v.id, false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        choisir(v.id, false)
                      }
                    }}
                  >
                    <title>{`${v.name} - ${NOMS[v.owner]}`}</title>
                    {actif && <circle r={rayon * 1.85} fill="none" stroke="#f9dea4" strokeWidth={2} vectorEffect="non-scaling-stroke" />}
                    <circle r={rayon} fill={COULEURS[v.owner]} stroke={actif ? '#fff0ba' : '#dfe5d7'} strokeWidth={actif ? 2.5 : 1.2} vectorEffect="non-scaling-stroke" />
                    {(actif || (opts['show-names'] && voir)) && (
                      <text x={rayon * 2} y={echelle * 5} fontSize={echelle * 13} fill="#fff" stroke="#0008" strokeWidth={echelle * 3} paintOrder="stroke" style={{ fontFamily: 'Raleway, sans-serif' }}>
                        {v.name}
                      </text>
                    )}
                  </g>
                )
              })}
            </svg>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full pointer-events-none" style={{ backgroundColor: '#000a', color: '#fff', fontSize: 12, padding: '3px 10px' }}>
              {x.astuce}
            </div>
          </div>

          {/* Légendes */}
          <div className="flex flex-wrap gap-4" style={{ marginTop: 10, fontSize: 13 }}>
            {x.legende.map((l, k) => (
              <span key={l} className="flex items-center gap-1.5">
                <span aria-hidden="true" style={{ width: 22, borderTop: `3px ${k === 1 ? 'dashed' : 'solid'} ${Object.values(COULEURS_LIENS)[k]}` }} />
                {l}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" style={{ marginTop: 10 }}>
            {Object.entries(NOMS).map(([r, nom]) => (
              <button
                key={r}
                type="button"
                onClick={() => setRace(r)}
                className="flex items-center gap-1.5 rounded-full border border-[#c0b89a] hover:border-[#425d34] hover:bg-[#f3efe2]"
                style={{ padding: '2px 10px', fontSize: 13 }}
              >
                <Point owner={r} />
                {nom} ({D.territories.filter((v) => v.owner === r).length})
              </button>
            ))}
          </div>
          <p className="italic" style={{ ...st.discret, fontSize: 13, marginTop: 8 }}>
            Répartition initiale des territoires - configuration statique, sans actualisation en direct.
          </p>
        </section>

        {/* Fiche du territoire sélectionné */}
        <aside aria-label="Territoire sélectionné" aria-live="polite" style={{ ...st.encadre, maxHeight: 760 }} className="overflow-y-auto">
          <p style={st.surtitre}>Occupation · {NOMS[t.owner] ?? 'Autres'}</p>
          <h2 className="font-title" style={{ fontSize: '1.6rem', color: '#425d34', lineHeight: 1.2, margin: '4px 0' }}>{t.name}</h2>
          <p className="flex items-center gap-2" style={{ ...st.discret, fontSize: 14 }}>
            <Point owner={t.owner} />
            {NOMS[t.owner]} · {PAYSAGES[t.kind]}
          </p>
          <div className="flex flex-wrap gap-2" style={{ margin: '10px 0' }}>
            {[
              ['Centrer la carte', () => centrer(t)],
              [
                'Copier le lien',
                async () => {
                  const url = new URL(location.href)
                  url.hash = t.id
                  try {
                    await navigator.clipboard.writeText(url.href)
                    setMessage('Lien du territoire copié.')
                  } catch {
                    setMessage('Lien du territoire : ' + url.href)
                  }
                },
              ],
              [
                'Partir d’ici',
                () => {
                  setDepart(t.id)
                  setParcours(null)
                  parcoursRef.current?.scrollIntoView({ behavior: 'auto' })
                  arriveeRef.current?.focus()
                },
              ],
            ].map(([label, f]) => (
              <button key={label as string} type="button" onClick={f as () => void} className={st.classesBoutonContour} style={{ ...st.boutonContour, fontSize: 12, padding: '0.3rem 0.7rem' }}>
                {label as string}
              </button>
            ))}
          </div>
          <dl className="grid grid-cols-2 gap-2" style={{ marginBottom: 12 }}>
            {[
              ['Liaisons', liensSel.length],
              ['Zones', t.rects.length],
              ['Drapeau · X, Y', `${t.position[0]}, ${t.position[1]}`],
              ['Altitude · carte', `${t.position[2]} · ${t.position[3]}`],
            ].map(([dt, dd]) => (
              <div key={dt as string} style={{ backgroundColor: '#f3efe2', borderRadius: 8, padding: '6px 8px' }}>
                <dt style={{ ...st.surtitre, fontSize: 10 }}>{dt}</dt>
                <dd className="font-title" style={{ fontSize: '1.05rem', color: '#425d34' }}>{dd}</dd>
              </div>
            ))}
          </dl>
          <h3 className="font-title" style={{ fontSize: '1.1rem', color: '#425d34', marginBottom: 6 }}>Voisins et passages</h3>
          <div className="flex flex-col gap-2">
            {liensSel.length ? (
              liensSel.map((e) => {
                const n = T.get(autre(e, t.id))!
                const sort = e.directions.some((d) => d[0] === t.id), entre = e.directions.some((d) => d[1] === t.id)
                return (
                  <article key={e.id} style={{ borderBottom: '1px solid #c0b89a', paddingBottom: 6 }}>
                    <button type="button" onClick={() => choisir(n.id)} className="hover:underline underline-offset-4" style={{ fontSize: 15, fontWeight: 600, color: '#425d34' }}>
                      {n.name}
                    </button>
                    <p style={{ ...st.discret, fontSize: 13 }}>
                      {TYPES[e.kind]}
                      <br />
                      {sort && entre ? 'Dans les deux sens' : sort ? 'Départ possible depuis ce territoire' : 'Arrivée seulement vers ce territoire'}
                    </p>
                  </article>
                )
              })
            ) : (
              <p style={{ ...st.discret, fontSize: 14 }}>Aucune liaison répertoriée pour ce territoire.</p>
            )}
          </div>
          <details style={{ marginTop: 12 }}>
            <summary className="cursor-pointer" style={{ fontSize: 14, fontWeight: 600, color: '#425d34' }}>Zones du territoire</summary>
            <ul className="list-disc" style={{ paddingLeft: '1.1rem', marginTop: 6 }}>
              {t.regions.map((r) => (
                <li key={r} style={{ fontSize: 14 }}>{r}</li>
              ))}
            </ul>
            <p style={{ ...st.discret, fontSize: 13, marginTop: 6 }}>Les zones colorées reprennent les limites géographiques du territoire. Leur superposition est possible.</p>
          </details>
        </aside>
      </section>

      {message && (
        <p role="status" style={{ ...st.discret, fontSize: 14, marginTop: 10 }}>{message}</p>
      )}

      {/* Le carnet du voyageur : calcul de parcours */}
      <section ref={parcoursRef} id="journey" style={{ ...st.section, scrollMarginTop: '1.5rem' }}>
        <p style={st.surtitre}>{x.parcoursSurtitre}</p>
        <h2 className="font-title" style={st.titreSection}>{x.parcoursTitre}</h2>
        <p style={st.paragraphe}>{x.parcoursTexte}</p>
        <form onSubmit={tracer} className="flex flex-wrap items-end gap-3" style={{ marginTop: '1rem' }}>
          {[
            [x.depart, depart, setDepart, undefined],
            [x.destination, arrivee, setArrivee, arriveeRef],
          ].map(([label, val, set, ref]) => (
            <label key={label as string} style={{ fontSize: 13 }}>
              {label as string}
              <select
                ref={ref as React.RefObject<HTMLSelectElement> | undefined}
                value={val as string}
                onChange={(e) => {
                  ;(set as (v: string) => void)(e.target.value)
                  effacerParcours()
                }}
                className={champ + ' block mt-1'}
                style={{ fontSize: 14, minWidth: 180 }}
              >
                {D.territories.map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </label>
          ))}
          <label style={{ fontSize: 13 }}>
            {x.parcoursLabel}
            <select
              value={typeParcours}
              onChange={(e) => {
                setTypeParcours(e.target.value)
                effacerParcours()
              }}
              className={champ + ' block mt-1'}
              style={{ fontSize: 14 }}
            >
              {x.parcoursTypes.map((o) => (
                <option key={o.valeur} value={o.valeur}>{o.texte}</option>
              ))}
            </select>
          </label>
          <button type="submit" className={st.classesBouton} style={st.bouton}>
            {x.tracer}
          </button>
          <button type="button" onClick={effacerParcours} className={st.classesBoutonContour} style={st.boutonContour}>
            {x.effacer}
          </button>
        </form>
        <div role="status" style={{ ...st.encadre, marginTop: '1rem' }}>
          {parcours === null && <span style={st.discret}>{AIDE_PARCOURS}</span>}
          {parcours === 'aucun' && <span style={st.discret}>Aucun parcours répertorié avec ces passages et ce sens de circulation.</span>}
          {parcours && parcours !== 'aucun' && (
            <div className="flex flex-wrap items-center gap-2">
              <strong style={{ color: '#425d34', marginRight: 6 }}>
                {parcours.liaisons.length} liaison{parcours.liaisons.length > 1 ? 's' : ''}
              </strong>
              {parcours.noeuds.map((id, i) => (
                <button
                  key={id + i}
                  type="button"
                  onClick={() => choisir(id)}
                  className="rounded border border-[#c0b89a] hover:border-[#425d34] hover:bg-[#f3efe2] text-left"
                  style={{ padding: '3px 9px', fontSize: 14 }}
                >
                  {T.get(id)!.name}
                  <small className="block" style={{ fontSize: 11, color: '#7a7060' }}>{i === 0 ? 'Départ' : TYPES[parcours.liaisons[i - 1].kind]}</small>
                </button>
              ))}
            </div>
          )}
        </div>
        <p style={{ ...st.discret, fontSize: 14, marginTop: 8 }}>{x.parcoursNote}</p>
      </section>

      {/* Lire le monde */}
      <section style={st.section}>
        <p style={st.surtitre}>{x.guideSurtitre}</p>
        <h2 className="font-title" style={st.titreSection}>{x.guideTitre}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {x.guide.map((g) => (
            <article key={g.titre} style={st.encadre}>
              <h3 className="font-title" style={{ fontSize: '1.15rem', color: '#425d34', marginBottom: 4 }}>{g.titre}</h3>
              <p style={{ ...st.paragraphe, fontSize: 15 }}>{g.texte}</p>
            </article>
          ))}
        </div>
      </section>

      <p className="italic text-center" style={{ ...st.discret, fontSize: 13, marginTop: '2rem' }}>{x.pied[1]}</p>
    </div>
  )
}
