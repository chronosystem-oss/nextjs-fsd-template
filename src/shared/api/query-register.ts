/*
 * nextjs-fsd-template
 * query-register.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { ApiError } from './http'

// Every query function throws ApiError, so components read query.error without a cast.
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError
  }
}
