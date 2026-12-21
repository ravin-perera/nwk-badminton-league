import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Neutral backgrounds, with Outfit (a geometric Google font) for headings and body text.
export const leagueTheme = defineTheme({
  name: 'league',
  extends: neutralTheme,
  typography: {
    body: {
      family: 'Outfit',
      fallbacks: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
  },
});
