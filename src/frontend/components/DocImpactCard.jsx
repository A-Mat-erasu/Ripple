// One outdated-doc finding: the old sentence, the evidence, the suggested fix.
// Person B owns this. This is the "hero" visual of the app, so it is the first
// place to spend design effort.

import React from 'react';
import {
  Button,
  ButtonGroup,
  Em,
  Inline,
  Link,
  Lozenge,
  Stack,
  Strike,
  Strong,
  Text,
} from '@forge/react';

// Maps a status to a Lozenge colour.
const STATUS_APPEARANCE = {
  open: 'inprogress',
  approved: 'success',
  dismissed: 'default',
};

const DocImpactCard = ({ impact, onSetStatus }) => (
  <Stack space="space.100">
    <Inline space="space.100" alignBlock="center">
      <Strong>{impact.pageTitle}</Strong>
      <Lozenge appearance={STATUS_APPEARANCE[impact.status] ?? 'default'}>
        {impact.status}
      </Lozenge>
    </Inline>

    <Text>
      <Em>Page currently says</Em>
    </Text>
    <Text>
      <Strike>{impact.oldText}</Strike>
    </Text>

    <Text>
      <Em>Suggested</Em>
    </Text>
    <Text>
      <Strong>{impact.suggestedText}</Strong>
    </Text>

    <Text>Why: {impact.evidence}</Text>

    <Inline space="space.200" alignBlock="center">
      <Link href={impact.pageUrl} openNewTab>
        Open page
      </Link>
      {impact.status === 'open' && (
        <ButtonGroup>
          <Button
            appearance="primary"
            onClick={() => onSetStatus('approved')}
          >
            Approve fix
          </Button>
          <Button onClick={() => onSetStatus('dismissed')}>Dismiss</Button>
        </ButtonGroup>
      )}
    </Inline>
  </Stack>
);

export default DocImpactCard;
