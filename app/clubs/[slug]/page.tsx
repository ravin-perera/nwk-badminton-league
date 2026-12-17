import {notFound} from 'next/navigation';
import {ClubDetail} from './club-detail';
import {clubs, getClub, getTeam, getDivision, leagueOfTeam, standings, resultsForTeam} from '@/lib/league';

export function generateStaticParams() {
  return clubs.map((c) => ({slug: c.slug}));
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}) {
  const club = getClub((await params).slug);
  return {title: `${club?.name ?? 'Club'} · NW Kent League`};
}

export default async function ClubPage({params}: {params: Promise<{slug: string}>}) {
  const club = getClub((await params).slug);
  if (!club) notFound();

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
  const results = club.teamIds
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

  return <ClubDetail name={club.name} teams={teams} results={results} />;
}
