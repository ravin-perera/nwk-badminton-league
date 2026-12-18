import {JoinPage} from './join-page';
import {joinView} from '@/lib/views';

export const metadata = {title: 'Join next season · NW Kent League'};

export default function Page() {
  return <JoinPage {...joinView()} />;
}
