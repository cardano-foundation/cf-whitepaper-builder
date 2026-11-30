/**
 * Thrown by an exporter when it cannot produce a valid document, for example
 * when no entity identifier is available. The message is shown to the user.
 */
export class ExportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ExportError'
  }
}

export function isExportError(error: unknown): error is ExportError {
  return error instanceof Error && error.name === 'ExportError'
}
