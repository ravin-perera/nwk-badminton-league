import {LeagueTables} from './league-tables';
import {tablesView} from '@/lib/views';

export default function Home() {
  return <LeagueTables {...tablesView()} />;
}
