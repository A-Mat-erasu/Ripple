// Runs whenever a Jira issue is updated. Person A owns this file.
//
// Forge calls the exported function with (event, context). The shape of
// `event` for avi:jira:updated:issue is described in the Forge docs:
// https://developer.atlassian.com/platform/forge/events-reference/jira/

import { saveImpact } from '../services/impact';
import { gatherCandidates } from '../services/gather';
import { judgePages } from '../services/judge';

function wasResolved(event) {
  const items = event.changelog?.items ?? [];
  const resolutionSet = items.some(
    (item) => item.field === 'resolution' && item.toString
  );
  return resolutionSet || event.jiraEventTypeName === 'issue_resolved';
}

export async function onIssueUpdated(event) {
  const issueKey = event.issue?.key;
  console.log(
    'ripple: issue updated',
    issueKey,
    JSON.stringify((event.changelog?.items ?? []).map((i) => i.field))
  );
  if (!issueKey) {
    console.warn('ripple: event had no issue key, skipping');
    return;
  }

  if (!wasResolved(event)) {
    return;
  }

  try {
    const started = Date.now();
    const { issue, phrases, pages } = await gatherCandidates(issueKey);
    console.log('ripple: search terms', JSON.stringify(phrases));
    console.log(
      'ripple: candidate pages',
      JSON.stringify(pages.map((p) => p.pageTitle))
    );
      console.log(
      'ripple: page urls',
      JSON.stringify(pages.map((p) => `${p.pageTitle} -> ${p.pageUrl}`))
    );
    const docImpacts = await judgePages(issue, pages);

    await saveImpact({
      sourceIssueKey: issueKey,
      changeType: 'resolved',
      createdAt: new Date().toISOString(),
      docImpacts,
      issueImpacts: [], // filled in phase 4
    });
    console.log(
      `ripple: stored ${docImpacts.length} doc impact(s) for ${issueKey} in ${
        Date.now() - started
      } ms`
    );
  } catch (e) {
    console.error(`ripple: pipeline failed for ${issueKey}: ${e.message}`);
  }
}
