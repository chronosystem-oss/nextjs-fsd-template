// Ports for time and identity, so tests can pin both.
export interface Clock {
  now(): Date
}

export interface IdGenerator {
  next(): string
}

export const systemClock: Clock = { now: () => new Date() }

export const randomIds: IdGenerator = { next: () => crypto.randomUUID() }
