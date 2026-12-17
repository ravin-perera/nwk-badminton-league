'use client';

// The frame around every page: theme, top navigation and a centred content column.
import NextLink from 'next/link';
import {usePathname} from 'next/navigation';
import {Theme} from '@astryxdesign/core/theme';
import {AppShell} from '@astryxdesign/core/AppShell';
import {TopNav, TopNavHeading, TopNavItem} from '@astryxdesign/core/TopNav';
import {LinkProvider} from '@astryxdesign/core/Link';
import {Section} from '@astryxdesign/core/Section';
import {Button} from '@astryxdesign/core/Button';
import {themes} from '../astryx-themes';

const NAV = [
  {href: '/', label: 'Tables'},
  {href: '/results/', label: 'Results'},
  {href: '/clubs/', label: 'Clubs'},
  {href: '/join/', label: 'Join next season'},
];

export function SiteShell({children}: {children: React.ReactNode}) {
  const path = usePathname() ?? '/';
  const isActive = (href: string) => (href === '/' ? path === '/' : path.startsWith(href.replace(/\/$/, '')));
  return (
    <Theme theme={themes.matcha}>
      <LinkProvider component={NextLink}>
        <AppShell
          height="auto"
          variant="section"
          contentPadding={0}
          topNav={
            <TopNav
              heading={<TopNavHeading heading="NW Kent League" subheading="Badminton · 2026-27" />}
              startContent={NAV.map((n) => (
                <TopNavItem key={n.href} href={n.href} label={n.label} isSelected={isActive(n.href)} />
              ))}
              endContent={<Button label="Club sign in" size="sm" variant="primary" href="/sign-in/" />}
            />
          }>
          <div style={{maxWidth: 1120, marginInline: 'auto', width: '100%'}}>
            <Section padding={5} variant="transparent">
              {children}
            </Section>
          </div>
        </AppShell>
      </LinkProvider>
    </Theme>
  );
}
