// Resolver functions: the backend calls the panel makes with `invoke(...)`.
// Person A owns this file.

import Resolver from '@forge/resolver';
import { replaceInPage } from '../services/confluence';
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
resolver.define('seedSampleImpact', async ({ payload }) => {
  return saveImpact(buildSampleImpact(payload.issueKey));
});

// Approve or dismiss one impact. Phase 1 only records the decision.
// payload: { issueKey, kind: 'doc' | 'issue', id, status: 'approved' | 'dismissed' | 'open' }
//   -> updated ImpactRecord or null
resolver.define('setImpactStatus', async ({ payload }) => {
  const { issueKey, kind, id, status } = payload;
  return setImpactStatus(issueKey, kind, id, status);
});

// Approve a doc fix: edit the Confluence page, then mark the impact applied.
// payload: { issueKey, pageId }  ->  updated ImpactRecord
resolver.define('applyFix', async ({ payload }) => {
  const { issueKey, pageId } = payload;
  const record = await getImpact(issueKey);
  const impact = record?.docImpacts?.find((d) => d.pageId === pageId);
  if (!impact) throw new Error('Impact not found');
  await replaceInPage(pageId, impact.oldText, impact.suggestedText);
  return setImpactStatus(issueKey, 'doc', pageId, 'applied');
});

export const handler = resolver.getDefinitions();
