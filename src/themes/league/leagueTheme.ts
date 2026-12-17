import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Neutral backgrounds, with a bold condensed sports font for headings and scores.
export const leagueTheme = defineTheme({
  name: 'league',
  extends: neutralTheme,
  typography: {
    heading: {
      family: 'Barlow Condensed',
      fallbacks: '"Arial Narrow", "Roboto Condensed", Arial, sans-serif',
    },
  },
});
