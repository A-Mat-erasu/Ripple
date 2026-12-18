import api, { route } from '@forge/api';

function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.type === 'text') return node.text || '';
  const inner = (node.content || []).map(adfToText).join('');
  return ['paragraph', 'heading', 'listItem'].includes(node.type)
    ? `${inner}\n`
    : inner;
}

export async function getIssueText(issueKey) {
  const issueRes = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description`);
  if (!issueRes.ok) {
    throw new Error(`Could not read ${issueKey}: HTTP ${issueRes.status}`);
  }
  const issue = await issueRes.json();

  const commentRes = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}/comment?maxResults=50`);
  const comments = commentRes.ok ? (await commentRes.json()).comments || [] : [];

  const summary = issue.fields.summary || '';
  const description = adfToText(issue.fields.description).trim();
  const commentTexts = comments.map((c) => adfToText(c.body).trim());

  return {
    issueKey,
    summary,
    description,
    comments: commentTexts,
    fullText: [summary, description, ...commentTexts].filter(Boolean).join('\n\n'),
  };
}