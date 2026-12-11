// What a use case needs to know about a failed save. `cancelled` means the caller left: show nothing.
export type SaveError = 'offline' | 'timeout' | 'failed' | 'cancelled'
