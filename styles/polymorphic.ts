import {
  ComponentPropsWithRef,
  ElementType,
  forwardRef,
  ForwardRefExoticComponent,
  ReactElement,
  ReactNode,
  RefAttributes,
} from 'react';

export type PolymorphicRef<C extends ElementType> = ComponentPropsWithRef<C>['ref'];

/**
 * `as`, the component's own props, and the native props of the `as` element.
 * @example type BoxProps<C extends ElementType = 'div'> = PolymorphicComponentProps<C, CSSProps>;
 */
export type PolymorphicComponentProps<C extends ElementType, Props = object> = {
  as?: C;
} & Props &
  Omit<ComponentPropsWithRef<C>, keyof Props | 'as'>;

/**
 * Exported type of a polymorphic component: allowed props follow the `as` element.
 * @example export const Box = BoxImpl as PolymorphicComponent<'div', CSSProps>;
 */
export type PolymorphicComponent<C extends ElementType = 'div', OwnProps = object> = {
  <E extends ElementType = C>(props: PolymorphicComponentProps<E, OwnProps>): ReactElement | null;
  displayName?: string;
};

/**
 * `forwardRef` for a render function generic over `as`. React types the forwarded ref as
 * `ForwardedRef<unknown>`, which a `PolymorphicRef<C>` parameter can't accept; cast the result to a
 * `PolymorphicComponent` to type it.
 * @example const BoxImpl = forwardPolymorphicRef(<C extends ElementType = 'div'>(props: BoxProps<C>, ref?: PolymorphicRef<C>) => ...);
 */
export const forwardPolymorphicRef = forwardRef as (
  render: (props: never, ref: never) => ReactNode,
) => ForwardRefExoticComponent<RefAttributes<unknown>>;
