import { describe, expect, it } from 'vitest'

import { MICA_NAMESPACE } from '@/lib/othr/table2-schema'

import {
  MICA_TAXONOMY_NAMESPACE,
  buildNationalIdentifierScheme,
  countryEnumUri,
  createIdFactory,
  currencyEnumUri,
  escapeXml,
  formatXbrlNumber,
  isCountryEnumUri,
  isCurrencyEnumUri,
  isSafeImageDataUri,
  isSafeXhtmlFragment,
  isValidLei,
  orderEnumerationSet,
  stripInvalidXmlChars,
  textToXhtmlParagraphs,
  toNcName,
  toPlainDecimalString,
} from './ixbrl'

describe('stripInvalidXmlChars / escapeXml', () => {
  it('removes characters outside the XML 1.0 Char production', () => {
    expect(stripInvalidXmlChars('a\u0000b\u0001c\u000Bd\u001Fe￾f\uD800g')).toBe(
      'abcdefg'
    )
  })

  it('keeps tab, newline, carriage return and astral characters', () => {
    expect(stripInvalidXmlChars('a\tb\nc\rd 😀')).toBe('a\tb\nc\rd 😀')
  })

  it('escapes the five XML special characters', () => {
    expect(escapeXml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;'
    )
  })

  it('does not double-decode existing entities', () => {
    expect(escapeXml('&amp;')).toBe('&amp;amp;')
  })
})

describe('textToXhtmlParagraphs', () => {
  it('splits paragraphs on blank lines and keeps single line breaks', () => {
    expect(textToXhtmlParagraphs('one\ntwo\n\n\nthree')).toBe(
      '<p>one<br/>two</p><p>three</p>'
    )
  })

  it('escapes markup and returns an empty string for blank input', () => {
    expect(textToXhtmlParagraphs('<b>x</b> & y')).toBe(
      '<p>&lt;b&gt;x&lt;/b&gt; &amp; y</p>'
    )
    expect(textToXhtmlParagraphs(' \n\t ')).toBe('')
  })
})

describe('ids', () => {
  it('produces NCNames', () => {
    expect(toNcName('1 bad id!')).toBe('_1_bad_id_')
    expect(toNcName('')).toBe('_')
    expect(toNcName('fact_A.1-x')).toBe('fact_A.1-x')
  })

  it('makes repeated bases unique and deterministic', () => {
    const next = createIdFactory()
    expect([next('a'), next('a'), next('b'), next('a')]).toEqual([
      'a',
      'a_2',
      'b',
      'a_3',
    ])
  })
})

describe('isValidLei', () => {
  it('accepts a valid ISO 17442 LEI', () => {
    expect(isValidLei('5493001KJTIIGC8Y1R12')).toBe(true)
  })

  it('rejects bad check digits, length and characters', () => {
    expect(isValidLei('5493001KJTIIGC8Y1R13')).toBe(false)
    expect(isValidLei('5493001KJTIIGC8Y1R1')).toBe(false)
    expect(isValidLei('5493001kjtiigc8y1r12')).toBe(false)
    expect(isValidLei('UNKNOWN')).toBe(false)
  })
})

describe('enumerations', () => {
  it('orders enumeration sets by code point and removes duplicates', () => {
    const base = 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#'
    expect(
      orderEnumerationSet([
        `${base}SpainMemberState`,
        `${base}AustriaMemberState`,
        `${base}SpainMemberState`,
        ` ${base}BelgiumMemberState `,
        '',
      ])
    ).toEqual([
      `${base}AustriaMemberState`,
      `${base}BelgiumMemberState`,
      `${base}SpainMemberState`,
    ])
  })

  it('orders upper case before lower case (code point order, not locale order)', () => {
    expect(orderEnumerationSet(['x#b', 'x#B', 'x#a'])).toEqual([
      'x#B',
      'x#a',
      'x#b',
    ])
  })

  it('builds and recognises country and currency member URIs', () => {
    expect(countryEnumUri('DE')).toBe('https://xbrl.org/2024/iso3166#DE')
    expect(currencyEnumUri('EUR')).toBe('http://www.xbrl.org/2003/iso4217#EUR')
    expect(isCountryEnumUri(countryEnumUri('DE'))).toBe(true)
    expect(isCountryEnumUri('https://xbrl.org/2024/iso3166#Germany')).toBe(
      false
    )
    expect(isCurrencyEnumUri(currencyEnumUri('EUR'))).toBe(true)
    expect(isCurrencyEnumUri('EUR')).toBe(false)
  })
})

describe('numbers', () => {
  it('never uses exponent notation', () => {
    expect(toPlainDecimalString(1e21)).toBe('1000000000000000000000')
    expect(toPlainDecimalString(1.5e-7)).toBe('0.00000015')
    expect(toPlainDecimalString(-2.5e22)).toBe('-25000000000000000000000')
    expect(toPlainDecimalString(-0)).toBe('0')
    expect(toPlainDecimalString(123.45)).toBe('123.45')
  })

  it('rejects non-finite numbers', () => {
    expect(() => toPlainDecimalString(Number.NaN)).toThrow(RangeError)
    expect(() => formatXbrlNumber(Number.POSITIVE_INFINITY)).toThrow(RangeError)
  })

  it('groups thousands and states the entered precision', () => {
    expect(formatXbrlNumber(1234567.891)).toEqual({
      display: '1,234,567.891',
      negative: false,
      decimals: 3,
      scale: 0,
    })
    expect(formatXbrlNumber(1e21).display).toBe('1,000,000,000,000,000,000,000')
  })

  it('reports negatives through the sign flag, not the display', () => {
    expect(formatXbrlNumber(-5)).toEqual({
      display: '5',
      negative: true,
      decimals: 0,
      scale: 0,
    })
  })

  it('applies scale -2 to percentages without losing precision', () => {
    // 81 % is the fact value 0.81: two more decimals than displayed.
    expect(formatXbrlNumber(81, { scale: -2 })).toEqual({
      display: '81',
      negative: false,
      decimals: 2,
      scale: -2,
    })
    expect(formatXbrlNumber(42.5, { scale: -2 }).decimals).toBe(3)
  })

  it('requires whole numbers for integer concepts', () => {
    expect(formatXbrlNumber(14, { integer: true }).decimals).toBe(0)
    expect(() => formatXbrlNumber(1.5, { integer: true })).toThrow(RangeError)
  })
})

describe('isSafeImageDataUri', () => {
  const png =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

  it('accepts PNG, JPEG and GIF whose bytes match the MIME type', () => {
    expect(isSafeImageDataUri(png)).toBe(true)
    expect(
      isSafeImageDataUri('data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD=')
    ).toBe(true)
    expect(
      isSafeImageDataUri('data:image/gif;base64,R0lGODlhAQABAAAAACw=')
    ).toBe(true)
  })

  it('rejects other formats, mismatched content and injection attempts', () => {
    expect(isSafeImageDataUri(png.replace('image/png', 'image/jpeg'))).toBe(
      false
    )
    expect(
      isSafeImageDataUri('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=')
    ).toBe(false)
    expect(isSafeImageDataUri('data:image/webp;base64,UklGRhYAAABXRUJQ')).toBe(
      false
    )
    expect(isSafeImageDataUri(`${png}" onload="alert(1)`)).toBe(false)
    expect(isSafeImageDataUri('javascript:alert(1)')).toBe(false)
    expect(isSafeImageDataUri(undefined)).toBe(false)
  })
})

describe('isSafeXhtmlFragment', () => {
  it.each([
    '<p>Text &amp; more</p>',
    '<ul>\n<li><a href="https://example.org/?a=1&amp;b=2" rel="noopener noreferrer">x</a></li>\n</ul>',
    '<table><thead><tr><th style="text-align: center">A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>',
    '<p>line<br/>break</p><hr/>',
    '<h2>H</h2><blockquote><p>q</p></blockquote><pre><code>x</code></pre>',
    '<p>&#8364; &#x20AC;</p>',
    'plain text',
    '',
  ])('accepts %s', (fragment) => {
    expect(isSafeXhtmlFragment(fragment)).toBe(true)
  })

  it.each([
    ['script', '<script>alert(1)</script>'],
    ['event handler', '<p onclick="x()">x</p>'],
    ['javascript link', '<a href="javascript:alert(1)">x</a>'],
    ['obfuscated javascript link', '<a href="java&#x09;script:alert(1)">x</a>'],
    ['mailto link', '<a href="mailto:a@example.org">a</a>'],
    ['image', '<img src="https://tracker.example/x.png"/>'],
    ['form control', '<input type="checkbox"/>'],
    ['arbitrary style', '<td style="display:none">x</td>'],
    ['unclosed tag', '<p>Some <b>bold text</p>'],
    ['unclosed void element', '<p>a<br>b</p>'],
    ['named HTML entity', '<p>5&nbsp;EUR</p>'],
    ['bare ampersand', '<a href="https://e.org/?a=1&b=2">x</a>'],
    ['comment', '<p>a</p><!-- c -->'],
    ['CDATA end marker', '<p>]]></p>'],
    ['upper-case element', '<P>x</P>'],
    ['HTML5 element', '<section>x</section>'],
    ['legacy element', '<u>x</u>'],
    ['control character', '<p>a\u0001b</p>'],
    ['invalid numeric reference', '<p>&#0;</p>'],
    [
      'duplicate attribute',
      '<a href="https://e.org" href="https://f.org">x</a>',
    ],
  ])('rejects %s', (_, fragment) => {
    expect(isSafeXhtmlFragment(fragment)).toBe(false)
  })
})

describe('buildNationalIdentifierScheme', () => {
  it('uses the expanded name of the concept that holds the identifier', () => {
    expect(MICA_TAXONOMY_NAMESPACE).toBe(MICA_NAMESPACE)
    expect(
      buildNationalIdentifierScheme(
        'OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw'
      )
    ).toBe(
      'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw'
    )
    expect(buildNationalIdentifierScheme('mica:SomeConcept')).toBe(
      `${MICA_NAMESPACE}#SomeConcept`
    )
  })

  it('rejects values that are not a concept local name', () => {
    expect(() => buildNationalIdentifierScheme('')).toThrow()
    expect(() => buildNationalIdentifierScheme('a b')).toThrow()
    expect(() => buildNationalIdentifierScheme('x#y')).toThrow()
  })
})
