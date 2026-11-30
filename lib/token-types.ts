/**
 * Token-type metadata without the (large) field schemas, so pages that only
 * need names and beta flags do not pull lib/token-schemas.ts into their bundle.
 */
import type { TokenType, TokenTypeMeta } from './types/token'

export const TOKEN_TYPE_OPTIONS: readonly TokenTypeMeta[] = [
  {
    code: 'OTHR',
    name: 'Other token',
    fullName: 'Other crypto-assets',
    description:
      'Crypto-assets other than asset-referenced tokens or e-money tokens.',
    tableNumber: 2,
  },
  {
    code: 'ART',
    name: 'Asset-referenced token',
    fullName: 'Asset-referenced tokens',
    description:
      'Tokens that aim to maintain a stable value by referencing assets or rights.',
    tableNumber: 3,
    beta: true,
  },
  {
    code: 'EMT',
    name: 'E-money token',
    fullName: 'E-money tokens',
    description:
      'Tokens that aim to maintain a stable value by referencing one official currency.',
    tableNumber: 4,
    beta: true,
  },
] as const

export function isTokenType(value: unknown): value is TokenType {
  return value === 'OTHR' || value === 'ART' || value === 'EMT'
}

export function getTokenTypeMeta(tokenType: TokenType): TokenTypeMeta {
  return (
    TOKEN_TYPE_OPTIONS.find((option) => option.code === tokenType) ??
    TOKEN_TYPE_OPTIONS[0]
  )
}

/** ART and EMT templates are still in beta. */
export function isBetaTokenType(tokenType: TokenType): boolean {
  return Boolean(getTokenTypeMeta(tokenType).beta)
}
