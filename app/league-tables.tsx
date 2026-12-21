"use client";

import { useState } from "react";
import { SOFT_LINES, QUIET_LINES, contents } from "../lib/lines";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Badge } from "@astryxdesign/core/Badge";
import { Link } from "@astryxdesign/core/Link";
import { TabList, Tab } from "@astryxdesign/core/TabList";
import { Table, type TableColumn } from "@astryxdesign/core/Table";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import type { Division, League, StandingRow } from "@/lib/league";

type Props = {
  data: {
    league: League;
    divisions: { division: Division; rows: StandingRow[] }[];
  }[];
  season: string;
  played: number;
  total: number;
};

const num = (key: keyof StandingRow, header: string) => ({
  key,
  header,
  align: "end" as const,
  width: { type: "pixel" as const, value: 52 },
  renderCell: (r: StandingRow) => (
    <Text type="inherit" hasTabularNumbers>
      {String(r[key])}
    </Text>
  ),
});

const columns: TableColumn<StandingRow>[] = [
  {
    key: "position",
    header: "#",
    width: { type: "pixel" as const, value: 52 },
    renderCell: (r: StandingRow) => (
      <Text type="inherit" color="secondary" hasTabularNumbers>
        {r.position}
      </Text>
    ),
  },
  {
    key: "team",
    header: "Team",
    width: { type: "proportional", value: 1, minWidth: 150 },
    renderCell: (r: StandingRow) => (
      <Link href={`/clubs/${r.team.clubSlug}/`} color="primary" weight="medium">
        {r.team.name}
      </Link>
    ),
  },
  num("played", "P"),
  num("won", "W"),
  num("drawn", "D"),
  num("lost", "L"),
  num("rubbersFor", "F"),
  {
    ...num("rubbersAgainst", "A"),
    width: { type: "pixel" as const, value: 60 },
  },
];

// On a phone there is no room for seven numbers: show played, won and rubbers for–against.
const narrow = (key: keyof StandingRow, header: string) => ({
  ...num(key, header),
  width: { type: "pixel" as const, value: 40 },
});
const phoneColumns: TableColumn<StandingRow>[] = [
  { ...columns[0], width: { type: "pixel" as const, value: 34 } },
  { ...columns[1], width: { type: "proportional", value: 1, minWidth: 74 } },
  narrow("played", "P"),
  { ...narrow("won", "W"), width: { type: "pixel" as const, value: 44 } },
  {
    key: "diff",
    header: "F–A",
    align: "end",
    width: { type: "pixel" as const, value: 84 },
    renderCell: (r: StandingRow) => (
      <Text
        type="inherit"
        hasTabularNumbers
      >{`${r.rubbersFor}\u2060–\u2060${r.rubbersAgainst}`}</Text>
    ),
  },
];

export function LeagueTables({ data, season, played, total }: Props) {
  const [leagueId, setLeagueId] = useState(
    (
      data.find((d) =>
        d.divisions.some((dv) => dv.rows.some((r) => r.played > 0)),
      ) ?? data[0]
    ).league.id,
  );
  const isPhone = useMediaQuery("(max-width: 600px)");
  const current = data.find((d) => d.league.id === leagueId)!;
  return (
    // Softer court lines on the tables page: bright lines on every row were distracting.
    <div style={contents(SOFT_LINES)}>
      <VStack gap={6}>
        <VStack gap={2}>
          <Heading level={1}>League tables</Heading>
          <Text color="secondary">
            {season} season · {played} of {total} results in. Tables update as
            soon as both clubs confirm a scorecard.
          </Text>
        </VStack>

        <TabList value={leagueId} onChange={setLeagueId} hasDivider>
          {data.map((d) => (
            <Tab key={d.league.id} value={d.league.id} label={d.league.name} />
          ))}
        </TabList>

        <HStack gap={2} wrap="wrap">
          <Badge
            label={`${current.league.format} · ${current.league.rubbers} rubbers`}
            variant="neutral"
          />
          <Badge
            label={
              current.league.format === "6s"
                ? "First to 5 rubbers wins"
                : "3–3 is a draw"
            }
            variant="neutral"
          />
        </HStack>

        {current.divisions.map(({ division, rows }) => (
          <Card key={division.id} padding={isPhone ? 3 : 4}>
            <VStack gap={3}>
              <Heading level={2}>{division.name}</Heading>
              {/* Thin, faint row lines inside tables: the thick court lines stay on the card edge only. */}
              <div style={contents(QUIET_LINES)}>
                <Table
                  data={rows}
                  columns={isPhone ? phoneColumns : columns}
                  idKey="teamId"
                  density="compact"
                  hasHover
                />
              </div>
            </VStack>
          </Card>
        ))}

        <Text type="supporting" color="secondary">
          P played · W won · D drawn · L lost · F rubbers won · A rubbers lost.
          Draws only happen in 4s. Ranked by wins, then rubbers won.
        </Text>
      </VStack>
    </div>
  );
}
