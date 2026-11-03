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
  required: boolean
  hidden?: boolean
  description?: string
  requirement?: string
  optionSet?: string
  fixedValue?: string
  defaultUnit?: string
  unitRef?: string
  decimals?: string | number
  scale?: string | number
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
