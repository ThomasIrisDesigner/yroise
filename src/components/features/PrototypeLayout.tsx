import * as React from 'react'
import { useLocation } from 'react-router-dom'

import {
  PrototypeChromeBar,
  readPrototypeViewMode,
  writePrototypeViewMode,
  type PrototypeViewMode,
} from '@/components/features/PrototypeChromeBar'
import { MOBILE_MOCKUP_H, MOBILE_MOCKUP_W } from '@/config/wireframe-mobile'
import { PROJECT_TYPE } from '@/config/project'
import { resetPageScroll } from '@/lib/resetPageScroll'
import { useMediaQuery } from '@/lib/useMediaQuery'

type ViewMode = PrototypeViewMode

const CHROME_BAR_H = 32
const MOBILE_PADDING = 32
const PROTOTYPE_CHROME_STORAGE_KEY = 'prototype-chrome-visible'
const PROTOTYPE_CHROME_TOGGLE_EVENT = 'prototype-chrome-toggle'

function computeMobileScale(chromeBarVisible: boolean) {
  if (typeof window === 'undefined') return 1
  const chromeBarHeight = chromeBarVisible ? CHROME_BAR_H : 0
  const scale = Math.min(
    (window.innerHeight - chromeBarHeight - MOBILE_PADDING * 2) / MOBILE_MOCKUP_H,
    (window.innerWidth - MOBILE_PADDING) / MOBILE_MOCKUP_W,
    1
  )
  return Number.isFinite(scale) ? Math.max(scale, 0) : 1
}

export function PrototypeLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [chromeBarVisible, setChromeBarVisible] = React.useState(false)
  const [mode, setModeState] = React.useState<ViewMode>(readPrototypeViewMode)
  const setMode = (next: ViewMode) => {
    setModeState(next)
    writePrototypeViewMode(next)
  }
  const [mobileScale, setMobileScale] = React.useState(() => computeMobileScale(false))

  const allowSwitch = PROJECT_TYPE === 'responsive'
  const effectiveMode: ViewMode = isDesktop
    ? allowSwitch
      ? mode
      : PROJECT_TYPE === 'desktop'
        ? 'desktop'
        : 'mobile'
    : 'desktop'

  const chromeBar = (
    <PrototypeChromeBar
      allowSwitch={allowSwitch}
      effectiveMode={effectiveMode}
      onSetMode={setMode}
      highlightView
    />
  )

  React.useEffect(() => {
    const savedValue = window.localStorage.getItem(PROTOTYPE_CHROME_STORAGE_KEY)
    if (savedValue === 'true') {
      setChromeBarVisible(true)
    }

    function onToggleChromeBar() {
      setChromeBarVisible((current) => {
        const next = !current
        window.localStorage.setItem(PROTOTYPE_CHROME_STORAGE_KEY, String(next))
        return next
      })
    }

    window.addEventListener(PROTOTYPE_CHROME_TOGGLE_EVENT, onToggleChromeBar)
    return () => window.removeEventListener(PROTOTYPE_CHROME_TOGGLE_EVENT, onToggleChromeBar)
  }, [])

  React.useEffect(() => {
    function recomputeScale() {
      setMobileScale(computeMobileScale(chromeBarVisible))
    }

    recomputeScale()
    window.addEventListener('resize', recomputeScale)
    return () => window.removeEventListener('resize', recomputeScale)
  }, [chromeBarVisible])

  React.useLayoutEffect(() => {
    resetPageScroll()
  }, [location.pathname])

  return (
    <div
      className="fixed inset-0 overflow-hidden bg-text text-surface"
      data-prototype-view={effectiveMode === 'desktop' ? 'desktop' : 'mobile'}
    >
      {effectiveMode === 'mobile' ? (
        <div className="mx-auto flex h-full w-full flex-col">
          {chromeBarVisible ? chromeBar : null}

          <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-8 text-on-dark">
            <div
              style={{
                width: MOBILE_MOCKUP_W * mobileScale,
                height: MOBILE_MOCKUP_H * mobileScale,
              }}
              className="flex-none"
            >
              <div
                style={{
                  width: MOBILE_MOCKUP_W,
                  height: MOBILE_MOCKUP_H,
                  transformOrigin: 'top left',
                  transform: `scale(${mobileScale})`,
                }}
              >
                <div
                  className="mockup-scroll-root card-slider-viewport scrollbar-none flex h-full w-[390px] flex-col overflow-hidden overscroll-contain rounded-[40px] bg-surface shadow-2xl shadow-black/30"
                >
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex h-full w-full flex-col overflow-hidden bg-background text-text">
          {chromeBarVisible ? chromeBar : null}
          <div className="flex h-0 min-h-0 min-h-dvh flex-1 flex-col overflow-hidden">
            {children}
          </div>
        </div>
      )}
    </div>
  )
}
