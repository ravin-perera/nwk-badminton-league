import {notFound} from 'next/navigation';
import {ClubDetail} from './club-detail';
import {clubs, getClub} from '@/lib/league';
import {clubView} from '@/lib/views';

export function generateStaticParams() {
  return clubs.map((c) => ({slug: c.slug}));
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}) {
  const club = getClub((await params).slug);
  return {title: `${club?.name ?? 'Club'} · NW Kent League`};
}

export default async function ClubPage({params}: {params: Promise<{slug: string}>}) {
  const view = clubView((await params).slug);
  if (!view) notFound();
  return <ClubDetail {...view} />;
}
