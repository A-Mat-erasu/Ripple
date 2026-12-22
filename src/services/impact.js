// Impact record helpers (backend). Person A owns this file.
//
// The shape of an impact record is the CONTRACT between backend and frontend.
// It is documented in docs/CONTRACT.md. If you change the shape, change that
// file in the same commit and tell your teammate.

import { kvs, WhereConditions } from '@forge/kvs';

// All records are stored under keys like "impact:PROJ-42" (one per issue).
const KEY_PREFIX = 'impact:';

export function keyFor(issueKey) {
  return `${KEY_PREFIX}${issueKey}`;
}

/**
 * Builds a hard-coded sample record. Phase 1 only: from phase 2 onwards the
 * AI "judge" step produces the real contents.
 */
// export function buildSampleImpact(issueKey, changeType = 'resolved') {
//   return {
//     sourceIssueKey: issueKey,
//     changeType,
//     createdAt: new Date().toISOString(),
//     docImpacts: [
//       {
//         pageId: '1000001',
//         pageTitle: 'Plan limits and pricing',
//         pageUrl: 'https://example.atlassian.net/wiki/spaces/DOCS/pages/1000001',
//         oldText: 'Each workspace can have up to 50 users.',
//         evidence: `${issueKey} raises the workspace limit from 50 to 100 users.`,
//         suggestedText: 'Each workspace can have up to 100 users.',
//         status: 'open',
//       },
//     ],
//     issueImpacts: [
//       {
//         issueKey: 'PROJ-99',
//         summary: 'Onboarding wizard (assumes max 50 users)',
//         reason: 'Depends on the user limit this change modifies.',
//         suggestedLink: 'is blocked by',
//         status: 'open',
//       },
//     ],
//   };
// }

export async function saveImpact(record) {
  await kvs.set(keyFor(record.sourceIssueKey), record);
  return record;
}

export async function getImpact(issueKey) {
  // kvs.get returns undefined when nothing is stored. Normalise to null so the
  // frontend gets a clear "no record" value.
  const record = await kvs.get(keyFor(issueKey));
  return record ?? null;
}

/**
 * Lists up to `limit` records (used later for the Docs Health score).
 */
export async function listImpacts(limit = 100) {
  const page = await kvs
    .query()
    .where('key', WhereConditions.beginsWith(KEY_PREFIX))
    .limit(limit)
    .getMany();
  return page.results.map((row) => row.value);
}

/**
 * Sets the status of one doc impact or one issue impact in a stored record.
 * `kind` is "doc" or "issue", `id` is the pageId or issueKey.
 * Phase 1 only changes the status. Actually editing Confluence comes in phase 3.
 */
export async function setImpactStatus(issueKey, kind, id, status) {
  const record = await getImpact(issueKey);
  if (!record) {
    return null;
  }
  const list = kind === 'doc' ? record.docImpacts : record.issueImpacts;
  const idField = kind === 'doc' ? 'pageId' : 'issueKey';
  const item = list.find((entry) => entry[idField] === id);
  if (!item) {
    return record;
  }
  item.status = status;
  await saveImpact(record);
  return record;
}
