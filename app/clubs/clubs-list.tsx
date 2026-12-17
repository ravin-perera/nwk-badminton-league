'use client';

import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Grid} from '@astryxdesign/core/Grid';
import {Badge} from '@astryxdesign/core/Badge';
import {Link} from '@astryxdesign/core/Link';

type ClubSummary = {slug: string; name: string; teamCount: number; leagues: string[]};

export function ClubsList({clubs}: {clubs: ClubSummary[]}) {
  return (
    <VStack gap={6}>
      <VStack gap={2}>
        <Heading level={1}>Clubs</Heading>
        <Text color="secondary">{clubs.length} clubs entered teams this season. Pick a club to see its teams, players and results.</Text>
      </VStack>
      <Grid columns={{minWidth: 260, max: 3}} gap={4}>
        {clubs.map((c) => (
          <Card key={c.slug} padding={4}>
            <VStack gap={3}>
              <VStack gap={1}>
                <Link href={`/clubs/${c.slug}/`} type="large" weight="semibold" color="primary">{c.name}</Link>
                <Text type="supporting" color="secondary">
                  {c.teamCount} {c.teamCount === 1 ? 'team' : 'teams'}
                </Text>
              </VStack>
              <HStack gap={1} wrap="wrap">
                {c.leagues.map((l) => (
                  <Badge key={l} label={l} variant="neutral" />
                ))}
              </HStack>
            </VStack>
          </Card>
        ))}
      </Grid>
    </VStack>
  );
}
