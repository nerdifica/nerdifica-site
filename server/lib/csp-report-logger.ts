import type { CspViolation } from './csp-report'

type Options = {
  windowMs: number
  maxKeys: number
  maxLinesPerWindow: number
  now?: () => number
  write?: (line: string) => void
}

/** "/pt-br/x" from a full URL; never keeps host, query or fragment. */
function pathOf(url: string): string {
  try {
    return new URL(url).pathname
  } catch {
    return url.split(/[?#]/)[0] ?? ''
  }
}

/**
 * Logs CSP violations as one JSON line each (no IP, no user agent), deduplicated per window and
 * capped so a flood of reports cannot flood the log.
 */
export function createCspReportLogger(opts: Options) {
  const now = opts.now ?? Date.now
  const write = opts.write ?? ((line: string) => console.log(line))

  // key -> occurrences swallowed since the last line written for that key
  const pending = new Map<string, number>()
  const loggedInWindow = new Set<string>()
  let windowStart = now()
  let lines = 0
  let dropped = 0

  function rollWindow() {
    const t = now()
    if (t - windowStart < opts.windowMs) return
    windowStart = t
    lines = 0
    loggedInWindow.clear()
    if (dropped > 0) {
      write(JSON.stringify({ tag: 'csp-report', dropped }))
      dropped = 0
    }
  }

  return {
    log(v: CspViolation): void {
      rollWindow()
      const doc = pathOf(v.document)
      const key = `${v.disposition}|${v.directive}|${v.blocked}|${doc}`

      if (loggedInWindow.has(key)) {
        pending.set(key, (pending.get(key) ?? 0) + 1)
        return
      }
      if (lines >= opts.maxLinesPerWindow) {
        dropped++
        return
      }
      if (!pending.has(key) && pending.size >= opts.maxKeys) {
        pending.clear()
        loggedInWindow.clear()
      }

      const n = (pending.get(key) ?? 0) + 1
      pending.set(key, 0)
      loggedInWindow.add(key)
      lines++
      write(
        JSON.stringify({
          tag: 'csp-report',
          mode: v.disposition,
          dir: v.directive,
          blocked: v.blocked,
          doc,
          ...(v.source ? { src: v.source } : {}),
          ...(v.line !== undefined ? { line: v.line } : {}),
          ...(v.sample ? { sample: v.sample } : {}),
          n,
        })
      )
    },
  }
}
