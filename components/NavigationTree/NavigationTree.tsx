import { ChevronDownIcon, ChevronRightIcon } from '@radix-ui/react-icons';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import React, {
  Children,
  createContext,
  ElementType,
  ReactNode,
  useContext,
  useId,
  useMemo,
  useState,
} from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';

import { Flex } from '@/components/Flex/Flex';
import {
  NavigationContainer,
  NavigationContainerProps,
  NavigationDrawer,
  NavigationDrawerOwnProps,
  NavigationDrawerProps,
  NavigationItem,
  NavigationItemOwnProps,
  NavigationItemProps,
} from '@/components/Navigation/Navigation';
import { Text } from '@/components/Text/Text';

import {
  navigationTreeDepth,
  navigationTreeItemFullWidth,
  navigationTreeLabel,
  navigationTreeLabelIndented,
  navigationTreeNested,
} from './NavigationTree.css';

interface NavigationTreeContextValue {
  defaultExpandIcon: ReactNode;
  defaultCollapseIcon: ReactNode;
  fullWidth: boolean;
  depth: number;
}

const NavigationTreeContext = createContext<NavigationTreeContextValue>({
  defaultExpandIcon: <ChevronRightIcon />,
  defaultCollapseIcon: <ChevronDownIcon />,
  fullWidth: false,
  depth: 0,
});

interface NavigationTreeIconProps {
  defaultExpandIcon?: ReactNode;
  defaultCollapseIcon?: ReactNode;
  fullWidth?: boolean;
}

const useNavigationTreeSettings = ({
  defaultCollapseIcon,
  defaultExpandIcon,
  fullWidth,
}: NavigationTreeIconProps): NavigationTreeContextValue => {
  const context = useContext(NavigationTreeContext);
  const collapseIcon = defaultCollapseIcon ?? context.defaultCollapseIcon;
  const expandIcon = defaultExpandIcon ?? context.defaultExpandIcon;
  const isFullWidth = fullWidth ?? context.fullWidth;

  return useMemo(
    () => ({
      defaultCollapseIcon: collapseIcon,
      defaultExpandIcon: expandIcon,
      fullWidth: isFullWidth,
      depth: context.depth,
    }),
    [collapseIcon, expandIcon, isFullWidth, context.depth],
  );
};

interface NavigationTreeContainerOwnProps extends NavigationTreeIconProps, CSSProps {}

export type NavigationTreeContainerProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  NavigationTreeContainerOwnProps
>;

type NavigationTreeContainerComponent = PolymorphicComponent<
  'div',
  NavigationTreeContainerOwnProps
>;

const NavigationTreeContainerImpl = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    {
      defaultCollapseIcon,
      defaultExpandIcon,
      fullWidth,
      ...props
    }: NavigationTreeContainerProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const contextValue = useNavigationTreeSettings({
      defaultCollapseIcon,
      defaultExpandIcon,
      fullWidth,
    });

    return (
      <NavigationTreeContext.Provider value={contextValue}>
        <NavigationContainer ref={ref} {...(props as NavigationContainerProps<ElementType>)} />
      </NavigationTreeContext.Provider>
    );
  },
);

NavigationTreeContainerImpl.displayName = 'NavigationTreeContainer';

export const NavigationTreeContainer =
  NavigationTreeContainerImpl as NavigationTreeContainerComponent;

export type NavigationTreeDrawerProps<C extends ElementType = 'nav'> = NavigationDrawerProps<C>;

type NavigationTreeDrawerComponent = PolymorphicComponent<'nav', NavigationDrawerOwnProps>;

const NavigationTreeDrawerImpl = forwardPolymorphicRef(
  <C extends ElementType = 'nav'>(
    { fullWidth = false, ...props }: NavigationTreeDrawerProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const parentContext = useContext(NavigationTreeContext);
    const contextValue = useMemo(
      () => ({ ...parentContext, fullWidth }),
      [parentContext, fullWidth],
    );

    return (
      <NavigationTreeContext.Provider value={contextValue}>
        <NavigationDrawer
          ref={ref}
          fullWidth={fullWidth}
          {...(props as NavigationDrawerProps<ElementType>)}
        />
      </NavigationTreeContext.Provider>
    );
  },
);

NavigationTreeDrawerImpl.displayName = 'NavigationTreeDrawer';

export const NavigationTreeDrawer = NavigationTreeDrawerImpl as NavigationTreeDrawerComponent;

interface NavigationTreeItemOwnProps extends NavigationItemOwnProps, NavigationTreeIconProps {
  label: ReactNode;
  subtitle?: ReactNode;
  defaultExpanded?: boolean;
  customExpandIcon?: ReactNode;
  customCollapseIcon?: ReactNode;
  children?: ReactNode;
}

export type NavigationTreeItemProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  NavigationTreeItemOwnProps
>;

type NavigationTreeItemComponent = PolymorphicComponent<'button', NavigationTreeItemOwnProps>;

const NavigationTreeItemImpl = forwardPolymorphicRef(
  <C extends ElementType = 'button'>(
    {
      label,
      subtitle,
      children,
      onClick,
      defaultExpanded = false,
      defaultCollapseIcon,
      defaultExpandIcon,
      customCollapseIcon,
      customExpandIcon,
      fullWidth,
      startAdornment,
      className,
      style,
      ...props
    }: NavigationTreeItemProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const settings = useNavigationTreeSettings({
      defaultCollapseIcon,
      defaultExpandIcon,
      fullWidth,
    });
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);
    const nestedId = useId();
    // eslint-disable-next-line @eslint-react/no-children-to-array
    const isExpandable = Children.toArray(children).length > 0;

    const expandIcon = isExpanded
      ? customCollapseIcon || settings.defaultCollapseIcon
      : customExpandIcon || settings.defaultExpandIcon;

    const childContext = useMemo(() => ({ ...settings, depth: settings.depth + 1 }), [settings]);

    const itemStyle = settings.fullWidth
      ? { ...assignInlineVars({ [navigationTreeDepth]: String(settings.depth) }), ...style }
      : style;

    return (
      <div>
        <NavigationItem
          ref={ref}
          className={cx(settings.fullWidth && navigationTreeItemFullWidth, className)}
          style={itemStyle}
          aria-expanded={isExpandable ? isExpanded : undefined}
          aria-controls={isExpandable && isExpanded ? nestedId : undefined}
          {...(props as NavigationItemProps<ElementType>)}
          startAdornment={startAdornment || (isExpandable ? expandIcon : null)}
          onClick={(event: React.MouseEvent<HTMLElement>) => {
            if (isExpandable) setIsExpanded((expanded) => !expanded);
            onClick?.(event);
          }}
        >
          <Flex
            as="span"
            direction="column"
            align="start"
            gap={1}
            className={cx(
              navigationTreeLabel,
              !isExpandable && !startAdornment && navigationTreeLabelIndented,
            )}
          >
            {typeof label === 'string' ? <Text css={{ color: 'inherit' }}>{label}</Text> : label}
            {subtitle && (
              <Text variant="subtle" css={{ fontSize: '$3', opacity: 0.8 }}>
                {subtitle}
              </Text>
            )}
          </Flex>
        </NavigationItem>
        {isExpanded && (
          <NavigationTreeContext.Provider value={childContext}>
            <NavigationContainer
              id={nestedId}
              className={settings.fullWidth ? undefined : navigationTreeNested}
            >
              {children}
            </NavigationContainer>
          </NavigationTreeContext.Provider>
        )}
      </div>
    );
  },
);

NavigationTreeItemImpl.displayName = 'NavigationTreeItem';

export const NavigationTreeItem = NavigationTreeItemImpl as NavigationTreeItemComponent;
