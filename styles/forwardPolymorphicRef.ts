import { forwardRef, ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';

/**
 * `forwardRef` for a render function generic over `as`. React types the forwarded ref as
 * `ForwardedRef<unknown>`, which a `PolymorphicRef<C>` parameter can't accept; cast the result to a
 * `PolymorphicComponent` to type it.
 * @example const BoxImpl = forwardPolymorphicRef(<C extends ElementType = 'div'>(props: BoxProps<C>, ref?: PolymorphicRef<C>) => ...);
 */
export const forwardPolymorphicRef = forwardRef as (
  render: (props: never, ref: never) => ReactNode,
) => ForwardRefExoticComponent<RefAttributes<unknown>>;
