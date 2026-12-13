// Styles partagés des pages de contenu (Règlements, Commandes, Spécialisations, Territoires, Atlas),
// repris de la typographie et des couleurs du site (vert #425d34, filets #c0b89a, texte #2a2a2a).
import type { CSSProperties } from 'react'

/** Petit surtitre en capitales (ex. « Article 01 ») */
export const surtitre: CSSProperties = { fontSize: 11, letterSpacing: '0.18em', color: '#7a7060', textTransform: 'uppercase' }

/** Grand titre d'accroche sous le titre de la page */
export const accroche: CSSProperties = { fontSize: '1.9rem', lineHeight: 1.3, color: '#425d34', marginBottom: '0.6rem' }

/** Titre de section, avec filet au-dessus (comme les carnets de métiers) */
export const titreSection: CSSProperties = {
  fontSize: '1.6rem',
  color: '#425d34',
  lineHeight: 1.3,
  margin: '0.3rem 0 0.75rem',
  scrollMarginTop: '1.5rem',
}

/** Bloc de section : filet supérieur et espacement */
export const section: CSSProperties = { borderTop: '2px solid #c0b89a', paddingTop: '1rem', marginTop: '2.25rem', scrollMarginTop: '1.5rem' }

/** Texte courant */
export const paragraphe: CSSProperties = { fontSize: 16, color: '#2a2a2a', lineHeight: 1.7 }

/** Texte secondaire */
export const discret: CSSProperties = { fontSize: 15, color: '#7a7060', lineHeight: 1.6 }

/** Encadré (carte à contour beige, comme les cartes des métiers) */
export const encadre: CSSProperties = { border: '1px solid #c0b89a', borderRadius: 12, padding: '1rem 1.25rem' }

/** Classes du bouton principal (vert du site) */
export const classesBouton =
  'inline-block font-body font-semibold rounded transition-all duration-200 hover:scale-105 hover:bg-[#2d4022]'
export const bouton: CSSProperties = { padding: '0.65rem 1.4rem', fontSize: 15, color: '#fff', backgroundColor: '#425d34' }

/** Classes du bouton secondaire (contour) */
export const classesBoutonContour =
  'inline-block font-body font-semibold rounded border border-[#425d34] transition-colors duration-200 hover:bg-[#f3efe2]'
export const boutonContour: CSSProperties = { padding: '0.55rem 1.2rem', fontSize: 14, color: '#425d34' }
