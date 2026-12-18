// One outdated-doc finding: the old sentence, the suggested fix, and the
// evidence. Person B owns this. This is the "hero" visual of the app.

import React from 'react';
import {
  Button,
  ButtonGroup,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Stack,
  Strike,
  Strong,
  Text,
} from '@forge/react';

// Maps a status to a Lozenge colour.
const STATUS_APPEARANCE = {
  open: 'inprogress',
  approved: 'success',
  applied: 'success',
  dismissed: 'default',
};

// Friendly labels shown to the user.
const STATUS_LABEL = {
  open: 'Needs review',
  approved: 'Approved',
  applied: 'Applied',
  dismissed: 'Dismissed',
};

const DocImpactCard = ({ impact, onSetStatus }) => (
  <Stack space="space.100">
    <Inline space="space.100" alignBlock="center">
      <Strong>{impact.pageTitle}</Strong>
      <Lozenge appearance={STATUS_APPEARANCE[impact.status] ?? 'default'}>
        {STATUS_LABEL[impact.status] ?? impact.status}
      </Lozenge>
    </Inline>

    {/* Red box: what the page says now. */}
    <SectionMessage title="Page currently says" appearance="error">
      <Text>
        <Strike>{impact.oldText}</Strike>
      </Text>
    </SectionMessage>

    {/* Green box: what Ripple suggests instead. */}
    <SectionMessage title="Suggested fix" appearance="success">
      <Text>
        <Strong>{impact.suggestedText}</Strong>
      </Text>
    </SectionMessage>

    <Text>Evidence from the ticket: {impact.evidence}</Text>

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