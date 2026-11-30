/**
 * Contract between the OTHR data model (what to report) and the OTHR
 * inline XBRL renderer (how to serialise it). See lib/othr/README.md.
 */

export type Table2DataType =
  | 'string'
  | 'textBlock'
  | 'boolean'
  | 'date'
  | 'integer'
  | 'decimal'
  | 'monetary'
  | 'percent'
  | 'energy'
  | 'ghgEmissions'
  | 'mass'
  | 'volume'
  | 'lei'
  | 'enumeration'
  | 'enumerationSet'

export interface Table2EnumOption {
  /** Expanded-name URI used as the XBRL fact value */
  uri: string
  label: string
}

/** One node of the Table 2 presentation tree, generated from the taxonomy. */
export interface Table2Node {
  /** e.g. 'mica:NameOfOtherTokenOfferor' */
  qname: string
  /** Field code as printed in the ITS, e.g. '01', 'A.1', 'S.8'. Empty for sub-items. */
  code: string
  /** Code of the nearest coded ancestor, for sub-items such as A.3 'Country'. */
  parentCode: string
  /** Terse label including the code, e.g. 'A.1 Name' */
  label: string
  /** Label without the code, e.g. 'Name' */
  title: string
  abstract: boolean
  depth: number
  parent: string | null
  periodType: 'instant' | 'duration'
  dataType?: Table2DataType
  /** Enumeration domain, e.g. 'mica:ListOfSubmissionTypesDomain' or 'country:CountryDomain' */
  enumDomain?: string
  /** Members for mica: domains. Country and currency domains use shared ISO lists. */
  enumOptions?: Table2EnumOption[]
  /** Set for line items of the repeatable tables (management bodies, persons involved). */
  typedAxis?: { axis: string; domainElement: string }
  documentation?: string
}

export interface Table2Assertion {
  id: string
  severity: 'error' | 'warning'
  message: string
}

/** Typed value of one fact, before serialisation. */
export type Table2FactValue =
  | { kind: 'text'; text: string }
  /** Markdown source; the renderer converts it to sanitised XHTML. */
  | { kind: 'markdown'; markdown: string }
  | { kind: 'boolean'; value: boolean }
  /** Fixed statement (boolean concept tagged with ixt4:fixed-true over the statement text). */
  | { kind: 'statement'; text: string }
  | { kind: 'date'; iso: string }
  | { kind: 'number'; value: number; unit?: string }
  | { kind: 'enum'; uri: string; label: string }
  | { kind: 'enumSet'; options: { uri: string; label: string }[] }

export interface Table2Fact {
  qname: string
  value: Table2FactValue
  /** 1-based row number for line items of a typed-axis table. */
  row?: number
}

/** Whose identifier identifies the reporting entity (Part A or Part C). */
export type Table2EntityParty = 'offeror' | 'operator'

/** Fields the exporter can rely on for the document header and contexts. */
export interface Table2ReportMeta {
  /**
   * Entity identifier used in every context. `party` is the entity the
   * identifier belongs to, decided from the filing role (02): the offeror or
   * person seeking admission to trading (Part A) or the operator of the
   * trading platform (Part C). It selects the concept whose expanded name is
   * the scheme of a national identifier; it defaults to 'offeror'.
   */
  entityIdentifier: {
    scheme: 'lei' | 'national'
    value: string
    party?: Table2EntityParty
  } | null
  notificationDate: string | null
  title: string
  tokenName: string
  tokenAbbreviation: string
  language: string
}
