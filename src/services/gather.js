import { getIssueText } from './jira';
import { searchPages, getPage } from './confluence';
import { askClaude, parseJson } from './llm';

const PHRASE_SYSTEM = `You help find Confluence pages that may describe behaviour a Jira ticket is changing.
Read the ticket and return ONLY a JSON array of 3 to 5 short search phrases (2 to 4 words each).
Rules:
- Include synonyms for the key nouns (for example users, members, seats).
- Include phrases with the old numbers or values if the ticket mentions them.
- Do not add explanations. Output the JSON array only.`;

export async function gatherCandidates(issueKey) {
  const issue = await getIssueText(issueKey);

  const raw = await askClaude(PHRASE_SYSTEM, issue.fullText, 300);
  const parsed = parseJson(raw);
  let phrases = Array.isArray(parsed)
    ? parsed.filter((p) => typeof p === 'string').slice(0, 5)
    : [];
  if (phrases.length === 0) phrases = [issue.summary];

  const hits = await searchPages(phrases);

  const pages = [];
  for (const hit of hits) {
    try {
      pages.push(await getPage(hit.id));
    } catch (e) {
      console.warn(`ripple: skipping page ${hit.id}: ${e.message}`);
    }
  }
  return { issue, phrases, pages };
}