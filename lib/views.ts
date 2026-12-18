// Shapes the league data for each page. Shared by the real site and the one-file preview.
import {
  leagues, divisions, standings, results, totalFixtures, SEASON, clubs, getClub, getTeam, getDivision,
  leagueOfTeam, resultsForTeam, upcomingFixtures,
} from './league';

export const tablesView = () => ({
  season: SEASON,
  played: results.length,
  total: totalFixtures,
  data: leagues.map((l) => ({
    league: l,
    divisions: l.divisions.map((id) => ({division: divisions.find((d) => d.id === id)!, rows: standings(id)})),
  })),
});

export const clubsView = () =>
  clubs.map((c) => ({
    slug: c.slug,
    name: c.name,
    teamCount: c.teamIds.length,
    leagues: [...new Set(c.teamIds.map((id) => leagueOfTeam(getTeam(id)).name))],
  }));

export function clubView(slug: string) {
  const club = getClub(slug);
  if (!club) return null;
  const teams = club.teamIds.map((id) => {
    const team = getTeam(id);
    const division = getDivision(team.divisionId);
    const row = standings(division.id).find((r) => r.teamId === id)!;
    return {
      id,
      name: team.name,
      league: leagueOfTeam(team).name,
      division: division.name,
      divisionSize: division.teamIds.length,
      position: row.position,
      played: row.played,
      won: row.won,
    };
  });
  const seen = new Set<string>();
  const clubResults = club.teamIds
    .flatMap((id) => resultsForTeam(id))
    .filter((r) => (seen.has(r.id) ? false : (seen.add(r.id), true)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((r) => {
      const home = getTeam(r.homeTeamId);
      const away = getTeam(r.awayTeamId);
      const isHome = home.clubSlug === club.slug;
      const ours = isHome ? r.homeRubbers : r.awayRubbers;
      const theirs = isHome ? r.awayRubbers : r.homeRubbers;
      return {
        id: r.id,
        date: r.date,
        league: leagueOfTeam(home).name,
        home: home.name,
        away: away.name,
        homeRubbers: r.homeRubbers,
        awayRubbers: r.awayRubbers,
        outcome: (ours > theirs ? 'won' : ours < theirs ? 'lost' : 'drawn') as 'won' | 'lost' | 'drawn',
        comment: r.comment,
      };
    });
  return {name: club.name, teams, results: clubResults};
}

export const resultsView = () => ({
  rows: results.map((r) => {
    const home = getTeam(r.homeTeamId);
    const away = getTeam(r.awayTeamId);
    return {
      id: r.id,
      date: r.date,
      leagueId: leagueOfTeam(home).id,
      label: `${leagueOfTeam(home).name} · ${getDivision(home.divisionId).name}`,
      leagueName: leagueOfTeam(home).name,
      divisionName: getDivision(home.divisionId).name,
      totalRubbers: leagueOfTeam(home).rubbers,
      home: home.name,
      away: away.name,
      homeRubbers: r.homeRubbers,
      awayRubbers: r.awayRubbers,
      comment: r.comment,
    };
  }),
  leagues: leagues.map((l) => ({value: l.id, label: l.name})),
  upcoming: upcomingView(),
});

export const upcomingView = () =>
  upcomingFixtures.map((f) => {
    const home = getTeam(f.homeTeamId);
    const away = getTeam(f.awayTeamId);
    return {
      id: f.id,
      date: f.date,
      time: f.time,
      leagueName: leagueOfTeam(home).name,
      divisionName: getDivision(home.divisionId).name,
      home: home.name,
      homeClub: home.club,
      away: away.name,
      awayClub: away.club,
    };
  });

export const joinView = () => ({leagues: leagues.map((l) => ({id: l.id, name: l.name, format: l.format}))});
