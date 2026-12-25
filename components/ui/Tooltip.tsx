import { ComponentProps, FC, PropsWithChildren } from 'react';
import { Tooltip as TinyTooltip } from 'react-tiny-tooltip';

// The library's types predate React 18, where children must be declared.
export const Tooltip = TinyTooltip as FC<
  PropsWithChildren<ComponentProps<typeof TinyTooltip>>
>;
