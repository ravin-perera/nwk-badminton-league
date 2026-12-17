import {ClubsList} from './clubs-list';
import {clubs, getTeam, leagueOfTeam} from '@/lib/league';

export const metadata = {title: 'Clubs · NW Kent League'};

export default function ClubsPage() {
  const data = clubs.map((c) => ({
    slug: c.slug,
    name: c.name,
    teamCount: c.teamIds.length,
    leagues: [...new Set(c.teamIds.map((id) => leagueOfTeam(getTeam(id)).name))],
  }));
  return <ClubsList clubs={data} />;
}
