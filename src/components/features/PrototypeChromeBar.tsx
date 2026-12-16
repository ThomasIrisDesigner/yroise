import * as React from 'react'
import { Columns2, FolderTree, Monitor, Smartphone } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import {
  PROJECT_DISPLAY_NAME,
  PROJECT_TYPE,
  PROTOTYPE_CHROME_EXTRAS_ENABLED,
} from '@/config/project'
import { cn } from '@/lib/utils'

export type PrototypeViewMode = 'mobile' | 'desktop'

const VIEW_MODE_KEY = 'prototype-view-mode'

export function readPrototypeViewMode(): PrototypeViewMode {
  const fallback: PrototypeViewMode = PROJECT_TYPE === 'mobile' ? 'mobile' : 'desktop'
  if (typeof window === 'undefined') return fallback
  const saved = window.localStorage.getItem(VIEW_MODE_KEY)
  return saved === 'mobile' || saved === 'desktop' ? saved : fallback
}

export function writePrototypeViewMode(mode: PrototypeViewMode) {
  window.localStorage.setItem(VIEW_MODE_KEY, mode)
}

const toolLinkClass =
  'inline-flex h-7 w-7 items-center justify-center rounded-md text-surface/70 transition-colors hover:bg-surface/10 hover:text-surface'
const toolCurrentClass = 'bg-glaz-700 text-surface hover:bg-glaz-700 hover:text-surface'

export function PrototypeChromeBar({
  allowSwitch,
  effectiveMode,
  onSetMode,
  highlightView = false,
}: {
  allowSwitch: boolean
  effectiveMode: PrototypeViewMode
  onSetMode: (mode: PrototypeViewMode) => void
  /** La vue téléphone / plein écran n’est marquée que sur le prototype. */
  highlightView?: boolean
}) {
  const { pathname } = useLocation()
  const onArborescence = pathname === '/arborescence'
  const onDesignSystem = pathname === '/design-system'
  const onJeunesse2 = pathname === '/jeunesse-2'
  const onJeunesse3 = pathname === '/jeunesse-3'
  const mobileOn = highlightView && effectiveMode === 'mobile'
  const desktopOn = highlightView && effectiveMode === 'desktop'

  return (
    <header className="h-8 shrink-0 border-b border-surface/10 bg-text text-surface">
      <div className="mx-auto flex h-8 w-full max-w-7xl items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Link to="/prototype" className="truncate text-xs text-surface/70 hover:text-surface">
            Thomas Iris. Designer — {PROJECT_DISPLAY_NAME}
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {PROTOTYPE_CHROME_EXTRAS_ENABLED ? (
            <>
              <div className={cn('hidden items-center gap-2 md:flex', !allowSwitch && 'hidden')}>
                <button
                  type="button"
                  aria-label="Vue mobile"
                  aria-pressed={mobileOn}
                  onClick={() => onSetMode('mobile')}
                  className={cn(
                    'inline-flex h-8 w-8 items-center justify-center rounded-md bg-surface/10 text-surface/80 transition-colors hover:bg-surface/15 hover:text-surface',
                    mobileOn && 'bg-glaz-700 text-surface'
                  )}
                >
                  <Smartphone className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Vue plein écran"
                  aria-pressed={desktopOn}
                  onClick={() => onSetMode('desktop')}
                  className={cn(
                    'inline-flex h-8 w-8 items-center justify-center rounded-md bg-surface/10 text-surface/80 transition-colors hover:bg-surface/15 hover:text-surface',
                    desktopOn && 'bg-glaz-700 text-surface'
                  )}
                >
                  <Monitor className="h-4 w-4" />
                </button>
              </div>

              <a
                href="/YROISE-Responsive/_revue/index.html"
                aria-label="Comparaison prototype et intégration"
                title="Comparaison prototype et intégration"
                className={toolLinkClass}
              >
                <Columns2 className="h-4 w-4" />
              </a>

              <Link
                to="/arborescence"
                aria-label="Arborescence"
                title="Arborescence"
                aria-current={onArborescence ? 'page' : undefined}
                className={cn(toolLinkClass, onArborescence && toolCurrentClass)}
              >
                <FolderTree className="h-4 w-4" />
              </Link>

              <Link
                to="/jeunesse-2"
                aria-current={onJeunesse2 ? 'page' : undefined}
                title="Jeunesse 2"
                className={cn(
                  'text-xs text-surface/70 hover:text-surface',
                  onJeunesse2 && 'text-surface'
                )}
              >
                J2
              </Link>

              <Link
                to="/jeunesse-3"
                aria-current={onJeunesse3 ? 'page' : undefined}
                title="Jeunesse 3"
                className={cn(
                  'text-xs text-surface/70 hover:text-surface',
                  onJeunesse3 && 'text-surface'
                )}
              >
                J3
              </Link>

              <Link
                to="/design-system"
                aria-current={onDesignSystem ? 'page' : undefined}
                className={cn(
                  'text-xs text-surface/70 hover:text-surface',
                  onDesignSystem && 'text-surface'
                )}
              >
                DS
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  )
}

/** Barre toujours visible, pour les pages hors prototype (arborescence, design system). */
export function PrototypeChromeFrame({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const [mode, setModeState] = React.useState<PrototypeViewMode>(readPrototypeViewMode)
  const allowSwitch = PROJECT_TYPE === 'responsive'

  function setMode(next: PrototypeViewMode) {
    setModeState(next)
    writePrototypeViewMode(next)
    navigate('/prototype')
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-text">
      <div className="sticky top-0 z-50">
        <PrototypeChromeBar
          allowSwitch={allowSwitch}
          effectiveMode={mode}
          onSetMode={setMode}
        />
      </div>
      {children}
    </div>
  )
}
