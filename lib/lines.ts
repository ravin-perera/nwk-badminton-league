import type {CSSProperties} from 'react';

// Court lines are 2px white by default (see the league theme).
// These wrappers tone them down where bright lines would be distracting.

/** Soft court line: same thickness, faint white. For table cards, and the tab divider. */
export const SOFT_LINES = {
  '--color-border': 'rgba(242, 244, 241, 0.18)',
  '--color-border-emphasized': 'rgba(242, 244, 241, 0.18)',
} as CSSProperties;

/** Quiet line: thin and very faint. For rows inside tables. */
export const QUIET_LINES = {
  '--border-width': '1px',
  '--color-border': 'rgba(242, 244, 241, 0.1)',
  '--color-border-emphasized': 'rgba(242, 244, 241, 0.1)',
} as CSSProperties;

/** Wrapper that passes the line colours down without changing layout. */
export const contents = (vars: CSSProperties): CSSProperties => ({display: 'contents', ...vars});
