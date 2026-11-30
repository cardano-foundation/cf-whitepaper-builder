export type TokenType = 'OTHR' | 'ART' | 'EMT'

export type RegulatoryTokenType = Exclude<TokenType, 'OTHR'>

export type NavigationSectionId =
  | 'generalInfo'
  | 'summary'
  | 'partA'
  | 'partAA'
  | 'partB'
  | 'partC'
  | 'partD'
  | 'partE'
  | 'partF'
  | 'partG'
  | 'partH'
  | 'partI'
  | 'partJ'

export interface NavigationSectionMeta {
  id: NavigationSectionId
  label: string
  shortLabel: string
  description: string
}

export type TokenFieldInputType =
  | 'text'
  | 'textBlock'
  | 'boolean'
  | 'booleanTrue'
  | 'date'
  | 'enumeration'
  | 'enumerationSet'
  | 'lei'
  | 'integer'
  | 'decimal'
  | 'monetary'
  | 'percent'
  | 'energy'
  | 'ghgEmissions'
  | 'mass'
  | 'volume'

export type TokenFieldValue = string | number | boolean | string[] | null

/** XBRL item type of the field's taxonomy concept (mica_cor.xsd). */
export type TokenDataType =
  | 'xbrli:stringItemType'
  | 'dtr-types:textBlockItemType'
  | 'xbrli:booleanItemType'
  | 'xbrli:dateItemType'
  | 'enum2:enumerationItemType'
  | 'enum2:enumerationSetItemType'
  | 'lei:leiItemType'
  | 'xbrli:integerItemType'
  | 'xbrli:decimalItemType'
  | 'xbrli:monetaryItemType'
  | 'dtr-types:percentItemType'
  | 'dtr-types:energyItemType'
  | 'dtr-types:ghgEmissionsItemType'
  | 'dtr-types:massItemType'
  | 'dtr-types:volumeItemType'

/** xbrli:periodType of the field's taxonomy concept. */
export type TokenPeriodType = 'instant' | 'duration'

export interface TokenOption {
  code: string
  name: string
}

export interface TokenDimension {
  axis: string
  member: string
  typedDomain?: string
}

export type TokenFactPeriod =
  | { type: 'duration'; startDate: string; endDate: string }
  | { type: 'instant'; instant: string }

export interface TokenFieldSchema {
  id: string
  row: number
  label: string
  type: TokenFieldInputType
  qname: string
  dataType: TokenDataType
  periodType: TokenPeriodType
  required: boolean
  hidden?: boolean
  description?: string
  /** Example value shown in an empty text input. */
  placeholder?: string
  requirement?: string
  optionSet?: string
  fixedValue?: string
  defaultUnit?: string
  /** UTR measure for non-monetary numeric facts, e.g. 'utr:kWh' */
  unitRef?: string
  /**
   * Inline XBRL scale: the exported fact value is the typed value times
   * 10^scale. Percentages use -2 (45 % -> 0.45); S.14 (kgCO2e, -3) and S.27
   * (grams, -6) are typed in a smaller unit than their UTR unit.
   */
  scale?: number
  dimensions?: TokenDimension[]
}

export interface TokenFieldGroup {
  /** Section-level heading shown above the group, with no input of its own */
  heading?: string
  title?: string
  fields: TokenFieldSchema[]
  repeatable?: {
    key: string
    itemLabel: string
    minimumItems: number
    initialItems: number
  }
}

export interface TokenSectionSchema extends NavigationSectionMeta {
  groups: TokenFieldGroup[]
  /**
   * Text-block concept whose value is the whole rendered section (H.1 for ART,
   * G.1 for EMT). It has no input of its own: the exporter wraps the
   * section's content in this block tag.
   */
  blockTag?: {
    qname: string
    label: string
  }
}

export interface TokenSchema {
  tokenType: RegulatoryTokenType
  code: RegulatoryTokenType
  name: string
  fullName: string
  description: string
  tableNumber: 3 | 4
  schemaRef: string
  sections: TokenSectionSchema[]
  primaryNameField?: string
  fallbackNameField?: string
  abbreviationField?: string
  leiField?: string
  alternateIdentifierField?: string
  notificationDateField?: string
  submissionTypeField?: string
}

export interface TokenTypeMeta {
  code: TokenType
  name: string
  fullName: string
  description: string
  tableNumber: 2 | 3 | 4
  /** Still work in progress — flagged as beta in the UI */
  beta?: boolean
}
