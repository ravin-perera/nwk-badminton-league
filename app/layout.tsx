import type {Metadata, Viewport} from 'next';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './court-lines.css';
import {SiteShell} from './site-shell';

export const metadata: Metadata = {
  title: 'North West Kent Badminton League',
  description: 'League tables, clubs and results for the North West Kent Badminton League.',
};

export const viewport: Viewport = {width: 'device-width', initialScale: 1};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en-GB">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
