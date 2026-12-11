import type { ApiError } from './http'

// Every query function throws ApiError, so components read query.error without a cast.
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError
  }
}
