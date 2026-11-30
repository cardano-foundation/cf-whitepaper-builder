import { ExportError } from '@/lib/export/errors'
import { renderTable2Xhtml } from '@/lib/export/othr-renderer'
import { generateRegulatoryTokenXHTML } from '@/lib/export/regulatory-token-xhtml-generator'
import { checkWellFormedXhtml } from '@/lib/export/xhtml-wellformed'
import { buildTable2Report } from '@/lib/othr/facts'
import type { WhitepaperData } from '@/lib/types/whitepaper'

/**
 * Generates the white paper as a single Inline XBRL XHTML document.
 *
 * OTHR: the Table 2 report (lib/othr/facts.ts) is serialised by
 * lib/export/othr-renderer.ts. ART/EMT use the schema-driven regulatory
 * exporter. Where a DOMParser is available (browser) the result is parsed as
 * application/xhtml+xml and a malformed document is never handed out.
 *
 * Throws ExportError with a user-facing message when no valid document can
 * be produced.
 */
export function generateXHTML(data: WhitepaperData, logoData?: string): string {
  const xhtml =
    data.tokenType === 'ART' || data.tokenType === 'EMT'
      ? generateRegulatoryTokenXHTML(data, logoData)
      : renderTable2Xhtml(buildTable2Report(data), { logoData })

  const check = checkWellFormedXhtml(xhtml)
  if (!check.ok) {
    throw new ExportError(
      `The exported document would not be valid XHTML, so it was not created. Please report this problem. Details: ${check.error ?? 'unknown parser error'}`
    )
  }
  return xhtml
}
