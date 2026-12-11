import { describe, expectTypeOf, it } from 'vitest'

import type { TaskCreator } from '@/features/add-task'
import type { TaskRemover } from '@/features/remove-task'
import type { EveryMethodTakesSignal } from '@/shared/lib'
import type { TaskReader } from '@/widgets/task-list'

import type { TaskService, TaskStore } from './api-routes/use-cases/task-service'

// Every async port must be cancellable, as every suspend call runs inside a coroutine scope.
// A port added without a signal parameter fails this file at typecheck time.
describe('async ports take an AbortSignal', () => {
  it('client ports', () => {
    expectTypeOf<EveryMethodTakesSignal<TaskReader>>().toEqualTypeOf<true>()
    expectTypeOf<EveryMethodTakesSignal<TaskCreator>>().toEqualTypeOf<true>()
    expectTypeOf<EveryMethodTakesSignal<TaskRemover>>().toEqualTypeOf<true>()
  })

  it('server ports', () => {
    expectTypeOf<EveryMethodTakesSignal<TaskStore>>().toEqualTypeOf<true>()
    expectTypeOf<EveryMethodTakesSignal<TaskService>>().toEqualTypeOf<true>()
  })

  it('rejects a port with a method that cannot be cancelled', () => {
    type Leaky = { load(id: string): Promise<void>; save(id: string, signal?: AbortSignal): Promise<void> }
    expectTypeOf<EveryMethodTakesSignal<Leaky>>().toEqualTypeOf<false>()
  })
})
