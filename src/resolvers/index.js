// Resolver functions: the backend calls the panel makes with `invoke(...)`.
// Person A owns this file.

import Resolver from '@forge/resolver';
import { applyDocFix, applyIssueLink } from '../services/apply';
import {
  buildSampleImpact,
  getImpact,
  saveImpact,
  setImpactStatus,
} from '../services/impact';

const resolver = new Resolver();

// Panel asks: "what does this issue's change affect?"
// payload: { issueKey }  ->  ImpactRecord or null
resolver.define('getImpact', async ({ payload }) => {
  return getImpact(payload.issueKey);
});

// DEV HELPER: create a sample record immediately instead of waiting for the
// trigger (events can take minutes). Remove before submission.
// payload: { issueKey }  ->  ImpactRecord
// resolver.define('seedSampleImpact', async ({ payload }) => {
//   return saveImpact(buildSampleImpact(payload.issueKey));
// });

// Approve or dismiss one impact. Phase 1 only records the decision.
// payload: { issueKey, kind: 'doc' | 'issue', id, status: 'approved' | 'dismissed' | 'open' }
//   -> updated ImpactRecord or null
resolver.define('setImpactStatus', async ({ payload }) => {
  const { issueKey, kind, id, status } = payload;
  return setImpactStatus(issueKey, kind, id, status);
});

// Approve a doc fix: edit the Confluence page, then mark the impact applied.
resolver.define('applyFix', async ({ payload }) => {
  return applyDocFix(payload.issueKey, payload.pageId);
});

// Accept a dependency: create the Jira link, then mark the impact applied.
resolver.define('applyLink', async ({ payload }) => {
  return applyIssueLink(payload.issueKey, payload.dependentKey);
});

export const handler = resolver.getDefinitions();
