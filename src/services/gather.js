import { getIssueText } from './jira';
import { searchPages, getPage } from './confluence';
import { askClaude, parseJson } from './llm';

const PHRASE_SYSTEM = `You help find Confluence pages that may describe behaviour a Jira ticket is changing.
Read the ticket and return ONLY a JSON array of 6 to 10 search terms.
Rules:
- Each term is ONE word (or a number). These are searched one at a time, so never write phrases.
- Include the old and new numbers or values as separate terms (for example "50" and "100").
- Include synonyms for the key nouns (for example users, members, people, seats, accounts, invite).
- Only use words that would literally appear in a documentation page.
- Do not add explanations. Output the JSON array only.`;
export async function gatherCandidates(issueKey) {
  const issue = await getIssueText(issueKey);

  const raw = await askClaude(PHRASE_SYSTEM, issue.fullText, 400);
  const parsed = parseJson(raw);
  let phrases = Array.isArray(parsed)
    ? parsed.filter((p) => typeof p === 'string').slice(0, 10)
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