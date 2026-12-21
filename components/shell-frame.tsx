'use client';

// The frame around every page: theme, top navigation and a centred content column.
// It knows nothing about Next.js, so the same frame also powers the one-file preview.
import type {ComponentType} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {AppShell} from '@astryxdesign/core/AppShell';
import {TopNav, TopNavHeading, TopNavItem} from '@astryxdesign/core/TopNav';
import {LinkProvider, type LinkComponentType} from '@astryxdesign/core/Link';
import {Center} from '@astryxdesign/core/Center';
import {Section} from '@astryxdesign/core/Section';
import {Button} from '@astryxdesign/core/Button';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import {themes, defaultThemeSlug} from '../astryx-themes';

export const NAV = [
  {href: '/', label: 'Tables'},
  {href: '/results/', label: 'Results'},
  {href: '/clubs/', label: 'Clubs'},
  {href: '/join/', label: 'Join next season'},
];

export const isActive = (path: string, href: string) =>
  href === '/' ? path === '/' : path.startsWith(href.replace(/\/$/, ''));

type Props = {path: string; link: LinkComponentType | ComponentType<any>; children: React.ReactNode};

export function ShellFrame({path, link, children}: Props) {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="system">
      <LinkProvider component={link as LinkComponentType}>
        <AppShell
          height="auto"
          variant="section"
          contentPadding={0}
          topNav={
            <TopNav
              heading={<TopNavHeading heading="NW Kent League" subheading="Badminton · 2026-27" />}
              startContent={NAV.map((n) => (
                <TopNavItem key={n.href} href={n.href} label={n.label} isSelected={isActive(path, n.href)} />
              ))}
              endContent={<Button label="Club sign in" size="sm" variant="primary" href="/sign-in/" />}
            />
          }>
          <Center axis="horizontal">
            <Section padding={5} variant="transparent" maxWidth={1120} width="100%">
              {children}
            </Section>
          </Center>
        </AppShell>
      </LinkProvider>
    </Theme>
  );
}
