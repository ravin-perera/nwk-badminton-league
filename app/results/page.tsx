import {ResultsList} from './results-list';
import {results, getTeam, leagueOfTeam, getDivision, leagues} from '@/lib/league';

export const metadata = {title: 'Results · NW Kent League'};

export default function ResultsPage() {
  const rows = results.map((r) => {
    const home = getTeam(r.homeTeamId);
    return {
      id: r.id,
      date: r.date,
      leagueId: leagueOfTeam(home).id,
      label: `${leagueOfTeam(home).name} · ${getDivision(home.divisionId).name}`,
      home: home.name,
      homeSlug: home.clubSlug,
      away: getTeam(r.awayTeamId).name,
      awaySlug: getTeam(r.awayTeamId).clubSlug,
      homeRubbers: r.homeRubbers,
      awayRubbers: r.awayRubbers,
      comment: r.comment,
    };
  });
  return <ResultsList rows={rows} leagues={leagues.map((l) => ({value: l.id, label: l.name}))} />;
}
