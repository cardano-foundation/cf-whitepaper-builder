/**
 * Saves a file with the native "Save As" picker where available (Chromium
 * desktop) and falls back to a download link elsewhere.
 */

export type SaveFileResult =
  /** Written through the native picker. */
  | 'saved'
  /** Handed to the browser as a download (we cannot see whether it finished). */
  | 'downloaded'
  /** The user closed the picker without saving. */
  | 'cancelled'

export interface SaveFileOptions {
  blob: Blob
  suggestedName: string
  description: string
  accept: Record<string, string[]>
}

interface SaveFilePickerOptions {
  suggestedName: string
  types: { description: string; accept: Record<string, string[]> }[]
}

interface WritableLike {
  write: (data: Blob) => Promise<void>
  close: () => Promise<void>
}

interface FileHandleLike {
  createWritable: () => Promise<WritableLike>
}

type ShowSaveFilePicker = (
  options: SaveFilePickerOptions
) => Promise<FileHandleLike>

function getSaveFilePicker(): ShowSaveFilePicker | null {
  if (typeof window === 'undefined') return null
  const candidate = (window as unknown as { showSaveFilePicker?: unknown })
    .showSaveFilePicker
  return typeof candidate === 'function'
    ? (candidate.bind(window) as ShowSaveFilePicker)
    : null
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

/** Triggers a download through a temporary link. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.rel = 'noopener'
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // Revoking immediately can cancel the download in Firefox and Safari.
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

/**
 * Resolves once the file is saved or handed to the browser, or with
 * 'cancelled' when the user dismisses the picker. Other picker failures
 * (permissions, unsupported type) fall back to a download.
 */
export async function saveFile({
  blob,
  suggestedName,
  description,
  accept,
}: SaveFileOptions): Promise<SaveFileResult> {
  const picker = getSaveFilePicker()
  if (picker) {
    let handle: FileHandleLike | null = null
    try {
      handle = await picker({
        suggestedName,
        types: [{ description, accept }],
      })
    } catch (error) {
      if (isAbortError(error)) return 'cancelled'
    }
    if (handle) {
      const writable = await handle.createWritable()
      await writable.write(blob)
      await writable.close()
      return 'saved'
    }
  }
  downloadBlob(blob, suggestedName)
  return 'downloaded'
}
