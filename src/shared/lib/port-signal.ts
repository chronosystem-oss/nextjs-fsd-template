// True when every method of a port accepts an AbortSignal, so callers can always cancel it.
type TakesSignal<F> = F extends (...args: infer A) => unknown ? (AbortSignal extends A[number] ? true : false) : true

export type EveryMethodTakesSignal<Port> = false extends { [K in keyof Port]-?: TakesSignal<Port[K]> }[keyof Port]
  ? false
  : true
