'use client';

import {VStack} from '@astryxdesign/core/VStack';
import {Card} from '@astryxdesign/core/Card';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Button} from '@astryxdesign/core/Button';

export default function SignInPage() {
  return (
    <VStack gap={6} hAlign="center">
      <Card padding={6} maxWidth={520} width="100%">
        <EmptyState
          headingLevel={1}
          title="Club sign in is coming next"
          description="Club accounts arrive with the digital scorecard. Signed-in clubs will add players, agree fixture dates and enter scores for their own matches."
          actions={<Button label="Join next season instead" href="/join/" variant="primary" />}
        />
      </Card>
    </VStack>
  );
}
