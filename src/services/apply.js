// Approve actions, shared by the panel (resolver) and Rovo (actions).
import { replaceInPage } from './confluence';
import { linkIssues } from './jira';
import { getImpact, setImpactStatus } from './impact';

export async function applyDocFix(issueKey, pageId) {
  const record = await getImpact(issueKey);
  const impact = record?.docImpacts?.find((d) => d.pageId === pageId);
  if (!impact) throw new Error('Impact not found');
  if (impact.status === 'applied') return record;
  await replaceInPage(pageId, impact.oldText, impact.suggestedText);
  return setImpactStatus(issueKey, 'doc', pageId, 'applied');
}

export async function applyIssueLink(issueKey, dependentKey) {
  const record = await getImpact(issueKey);
  const impact = record?.issueImpacts?.find((i) => i.issueKey === dependentKey);
  if (!impact) throw new Error('Impact not found');
  if (impact.status === 'applied') return record;
  await linkIssues(issueKey, dependentKey);
  return setImpactStatus(issueKey, 'issue', dependentKey, 'applied');
}
