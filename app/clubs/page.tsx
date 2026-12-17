import {ClubsList} from './clubs-list';
import {clubsView} from '@/lib/views';

export const metadata = {title: 'Clubs · NW Kent League'};

export default function ClubsPage() {
  return <ClubsList clubs={clubsView()} />;
}
