'use client'

// Formulaire d'inscription (repris de Contenus/reglements et formulaire d'inscription/inscription.js).
// Envoi : le dossier est posté à un script Google Apps Script (voir integrations/google-sheets/)
// qui l'ajoute à une feuille Google Sheets et envoie les courriels de confirmation.
// Si NEXT_PUBLIC_INSCRIPTION_URL n'est pas défini, le formulaire reste en mode aperçu (rien n'est envoyé).
// Aucun mot de passe n'est demandé ni transmis.
import { useRef, useState } from 'react'
import Link from 'next/link'
import TexteEnLigne, { type Segment } from '@/components/TexteEnLigne'
import * as st from '@/components/stylesContenu'

const URL_ENVOI = process.env.NEXT_PUBLIC_INSCRIPTION_URL ?? ''

// Formulaire grisé tant que l'adresse d'envoi (NEXT_PUBLIC_INSCRIPTION_URL) n'est pas configurée
const FORMULAIRE_FERME = !URL_ENVOI

type Champ = { label: string; aide?: string }
type Option = { valeur: string; texte: string }
export type Textes = {
  surtitre: string
  titre: Segment[]
  intro: string
  avant: { surtitre: string; titre: string; ps: string[]; lien: string }
  avis: { titre: string; ps: string[] }
  avisApercu: string[]
  noteFormulaire: string
  sections: { numero: string; titre: string }[]
  champs: {
    type: { label: string; options: Option[] }
    compte: Champ & { aide: string }
    courriel: Champ & { aide: string }
    compteExistant: string
    personnage: Champ
    race: { label: string; options: Option[] }
    classe: { label: string; vide: string }
    memeRace: string
    histoireIntro: string
    histoire: Champ & { aide: string }
    physique: Champ & { aide: string }
    psychologie: Champ & { aide: string }
    aspirations: Champ & { aide: string }
  }
  coches: { id: string; texte: Segment[] }[]
  verifier: string
  envoyer: string
  relecture: { titre: string; texte: string; telecharger: string }
  envoi: { encours: string; titre: string; texte: string; telecharger: string; erreur: string }
}

// Classes de début par race, reprises telles quelles du script d'origine
// (la même liste est vérifiée côté Google Apps Script)
const CLASSES: Record<string, string[]> = {
  Humain: ['Moine', 'Soldat', 'Mage', 'Troubadour'],
  Elfe: ['Archer', 'Épéiste', 'Lancier', 'Mage elfe'],
  Drow: ['Arbalétrier', 'Lancier', 'Troupe de choc', 'Prophète'],
  Nain: ['Marteleur', 'Mineur', 'Soulard', 'Forgeron'],
  'Mort-vivant': ['Squelette', 'Fantôme', 'Humain mort-vivant'],
}
type Valeurs = { compte: string; courriel: string; personnage: string; race: string; classe: string; histoire: string; physique: string; psychologie: string; aspirations: string }
const VIDE: Valeurs = { compte: '', courriel: '', personnage: '', race: '', classe: '', histoire: '', physique: '', psychologie: '', aspirations: '' }
const LIBELLES: [keyof Valeurs, string][] = [
  ['compte', 'Compte'],
  ['courriel', 'Courriel'],
  ['personnage', 'Personnage'],
  ['race', 'Race'],
  ['classe', 'Classe de début'],
  ['histoire', 'Histoire et origines'],
  ['physique', 'Description physique'],
  ['psychologie', 'Psychologie et personnalité'],
  ['aspirations', 'Aspirations et motivations'],
]

const champ = 'block w-full rounded border border-[#c0b89a] bg-[#f3efe2] px-3 py-2 outline-none focus:border-[#425d34] disabled:opacity-60'
const styleChamp = { fontSize: 15, color: '#2a2a2a' }
const styleLabel: React.CSSProperties = { display: 'block', fontSize: 14, fontWeight: 600, color: '#2a2a2a', margin: '1rem 0 0.35rem' }
const styleAide: React.CSSProperties = { ...st.discret, fontSize: 13, marginTop: 4 }

type Etat = 'saisie' | 'envoi' | 'envoye' | 'apercu'

export default function FormulaireInscription({ t }: { t: Textes }) {
  const [second, setSecond] = useState(false)
  const [v, setV] = useState<Valeurs>(VIDE)
  const [coches, setCoches] = useState<Record<string, boolean>>({})
  const [etat, setEtat] = useState<Etat>('saisie')
  const [statut, setStatut] = useState('')
  const [piege, setPiege] = useState('') // champ invisible anti-robots
  const formulaire = useRef<HTMLFormElement>(null)
  const relectureRef = useRef<HTMLElement>(null)
  const envoye = etat === 'envoye'

  // Toute modification annule la vérification précédente (le formulaire est verrouillé une fois envoyé)
  const invalider = () => {
    if (etat === 'apercu') {
      setEtat('saisie')
      setStatut('')
    }
  }
  const changer = (cle: keyof Valeurs) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.target.setCustomValidity('')
    setV((p) => ({ ...p, [cle]: e.target.value, ...(cle === 'race' ? { classe: '' } : {}) }))
    invalider()
  }

  function valider() {
    const f = formulaire.current!
    for (const [cle] of LIBELLES) {
      const el = f.elements.namedItem(cle) as HTMLInputElement | null
      el?.setCustomValidity(v[cle].trim() ? '' : 'Veuillez remplir ce champ.')
    }
    const classe = f.elements.namedItem('classe') as HTMLSelectElement | null
    classe?.setCustomValidity((CLASSES[v.race] ?? []).includes(v.classe) ? '' : 'Choisissez une classe correspondant à cette race.')
    return f.reportValidity()
  }

  const dossier = (): [string, string][] => [
    ['Demande', second ? 'Second personnage' : 'Premier personnage'],
    ...LIBELLES.map(([cle, label]) => [label, v[cle].trim()] as [string, string]),
    ['Règlement', 'Version 1.0 du 12 décembre 2026 - lu et accepté'],
    ['Engagement', 'Un compte, deux personnages de la même race, acceptation préalable obligatoire'],
  ]

  const montrerRelecture = () => requestAnimationFrame(() => relectureRef.current?.focus())

  const soumettre = async (e: React.FormEvent) => {
    e.preventDefault()
    if (etat === 'envoi' || envoye || !valider()) return

    // Sans adresse d'envoi configurée : mode aperçu d'origine
    if (!URL_ENVOI) {
      setEtat('apercu')
      setStatut('Champs vérifiés. Aucune candidature n’a été envoyée.')
      montrerRelecture()
      return
    }

    setEtat('envoi')
    setStatut(t.envoi.encours)
    try {
      // Corps en texte brut : requête « simple », sans pré-vérification CORS côté Google
      const reponse = await fetch(URL_ENVOI, {
        method: 'POST',
        body: JSON.stringify({
          demande: second ? 'second' : 'nouveau',
          ...Object.fromEntries(LIBELLES.map(([cle]) => [cle, v[cle].trim()])),
          site: piege,
        }),
      })
      const resultat = (await reponse.json()) as { ok: boolean; erreur?: string }
      if (!resultat.ok) {
        setEtat('saisie')
        setStatut(resultat.erreur || t.envoi.erreur)
        return
      }
      setEtat('envoye')
      setStatut('')
      montrerRelecture()
    } catch {
      setEtat('saisie')
      setStatut(t.envoi.erreur)
    }
  }

  const telecharger = () => {
    const entete = envoye
      ? 'TERRES PERDUES - COPIE DU DOSSIER ENVOYÉ\nCe document ne vaut pas acceptation.\n\n'
      : 'TERRES PERDUES - DOSSIER NON ENVOYÉ\nCe document ne vaut pas acceptation. Aucun mot de passe inclus.\n\n'
    const texte =
      entete +
      dossier()
        .map(([cle, valeur]) => cle + '\n' + valeur)
        .join('\n\n')
    const url = URL.createObjectURL(new Blob([texte], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'terres-perdues-dossier-personnage.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const Legende = ({ i }: { i: number }) => (
    <legend className="font-title flex items-baseline gap-3" style={{ fontSize: '1.4rem', color: '#425d34' }}>
      <span style={{ color: '#c0b89a' }}>{t.sections[i].numero}</span>
      {t.sections[i].titre}
    </legend>
  )
  const zoneTexte = (cle: keyof Valeurs, c: Champ & { aide: string }, lignes: number, max: number) => (
    <>
      <label htmlFor={`f-${cle}`} style={styleLabel}>{c.label}</label>
      <p id={`f-${cle}-aide`} style={{ ...styleAide, marginTop: 0, marginBottom: 6 }}>{c.aide}</p>
      <textarea
        id={`f-${cle}`}
        name={cle}
        rows={lignes}
        required
        maxLength={max}
        aria-describedby={`f-${cle}-aide`}
        value={v[cle]}
        onChange={changer(cle)}
        className={champ}
        style={styleChamp}
      />
    </>
  )
  const c = t.champs
  const styleBloc: React.CSSProperties = { ...st.encadre, marginTop: '1.5rem', padding: '1.1rem 1.4rem 1.4rem' }
  const relecture = envoye ? t.envoi : t.relecture

  return (
    <section id="formulaire" className="font-body" style={{ marginTop: '3rem', maxWidth: 1000, scrollMarginTop: '1.5rem' }}>
      {/* En-tête du formulaire */}
      <div style={{ borderTop: '2px solid #c0b89a', paddingTop: '1.25rem' }}>
        <p style={st.surtitre}>{t.surtitre}</p>
        <p className="font-title" style={{ ...st.accroche, marginTop: '0.4rem' }}>
          <TexteEnLigne segments={t.titre} />
        </p>
        <p style={{ ...st.paragraphe, fontSize: 18 }}>{t.intro}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8" style={{ marginTop: '1.5rem' }}>
        {/* Avant de commencer */}
        <aside className="flex flex-col gap-4">
          <div style={st.encadre}>
            <p style={st.surtitre}>{t.avant.surtitre}</p>
            <h2 className="font-title" style={{ fontSize: '1.3rem', color: '#425d34', margin: '4px 0 8px' }}>{t.avant.titre}</h2>
            {t.avant.ps.map((p) => (
              <p key={p} style={{ ...st.paragraphe, fontSize: 15, marginBottom: 6 }}>{p}</p>
            ))}
            <Link href="/general/reglements" target="_blank" className="hover:underline underline-offset-4" style={{ fontSize: 14, fontWeight: 600, color: '#425d34' }}>
              {t.avant.lien}
            </Link>
          </div>
          <div style={{ ...st.encadre, backgroundColor: '#f3efe2', borderColor: '#d7ae5d' }}>
            <strong style={{ fontSize: 15, color: '#425d34' }}>{t.avis.titre}</strong>
            {(URL_ENVOI ? t.avis.ps : t.avisApercu).map((p) => (
              <p key={p} style={{ ...st.paragraphe, fontSize: 14, marginTop: 6 }}>{p}</p>
            ))}
          </div>
        </aside>

        {/* Formulaire */}
        <form ref={formulaire} onSubmit={soumettre} noValidate autoComplete="on">
          <p style={st.discret}>{t.noteFormulaire}</p>

          {/* Verrouillé pendant et après l'envoi */}
          <fieldset disabled={FORMULAIRE_FERME || etat === 'envoi' || envoye} aria-disabled={FORMULAIRE_FERME} style={{ border: 0, padding: 0, margin: 0, minWidth: 0, ...(FORMULAIRE_FERME ? { opacity: 0.5, filter: 'grayscale(1)', cursor: 'not-allowed' } : {}) }}>
            {/* Piège anti-robots : invisible pour les joueurs */}
            <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
              <label>
                Site web
                <input type="text" name="site" tabIndex={-1} autoComplete="off" value={piege} onChange={(e) => setPiege(e.target.value)} />
              </label>
            </div>

            {/* 01 Votre compte */}
            <fieldset style={styleBloc}>
              <Legende i={0} />
              <label htmlFor="f-type" style={styleLabel}>{c.type.label}</label>
              <select
                id="f-type"
                name="type"
                required
                value={second ? 'second' : 'nouveau'}
                onChange={(e) => {
                  setSecond(e.target.value === 'second')
                  invalider()
                }}
                className={champ}
                style={styleChamp}
              >
                {c.type.options.map((o) => (
                  <option key={o.valeur} value={o.valeur}>{o.texte}</option>
                ))}
              </select>

              <label htmlFor="f-compte" style={styleLabel}>{second ? 'Nom de compte existant' : c.compte.label}</label>
              <input id="f-compte" name="compte" autoComplete="username" required maxLength={64} aria-describedby="f-compte-aide" value={v.compte} onChange={changer('compte')} className={champ} style={styleChamp} />
              <p id="f-compte-aide" style={styleAide}>{c.compte.aide}</p>
              {second && <p style={{ ...styleAide, marginTop: 6 }}>{c.compteExistant}</p>}

              <label htmlFor="f-courriel" style={styleLabel}>{c.courriel.label}</label>
              <input
                id="f-courriel"
                name="courriel"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                aria-describedby="f-courriel-aide"
                value={v.courriel}
                onChange={changer('courriel')}
                className={champ}
                style={styleChamp}
              />
              <p id="f-courriel-aide" style={styleAide}>{c.courriel.aide}</p>
            </fieldset>

            {/* 02 Votre personnage */}
            <fieldset style={styleBloc}>
              <Legende i={1} />
              <label htmlFor="f-personnage" style={styleLabel}>{c.personnage.label}</label>
              <input id="f-personnage" name="personnage" required maxLength={100} autoComplete="off" value={v.personnage} onChange={changer('personnage')} className={champ} style={styleChamp} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="f-race" style={styleLabel}>{c.race.label}</label>
                  <select id="f-race" name="race" required value={v.race} onChange={changer('race')} className={champ} style={styleChamp}>
                    {c.race.options.map((o) => (
                      <option key={o.valeur} value={o.valeur}>{o.texte}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-classe" style={styleLabel}>{c.classe.label}</label>
                  <select id="f-classe" name="classe" required disabled={!CLASSES[v.race]} value={v.classe} onChange={changer('classe')} className={champ} style={styleChamp}>
                    {CLASSES[v.race] ? (
                      <>
                        <option value="">Choisir une classe</option>
                        {CLASSES[v.race].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </>
                    ) : (
                      <option value="">{c.classe.vide}</option>
                    )}
                  </select>
                </div>
              </div>
              <p style={styleAide}>{c.memeRace}</p>
            </fieldset>

            {/* 03 Son histoire */}
            <fieldset style={styleBloc}>
              <Legende i={2} />
              <p style={{ ...styleAide, fontSize: 14 }}>{c.histoireIntro}</p>
              {zoneTexte('histoire', c.histoire, 7, 20000)}
              {zoneTexte('physique', c.physique, 4, 6000)}
              {zoneTexte('psychologie', c.psychologie, 4, 6000)}
              {zoneTexte('aspirations', c.aspirations, 4, 6000)}
            </fieldset>

            {/* 04 Votre engagement */}
            <fieldset style={styleBloc}>
              <Legende i={3} />
              {t.coches.map((k) => (
                <label key={k.id} className="flex items-start gap-3 cursor-pointer" style={{ marginTop: '0.9rem' }}>
                  <input
                    type="checkbox"
                    required
                    checked={!!coches[k.id]}
                    onChange={(e) => {
                      setCoches((p) => ({ ...p, [k.id]: e.target.checked }))
                      invalider()
                    }}
                    className="accent-[#425d34] mt-1"
                    style={{ width: 18, height: 18, flexShrink: 0 }}
                  />
                  <span style={{ ...st.paragraphe, fontSize: 15 }}>
                    <TexteEnLigne segments={k.texte} />
                  </span>
                </label>
              ))}
            </fieldset>

            {!envoye && (
              <button type="submit" className={st.classesBouton + ' disabled:opacity-60 disabled:hover:scale-100'} style={{ ...st.bouton, marginTop: '1.5rem' }}>
                {t.envoyer}
              </button>
            )}
          </fieldset>
          <p role="status" aria-live="polite" style={{ ...st.discret, marginTop: 10 }}>{statut}</p>

          {/* Relecture (aperçu) ou confirmation d'envoi */}
          {(etat === 'apercu' || envoye) && (
            <section ref={relectureRef} tabIndex={-1} style={{ ...st.encadre, marginTop: '1.5rem', outline: 'none' }}>
              <h2 className="font-title" style={{ ...st.titreSection, margin: '0 0 0.4rem' }}>{relecture.titre}</h2>
              <p style={st.paragraphe}>{relecture.texte}</p>
              <dl style={{ margin: '1rem 0' }}>
                {dossier().map(([cle, valeur]) => (
                  <div key={cle} style={{ borderBottom: '1px solid #c0b89a', padding: '0.5rem 0' }}>
                    <dt style={st.surtitre}>{cle}</dt>
                    <dd className="whitespace-pre-wrap" style={{ ...st.paragraphe, fontSize: 15 }}>{valeur}</dd>
                  </div>
                ))}
              </dl>
              <button type="button" onClick={telecharger} className={st.classesBouton} style={st.bouton}>
                {relecture.telecharger}
              </button>
            </section>
          )}
        </form>
      </div>
    </section>
  )
}
