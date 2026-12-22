// One at-risk / dependent issue. Person B owns this. Phase 4 builds on it.

import React from 'react';
import {
  Button,
  ButtonGroup,
  Inline,
  Lozenge,
  Stack,
  Strong,
  Text,
} from '@forge/react';

const STATUS_APPEARANCE = {
  open: 'inprogress',
  approved: 'success',
  applied: 'success',
  dismissed: 'default',
};

const IssueImpactCard = ({ impact, busy, sourceKey, onSetStatus }) => (
  <Stack space="space.100">
    <Inline space="space.100" alignBlock="center">
      <Strong>{impact.issueKey}</Strong>
      <Lozenge appearance={STATUS_APPEARANCE[impact.status] ?? 'default'}>
        {impact.status}
      </Lozenge>
    </Inline>
    <Text>{impact.summary}</Text>
    {impact.owner && <Text>Owner: {impact.owner}</Text>}
    <Text>Why: {impact.reason}</Text>
    <Text>Suggested link: {impact.issueKey} {impact.suggestedLink} {sourceKey}</Text>
    {impact.status === 'open' && (
      <ButtonGroup>
        <Button appearance="primary" isDisabled={busy} onClick={() => onSetStatus('approved')}>
          Accept link
        </Button>
        <Button onClick={() => onSetStatus('dismissed')}>Dismiss</Button>
      </ButtonGroup>
    )}
  </Stack>
);

export default IssueImpactCard;
