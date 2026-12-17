'use client';

import NextLink from 'next/link';
import {usePathname} from 'next/navigation';
import {ShellFrame} from '@/components/shell-frame';

export function SiteShell({children}: {children: React.ReactNode}) {
  return (
    <ShellFrame path={usePathname() ?? '/'} link={NextLink}>
      {children}
    </ShellFrame>
  );
}
