// @vitest-environment jsdom
/** Removing a management body member keeps focus in the list. */
import { act, useEffect } from 'react'

import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'

import {
  WhitepaperProvider,
  useWhitepaper,
} from '@/lib/context/whitepaper-context'
import { createOfferorDraft } from '@/lib/othr/__fixtures__/drafts'
import type { WhitepaperData } from '@/lib/types/whitepaper'

import { PartASection } from './index'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

function Load({ data }: { data: WhitepaperData }) {
  const { setData } = useWhitepaper()
  useEffect(() => setData(data), [data, setData])
  return null
}

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

it('moves focus to the previous member heading after Remove', async () => {
  const draft = createOfferorDraft()
  draft.partA.managementBodyMembers = [
    { id: 1, identity: 'A', businessAddress: 'x', function: 'CEO' },
    { id: 2, identity: 'B', businessAddress: 'y', function: 'CFO' },
  ]
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() =>
    root.render(
      <WhitepaperProvider>
        <Load data={draft} />
        <PartASection />
      </WhitepaperProvider>
    )
  )
  const remove = container.querySelector<HTMLButtonElement>(
    'button[aria-label="Remove member #2"]'
  )
  expect(remove).not.toBeNull()
  remove?.focus()
  act(() => remove?.click())
  await act(nextFrame)
  expect(document.activeElement?.tagName).toBe('LEGEND')
  expect(document.activeElement?.textContent).toBe('Member #1')
  act(() => root.unmount())
  container.remove()
})
