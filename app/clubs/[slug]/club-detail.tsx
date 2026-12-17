'use client';

import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Badge} from '@astryxdesign/core/Badge';
import {Link} from '@astryxdesign/core/Link';
import {Table} from '@astryxdesign/core/Table';
import {List, ListItem} from '@astryxdesign/core/List';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Button} from '@astryxdesign/core/Button';
import {formatDate} from '@/lib/league';

type TeamRow = {
  id: string;
  name: string;
  league: string;
  division: string;
  divisionSize: number;
  position: number;
  played: number;
  won: number;
};
type ResultRow = {
  id: string;
  date: string;
  league: string;
  home: string;
  away: string;
  homeRubbers: number;
  awayRubbers: number;
  outcome: 'won' | 'lost' | 'drawn';
  comment: string;
};

const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]}`;

const teamColumns = [
  {key: 'name', header: 'Team', renderCell: (t: TeamRow) => <Text type="inherit" weight="medium">{t.name}</Text>},
  {key: 'league', header: 'League', renderCell: (t: TeamRow) => `${t.league} · ${t.division}`},
  {
    key: 'position',
    header: 'Position',
    align: 'end' as const,
    renderCell: (t: TeamRow) => (
      <Text type="inherit" hasTabularNumbers>{t.played ? `${ordinal(t.position)} of ${t.divisionSize}` : 'Not started'}</Text>
    ),
  },
  {
    key: 'won',
    header: 'Won',
    align: 'end' as const,
    renderCell: (t: TeamRow) => <Text type="inherit" hasTabularNumbers>{t.played ? `${t.won} of ${t.played}` : '–'}</Text>,
  },
];

const OUTCOME = {
  won: {label: 'Won', variant: 'success'},
  lost: {label: 'Lost', variant: 'neutral'},
  drawn: {label: 'Drawn', variant: 'info'},
} as const;

export function ClubDetail({name, teams, results}: {name: string; teams: TeamRow[]; results: ResultRow[]}) {
  return (
    <VStack gap={6}>
      <VStack gap={2}>
        <Link href="/clubs/" type="supporting">← All clubs</Link>
        <Heading level={1}>{name}</Heading>
        <HStack gap={2} wrap="wrap">
          <Badge label={`${teams.length} ${teams.length === 1 ? 'team' : 'teams'}`} variant="neutral" />
          <Badge label="Badminton England number: to be added" variant="warning" />
        </HStack>
      </VStack>

      <Card padding={4}>
        <VStack gap={3}>
          <Heading level={2}>Teams</Heading>
          <Table data={teams} columns={teamColumns} idKey="id" density="compact" />
        </VStack>
      </Card>

      <Card padding={4}>
        <VStack gap={3}>
          <Heading level={2}>Players</Heading>
          <EmptyState
            isCompact
            title="No players registered yet"
            description="Once the club signs in, it adds each player with their Badminton England number. The league admin checks each number before the player can be picked."
            actions={<Button label="Club sign in" href="/sign-in/" size="sm" />}
          />
        </VStack>
      </Card>

      <Card padding={4}>
        <VStack gap={3}>
          <Heading level={2}>Results</Heading>
          {results.length === 0 ? (
            <EmptyState isCompact title="No results yet" description="Results appear here once both clubs confirm a scorecard." />
          ) : (
            <List hasDividers>
              {results.map((r) => (
                <ListItem
                  key={r.id}
                  label={
                    <Text type="body" hasTabularNumbers>
                      {`${r.home} ${r.homeRubbers}–${r.awayRubbers} ${r.away}`}
                    </Text>
                  }
                  description={
                    <Text type="supporting" color="secondary">
                      {`${formatDate(r.date)} · ${r.league}${r.comment ? ` · ${r.comment}` : ''}`}
                    </Text>
                  }
                  endContent={<Badge label={OUTCOME[r.outcome].label} variant={OUTCOME[r.outcome].variant} />}
                />
              ))}
            </List>
          )}
        </VStack>
      </Card>
    </VStack>
  );
}
