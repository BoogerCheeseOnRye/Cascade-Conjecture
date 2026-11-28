import { useEffect, useState } from 'react'
import { canFullscreen, isFullscreen, toggleFullscreen } from '../lib/fullscreen'

/** Fixed corner control. Hidden where the API does not exist (iOS Safari). */
export default function FullscreenButton() {
  const [available, setAvailable] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    setAvailable(canFullscreen())
    const sync = () => setActive(isFullscreen())
    sync()
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('webkitfullscreenchange', sync)
    }
  }, [])

  if (!available) return null

  return (
    <button
      type="button"
      className={`fs-toggle${active ? ' is-on' : ''}`}
      aria-label={active ? 'Exit fullscreen' : 'Enter fullscreen'}
      aria-pressed={active}
      title={active ? 'Exit fullscreen' : 'Fullscreen (landscape on phones)'}
      onClick={() => {
        void toggleFullscreen()
      }}
    >
      {active ? (
        <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
          <path
            d="M7.5 2.5v5h-5M12.5 2.5v5h5M7.5 17.5v-5h-5M12.5 17.5v-5h5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
          <path
            d="M2.5 7.5v-5h5M17.5 7.5v-5h-5M2.5 12.5v5h5M17.5 12.5v5h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  )
}
