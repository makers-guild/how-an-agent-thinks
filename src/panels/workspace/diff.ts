// [A] Unified-diff parsing for the diff view.
export type DiffLineKind = 'add' | 'del' | 'ctx'
/** Classifies unified-diff lines. Exported for tests. */
export function parseDiff(diff: string): { kind: DiffLineKind; text: string }[] {
  return diff.split('\n').map((line) => {
    const kind: DiffLineKind = line.startsWith('+') ? 'add' : line.startsWith('-') ? 'del' : 'ctx'
    return { kind, text: line.slice(1) }
  })
}
