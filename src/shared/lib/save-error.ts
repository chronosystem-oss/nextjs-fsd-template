// What a use case needs to know about a failed save: whether retrying after reconnecting may help.
export type SaveError = 'offline' | 'failed'
