# North West Kent Badminton League website

A new home for the league: clubs, rosters, fixtures, league tables, and (next) a digital scorecard that both clubs confirm.

## How it's put together (plain English)

| Part | What it is | Think of it as |
| --- | --- | --- |
| `app/` | The pages: tables, results, clubs, join next season | The rooms of the house |
| `lib/league.ts` | Reads the league data and works out the tables | The brain that does the maths |
| `lib/views.ts` | Shapes the data for each page | The waiter carrying each dish to the right table |
| `components/shell-frame.tsx` | The top bar and page frame shared by every page | The walls and front door |
| `data/league-2026-27.json` | Clubs, teams, divisions and results copied from the old site | A filing cabinet (moves to Firebase next) |
| [Astryx](https://github.com/meta/astryx) | The design system: buttons, tables, cards, theme | The furniture and paint |
| Next.js | The framework that turns the pages into a website | The building crew |

The league table is never typed in by hand. It is worked out from results: most wins first, then most rubbers won.

## Run it on your computer

```bash
npm install
npm run dev        # then open http://localhost:3000
npm run build      # makes the finished site in the out/ folder
```

## Make the one-file preview

The preview link is a single HTML file with every page inside it (the part after `#` picks the page):

```bash
npx astryx experimental export preview/preview.tsx --out preview/site.html
```

## Roadmap

1. ~~Map the league into a data model~~
2. Public website (this) — next: connect Firebase for club logins and live data
3. Digital scorecard: pick pairs, enter set scores, both clubs confirm, card locks
4. Pilot with one real fixture
