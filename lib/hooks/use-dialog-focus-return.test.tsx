// @vitest-environment jsdom
import { act } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'

import { useDialogFocusReturn } from './use-dialog-focus-return'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

function Harness({
  open,
  showOpener = true,
}: {
  open: boolean
  showOpener?: boolean
}) {
  const focusReturn = useDialogFocusReturn(() =>
    document.querySelector<HTMLElement>('[data-focus-fallback="export"]')
  )
  return (
    <>
      {showOpener && <button type="button">Opener</button>}
      <button type="button" data-focus-fallback="export">
        Fallback
      </button>
      <Dialog open={open}>
        <DialogContent
          onOpenAutoFocus={focusReturn.onOpenAutoFocus}
          onCloseAutoFocus={focusReturn.onCloseAutoFocus}
        >
          <DialogTitle>Dialog</DialogTitle>
          <button type="button">Inside</button>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** Radix returns focus in a timeout after the dialog unmounts. */
async function closeWith(element: React.ReactElement) {
  await act(async () => root.render(element))
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20))
  })
}

function button(name: string): HTMLButtonElement {
  const found = Array.from(document.querySelectorAll('button')).find(
    (el) => el.textContent === name
  )
  if (!found) throw new Error(`button ${name} not found`)
  return found
}

describe('useDialogFocusReturn', () => {
  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    container.remove()
  })

  it('returns focus to the element that opened the dialog', async () => {
    await act(async () => root.render(<Harness open={false} />))
    button('Opener').focus()
    await act(async () => root.render(<Harness open />))
    expect(document.activeElement?.textContent).not.toBe('Opener')
    await closeWith(<Harness open={false} />)
    expect(document.activeElement).toBe(button('Opener'))
  })

  it('falls back when the opener is gone', async () => {
    await act(async () => root.render(<Harness open={false} />))
    button('Opener').focus()
    await act(async () => root.render(<Harness open />))
    await closeWith(<Harness open={false} showOpener={false} />)
    expect(document.activeElement).toBe(button('Fallback'))
  })
})
