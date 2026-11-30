import { isExportError } from '@/lib/export/errors'

/** Failure to load a lazily imported chunk (offline, or the app was redeployed). */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  if (error.name === 'ChunkLoadError') return true
  return /loading (css )?chunk|failed to load chunk|failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|dynamically imported module/i.test(
    error.message
  )
}

export const CHUNK_LOAD_MESSAGE =
  'The export could not start because part of the app failed to load. The app may have been updated, or you may be offline. Save your draft as JSON, reload the page, load the draft again and retry the export.'

/** User-facing message for an export failure. */
export function describeExportError(error: unknown): string {
  if (isExportError(error)) return error.message
  if (isChunkLoadError(error)) return CHUNK_LOAD_MESSAGE
  const detail =
    error instanceof Error && error.message ? ` (${error.message})` : ''
  return `The export failed because of an unexpected error${detail}. Save your draft as JSON so nothing is lost, then try again. If it keeps failing, please send feedback.`
}
