// @vitest-environment jsdom
/**
 * Common Fields must never write values from the time the draft was loaded
 * over edits made in the parts afterwards.
 */
import { act, useEffect } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'

import {
  WhitepaperProvider,
  useWhitepaper,
} from '@/lib/context/whitepaper-context'
import { createIssuerDiffersDraft } from '@/lib/othr/__fixtures__/drafts'
import type { WhitepaperData } from '@/lib/types/whitepaper'

import { CommonFieldsSection } from './common-fields-section'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

type Api = ReturnType<typeof useWhitepaper>
const probe: { api: Api | null } = { api: null }

function Probe({ data }: { data: WhitepaperData }) {
  const context = useWhitepaper()
  const { setData } = context
  useEffect(() => {
    probe.api = context
  })
  useEffect(() => setData(data), [data, setData])
  return null
}

let root: Root | null = null
let container: HTMLDivElement | null = null

function mount(data: WhitepaperData) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() =>
    root?.render(
      <WhitepaperProvider>
        <Probe data={data} />
        <CommonFieldsSection />
      </WhitepaperProvider>
    )
  )
}

afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = null
  container = null
  probe.api = null
})

function current(): Api {
  if (!probe.api) throw new Error('not mounted')
  return probe.api
}

function applyButtons(): HTMLButtonElement[] {
  return Array.from(container?.querySelectorAll('button') ?? []).filter(
    (button) => button.textContent === 'Apply'
  )
}

function inputByValue(value: string): HTMLInputElement {
  const input = Array.from(container?.querySelectorAll('input') ?? []).find(
    (candidate) => candidate.value === value
  )
  if (!input) throw new Error(`No input with value ${value}`)
  return input
}

describe('Common Fields panel', () => {
  it('shows edits made in Part A after loading and does not revert them on Apply', () => {
    const draft = createIssuerDiffersDraft()
    draft.partA.name = 'Acme Ltd'
    mount(draft)
    act(() =>
      current().updateSection('partA', { name: 'Acme GmbH', legalForm: 'GmbH' })
    )
    // The panel shows the live value, not the one from load time.
    expect(inputByValue('Acme GmbH')).toBeDefined()

    act(() => applyButtons()[0].click())
    expect(current().data.partA.name).toBe('Acme GmbH')
    expect(current().data.partA.legalForm).toBe('GmbH')
  })

  it('applies values typed in the panel while the part is unchanged', () => {
    const draft = createIssuerDiffersDraft()
    draft.partA.name = 'Acme Ltd'
    mount(draft)
    const input = inputByValue('Acme Ltd')
    const setValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value'
    )?.set
    act(() => {
      setValue?.call(input, 'Acme AG')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(input.value).toBe('Acme AG')
    act(() => applyButtons()[0].click())
    expect(current().data.partA.name).toBe('Acme AG')
  })

  it('drops a panel edit once the part is changed elsewhere', () => {
    const draft = createIssuerDiffersDraft()
    draft.partA.name = 'Acme Ltd'
    mount(draft)
    const input = inputByValue('Acme Ltd')
    const setValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value'
    )?.set
    act(() => {
      setValue?.call(input, 'Typed in panel')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    act(() => current().updateSection('partA', { name: 'Edited in Part A' }))
    expect(inputByValue('Edited in Part A')).toBeDefined()
    act(() => applyButtons()[0].click())
    expect(current().data.partA.name).toBe('Edited in Part A')
  })

  it('does not revert E.39 edits on Apply of the legal group', () => {
    const draft = createIssuerDiffersDraft()
    draft.partG.applicableLaw = ''
    draft.partE.applicableLaw = 'Old law'
    mount(draft)
    act(() => current().updateSection('partE', { applicableLaw: 'German law' }))
    act(() => applyButtons()[1].click())
    expect(current().data.partE.applicableLaw).toBe('German law')
    expect(current().data.partG.applicableLaw).toBe('German law')
  })
})
