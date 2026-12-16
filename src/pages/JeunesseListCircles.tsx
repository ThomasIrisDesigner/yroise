import * as React from 'react'

import { JeunesseCircleCard } from '@/components/features/jeunesse/JeunesseCircleCard'
import { ListLoadMore } from '@/components/features/site/ListLoadMore'
import { PageContainer } from '@/components/features/site/PageContainer'
import { SectionListHeader } from '@/components/features/site/SectionListHeader'
import { SitePageShell } from '@/components/features/site/SitePageShell'
import { JEUNESSE_LIST } from '@/data/jeunesse'
import { cn } from '@/lib/utils'

const GRID_PAGE_SIZE = 9

/** Variante de la liste Jeunesse — bandeau actuel, cartes en hublot. */
export function JeunesseListCircles({ fondRose = false }: { fondRose?: boolean }) {
  const [visibleCount, setVisibleCount] = React.useState(GRID_PAGE_SIZE)
  const visibleItems = JEUNESSE_LIST.slice(0, visibleCount)
  const hasMore = visibleCount < JEUNESSE_LIST.length

  return (
    <SitePageShell>
      <div
        className={cn(
          'jeunesse-list-page section-jeunesse flex flex-col',
          fondRose ? 'bg-aurore-100' : 'bg-background'
        )}
      >
        <SectionListHeader
          title="Jeunesse"
          tone="jeunesse"
          className="jeunesse-list-header"
        />

        <PageContainer className="jeunesse-circle-main">
          <ul className="jeunesse-circle-grid">
            {visibleItems.map((activite) => (
              <li key={activite.slug} className="jeunesse-circle-grid-item">
                <JeunesseCircleCard activite={activite} />
              </li>
            ))}
          </ul>

          {hasMore ? (
            <ListLoadMore
              className="jeunesse-list-more-block"
              label="Voir plus de jeux"
              onClick={() =>
                setVisibleCount((count) =>
                  Math.min(count + GRID_PAGE_SIZE, JEUNESSE_LIST.length)
                )
              }
            />
          ) : null}
        </PageContainer>
      </div>
    </SitePageShell>
  )
}
