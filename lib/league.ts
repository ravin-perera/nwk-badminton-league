// The league "database" for now: a JSON file copied from the old site.
// In the next step this file is swapped for Firebase, and the rest of the
// site keeps calling the same functions below.
import raw from '@/data/league-2026-27.json';

export type League = {id: string; name: string; rubbers: number; format: '6s' | '4s'; divisions: string[]};
export type Division = {id: string; leagueId: string; name: string; teamIds: string[]};
export type Team = {id: string; divisionId: string; club: string; clubSlug: string; name: string};
export type Result = {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  date: string; // ISO yyyy-mm-dd
  homeRubbers: number;
  awayRubbers: number;
  comment: string;
};
export type Club = {slug: string; name: string; teamIds: string[]};
export type StandingRow = {
  teamId: string;
  position: number;
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  rubbersFor: number;
  rubbersAgainst: number;
};

export const SEASON = raw.season;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// "14 Nov 2026" -> "2026-11-14"
const toIso = (d: string) => {
  const [day, mon, year] = d.split(' ');
  const m = String(MONTHS.indexOf(mon) + 1).padStart(2, '0');
  return `${year}-${m}-${day.padStart(2, '0')}`;
};

export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

export const leagues: League[] = raw.leagues.map((l) => ({
  id: l.id,
  name: l.name,
  rubbers: l.rubbers,
  format: l.rubbers === 9 ? '6s' : '4s',
  divisions: l.divisions,
}));

export const divisions: Division[] = raw.divisions.map((d) => ({
  id: d.id,
  leagueId: d.league,
  name: d.name,
  teamIds: d.teams,
}));

export const teams: Team[] = raw.teams.map((t) => ({
  id: t.id,
  divisionId: t.div,
  club: t.club,
  clubSlug: slugify(t.club),
  name: t.suffix ? `${t.club} ${t.suffix}` : t.club,
}));

export const results: Result[] = raw.results
  .map((r) => ({
    id: `${r.home}-${r.away}`,
    homeTeamId: r.home,
    awayTeamId: r.away,
    date: toIso(r.date),
    homeRubbers: r.homeRubbers,
    awayRubbers: r.awayRubbers,
    comment: r.comment,
  }))
  .sort((a, b) => b.date.localeCompare(a.date));

const byId = <T extends {id: string}>(list: T[]) => new Map(list.map((x) => [x.id, x]));
const teamMap = byId(teams);
const divisionMap = byId(divisions);
const leagueMap = byId(leagues);

export const getTeam = (id: string) => teamMap.get(id)!;
export const getDivision = (id: string) => divisionMap.get(id)!;
export const getLeague = (id: string) => leagueMap.get(id)!;
export const leagueOfTeam = (t: Team) => getLeague(getDivision(t.divisionId).leagueId);

export const clubs: Club[] = Array.from(
  teams.reduce((acc, t) => {
    const c = acc.get(t.clubSlug) ?? {slug: t.clubSlug, name: t.club, teamIds: []};
    c.teamIds.push(t.id);
    return acc.set(t.clubSlug, c);
  }, new Map<string, Club>()).values(),
).sort((a, b) => a.name.localeCompare(b.name));

export const getClub = (slug: string) => clubs.find((c) => c.slug === slug);

// The league table is never typed in: it is worked out from results.
// Ranking rule (same as the old site): most wins, then most rubbers won.
export function standings(divisionId: string): StandingRow[] {
  const div = getDivision(divisionId);
  const rows = new Map<string, StandingRow>(
    div.teamIds.map((id) => [
      id,
      {teamId: id, position: 0, team: getTeam(id), played: 0, won: 0, drawn: 0, lost: 0, rubbersFor: 0, rubbersAgainst: 0},
    ]),
  );
  for (const r of results) {
    const home = rows.get(r.homeTeamId);
    const away = rows.get(r.awayTeamId);
    if (!home || !away) continue;
    home.played++;
    away.played++;
    home.rubbersFor += r.homeRubbers;
    home.rubbersAgainst += r.awayRubbers;
    away.rubbersFor += r.awayRubbers;
    away.rubbersAgainst += r.homeRubbers;
    if (r.homeRubbers > r.awayRubbers) {
      home.won++;
      away.lost++;
    } else if (r.homeRubbers < r.awayRubbers) {
      away.won++;
      home.lost++;
    } else {
      home.drawn++;
      away.drawn++;
    }
  }
  return [...rows.values()]
    .sort((a, b) => b.won - a.won || b.drawn - a.drawn || b.rubbersFor - a.rubbersFor || a.team.name.localeCompare(b.team.name))
    .map((row, i) => ({...row, position: i + 1}));
}

export const resultsForTeam = (teamId: string) =>
  results.filter((r) => r.homeTeamId === teamId || r.awayTeamId === teamId);

export const fixturesPerDivision = (divisionId: string) => {
  const n = getDivision(divisionId).teamIds.length;
  return n * (n - 1); // everyone plays everyone, home and away
};

export const totalFixtures = divisions.reduce((sum, d) => sum + fixturesPerDivision(d.id), 0);

// Fixtures still to play: every team meets every other team in its division
// home and away, minus the ones that already have a result. Dates, times and
// venues are agreed by the captains, so they stay empty until a club adds them.
export type Fixture = {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  date: string | null; // ISO yyyy-mm-dd once agreed
  time: string | null; // "19:30" once agreed
};

const played = new Set(results.map((r) => `${r.homeTeamId}-${r.awayTeamId}`));

export const upcomingFixtures: Fixture[] = divisions.flatMap((d) =>
  d.teamIds.flatMap((home) =>
    d.teamIds
      .filter((away) => away !== home && !played.has(`${home}-${away}`))
      .map((away) => ({id: `${home}-${away}`, homeTeamId: home, awayTeamId: away, date: null, time: null})),
  ),
);
