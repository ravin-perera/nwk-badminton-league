import {JoinForm} from './join-form';
import {leagues} from '@/lib/league';

export const metadata = {title: 'Join next season · NW Kent League'};

export default function JoinPage() {
  return <JoinForm leagues={leagues.map((l) => ({id: l.id, name: l.name, format: l.format}))} />;
}
