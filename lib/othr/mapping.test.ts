import { describe, expect, it } from 'vitest'

import { getPathValue } from '@/lib/othr/evaluate'
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'
import { type MappingKind, TABLE2_MAPPING } from '@/lib/othr/mapping'
import { getRuleMessage } from '@/lib/othr/rules'
import { TABLE2_ASSERTIONS, TABLE2_NODES } from '@/lib/othr/table2-schema'
import type { Table2DataType } from '@/lib/othr/types'

const reportable = TABLE2_NODES.filter((node) => !node.abstract)
const nodeByQname = new Map(TABLE2_NODES.map((node) => [node.qname, node]))

const COMPATIBLE: Record<Exclude<MappingKind, 'computed'>, Table2DataType[]> = {
  text: ['string'],
  markdown: ['textBlock'],
  date: ['date'],
  boolean: ['boolean'],
  lei: ['lei'],
  number: [
    'integer',
    'decimal',
    'monetary',
    'percent',
    'energy',
    'ghgEmissions',
    'mass',
    'volume',
  ],
  enum: ['enumeration'],
  country: ['enumeration'],
  memberState: ['enumeration'],
  currency: ['enumeration'],
  memberStateSet: ['enumerationSet'],
}

describe('Table 2 mapping coverage', () => {
  it('maps every reportable Table 2 concept exactly once', () => {
    const counts = new Map<string, number>()
    for (const entry of TABLE2_MAPPING) {
      counts.set(entry.qname, (counts.get(entry.qname) ?? 0) + 1)
    }
    const unmapped = reportable
      .map((node) => node.qname)
      .filter((qname) => !counts.has(qname))
    const duplicated = [...counts].filter(([, count]) => count > 1)
    expect(unmapped).toEqual([])
    expect(duplicated).toEqual([])
    expect(reportable).toHaveLength(226)
    expect(TABLE2_MAPPING).toHaveLength(226)
  })

  it('maps only concepts that exist in Table 2 and are not abstract', () => {
    const unknown = TABLE2_MAPPING.filter(
      (entry) => nodeByQname.get(entry.qname)?.abstract !== false
    ).map((entry) => entry.qname)
    expect(unknown).toEqual([])
  })

  it('uses a value kind that matches the concept data type', () => {
    const mismatches = TABLE2_MAPPING.filter((entry) => {
      if (entry.kind === 'computed') return false
      const dataType = nodeByQname.get(entry.qname)?.dataType
      if (!dataType || !COMPATIBLE[entry.kind].includes(dataType)) return true
      return entry.kind === 'number' && entry.numberKind !== dataType
    }).map((entry) => `${entry.qname} (${entry.kind})`)
    expect(mismatches).toEqual([])
  })

  it('reads line items only for typed-axis concepts', () => {
    for (const entry of TABLE2_MAPPING) {
      const node = nodeByQname.get(entry.qname)
      expect(Boolean(entry.row), entry.qname).toBe(Boolean(node?.typedAxis))
    }
  })

  it('reads every value from a path that exists in a blank draft', () => {
    const blank = createInitialWhitepaperData()
    const missing = TABLE2_MAPPING.filter((entry) => {
      if (entry.row) {
        const items = getPathValue(blank, entry.row.list)
        return (
          !Array.isArray(items) ||
          !(entry.row.field in (items[0] as Record<string, unknown>))
        )
      }
      return getPathValue(blank, entry.key) === undefined
    }).map((entry) => entry.key)
    expect(missing).toEqual([])
  })

  it('has unique keys and labels that start with the ITS field code', () => {
    const keys = TABLE2_MAPPING.map((entry) => entry.key)
    expect(new Set(keys).size).toBe(keys.length)
    for (const entry of TABLE2_MAPPING) {
      const node = nodeByQname.get(entry.qname)
      const code = node?.code || node?.parentCode || ''
      expect(entry.label.startsWith(`${code} `), entry.label).toBe(true)
    }
  })

  it('refers only to existing ESMA assertions or documented app rules', () => {
    const assertionIds = new Set(TABLE2_ASSERTIONS.map((a) => a.id))
    const blank = createInitialWhitepaperData()
    const ctx = { data: blank, reported: () => false }
    for (const entry of TABLE2_MAPPING) {
      const requirement = entry.requirement?.(ctx)
      if (!requirement) continue
      const message = getRuleMessage(requirement)
      expect(message, entry.key).not.toBe('This field is required.')
      if (!requirement.message && !requirement.rule.includes('-')) {
        expect(assertionIds.has(requirement.rule), requirement.rule).toBe(true)
      }
    }
  })
})

/**
 * ESMA assertions that no mapping entry names because the mapping satisfies
 * them by construction. Every other assertion must be named by a rule.
 */
const SATISFIED_BY_CONSTRUCTION: Record<string, string> = {
  I00PresenceRule: '00 is a fixed fact',
  I03PresenceRule: '03 is a fixed statement',
  I04PresenceRule: '04 is a fixed statement',
  I06PresenceRule: '06 is a fixed statement',
  I07PresenceRule: '07 is a fixed statement',
  I05PresenceRule: '05 is derived from D.6, which is required',
  F4PresenceRule: 'F.4 is a fixed enumeration value',
  E1ConditionalRuleE15:
    'E.15 is a fixed statement reported for every offer to the public',
  A10ValueRangeRule: 'A.10 is validated as an integer between 0 and 999',
  A1C1PresenceRule: 'the filing role reports exactly one of A.1 and C.1',
  PartAConditionalRulePartC:
    'the filing role reports exactly one of Part A and Part C',
  A6A7ConditionalRuleC6: 'Part C is not reported when Part A is',
  A6A7ConditionalRuleC7: 'Part C is not reported when Part A is',
  C6C7ConditionalRuleA6: 'Part A is not reported when Part C is',
  C6C7ConditionalRuleA7: 'Part A is not reported when Part C is',
  B1ConditionalRuleB3: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB4: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB4Country: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB4Subdivision: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB5: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB5Country: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB5Subdivision: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB7: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB8: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB9: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB11: 'Part B applies only when B.1 is true',
  B1ConditionalRuleB12: 'Part B applies only when B.1 is true',
  B1falseConditionalRuleB2: 'Part B applies only when B.1 is true',
  B1falseConditionalRuleB6: 'Part B applies only when B.1 is true',
  B1falseConditionalRuleB10Address: 'Part B applies only when B.1 is true',
  B1falseConditionalRuleB10Function: 'Part B applies only when B.1 is true',
  B1falseConditionalRuleB10Identity: 'Part B applies only when B.1 is true',
}

describe('ESMA assertion coverage', () => {
  it('names every ESMA assertion in a rule or documents why it holds', async () => {
    const { readFileSync } = await import('node:fs')
    const sources = ['mapping.ts', 'facts.ts']
      .map((file) => readFileSync(new URL(file, import.meta.url), 'utf8'))
      .join('\n')
    const uncovered = TABLE2_ASSERTIONS.map((a) => a.id).filter(
      (id) => !sources.includes(`'${id}'`) && !(id in SATISFIED_BY_CONSTRUCTION)
    )
    expect(uncovered).toEqual([])
    for (const id of Object.keys(SATISFIED_BY_CONSTRUCTION)) {
      expect(
        TABLE2_ASSERTIONS.some((a) => a.id === id),
        id
      ).toBe(true)
    }
  })
})
