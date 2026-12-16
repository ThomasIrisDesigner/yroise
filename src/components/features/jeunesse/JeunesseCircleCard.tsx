import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { TypeLabel } from '@/components/ui/type-label'
import { cardTitleLinkClass, listCardStackClass } from '@/components/ui/card-shared'
import type { JeunesseActivite, JeunesseType } from '@/data/jeunesse'
import { cn } from '@/lib/utils'
import { typography } from '@/styles/typography'

const CTA_LABELS: Record<JeunesseType, string> = {
  jeu: 'Jouer',
  sequence: 'Découvrir',
}

/** Variante liste Jeunesse — hublot centré, anneau aurore, textes centrés. */
export function JeunesseCircleCard({ activite }: { activite: JeunesseActivite }) {
  const to = `/jeunesse/${activite.slug}`

  return (
    <article
      className={cn(
        'jeunesse-circle-card group relative flex h-full flex-col items-center justify-between gap-6 pb-1',
        listCardStackClass
      )}
    >
      <div className="flex w-full flex-col items-center gap-6">
        <div className="hublot-frame relative size-[224px] shrink-0 overflow-hidden rounded-full border-[9px] border-aurore-700 bg-surface transition-colors duration-150 group-hover:border-glaz-700">
          <img
            src={activite.imageSrc ?? '/images/Jeunesse_photo.jpg'}
            alt=""
            className="block h-full w-full object-cover"
            draggable={false}
          />
        </div>

        <div className="flex w-full flex-col items-center gap-2 text-center">
          <TypeLabel type={activite.type} className="text-aurore-700" />
          <h2
            className={cn(
              typography.cardTitleEditorial,
              'jeunesse-circle-card-title leading-[1.3]'
            )}
          >
            <Link to={to} className={cardTitleLinkClass}>
              <span className="line-clamp-2">{activite.titre}</span>
            </Link>
          </h2>
        </div>
      </div>

      <div className="flex w-full shrink-0 justify-center">
        <Button
          variant="secondary"
          size="sm"
          className="pointer-events-none"
          tabIndex={-1}
          aria-hidden
        >
          {CTA_LABELS[activite.type]}
        </Button>
      </div>
    </article>
  )
}
