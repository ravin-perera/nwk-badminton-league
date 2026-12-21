import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// "Court Green": the green of a badminton court mat, with thick painted court lines.
// Each value is [light mode, dark mode].
const COURT_GREEN = '#1B7A47'; // true mat green, white text on top (5.4:1)
const FLOODLIT_GREEN = '#3FD07F'; // same green lifted for dark mode, black text on top (9.4:1)

export const leagueTheme = defineTheme({
  name: 'league',
  extends: neutralTheme,
  typography: {
    body: {
      family: 'Outfit',
      fallbacks: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
  },
  color: {accent: [COURT_GREEN, FLOODLIT_GREEN]},
  tokens: {
    '--color-accent': [COURT_GREEN, FLOODLIT_GREEN],
    '--color-on-accent': ['#FFFFFF', '#0B1A11'],
    '--color-text-accent': [COURT_GREEN, FLOODLIT_GREEN],
    '--color-icon-accent': [COURT_GREEN, FLOODLIT_GREEN],
    // Court lines: 2px. Dark mode uses a dark grey so borders frame content without shouting.
    '--border-width': '2px',
    '--color-border': [COURT_GREEN, '#3A3E3B'],
    '--color-border-emphasized': [COURT_GREEN, '#4A4F4B'],
    // Grounds and cards.
    '--color-background-body': ['#F6F7F3', '#111312'],
    '--color-background-surface': ['#FFFFFF', '#1A1D1B'],
    '--color-background-card': ['#FFFFFF', '#1A1D1B'],
    '--color-background-popover': ['#FFFFFF', '#222624'],
    '--color-text-primary': ['#111312', '#F2F4F1'],
    '--color-text-secondary': ['#3E4540', '#C3C8C4'],
  },
});
