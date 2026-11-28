/** Fullscreen + orientation helpers, with every browser quirk kept in one file. */

type FsDocument = Document & {
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => Promise<void> | void
}
type FsElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void
}
type LockableOrientation = ScreenOrientation & {
  lock?: (o: 'landscape' | 'portrait' | 'any') => Promise<void>
}

export function fullscreenElement(): Element | null {
  const d = document as FsDocument
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null
}

export function isFullscreen(): boolean {
  return fullscreenElement() !== null
}

export function canFullscreen(): boolean {
  if (typeof document === 'undefined') return false
  const el = document.documentElement as FsElement
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen)
}

/** Best effort: browsers only honour an orientation lock while fullscreen. */
async function lockLandscape() {
  try {
    const orientation = screen.orientation as LockableOrientation | undefined
    if (orientation?.lock) await orientation.lock('landscape')
  } catch {
    // iOS Safari has no orientation lock at all; the CSS rotate hint covers it.
  }
}

export async function enterFullscreen(): Promise<boolean> {
  const el = document.documentElement as FsElement
  try {
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' })
    else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen()
    else return false
    // Only worth asking once we are actually fullscreen, and only on touch.
    if (matchMedia('(pointer: coarse)').matches) void lockLandscape()
    return true
  } catch {
    return false
  }
}

export async function exitFullscreen(): Promise<void> {
  const d = document as FsDocument
  try {
    if (d.exitFullscreen) await d.exitFullscreen()
    else if (d.webkitExitFullscreen) await d.webkitExitFullscreen()
  } catch {
    // Already out of fullscreen: nothing to unwind.
  }
}

export async function toggleFullscreen(): Promise<boolean> {
  if (isFullscreen()) {
    await exitFullscreen()
    return false
  }
  return enterFullscreen()
}
