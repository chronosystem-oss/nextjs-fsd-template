export const DEFAULT_REQUEST_TIMEOUT_MS = 10_000

// A typo in the env must not make AbortSignal.timeout throw: anything but a positive number falls back.
export function parseTimeoutMs(raw: string | undefined): number {
  const ms = Number(raw)
  return raw !== undefined && raw.trim() !== '' && Number.isFinite(ms) && ms > 0 ? ms : DEFAULT_REQUEST_TIMEOUT_MS
}
