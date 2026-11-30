/**
 * "PDF" export: prints the generated XHTML through the browser's print
 * dialog, where the user can choose "Save as PDF".
 *
 * The document is loaded into a sandboxed, invisible iframe from a Blob URL
 * (parsed as XHTML). The load listener is attached before the frame starts
 * loading, because WebKit fires `load` synchronously for documents written
 * with document.write(), before a later listener could see it. Scripts never
 * run in the frame (no allow-scripts); allow-modals permits print().
 *
 * iOS Safari has a history of printing the parent page instead of the
 * iframe, so on iPhone and iPad the document opens in its own tab and the
 * user prints it from the Share menu.
 */

export type PrintResult =
  /** The print dialog was opened. */
  | 'printing'
  /** The document opened in a new tab (iOS / iPadOS). */
  | 'opened-in-tab'
  | 'failed'

export interface PrintTarget {
  /** Pre-opened tab for iOS, or null to print through an iframe. */
  tab: Window | null
}

const FRAME_MARKER = 'data-whitepaper-print-frame'
const LOAD_TIMEOUT_MS = 15_000
/** Fallback clean-up when `afterprint` never fires. */
const CLEANUP_TIMEOUT_MS = 60_000

export function isAppleTouchDevice(
  nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> = navigator
): boolean {
  if (/iPad|iPhone|iPod/.test(nav.userAgent)) return true
  // iPadOS 13+ reports a desktop Mac user agent.
  return /Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1
}

/**
 * Call synchronously inside the click handler, before any `await`, so the
 * new tab on iOS is opened with the user's gesture and not blocked.
 */
export function preparePrintTarget(): PrintTarget {
  if (typeof window === 'undefined' || !isAppleTouchDevice()) {
    return { tab: null }
  }
  return { tab: window.open('', '_blank') }
}

/** Closes a pre-opened tab when the export fails before printing. */
export function cancelPrintTarget(target: PrintTarget): void {
  try {
    target.tab?.close()
  } catch {
    // Already closed.
  }
}

function removeStaleFrames(): void {
  document
    .querySelectorAll(`iframe[${FRAME_MARKER}]`)
    .forEach((frame) => frame.remove())
}

function printInFrame(xhtml: string): Promise<PrintResult> {
  removeStaleFrames()
  const url = URL.createObjectURL(
    new Blob([xhtml], { type: 'application/xhtml+xml' })
  )
  const iframe = document.createElement('iframe')
  iframe.setAttribute(FRAME_MARKER, '')
  iframe.setAttribute('sandbox', 'allow-same-origin allow-modals')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.tabIndex = -1
  iframe.title = 'Print preview'
  Object.assign(iframe.style, {
    position: 'fixed',
    right: '0',
    bottom: '0',
    width: '0',
    height: '0',
    border: '0',
    opacity: '0',
    pointerEvents: 'none',
  })

  let cleanedUp = false
  const cleanup = () => {
    if (cleanedUp) return
    cleanedUp = true
    iframe.remove()
    URL.revokeObjectURL(url)
  }

  return new Promise<PrintResult>((resolve) => {
    let settled = false
    const settle = (result: PrintResult) => {
      if (settled) return
      settled = true
      window.clearTimeout(loadTimer)
      resolve(result)
    }

    const loadTimer = window.setTimeout(() => {
      cleanup()
      settle('failed')
    }, LOAD_TIMEOUT_MS)

    iframe.addEventListener(
      'load',
      () => {
        const frameWindow = iframe.contentWindow
        if (!frameWindow) {
          cleanup()
          settle('failed')
          return
        }
        frameWindow.addEventListener(
          'afterprint',
          () => window.setTimeout(cleanup, 0),
          { once: true }
        )
        window.setTimeout(cleanup, CLEANUP_TIMEOUT_MS)
        try {
          // No focus() first: the open export dialog traps focus and would
          // pull it straight back; print() does not need it.
          frameWindow.print()
          settle('printing')
        } catch {
          cleanup()
          settle('failed')
        }
      },
      { once: true }
    )

    // Listener first, then the source, then insertion: no load can be missed.
    iframe.src = url
    document.body.appendChild(iframe)
  })
}

function openInTab(xhtml: string, tab: Window): PrintResult {
  const url = URL.createObjectURL(
    new Blob([xhtml], { type: 'application/xhtml+xml' })
  )
  try {
    tab.location.href = url
  } catch {
    URL.revokeObjectURL(url)
    return 'failed'
  }
  window.setTimeout(() => URL.revokeObjectURL(url), CLEANUP_TIMEOUT_MS)
  return 'opened-in-tab'
}

export async function printDocument(
  xhtml: string,
  target: PrintTarget = { tab: null }
): Promise<PrintResult> {
  if (target.tab && !target.tab.closed) {
    return openInTab(xhtml, target.tab)
  }
  return printInFrame(xhtml)
}
