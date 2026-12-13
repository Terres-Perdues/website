// Extrait les sorts directement des pages de races (app/royaumes/*/page.tsx), au moment du build.
// La page Systèmes > Sorts reste ainsi toujours à jour : il suffit de modifier les pouvoirs d'une classe.
import fs from 'fs'
import path from 'path'

export type Ecole = { nom: string; sorts: string[] }
export type ClasseSorts = { nom: string; rang: string; parcours: string; ecoles: Ecole[] }
export type RaceSorts = { slug: string; nom: string; classes: ClasseSorts[] }

const RACES: [string, string][] = [
  ['humains', 'Humains'],
  ['elfes', 'Elfes'],
  ['nains', 'Nains'],
  ['drows', 'Drows'],
  ['morts-vivants', 'Morts-vivants'],
]

// Pouvoirs considérés comme des listes de sorts : « Sorts … : a, b, c. », « Pouvoirs de Caria : … », « Malerunes : … »
const LISTE_DE_SORTS = /^(Sorts\b|Pouvoirs de |Malerunes\b|Malrunes\b|Runes (mineures|majeures)\b)/
// Chansons des troubadours, listées une par une
const CHANSON = /^Chansons? /

// Classes à ne pas afficher dans Magie et runes (slug de la race | nom de la classe)
const EXCLUES = new Set(['nains|Nain guerrier'])

// Lit les chaînes d'un tableau littéral : ['a', "b", `c`]
function chaines(tableau: string): string[] {
  const resultat: string[] = []
  const re = /'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g
  let m: RegExpExecArray | null
  while ((m = re.exec(tableau))) resultat.push((m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1'))
  return resultat
}

function ecolesDe(pouvoirs: string[]): Ecole[] {
  const ecoles: Ecole[] = []
  const chansons: string[] = []
  for (const p of pouvoirs) {
    const texte = p.trim()
    const deuxPoints = texte.indexOf(' : ')
    if (LISTE_DE_SORTS.test(texte) && deuxPoints > 0) {
      const sorts = texte
        .slice(deuxPoints + 3)
        .replace(/\.\s*$/, '')
        .split(/,\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
      ecoles.push({ nom: texte.slice(0, deuxPoints), sorts })
    } else if (CHANSON.test(texte)) {
      chansons.push(texte)
    }
  }
  if (chansons.length) ecoles.push({ nom: 'Chansons', sorts: chansons })
  return ecoles
}

export function lireSorts(): RaceSorts[] {
  return RACES.map(([slug, nom]) => {
    const source = fs.readFileSync(path.join(process.cwd(), 'app', 'royaumes', slug, 'page.tsx'), 'utf8')
    const classes: ClasseSorts[] = []
    // Repère les accordéons (parcours) et les cartes de classes, dans l'ordre de la page
    const re = /<ClassAccordion\s+label="([^"]*)"|<ClassCard\b([\s\S]*?)\/>\s*(?=<|\{|$)/g
    let parcours = ''
    let m: RegExpExecArray | null
    while ((m = re.exec(source))) {
      if (m[1] !== undefined) {
        parcours = m[1]
        continue
      }
      const props = m[2]
      const nomClasse = /\bname="([^"]*)"/.exec(props)?.[1]
      const rang = /\btier="([^"]*)"/.exec(props)?.[1] ?? ''
      const tableau = /\bpouvoirs=\{\s*(\[[\s\S]*?\])\s*\}/.exec(props)?.[1]
      if (!nomClasse || !tableau || EXCLUES.has(slug + '|' + nomClasse)) continue
      const ecoles = ecolesDe(chaines(tableau))
      if (ecoles.length) classes.push({ nom: nomClasse, rang, parcours, ecoles })
    }
    return { slug, nom, classes }
  })
}
