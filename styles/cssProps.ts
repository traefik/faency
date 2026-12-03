import { FlexAlign, FlexJustify, SizeToken, SpacingToken } from './types';

export interface CSSProps {
  css?: {
    p?: SpacingToken;
    pt?: SpacingToken;
    pr?: SpacingToken;
    pb?: SpacingToken;
    pl?: SpacingToken;
    px?: SpacingToken;
    py?: SpacingToken;

    m?: SpacingToken;
    mt?: SpacingToken;
    mr?: SpacingToken;
    mb?: SpacingToken;
    ml?: SpacingToken;
    mx?: SpacingToken;
    my?: SpacingToken;

    ta?: 'left' | 'center' | 'right' | 'justify';
    fd?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
    fw?: 'wrap' | 'nowrap' | 'wrap-reverse';
    ai?: FlexAlign;
    ac?: FlexAlign | 'space-between' | 'space-around' | 'space-evenly';
    jc?: FlexJustify;
    as?: 'auto' | FlexAlign;
    fg?: 0 | 1;
    fs?: 0 | 1;
    fb?: SizeToken;

    bc?: string;
    br?: string;
    btrr?: string;
    bbrr?: string;
    bblr?: string;
    btlr?: string;
    bs?: string;
    c?: string;

    width?: SizeToken;
    height?: SizeToken;
    size?: SizeToken;

    ox?: 'visible' | 'hidden' | 'scroll' | 'auto';
    oy?: 'visible' | 'hidden' | 'scroll' | 'auto';

    pe?: 'auto' | 'none' | 'all';
    us?: 'none' | 'auto' | 'text' | 'contain' | 'all';

    fontSize?: string | number;
    fontWeight?: string | number;
    lh?: string | number;

    [key: string]: any;
  };
}

export type CSS = NonNullable<CSSProps['css']>;
