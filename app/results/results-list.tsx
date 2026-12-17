'use client';

import {useState} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Badge} from '@astryxdesign/core/Badge';
import {Selector} from '@astryxdesign/core/Selector';
import {List, ListItem} from '@astryxdesign/core/List';
import {formatDate} from '@/lib/league';

type Row = {
  id: string;
  date: string;
  leagueId: string;
  label: string;
  home: string;
  homeSlug: string;
  away: string;
  awaySlug: string;
  homeRubbers: number;
  awayRubbers: number;
  comment: string;
};

export function ResultsList({rows, leagues}: {rows: Row[]; leagues: {value: string; label: string}[]}) {
  const [league, setLeague] = useState('all');
  const shown = league === 'all' ? rows : rows.filter((r) => r.leagueId === league);
  const months = shown.reduce((acc, r) => {
    const key = r.date.slice(0, 7);
    acc.set(key, [...(acc.get(key) ?? []), r]);
    return acc;
  }, new Map<string, Row[]>());
  const monthName = (key: string) => {
    const [y, m] = key.split('-');
    return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(m) - 1]} ${y}`;
  };

  return (
    <VStack gap={6}>
      <HStack gap={4} hAlign="between" vAlign="end" wrap="wrap">
        <VStack gap={2}>
          <Heading level={1}>Results</Heading>
          <Text color="secondary">Newest first. Scores are rubbers won.</Text>
        </VStack>
        <Selector
          label="League"
          value={league}
          onChange={(v) => setLeague(v ?? 'all')}
          options={[{value: 'all', label: 'All leagues'}, ...leagues]}
        />
      </HStack>

      {[...months.entries()].map(([key, list]) => (
        <Card key={key} padding={4}>
          <VStack gap={2}>
            <Heading level={2}>{monthName(key)}</Heading>
            <List hasDividers>
              {list.map((r) => (
                <ListItem
                  key={r.id}
                  label={
                    <Text type="body" hasTabularNumbers>
                      {`${r.home} ${r.homeRubbers}–${r.awayRubbers} ${r.away}`}
                    </Text>
                  }
                  description={
                    <Text type="supporting" color="secondary">{`${formatDate(r.date)} · ${r.label}`}</Text>
                  }
                  endContent={r.comment ? <Badge label={r.comment} variant="warning" /> : undefined}
                />
              ))}
            </List>
          </VStack>
        </Card>
      ))}
    </VStack>
  );
}
