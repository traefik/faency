import { TOOLTIP_TRIGGER_ATTRIBUTE } from '@/components/Tooltip/Tooltip.constants';

export const ROW_LINK_ATTRIBUTE = 'data-row-link';

export const ROW_LINK_Z_INDEX = 1;
export const ROW_LINK_CONTROL_Z_INDEX = 2;
export const ROW_LINK_CONTROLS = `:where(a, button, input, select, textarea, [tabindex], [${TOOLTIP_TRIGGER_ATTRIBUTE}]):where(:not([${ROW_LINK_ATTRIBUTE}]))`;
