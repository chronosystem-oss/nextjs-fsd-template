/*
 * nextjs-fsd-template
 * save-error.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

// What a use case needs to know about a failed save. `cancelled` means the caller left: show nothing.
export type SaveError = 'offline' | 'timeout' | 'failed' | 'cancelled'
