// @vitest-environment jsdom
import { act, useState } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BooleanField } from './boolean-field'
import { EmailField } from './email-field'
import { LEIField } from './lei-field'
import { MarkdownField } from './markdown-field'
import { MultiSelectField } from './multi-select-field'
import { NumberField } from './number-field'
import { TextField } from './text-field'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

function render(node: React.ReactNode) {
  act(() => root.render(node))
}

/** Sets a value the way a user would, so React's onChange fires. */
function typeInto(el: HTMLInputElement | HTMLTextAreaElement, text: string) {
  const proto = Object.getPrototypeOf(el) as object
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
  act(() => {
    setter?.call(el, text)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function blur(el: HTMLElement) {
  act(() => {
    el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
  })
}

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id)
  if (!el) throw new Error(`#${id} not found`)
  return el as T
}

describe('FormField wiring', () => {
  it('links label, hint and required state to the control', () => {
    render(
      <TextField
        label="Name"
        fieldId="name"
        value=""
        onChange={() => {}}
        required
        hint="Legal name"
      />
    )
    const input = byId<HTMLInputElement>('name')
    expect(container.querySelector('label')?.htmlFor).toBe('name')
    expect(input.getAttribute('aria-required')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBe('name-hint')
    expect(byId('name-hint').textContent).toBe('Legal name')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
  })

  it('exposes errors through aria-invalid, aria-describedby and a live region', () => {
    render(
      <TextField
        label="Name"
        fieldId="name"
        value=""
        onChange={() => {}}
        hint="Legal name"
        error="Name is required"
      />
    )
    const input = byId<HTMLInputElement>('name')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBe('name-hint name-error')
    expect(byId('name-error').textContent).toBe('Name is required')
    expect(container.querySelector('[aria-live="polite"]')).not.toBeNull()
    expect(container.textContent).toContain('Status: Error')
  })

  it('announces an error when it appears', () => {
    render(
      <TextField label="Name" fieldId="name" value="" onChange={() => {}} />
    )
    const live = () =>
      container.querySelector('[aria-live="polite"]')?.textContent
    expect(live()).toBe('')
    render(
      <TextField
        label="Name"
        fieldId="name"
        value=""
        onChange={() => {}}
        error="Too long"
      />
    )
    expect(live()).toBe('Name: Too long')
  })
})

describe('validation timing (email, LEI)', () => {
  function ControlledEmail({ initial }: { initial: string }) {
    const [value, setValue] = useState(initial)
    return (
      <EmailField
        label="Email"
        fieldId="email"
        value={value}
        onChange={setValue}
      />
    )
  }

  it('shows the error for a loaded invalid value immediately', () => {
    render(<ControlledEmail initial="not-an-email" />)
    expect(byId('email').getAttribute('aria-invalid')).toBe('true')
  })

  it('waits for the first blur while typing, then updates live', () => {
    render(<ControlledEmail initial="" />)
    const input = byId<HTMLInputElement>('email')
    typeInto(input, 'a')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    blur(input)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    typeInto(input, 'a@example.com')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
  })

  it('does not flag the LEI on the first keystroke', () => {
    function ControlledLEI() {
      const [value, setValue] = useState('')
      return (
        <LEIField label="LEI" fieldId="lei" value={value} onChange={setValue} />
      )
    }
    render(<ControlledLEI />)
    const input = byId<HTMLInputElement>('lei')
    typeInto(input, '5')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    blur(input)
    expect(input.getAttribute('aria-invalid')).toBe('true')
  })
})

describe('NumberField', () => {
  function Controlled({
    integer,
    onValue,
  }: {
    integer?: boolean
    onValue: (value: number | null) => void
  }) {
    const [value, setValue] = useState<number | null>(null)
    return (
      <NumberField
        label="Units"
        fieldId="units"
        value={value}
        integer={integer}
        onChange={(next) => {
          setValue(next)
          onValue(next)
        }}
      />
    )
  }

  it('never truncates 12.7 in an integer field', () => {
    const onValue = vi.fn()
    render(<Controlled integer onValue={onValue} />)
    const input = byId<HTMLInputElement>('units')
    typeInto(input, '12')
    typeInto(input, '12.7')
    blur(input)
    expect(onValue).toHaveBeenLastCalledWith(null)
    expect(input.value).toBe('12.7')
    expect(input.getAttribute('aria-invalid')).toBe('true')
  })

  it('parses 1e9 and normalises the display on blur', () => {
    const onValue = vi.fn()
    render(<Controlled integer onValue={onValue} />)
    const input = byId<HTMLInputElement>('units')
    typeInto(input, '1e9')
    expect(onValue).toHaveBeenLastCalledWith(1_000_000_000)
    blur(input)
    expect(input.value).toBe('1000000000')
  })

  it('shows outside value changes', () => {
    render(
      <NumberField
        label="Units"
        fieldId="units"
        value={1e21}
        onChange={() => {}}
      />
    )
    expect(byId<HTMLInputElement>('units').value).toBe('1000000000000000000000')
  })
})

describe('BooleanField', () => {
  it('renders an unanswered radio group and reports the choice', () => {
    const onChange = vi.fn()
    render(
      <BooleanField
        label="Newly established"
        fieldId="newly"
        value={null}
        onChange={onChange}
        required
      />
    )
    const group = byId('newly')
    expect(group.getAttribute('role')).toBe('radiogroup')
    expect(group.getAttribute('aria-labelledby')).toBe('newly-label')
    expect(group.getAttribute('aria-required')).toBe('true')
    const radios = group.querySelectorAll<HTMLInputElement>('input[type=radio]')
    expect(radios).toHaveLength(2)
    expect([...radios].some((radio) => radio.checked)).toBe(false)
    expect(container.textContent).toContain('Not answered')
    act(() => radios[1].click())
    expect(onChange).toHaveBeenCalledWith(false)
  })

  it('still accepts a plain boolean value', () => {
    render(
      <BooleanField label="Audit" fieldId="audit" value onChange={() => {}} />
    )
    const radios = byId('audit').querySelectorAll<HTMLInputElement>('input')
    expect(radios[0].checked).toBe(true)
  })
})

describe('MultiSelectField', () => {
  const options = [
    { code: 'AT', name: 'Austria' },
    { code: 'BE', name: 'Belgium' },
    { code: 'DE', name: 'Germany' },
  ]

  it('emits values in options order and names the remove buttons', () => {
    const onChange = vi.fn()
    render(
      <MultiSelectField
        label="Countries"
        fieldId="countries"
        value={['DE']}
        onChange={onChange}
        options={options}
      />
    )
    const boxes = container.querySelectorAll<HTMLInputElement>(
      'input[type=checkbox]'
    )
    act(() => boxes[0].click())
    expect(onChange).toHaveBeenLastCalledWith(['AT', 'DE'])
    const remove = container.querySelector(
      'button[aria-label="Remove Germany"]'
    )
    expect(remove).not.toBeNull()
  })
})

describe('MarkdownField', () => {
  it('applies a formatting button clicked in preview mode', () => {
    function Controlled() {
      const [value, setValue] = useState('')
      return (
        <MarkdownField
          label="Description"
          fieldId="desc"
          value={value}
          onChange={setValue}
        />
      )
    }
    render(<Controlled />)
    const preview = [...container.querySelectorAll('button')].find(
      (button) => button.textContent === 'Preview'
    )
    act(() => preview?.click())
    expect(preview?.getAttribute('aria-pressed')).toBe('true')
    const bold = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Bold"]'
    )
    act(() => bold?.click())
    const textarea = byId<HTMLTextAreaElement>('desc')
    expect(textarea.hidden).toBe(false)
    expect(textarea.value).toBe('**text**')
  })

  it('folds the formatting buttons that do not fit into a menu', () => {
    // jsdom has no layout: give the row 200px, the buttons 32px and the
    // icon-only view toggle 66px, so three buttons and the menu button fit.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      }
    )
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        const width =
          this.tagName === 'BUTTON'
            ? 32
            : this.getAttribute('role') === 'group'
              ? 66
              : 0
        return new DOMRect(0, 0, width, 32)
      }
    )
    try {
      function Controlled() {
        const [value, setValue] = useState('')
        return (
          <MarkdownField
            label="Description"
            fieldId="desc"
            value={value}
            onChange={setValue}
          />
        )
      }
      render(<Controlled />)
      const toolbar = container.querySelector('[role="toolbar"]')
      const names = [...(toolbar?.querySelectorAll('button') ?? [])].map(
        (button) => button.getAttribute('aria-label')
      )
      expect(names).toEqual(['Bold', 'Italic', 'Heading 2', 'More formatting'])

      const more = container.querySelector<HTMLButtonElement>(
        'button[aria-label="More formatting"]'
      )
      act(() => {
        more?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
        )
      })
      const items = [...document.querySelectorAll('[role="menuitem"]')]
      expect(items.map((item) => item.textContent)).toEqual([
        'Heading 3',
        'Bullet list',
        'Numbered list',
        'Link',
      ])
      act(() => (items[1] as HTMLElement).click())
      expect(byId<HTMLTextAreaElement>('desc').value).toBe('- ')
    } finally {
      vi.restoreAllMocks()
      vi.unstubAllGlobals()
    }
  })
})
