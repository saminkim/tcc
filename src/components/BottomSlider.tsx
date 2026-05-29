import type { NavPage } from '../types'

const PAGES: { id: NavPage; label: string }[] = [
  { id: 'availability', label: 'Availability' },
  { id: 'scheduling', label: 'Scheduling' },
]

interface BottomSliderProps {
  activePage: NavPage
  onPageChange: (page: NavPage) => void
}

export function BottomSlider({ activePage, onPageChange }: BottomSliderProps) {
  const index = PAGES.findIndex((p) => p.id === activePage)

  return (
    <div className="safe-area-pb safe-area-px fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-white/95 py-2 backdrop-blur-md sm:py-3">
      <div className="mx-auto max-w-md">
        <div className="relative mb-2 h-1.5 rounded-full bg-warm sm:mb-3">
          <div
            className="absolute top-0 h-full rounded-full bg-sage transition-all duration-300 ease-out"
            style={{
              width: `${100 / PAGES.length}%`,
              left: `${(index / PAGES.length) * 100}%`,
            }}
          />
        </div>
        <div className="flex justify-between gap-2">
          {PAGES.map((page) => (
            <button
              key={page.id}
              type="button"
              onClick={() => onPageChange(page.id)}
              className={`min-h-[2.75rem] flex-1 touch-manipulation rounded-xl py-2.5 text-sm font-medium transition sm:min-h-0 sm:py-2.5 ${
                activePage === page.id
                  ? 'bg-sage text-white'
                  : 'text-muted hover:bg-warm active:bg-warm'
              }`}
            >
              {page.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
