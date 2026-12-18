// Runs whenever a Jira issue is updated. Person A owns this file.
//
// Forge calls the exported function with (event, context). The shape of
// `event` for avi:jira:updated:issue is described in the Forge docs:
// https://developer.atlassian.com/platform/forge/events-reference/jira/

import { buildSampleImpact, saveImpact } from '../services/impact';
import { gatherCandidates } from '../services/gather';
/**
 * True when the update resolved the issue. We check the changelog (reliable)
 * and also the event subtype (a handy shortcut, not relied on alone).
 */
function wasResolved(event) {
  const items = event.changelog?.items ?? [];
  const resolutionSet = items.some(
    (item) => item.field === 'resolution' && item.toString
  );
  return resolutionSet || event.jiraEventTypeName === 'issue_resolved';
}

export async function onIssueUpdated(event) {
  // The exact location of the issue key is worth confirming on first run, so
  // we log the event. Check it with `forge logs`.
  console.log('ripple: issue updated event', JSON.stringify(event));

  const issueKey = event.issue?.key;
  if (!issueKey) {
    console.warn('ripple: event had no issue key, skipping');
    return;
  }

  if (!wasResolved(event)) {
    return;
  }

  // PHASE 1: store a hard-coded record so we can prove the loop works
  // (trigger -> storage -> resolver -> panel).
  // PHASE 2: replace this with gather (Jira + Confluence) and judge (LLM).
  const gathered = await gatherCandidates(issueKey);
  console.log('ripple: search phrases', JSON.stringify(gathered.phrases));
  console.log(
    'ripple: candidate pages',
    JSON.stringify(gathered.pages.map((p) => p.pageTitle))
  );
  await saveImpact(buildSampleImpact(issueKey, 'resolved'));
  console.log(`ripple: stored sample impact for ${issueKey}`);
}
