/**
 * Writes the rendered fixtures to disk for offline validation (xmllint, Arelle):
 *   RENDER_FIXTURES_DIR=/some/dir pnpm exec vitest run lib/export/__fixtures__
 * Skipped unless RENDER_FIXTURES_DIR is set.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'vitest'

import { renderTable2Xhtml } from '../othr-renderer'
import {
  FIXTURE_GENERATED_AT,
  adversarialTable2Report,
  completeTable2Report,
  minimalTable2Report,
} from './table2-report'

const dir = process.env.RENDER_FIXTURES_DIR

describe.skipIf(!dir)('render fixtures to disk', () => {
  it('writes complete, minimal and adversarial documents', () => {
    if (!dir) return
    mkdirSync(dir, { recursive: true })
    const options = {
      generatedAt: FIXTURE_GENERATED_AT,
      appVersion: '1.0.0',
      buildId: 'fixture',
    }
    writeFileSync(
      join(dir, 'complete.xhtml'),
      renderTable2Xhtml(completeTable2Report(), options)
    )
    writeFileSync(
      join(dir, 'minimal.xhtml'),
      renderTable2Xhtml(minimalTable2Report(), options)
    )
    writeFileSync(
      join(dir, 'adversarial.xhtml'),
      renderTable2Xhtml(adversarialTable2Report(), options)
    )
  })
})
