'use client';

import {useMemo, useState} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {StackItem} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Badge} from '@astryxdesign/core/Badge';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {Icon} from '@astryxdesign/core/Icon';
import {Calendar, type ISODateString} from '@astryxdesign/core/Calendar';
import {BottomSheet} from '@astryxdesign/core/BottomSheet';
import {Selector} from '@astryxdesign/core/Selector';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {formatDate} from '@/lib/league';

type Row = {
  id: string;
  date: string;
  leagueId: string;
  leagueName: string;
  divisionName: string;
  totalRubbers: number;
  home: string;
  away: string;
  homeRubbers: number;
  awayRubbers: number;
  comment: string;
};

type BadgeColour = 'pink' | 'blue' | 'purple' | 'teal';

const TYPES = ['Mens', 'Ladies', 'Mixed', 'Composite'] as const;
const leagueType = (name: string) => name.split(' ')[0];
/** Division 1, 2, 3 first, then Fours 1, 2. */
const divisionOrder = (a: string, b: string) =>
  (a.startsWith('Fours') ? 1 : 0) - (b.startsWith('Fours') ? 1 : 0) || a.localeCompare(b);

/** One small colour per league type, so cards can be scanned at a glance. */
const leagueColour = (name: string): BadgeColour =>
  name.startsWith('Ladies') ? 'pink' : name.startsWith('Mens') ? 'blue' : name.startsWith('Mixed') ? 'purple' : 'teal';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dayHeading = (iso: string) => `${DAYS[new Date(`${iso}T12:00:00`).getDay()]} ${formatDate(iso)}`;
const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function resultLine(r: Row) {
  if (r.homeRubbers === r.awayRubbers) return `Drawn ${r.homeRubbers}–${r.awayRubbers} on rubbers`;
  const homeWon = r.homeRubbers > r.awayRubbers;
  const [winner, loser, w, l] = homeWon
    ? [r.home, r.away, r.homeRubbers, r.awayRubbers]
    : [r.away, r.home, r.awayRubbers, r.homeRubbers];
  return `${winner} beat ${loser} by ${w} rubbers to ${l}`;
}

function TeamLine({name, score, isWinner, side}: {name: string; score: number; isWinner: boolean; side: string}) {
  return (
    <HStack gap={3} hAlign="between" vAlign="center">
      <VStack gap={0}>
        <Text type="large" weight={isWinner ? 'bold' : 'medium'} color={isWinner ? 'primary' : 'secondary'}>
          {name}
        </Text>
        <Text type="supporting">{side}</Text>
      </VStack>
      <Text type="display-3" hasTabularNumbers color={isWinner ? 'primary' : 'secondary'}>
        {score}
      </Text>
    </HStack>
  );
}

function MatchCard({r, isWide}: {r: Row; isWide: boolean}) {
  const meta = !isWide ? (
    <HStack gap={2} vAlign="center" wrap="wrap">
      <Badge label={r.leagueName} variant={leagueColour(r.leagueName)} />
      {r.comment ? <Badge label={r.comment} variant="warning" /> : null}
      <Text type="supporting">{`${r.divisionName} · best of ${r.totalRubbers}`}</Text>
    </HStack>
  ) : (
    <VStack gap={1}>
      <HStack gap={2} vAlign="center" wrap="wrap">
        <Badge label={r.leagueName} variant={leagueColour(r.leagueName)} />
        {r.comment ? <Badge label={r.comment} variant="warning" /> : null}
      </HStack>
      <Text type="label">{r.divisionName}</Text>
      <Text type="supporting">{`Best of ${r.totalRubbers} rubbers`}</Text>
    </VStack>
  );
  const teams = (
    <VStack gap={2}>
      <TeamLine name={r.home} score={r.homeRubbers} isWinner={r.homeRubbers > r.awayRubbers} side="Home" />
      <Divider />
      <TeamLine name={r.away} score={r.awayRubbers} isWinner={r.awayRubbers > r.homeRubbers} side="Away" />
      <Text type="supporting">{resultLine(r)}</Text>
    </VStack>
  );

  return (
    <Card padding={isWide ? 5 : 4}>
      {isWide ? (
        <HStack gap={5} vAlign="center">
          <StackItem>
            <VStack gap={0} width={190}>
              {meta}
            </VStack>
          </StackItem>
          <Divider orientation="vertical" />
          <StackItem size="fill">{teams}</StackItem>
        </HStack>
      ) : (
        <VStack gap={4}>
          {meta}
          {teams}
        </VStack>
      )}
    </Card>
  );
}

export function ResultsList({rows}: {rows: Row[]; leagues?: {value: string; label: string}[]}) {
  const isWide = useMediaQuery('(min-width: 900px)');
  const [type, setType] = useState('all');
  const [division, setDivision] = useState('all');
  const [day, setDay] = useState<ISODateString | null>(null);
  const [isSheetOpen, setSheetOpen] = useState(false);

  const byType = type === 'all' ? rows : rows.filter((r) => leagueType(r.leagueName) === type);
  const divisionOptions = [...new Set(byType.map((r) => r.divisionName))].sort(divisionOrder);
  const byLeague = division === 'all' ? byType : byType.filter((r) => r.divisionName === division);
  const matchDays = useMemo(() => new Set(byLeague.map((r) => r.date)), [byLeague]);
  const shown = day ? byLeague.filter((r) => r.date === day) : byLeague;

  const days = [...shown.reduce((acc, r) => acc.set(r.date, [...(acc.get(r.date) ?? []), r]), new Map<string, Row[]>())]
    .sort(([a], [b]) => b.localeCompare(a));
  const latest = [...matchDays].sort().at(-1) as ISODateString | undefined;

  const filters = (
    <HStack gap={3} vAlign="end" wrap="wrap">
      <StackItem size={isWide ? 'static' : 'fill'}>
        <Selector
          width={isWide ? 240 : '100%'}
          label="Type"
          value={type}
          onChange={(v) => {
            const next = v ?? 'all';
            setType(next);
            setDay(null);
            if (division !== 'all' && !rows.some((r) => r.divisionName === division && (next === 'all' || leagueType(r.leagueName) === next))) {
              setDivision('all');
            }
          }}
          options={[{value: 'all', label: 'All types'}, ...TYPES.map((t) => ({value: t, label: t}))]}
        />
      </StackItem>
      <StackItem size={isWide ? 'static' : 'fill'}>
        <Selector
          width={isWide ? 240 : '100%'}
          label="Division"
          value={division}
          onChange={(v) => {
            setDivision(v ?? 'all');
            setDay(null);
          }}
          options={[{value: 'all', label: 'All divisions'}, ...divisionOptions.map((d) => ({value: d, label: d}))]}
        />
      </StackItem>
      {isWide ? null : (
        <Button label={day ? formatDate(day) : 'Dates'} icon={<Icon icon="calendar" />} onClick={() => setSheetOpen(true)} />
      )}
    </HStack>
  );

  const calendar = (
    <VStack gap={3}>
      <Calendar
        value={day}
        focusDate={day ?? latest}
        onChange={(v: ISODateString) => {
          setDay(v === day ? null : v);
          setSheetOpen(false);
        }}
        weekStartsOn="mon"
        hasVariableRowCount
        dateConstraints={[(d: Date) => matchDays.has(toIso(d))]}
      />
      <Text type="supporting">Only days with results can be picked.</Text>
    </VStack>
  );

  const filterSummary = day ? (
    <HStack gap={2} vAlign="center" wrap="wrap">
      <Text type="label">{`Showing ${formatDate(day)}`}</Text>
      <Button label="Show all dates" variant="ghost" size="sm" onClick={() => setDay(null)} />
    </HStack>
  ) : null;

  const list = (
    <VStack gap={6}>
      {days.length === 0 ? (
        <EmptyState title="No results yet" description="Try another type, division or date." />
      ) : (
        days.map(([date, list]) => (
          <VStack gap={3} key={date}>
            <HStack gap={2} hAlign="between" vAlign="end">
              <Heading level={2}>{dayHeading(date)}</Heading>
              <Text type="supporting">{list.length === 1 ? '1 match' : `${list.length} matches`}</Text>
            </HStack>
            {list.map((r) => (
              <MatchCard key={r.id} r={r} isWide={isWide} />
            ))}
          </VStack>
        ))
      )}
    </VStack>
  );

  return (
    <VStack gap={6}>
      <VStack gap={2}>
        <Heading level={1}>Results</Heading>
        <Text color="secondary">Newest first. Scores are rubbers won.</Text>
      </VStack>
      {filters}

      {isWide ? (
        <HStack gap={6} vAlign="start">
          <StackItem size="fill">
            <VStack gap={4}>
              {filterSummary}
              {list}
            </VStack>
          </StackItem>
          <Card padding={4}>
            <VStack gap={4} width={300}>
              <Heading level={3}>Pick a date</Heading>
              {calendar}
            </VStack>
          </Card>
        </HStack>
      ) : (
        <VStack gap={4}>
          {filterSummary}
          {list}
          <BottomSheet label="Pick a date" isOpen={isSheetOpen} onOpenChange={setSheetOpen} height="hug">
            <VStack gap={4}>
              <Heading level={2}>Pick a date</Heading>
              {calendar}
              {day ? (
                <Button
                  label="Show all dates"
                  onClick={() => {
                    setDay(null);
                    setSheetOpen(false);
                  }}
                />
              ) : null}
            </VStack>
          </BottomSheet>
        </VStack>
      )}
    </VStack>
  );
}
