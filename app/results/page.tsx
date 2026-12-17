import {ResultsList} from './results-list';
import {resultsView} from '@/lib/views';

export const metadata = {title: 'Results · NW Kent League'};

export default function ResultsPage() {
  return <ResultsList {...resultsView()} />;
}
