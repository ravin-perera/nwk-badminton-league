import {JoinForm} from './join-form';
import {joinView} from '@/lib/views';

export const metadata = {title: 'Join next season · NW Kent League'};

export default function JoinPage() {
  return <JoinForm {...joinView()} />;
}
