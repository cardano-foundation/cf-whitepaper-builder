// @vitest-environment jsdom
import { Lexer } from 'marked'
import { describe, expect, it } from 'vitest'

import {
  MAX_MARKDOWN_NESTING,
  decodeEntities,
  escapeXml,
  exceedsMarkdownLimits,
  lexMarkdown,
  markdownToHtml,
  markdownToXhtml,
  stripInvalidXmlChars,
  toSafeHttpUrl,
} from './markdown'

const XHTML_NS = 'http://www.w3.org/1999/xhtml'

/** Elements the renderer may emit, with the attributes each may carry. */
const ALLOWED: Record<string, readonly string[]> = {
  p: [],
  br: [],
  hr: [],
  h2: [],
  h3: [],
  h4: [],
  h5: [],
  h6: [],
  strong: [],
  em: [],
  del: [],
  code: [],
  pre: [],
  blockquote: [],
  ul: [],
  ol: [],
  li: [],
  a: ['href', 'rel', 'title'],
  table: [],
  thead: [],
  tbody: [],
  tr: [],
  th: ['style'],
  td: ['style'],
}

function parseFragment(fragment: string): Document {
  const xml = `<root xmlns="${XHTML_NS}">${fragment}</root>`
  return new DOMParser().parseFromString(xml, 'application/xml')
}

function assertSafeWellFormed(input: string): string {
  const out = markdownToXhtml(input)
  const doc = parseFragment(out)
  const error = doc.getElementsByTagName('parsererror')[0]
  expect(
    error,
    `not well-formed for input ${JSON.stringify(input)}:\n${out}`
  ).toBeUndefined()

  for (const el of Array.from(doc.documentElement.getElementsByTagName('*'))) {
    expect(el.namespaceURI).toBe(XHTML_NS)
    const allowedAttrs = ALLOWED[el.localName]
    expect(
      allowedAttrs,
      `unexpected <${el.localName}> for ${input}`
    ).toBeDefined()
    for (const attr of Array.from(el.attributes)) {
      expect(allowedAttrs, `unexpected attribute ${attr.name}`).toContain(
        attr.name
      )
      expect(attr.name.toLowerCase().startsWith('on')).toBe(false)
    }
    if (el.localName === 'a') {
      expect(el.getAttribute('href')).toMatch(/^https?:\/\//)
      expect(el.getAttribute('rel')).toBe('noopener noreferrer')
    }
    if (el.localName === 'th' || el.localName === 'td') {
      const style = el.getAttribute('style')
      if (style !== null) {
        expect(style).toMatch(/^text-align: (left|right|center)$/)
      }
    }
  }

  // Only the five XML escapes or numeric references may appear.
  const entities = out.match(/&[^;\s]*;/g) ?? []
  for (const entity of entities) {
    expect(['&amp;', '&lt;', '&gt;', '&quot;', '&#39;']).toContain(entity)
  }
  expect(out).not.toMatch(/<(br|hr)>/)
  // Script-like schemes may appear as visible text, never as a URL.
  expect(out).not.toMatch(/(href|src)="(?!https?:\/\/)/i)
  expect(out).not.toMatch(/<\/?(script|img|input|iframe|style|svg|ix:)/i)
  expect(markdownToHtml(input)).toBe(out)
  return out
}

const CORPUS: readonly string[] = [
  // Finding 4 / 139 inputs
  'https://e.org/a?b=1&c=2',
  'See https://example.com/?a=1&b=2 and <https://example.org>',
  '[link](https://e.org/a?b=1&c=2)',
  'Fee is 5&nbsp;EUR &euro; 10 &copy; 2026 &bogus; &#169; &#x1F600; &#0; &#xD800; &#1114112;',
  '- [ ] todo\n- [x] done',
  '1. [ ] loose\n\n2. [x] loose done',
  '<hr>',
  '<img src="x.png">',
  '<img src="https://example.com/a.png">',
  '<div><b>unclosed',
  'Some <b>bold text',
  '<!-- a -- b -->',
  'inline <!-- a -- b --> comment',
  '<a href=foo>unquoted</a>',
  'control \u0001 char \u000B and \u001F and \u007F and \uFFFE and \uD800 lone',
  'text with <script>alert(1)</script>',
  '<script>alert(document.domain)</script>',
  '<img src="x" onerror="alert(1)" />',
  '<span onclick="x()">click</span>',
  '[click me](javascript:alert(document.domain))',
  '[click me](JaVaScRiPt:alert(1))',
  '[x](  javascript:alert(1))',
  '[x](java\tscript:alert(1))',
  '[x](data:text/html;base64,PHNjcmlwdD4=)',
  '[x](vbscript:msgbox)',
  '[relative](/draft) [anchor](#top)',
  '[cred](https://user:pass@example.com/)',
  '<javascript:alert(1)>',
  '![x" onerror="alert(1)](https://example.com/a.png)',
  '![alt "q"](https://example.com/a.png?x=1&y=2 "T")',
  '![tracker](https://evil.example/t.gif)',
  '![](https://evil.example/t.gif)',
  '![data](data:image/png;base64,AAAA)',
  '[![img](https://e.org/i.png)](https://e.org/)',
  '</ix:nonNumeric><ix:nonNumeric name="mica:Evil" contextRef="c">x</ix:nonNumeric>',
  '<div>\n</ix:nonNumeric><ix:nonNumeric name="mica:Evil">x\n</div>',
  '<![CDATA[ <script>x</script> ]]>',
  'a ]]> b',
  '<?xml version="1.0"?><x/>',
  '<!DOCTYPE html>',
  '<iframe src="https://evil.example"></iframe>',
  '<form action="https://evil.example"><input name="a"></form>',
  '<style>body{display:none}</style>',
  '<meta http-equiv="refresh" content="0;url=https://evil.example">',
  '<svg onload="alert(1)"><circle/></svg>',
  '<math><mi>x</mi></math>',
  'Emoji \u{1F680}\u{1F389} and accents \u00E9\u00E0\u00FC and CJK \u6F22\u5B57 and RTL \u05E9\u05DC\u05D5\u05DD',
  '| a | b |\n|:--|--:|\n| 1 & 2 | <b>x</b> |\n| [l](https://e.org?a&b) | `c&d` |',
  '| only | header |\n|:-:|---|',
  '```js"><script>\nco&amp;de < > " \'\n```',
  '    indented <code> & block',
  '`inline <code> &amp; span`',
  '# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6',
  '> quote with <b>html</b>\n> and [link](https://e.org)',
  '>',
  '> - [ ] nested task\n>   > deeper',
  '* a\n  * b\n    * c',
  '---\n***\n___',
  'line one\nline two',
  'trailing spaces  \nhard break',
  'escaped \\<script\\> \\& \\*',
  '**bold _em ~~del~~_**',
  'foo@bar.com and <mailto:foo@bar.com> and [mail](mailto:a@b.c)',
  'www.example.com/path?x=1&y=2',
  '[ref][1]\n\n[1]: https://e.org/?a&b "Title & more"',
  '[ref][bad]\n\n[bad]: javascript:alert(1)',
  'A "quote" & \'apostrophe\' < > done',
  '\u2028\u2029 separators',
  '&lt;script&gt;alert(1)&lt;/script&gt;',
  '&#60;script&#62;',
  '<a href="javascript:alert(1)">x</a>',
  '<A HREF="https://e.org" ONCLICK=x>y</A>',
  '<p>closed &nbsp; para</p>\n\nafter',
  '<details><summary>s</summary>body</details>',
  '\u0000\u0000',
  '<',
  '&',
  ']]>',
  '<!--',
  '-->',
  '<x:y xmlns:x="urn:x">',
  'a\r\nb\rc',
  '[a](<https://e.org/a b>)',
  '[a](https://e.org/"onmouseover="x)',
  "[a](https://e.org/'x)",
  '[a](https://e.org "t\\"itle")',
  '- item\n\n  <script>x</script>\n- other',
  '1) one\n2) two\n\n7. seven\n8. eight',
  '~~~\nfence ~~~ ``` inside\n~~~',
  'x'.repeat(5000),
  '*'.repeat(500),
  '['.repeat(200) + ']('.repeat(200),
]

describe('markdownToXhtml - adversarial corpus', () => {
  it.each(CORPUS.map((input) => [input]))(
    'is well-formed and safe: %j',
    (input) => {
      assertSafeWellFormed(input)
    }
  )

  it('is well-formed for the whole corpus concatenated', () => {
    assertSafeWellFormed(CORPUS.join('\n\n'))
  })

  it('is well-formed for random noise built from markdown/HTML fragments', () => {
    const pieces = [
      '<',
      '>',
      '&',
      '"',
      "'",
      '[',
      ']',
      '(',
      ')',
      '!',
      '*',
      '_',
      '`',
      '~',
      '#',
      '-',
      '|',
      '\n',
      '\n\n',
      ' ',
      'a',
      '&nbsp;',
      '&#x26;',
      '<b>',
      '</b>',
      '<!--',
      '-->',
      'javascript:',
      'https://e.org/?a&b',
      '<img ',
      'onerror=',
      '\u0001',
      '\uD83D',
      '\uDE00',
      '> ',
      '1. ',
      '- [ ] ',
      '```',
      '    ',
      '<script>',
      '</ix:nonNumeric>',
      ']]>',
      '<![CDATA[',
    ]
    let seed = 42
    const next = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed
    }
    for (let i = 0; i < 300; i++) {
      let s = ''
      const len = 5 + (next() % 60)
      for (let j = 0; j < len; j++) s += pieces[next() % pieces.length]
      assertSafeWellFormed(s)
    }
  })
})

describe('markdownToXhtml - rendering', () => {
  it('returns an empty string for empty input', () => {
    expect(markdownToXhtml('')).toBe('')
  })

  it('escapes ampersands in link URLs and keeps the link', () => {
    const out = markdownToXhtml('[l](https://e.org/a?b=1&c=2)')
    expect(out).toBe(
      '<p><a href="https://e.org/a?b=1&amp;c=2" rel="noopener noreferrer">l</a></p>'
    )
  })

  it('links bare URLs', () => {
    expect(markdownToXhtml('https://e.org/x')).toContain(
      '<a href="https://e.org/x" rel="noopener noreferrer">https://e.org/x</a>'
    )
  })

  it('renders unsafe links as their text', () => {
    expect(markdownToXhtml('[click](javascript:alert(1))')).toBe('<p>click</p>')
    expect(markdownToXhtml('[rel](/draft)')).toBe('<p>rel</p>')
  })

  it('renders e-mail addresses as plain text (ESMA Guidance 2.4.1)', () => {
    expect(markdownToXhtml('foo@bar.com')).toBe('<p>foo@bar.com</p>')
    expect(markdownToXhtml('[mail](mailto:a@b.c)')).toBe('<p>mail</p>')
  })

  it('turns images into links or alt text, never <img>', () => {
    expect(markdownToXhtml('![Logo](https://e.org/l.png)')).toBe(
      '<p><a href="https://e.org/l.png" rel="noopener noreferrer">Logo</a></p>'
    )
    expect(markdownToXhtml('![Logo](data:image/png;base64,AA)')).toBe(
      '<p>Logo</p>'
    )
  })

  it('shows raw HTML as text', () => {
    expect(markdownToXhtml('a <b>bold</b>')).toBe(
      '<p>a &lt;b&gt;bold&lt;/b&gt;</p>'
    )
    expect(markdownToXhtml('<div>\nx\n</div>')).toBe(
      '<p>&lt;div&gt;<br/>x<br/>&lt;/div&gt;</p>'
    )
  })

  it('renders task lists as text markers', () => {
    expect(markdownToXhtml('- [ ] todo\n- [x] done')).toBe(
      '<ul>\n<li>[ ] todo</li>\n<li>[x] done</li>\n</ul>'
    )
  })

  it('decodes common entities into characters', () => {
    expect(markdownToXhtml('5&nbsp;EUR &copy; &amp; &unknown;')).toBe(
      '<p>5\u00A0EUR \u00A9 &amp; &amp;unknown;</p>'
    )
  })

  it('keeps entities literal inside code', () => {
    expect(markdownToXhtml('`a&amp;b`')).toBe('<p><code>a&amp;amp;b</code></p>')
  })

  it('maps headings to h2-h6', () => {
    expect(markdownToXhtml('# Title')).toBe('<h2>Title</h2>')
    expect(markdownToXhtml('### Sub')).toBe('<h3>Sub</h3>')
  })

  it('self-closes line breaks and rules', () => {
    expect(markdownToXhtml('a\nb\n\n---')).toBe('<p>a<br/>b</p>\n<hr/>')
  })

  it('renders tables with alignment as style', () => {
    const out = markdownToXhtml('| a | b |\n|:--|--:|\n| 1 | 2 |')
    expect(out).toBe(
      '<table><thead><tr><th style="text-align: left">a</th><th style="text-align: right">b</th></tr></thead>' +
        '<tbody><tr><td style="text-align: left">1</td><td style="text-align: right">2</td></tr></tbody></table>'
    )
  })

  it('strips control characters', () => {
    expect(markdownToXhtml('a\u0001b\u000Bc')).toBe('<p>abc</p>')
  })
})

describe('helpers', () => {
  it('escapeXml uses only XML escapes', () => {
    expect(escapeXml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'
    )
  })

  it('stripInvalidXmlChars keeps tab, newline, CR and valid pairs', () => {
    expect(stripInvalidXmlChars('a\tb\nc\rd\u0000e\u{1F600}\uDE00')).toBe(
      'a\tb\nc\rde\u{1F600}'
    )
  })

  it('decodeEntities rejects invalid code points', () => {
    expect(decodeEntities('&#0;&#xD800;&#x110000;')).toBe('\uFFFD\uFFFD\uFFFD')
    expect(decodeEntities('&#1;')).toBe('')
  })

  it('toSafeHttpUrl only accepts absolute http(s) URLs', () => {
    expect(toSafeHttpUrl('https://e.org/a?b&c')).toBe('https://e.org/a?b&c')
    expect(toSafeHttpUrl('HTTP://E.ORG')).toBe('http://e.org/')
    expect(toSafeHttpUrl('javascript:alert(1)')).toBeNull()
    expect(toSafeHttpUrl('//e.org')).toBeNull()
    expect(toSafeHttpUrl('mailto:a@b.c')).toBeNull()
    expect(toSafeHttpUrl('https://u:p@e.org')).toBeNull()
    expect(toSafeHttpUrl('https://')).toBeNull()
  })
})

describe('markdownToXhtml - complexity guard', () => {
  /** Repeats `unit` until the result is about `length` characters long. */
  const fill = (unit: string, length = 200_000) =>
    unit.repeat(Math.floor(length / unit.length))

  // Each of these took seconds to minutes in marked's lexer (or overflowed
  // the stack / exhausted the heap) before the guard; see lib/markdown.ts.
  const HOSTILE: Record<string, string> = {
    'unmatched * run': '*'.repeat(100_000) + 'a',
    'intraword _': '_a'.repeat(100_000),
    'unmatched ` and ~': '`a~a'.repeat(50_000),
    '* run before long text': '*'.repeat(5_000) + 'a'.repeat(195_000),
    'lazy quoted list': fill('> - a\nb\n'),
    'staircase of > lines': Array.from(
      { length: 4_000 },
      (_, i) => '>'.repeat(1 + (i % 100)) + ' a'
    ).join('\n'),
    'nested list markers on one line': '- '.repeat(20_000) + 'a',
    'nested ordered markers': '1. '.repeat(20_000) + 'a',
  }

  it.each(Object.entries(HOSTILE))(
    'renders %s quickly as escaped paragraphs',
    (_name, input) => {
      const started = performance.now()
      expect(exceedsMarkdownLimits(input)).toBe(true)
      const out = markdownToXhtml(input)
      const elapsed = performance.now() - started
      // Unguarded, the fastest of these took ~0.6 s and most far longer.
      expect(elapsed).toBeLessThan(500)
      expect(out.startsWith('<p>')).toBe(true)
      expect(out).not.toMatch(/<(em|strong|del|code|blockquote|ul|ol|li)\b/)
      // Every character of the source is kept (as escaped text).
      expect(out.replace(/<\/?p>|<br\/>|\n/g, '')).toBe(
        escapeXml(input).replace(/\n/g, '')
      )
    }
  )

  it('keeps the output of escaped fallbacks well-formed', () => {
    assertSafeWellFormed('<b>' + '*'.repeat(60_000) + ' & ]]>\n\n> x')
  })

  it('still formats large but ordinary documents', () => {
    const paragraph =
      'The **token** gives _holders_ access to `services` described in ' +
      '[the docs](https://example.org/a_b). Fees are ~~fixed~~ variable.\n\n'
    const documents = [
      fill(paragraph),
      fill('- item **one** with _em_\n  - nested `code`\n    - deeper\n'),
      '| a | b |\n|---|---|\n' + fill('| **x** | _y_ |\n'),
      fill('> quoted **text**\n>\n> more\n\n', 50_000),
      paragraph.replace(/\n/g, ' ').repeat(150),
    ]
    for (const doc of documents) {
      expect(exceedsMarkdownLimits(doc)).toBe(false)
      const started = performance.now()
      expect(markdownToXhtml(doc)).toContain('<strong>')
      expect(performance.now() - started).toBeLessThan(500)
    }
  })

  it(`allows ${MAX_MARKDOWN_NESTING} levels of nesting but not more`, () => {
    const nested = (depth: number) => '> '.repeat(depth) + '- a'
    expect(markdownToXhtml(nested(MAX_MARKDOWN_NESTING - 1))).toContain(
      '<blockquote>'
    )
    expect(exceedsMarkdownLimits(nested(MAX_MARKDOWN_NESTING + 1))).toBe(true)
  })

  it('lexes exactly like Lexer.lex when within the limits', () => {
    for (const input of [...CORPUS, CORPUS.join('\n\n'), 'a\r\nb\rc']) {
      expect(lexMarkdown(input)).toEqual(
        Lexer.lex(input, { gfm: true, breaks: true })
      )
    }
  })
})
