'use client';

// One-file preview of the whole site. Every page is here, and the address after #
// picks which one shows, because a single shared file can't have real page addresses.
// Build it with: npx astryx experimental export preview/preview.tsx --out preview/site.html
import {forwardRef, useEffect, useState} from 'react';
import {ShellFrame} from '../components/shell-frame';
import {LeagueTables} from '../app/league-tables';
import {ClubsList} from '../app/clubs/clubs-list';
import {ClubDetail} from '../app/clubs/[slug]/club-detail';
import {ResultsList} from '../app/results/results-list';
import {JoinForm} from '../app/join/join-form';
import {SignInView} from '../app/sign-in/sign-in-view';
import {clubs} from '../lib/league';
import {tablesView, clubsView, clubView, resultsView, joinView} from '../lib/views';

// Worked out once, when the preview file is made.
const TABLES = tablesView();
const CLUBS = clubsView();
const CLUB = Object.fromEntries(clubs.map((c) => [c.slug, clubView(c.slug)!]));
const RESULTS = resultsView();
const JOIN = joinView();

// "/clubs/trinity/" <-> "#clubs-trinity"
const toHash = (href: string) => '#' + (href.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'tables');
const toPath = (hash: string) => {
  const h = hash.replace(/^#/, '');
  if (!h || h === 'tables') return '/';
  if (h.startsWith('clubs-')) return `/clubs/${h.slice(6)}/`;
  return `/${h}/`;
};

const HashLink = forwardRef<HTMLAnchorElement, {href: string} & React.AnchorHTMLAttributes<HTMLAnchorElement>>(
  function HashLink({href, ...rest}, ref) {
    return <a ref={ref} href={toHash(href)} {...rest} />;
  },
);

export default function Preview() {
  const [path, setPath] = useState('/');
  useEffect(() => {
    const sync = () => {
      setPath(toPath(location.hash));
      scrollTo(0, 0);
    };
    sync();
    addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  }, []);

  let page: React.ReactNode;
  if (path === '/') page = <LeagueTables {...TABLES} />;
  else if (path === '/clubs/') page = <ClubsList clubs={CLUBS} />;
  else if (path.startsWith('/clubs/') && CLUB[path.split('/')[2]]) page = <ClubDetail {...CLUB[path.split('/')[2]]} />;
  else if (path === '/results/') page = <ResultsList {...RESULTS} />;
  else if (path === '/join/') page = <JoinForm {...JOIN} isPreview save={async () => {}} />;
  else page = <SignInView />;

  return (
    <ShellFrame path={path} link={HashLink}>
      {page}
    </ShellFrame>
  );
}
