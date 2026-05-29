import type { AppPage } from '../types'

const PAGES: { id: AppPage; label: string }[] = [
  { id: 'calendar', label: 'Calendar' },
  { id: 'availability', label: 'Availability' },
  { id: 'scheduling', label: 'Scheduling' },
]

interface BottomSliderProps {
  activePage: AppPage
  onPageChange: (page: AppPage) => void
}

export function BottomSlider({ activePage, onPageChange }: BottomSliderProps) {
  const index = PAGES.findIndex((p) => p.id === activePage)

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-white/95 px-4 py-3 backdrop-blur-md safe-area-pb">
      <div className="mx-auto max-w-md">
        <div className="relative mb-3 h-1.5 rounded-full bg-warm">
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
              className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition ${
                activePage === page.id
                  ? 'bg-sage text-white'
                  : 'text-muted hover:bg-warm'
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
