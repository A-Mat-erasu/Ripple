// One outdated-doc finding: the old sentence, the suggested fix, and the
// evidence. Person B owns this. This is the "hero" visual of the app.

import React, { useEffect, useState } from 'react';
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

const STATUS_APPEARANCE = {
  open: 'inprogress',
  approved: 'success',
  applied: 'success',
  dismissed: 'default',
};

const STATUS_LABEL = {
  open: 'Needs review',
  approved: 'Approved',
  applied: 'Applied to page',
  dismissed: 'Dismissed',
};

const DocImpactCard = ({ impact, busy, onSetStatus }) => {
  // Open cards start expanded. Reviewed cards start collapsed.
  const [expanded, setExpanded] = useState(impact.status === 'open');

  // Collapse once the status really changes, not before.
  useEffect(() => {
    if (impact.status !== 'open') setExpanded(false);
  }, [impact.status]);

  return (
    <Stack space="space.100">
      <Inline space="space.100" alignBlock="center">
        <Strong>{impact.pageTitle}</Strong>
        <Lozenge appearance={STATUS_APPEARANCE[impact.status] ?? 'default'}>
          {STATUS_LABEL[impact.status] ?? impact.status}
        </Lozenge>
        {impact.spaceName && <Text>Space: {impact.spaceName}</Text>}
        {impact.status !== 'open' && (
          <Button appearance="subtle" onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Hide details' : 'Show details'}
          </Button>
        )}
      </Inline>

      {expanded && (
        <Stack space="space.100">
          <SectionMessage title="Page currently says" appearance="warning">
            <Text>
              <Strike>{impact.oldText}</Strike>
            </Text>
          </SectionMessage>

          <SectionMessage title="Suggested fix" appearance="success">
            <Text>
              <Strong>{impact.suggestedText}</Strong>
            </Text>
          </SectionMessage>

          <Text>Evidence from the ticket: {impact.evidence}</Text>

          <Inline space="space.200" alignBlock="center">
            {impact.pageUrl && (
              <Link href={impact.pageUrl} openNewTab>
                Open page
              </Link>
            )}
            {impact.status === 'open' && (
              <ButtonGroup>
                <Button
                  appearance="primary"
                  isDisabled={busy}
                  onClick={() => onSetStatus('approved')}
                >
                  {busy ? 'Applying...' : 'Approve and apply'}
                </Button>
                <Button
                  isDisabled={busy}
                  onClick={() => onSetStatus('dismissed')}
                >
                  Dismiss
                </Button>
              </ButtonGroup>
            )}
          </Inline>
        </Stack>
      )}
    </Stack>
  );
};

export default DocImpactCard;