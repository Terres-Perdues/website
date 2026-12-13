import Image from 'next/image'
import Link from 'next/link'
import ShowMore from '@/components/ShowMore'

interface Breadcrumb {
  label: string
  href?: string
}

interface ContentPageProps {
  title: string
  subtitle?: string
  image?: string
  imageSize?: number
  imageScale?: number
  /** Point vers lequel le zoom (imageScale) se fait, ex. '45% 34%' (défaut : centre) */
  imageOrigin?: string
  /** Cadrage de l'image dans le cercle (object-position), ex. '0% 50%' (défaut : centre) */
  imagePosition?: string
  breadcrumbs?: Breadcrumb[]
  leftText?: React.ReactNode
  rightText?: React.ReactNode
  extraText?: React.ReactNode
  bottomContent?: React.ReactNode
  rightTextMaxWidth?: number
  /** Décalage vertical (desktop) de la colonne de droite, pour l'aligner sur le texte de gauche */
  rightTextOffset?: number
  /** Espace fixe (px) entre la zone d'intro et extraText, avec clear: both. Sinon : espacement par défaut */
  extraTextGap?: number
  /** Largeur max de la colonne du titre (défaut 400px). 'none' pour qu'elle prenne toute la place restante */
  leftColumnMaxWidth?: number | 'none'
  children?: React.ReactNode
}

export default function ContentPage({
  title,
  subtitle,
  image,
  imageSize = 280,
  imageScale = 1,
  imageOrigin,
  imagePosition,
  breadcrumbs,
  leftText,
  rightText,
  extraText,
  bottomContent,
  rightTextMaxWidth = 400,
  rightTextOffset = 115,
  extraTextGap,
  leftColumnMaxWidth = 400,
  children,
}: ContentPageProps) {
  return (
    <div style={{ padding: '5%' }}>

      {/* Breadcrumb */}
      {breadcrumbs && (
        <nav className="flex items-center gap-2 mb-10 mt-4 nav:mt-0">
          {breadcrumbs.map((crumb, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <span style={{ color: '#9a9080', fontSize: 11 }}>/</span>}
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="font-body uppercase hover:text-green-tp transition-colors"
                  style={{ fontSize: 11, letterSpacing: '0.18em', color: '#9a9080' }}
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className="font-body uppercase"
                  style={{ fontSize: 11, letterSpacing: '0.18em', color: '#9a9080' }}
                >
                  {crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>
      )}

      {/* Main layout - 3 colonnes desktop / 1 colonne mobile */}
      <div className="flex flex-col md:flex-row gap-8 md:gap-12">

        {/* Colonne 1 - Image ronde */}
        {image && (
          <div className="flex-shrink-0 flex justify-center md:justify-start">
            <div
              className="overflow-hidden"
              style={{
                width: `min(${imageSize}px, 85vw)`,
                height: `min(${imageSize}px, 85vw)`,
                borderRadius: '50%',
                position: 'relative',
              }}
            >
              <Image src={image} alt={title} fill className="object-cover" style={{ transform: `scale(${imageScale})`, transformOrigin: imageOrigin, objectPosition: imagePosition }} />
            </div>
          </div>
        )}

        {/* Colonne 2 - Titre, sous-titre, texte intro */}
        {/* minWidth 0 : laisse la colonne rétrécir quand elle contient un tableau ou la carte de l'atlas */}
        <div style={{ width: '100%', maxWidth: leftColumnMaxWidth, minWidth: 0 }}>
          <h1
            className="font-title leading-tight mb-2"
            style={{ fontSize: '3rem', color: '#425d34' }}
          >
            {title}
          </h1>

          {subtitle && (
            <p
              className="font-body uppercase mb-6"
              style={{ fontSize: 12, letterSpacing: '0.2em', color: '#7a7060' }}
            >
              {subtitle}
            </p>
          )}

          {leftText && (
            <div
              className="font-body leading-relaxed"
              style={{ fontSize: 20, color: '#2a2a2a' }}
            >
              {leftText}
            </div>
          )}
        </div>

        {/* Colonne 3 - Corps de texte (affichée seulement si elle a du contenu) */}
        {(rightText || children) && (
          <div
            className="md:pt-[var(--right-offset)]"
            style={{ width: '100%', maxWidth: rightTextMaxWidth, ['--right-offset' as string]: `${rightTextOffset}px` }}
          >
            {rightText && (
              <div
                className="font-body leading-relaxed"
                style={{ fontSize: 15, color: '#2a2a2a' }}
              >
                {rightText}
              </div>
            )}
            {children}
          </div>
        )}

      </div>

      {bottomContent && (
        <div className="flex flex-col md:flex-row gap-8 md:gap-12 mt-0">
          {image && (
            <div className="hidden md:block flex-shrink-0" style={{ width: `${imageSize}px` }} />
          )}
          <div style={{ width: '100%' }}>{bottomContent}</div>
        </div>
      )}

      {extraText && (
        <div
          className={`flex flex-col md:flex-row gap-8 md:gap-12 ${extraTextGap === undefined ? 'mt-4 md:-mt-8' : ''}`}
          style={extraTextGap === undefined ? undefined : { marginTop: extraTextGap, clear: 'both' }}
        >
          {image && (
            <div
              className="hidden md:block flex-shrink-0"
              style={{ width: `${imageSize}px` }}
            />
          )}
          <ShowMore>{extraText}</ShowMore>
        </div>
      )}
    </div>
  )
}
