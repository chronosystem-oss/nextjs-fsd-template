/*
 * nextjs-fsd-template
 * index.adapters.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

// Adapters for the composition root in src/_app only; slices and pages use the ports.
export { httpTaskCreator } from './api/http-task-creator'
