import {LeagueTables} from './league-tables';
import {leagues, divisions, standings, results, totalFixtures, SEASON} from '@/lib/league';

export default function Home() {
  // Worked out at build time, then handed to the interactive part of the page.
  const data = leagues.map((l) => ({
    league: l,
    divisions: l.divisions.map((id) => ({division: divisions.find((d) => d.id === id)!, rows: standings(id)})),
  }));
  return <LeagueTables data={data} season={SEASON} played={results.length} total={totalFixtures} />;
}
