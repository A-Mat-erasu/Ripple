// Finds open Jira issues that still rely on the old behaviour of a resolved issue.
import api, { route } from '@forge/api';
import { adfToText } from './jira';
import { askClaude, parseJson } from './llm';

const SYSTEM = `A Jira ticket (CHANGE) has just been completed. You get a list of other open tickets.
Return the tickets that depend on the behaviour or value the CHANGE modifies, for example
they assume the old limit, or cannot be finished correctly without knowing about the change.
Sharing a topic is NOT enough.
Return ONLY a JSON array (return [] if none). Each object has exactly these keys:
- "issueKey": the key of the dependent ticket.
- "evidence": text copied EXACTLY from that ticket that shows the dependency.
- "reason": one short sentence explaining the dependency.`;

const norm = (t) => String(t).toLowerCase().replace(/\s+/g, ' ').trim();

// Open issues in the same project. Fine for a small project: no keyword guessing.
async function openIssues(issueKey) {
  const project = issueKey.split('-')[0];
  const res = await api.asApp().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jql: `project = "${project}" AND statusCategory != Done AND key != "${issueKey}" ORDER BY updated DESC`,
      fields: ['summary', 'description', 'assignee'],
      maxResults: 50,
    }),
  });
  if (!res.ok) throw new Error(`Issue search failed: HTTP ${res.status}`);
  const data = await res.json();
  return (data.issues || []).map((i) => ({
    issueKey: i.key,
    summary: i.fields.summary || '',
    owner: i.fields.assignee?.displayName || 'Unassigned',
    text: `${i.fields.summary || ''}\n${adfToText(i.fields.description).slice(0, 800)}`,
  }));
}

export async function findIssueImpacts(issue) {
  const candidates = await openIssues(issue.issueKey);
  console.log('ripple: candidate issues', JSON.stringify(candidates.map((c) => c.issueKey)));
  if (candidates.length === 0) return [];

  const user = [
    `CHANGE (${issue.issueKey}):`,
    issue.fullText,
    '',
    'OPEN TICKETS:',
    ...candidates.map((c) => `--- ${c.issueKey}\n${c.text}`),
  ].join('\n');

  const parsed = parseJson(await askClaude(SYSTEM, user, 1500));
  if (!Array.isArray(parsed)) {
    console.warn('ripple: dependency judge reply was unreadable');
    return [];
  }

  // Keep only findings that name a real candidate and quote it correctly.
  const found = new Map();
  for (const f of parsed) {
    const c = candidates.find((x) => x.issueKey === f?.issueKey);
    if (!c || !f.evidence || !f.reason || !norm(c.text).includes(norm(f.evidence))) {
      console.warn('ripple: dependency finding dropped', f?.issueKey);
      continue;
    }
    found.set(c.issueKey, {
      issueKey: c.issueKey,
      summary: c.summary,
      owner: c.owner,
      reason: f.reason,
      suggestedLink: 'is blocked by',
      status: 'open',
    });
  }
  return [...found.values()];
}
