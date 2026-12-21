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
import {Avatar} from '@astryxdesign/core/Avatar';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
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

type Upcoming = {
  id: string;
  date: string | null;
  time: string | null;
  leagueName: string;
  divisionName: string;
  home: string;
  homeClub: string;
  away: string;
  awayClub: string;
};

const PAGE = 12;
const EVEN = {flexBasis: 0};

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
        <HStack gap={5} vAlign="start">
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

/** An upcoming fixture: league and division on top, then the two teams either side of "VS". */
function UpcomingCard({f, isWide}: {f: Upcoming; isWide: boolean}) {
  const side = (name: string, club: string, isAway: boolean) => (
    <HStack gap={isWide ? 3 : 2} vAlign="center" hAlign={isAway ? 'end' : 'start'}>
      {isAway ? null : <Avatar name={club} size={isWide ? 'lg' : 'md'} />}
      <VStack gap={0}>
        <Text type={isWide ? 'large' : 'body'} weight="semibold" justify={isAway ? 'end' : 'start'}>
          {name}
        </Text>
        <Text type="supporting" justify={isAway ? 'end' : 'start'}>
          {isAway ? 'Away' : 'Home'}
        </Text>
      </VStack>
      {isAway ? <Avatar name={club} size={isWide ? 'lg' : 'md'} /> : null}
    </HStack>
  );
  return (
    <Card padding={4}>
      <VStack gap={4}>
        <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
          <HStack gap={2} vAlign="center">
            <Badge label={f.leagueName} variant={leagueColour(f.leagueName)} />
            <Text type="supporting">{f.divisionName}</Text>
          </HStack>
          {f.time ? <Text type="label">{f.time}</Text> : null}
        </HStack>
        <HStack gap={3} vAlign="center">
          {/* Equal halves (flex-basis 0) keep "VS" in the exact centre whatever the team names. */}
          <StackItem size="fill" style={EVEN}>
            {side(f.home, f.homeClub, false)}
          </StackItem>
          <Text type="label" color="secondary">
            VS
          </Text>
          <StackItem size="fill" style={EVEN}>
            {side(f.away, f.awayClub, true)}
          </StackItem>
        </HStack>
      </VStack>
    </Card>
  );
}

export function ResultsList({rows, upcoming}: {rows: Row[]; upcoming: Upcoming[]; leagues?: {value: string; label: string}[]}) {
  const isWide = useMediaQuery('(min-width: 900px)');
  const [type, setType] = useState('all');
  const [division, setDivision] = useState('all');
  const [day, setDay] = useState<ISODateString | null>(null);
  const [isSheetOpen, setSheetOpen] = useState(false);
  const [mode, setMode] = useState<'results' | 'upcoming'>('results');
  const [limit, setLimit] = useState(PAGE);
  const isUpcoming = mode === 'upcoming';

  // The same Type and Division filters work for results and for fixtures still to play.
  const matches = (x: {leagueName: string; divisionName: string}) =>
    (type === 'all' || leagueType(x.leagueName) === type) && (division === 'all' || x.divisionName === division);
  const source: {leagueName: string; divisionName: string}[] = isUpcoming ? upcoming : rows;
  const divisionOptions = [
    ...new Set(source.filter((x) => type === 'all' || leagueType(x.leagueName) === type).map((x) => x.divisionName)),
  ].sort(divisionOrder);
  const byLeague = rows.filter(matches);
  const upcomingShown = upcoming.filter(matches).filter((f) => !day || f.date === day);
  const matchDays = useMemo(
    () => new Set(isUpcoming ? upcoming.filter(matches).flatMap((f) => (f.date ? [f.date] : [])) : byLeague.map((r) => r.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isUpcoming, type, division, rows, upcoming],
  );
  const hasDates = matchDays.size > 0;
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
            setLimit(PAGE);
            if (division !== 'all' && !source.some((r) => r.divisionName === division && (next === 'all' || leagueType(r.leagueName) === next))) {
              setDivision('all');
            }
          }}
          options={[{value: 'all', label: 'All'}, ...TYPES.map((t) => ({value: t, label: t}))]}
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
            setLimit(PAGE);
          }}
          options={[{value: 'all', label: 'All'}, ...divisionOptions.map((d) => ({value: d, label: d}))]}
        />
      </StackItem>
      {isWide || !hasDates ? null : (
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
      <Text type="supporting">{isUpcoming ? 'Only days with fixtures can be picked.' : 'Only days with results can be picked.'}</Text>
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

  const upcomingGroups = [
    ...upcomingShown
      .slice(0, limit)
      .reduce((acc, f) => acc.set(f.date ?? '', [...(acc.get(f.date ?? '') ?? []), f]), new Map<string, Upcoming[]>()),
  ].sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)));

  const upcomingList = (
    <VStack gap={6}>
      {upcomingShown.length === 0 ? (
        <EmptyState title="Nothing left to play" description="Every fixture for this choice has a result." />
      ) : (
        upcomingGroups.map(([date, list]) => (
          <VStack gap={3} key={date || 'tbc'}>
            <HStack gap={2} hAlign="between" vAlign="end">
              <Heading level={2}>{date ? dayHeading(date) : 'Date to be agreed'}</Heading>
              <Text type="supporting">
                {date ? (list.length === 1 ? '1 match' : `${list.length} matches`) : `${upcomingShown.filter((f) => !f.date).length} matches`}
              </Text>
            </HStack>
            <VStack gap={3}>
              {list.map((f) => (
                <UpcomingCard key={f.id} f={f} isWide={isWide} />
              ))}
            </VStack>
          </VStack>
        ))
      )}
      {upcomingShown.length > limit ? (
        <Button label={`Show more (${upcomingShown.length - limit} left)`} onClick={() => setLimit(limit + PAGE * 2)} />
      ) : null}
    </VStack>
  );

  // Desktop side column: its title sits on the same line as the first day heading,
  // so the card below lines up with the first match card.
  const sidePanel = (
    <VStack gap={3} width={320}>
      <HStack gap={2} vAlign="end">
        <Heading level={2}>{hasDates ? 'Pick a date' : 'Dates'}</Heading>
      </HStack>
      <Card padding={4}>
        {hasDates ? (
          <VStack gap={3}>
            {calendar}
            {day ? <Button label="Show all dates" variant="secondary" onClick={() => setDay(null)} /> : null}
          </VStack>
        ) : (
          <Text type="supporting">
            Captains agree dates at the start of the season. Once the home club adds a date, the fixture moves under that day and you can pick it here.
          </Text>
        )}
      </Card>
    </VStack>
  );

  return (
    <VStack gap={6}>
      <HStack gap={4} hAlign="between" vAlign="end" wrap="wrap">
        <VStack gap={2}>
          <Heading level={1}>{isUpcoming ? 'Upcoming' : 'Results'}</Heading>
          <Text color="secondary">
            {isUpcoming ? `${upcoming.length} fixtures still to play this season.` : 'Newest first. Scores are rubbers won.'}
          </Text>
        </VStack>
        <SegmentedControl
          label="Show results or upcoming matches"
          value={mode}
          onChange={(v) => {
            setMode(v as 'results' | 'upcoming');
            setDay(null);
            setDivision('all');
            setLimit(PAGE);
          }}
        >
          <SegmentedControlItem value="results" label="Results" />
          <SegmentedControlItem value="upcoming" label="Upcoming" />
        </SegmentedControl>
      </HStack>
      {filters}

      {isWide ? (
        <HStack gap={6} vAlign="start">
          <StackItem size="fill">
            {isUpcoming ? upcomingList : list}
          </StackItem>
          {sidePanel}
        </HStack>
      ) : (
        <VStack gap={4}>
          {filterSummary}
          {isUpcoming ? upcomingList : list}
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
