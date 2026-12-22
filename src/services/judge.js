import { askClaude, parseJson } from './llm';
import { JUDGE_SYSTEM } from './judgePrompt';

const norm = (text) => String(text).toLowerCase().replace(/\s+/g, ' ').trim();
const contains = (haystack, needle) => norm(haystack).includes(norm(needle));

async function judgePage(issue, page) {
  const user = [
    `TICKET (${issue.issueKey}):`,
    issue.fullText,
    '',
    `PAGE "${page.pageTitle}":`,
    page.text,
  ].join('\n');

  let raw = '';
  try {
    raw = await askClaude(JUDGE_SYSTEM, user, 700);
  } catch (e) {
    console.warn(`ripple: judge call failed for "${page.pageTitle}": ${e.message}`);
    return null;
  }

  const parsed = parseJson(raw);
  if (!Array.isArray(parsed)) {
    console.warn(
      `ripple: judge: "${page.pageTitle}" UNREADABLE reply:`,
      String(raw).slice(0, 300)
    );
    return null;
  }

  const finding = parsed[0];
  if (!finding) {
    console.log(`ripple: judge: "${page.pageTitle}" -> not outdated (model said [])`);
    return null;
  }

  const { oldText, evidence, suggestedText } = finding;
  const complete = [oldText, evidence, suggestedText].every(
    (v) => typeof v === 'string' && v.trim()
  );
  if (!complete) {
    console.warn(`ripple: judge: "${page.pageTitle}" dropped (missing field)`);
    return null;
  }
  if (!contains(page.text, oldText)) {
    console.warn(
      `ripple: judge: "${page.pageTitle}" dropped (oldText not found on page): ${oldText}`
    );
    return null;
  }
  if (!contains(issue.fullText, evidence)) {
    console.warn(
      `ripple: judge: "${page.pageTitle}" dropped (evidence not found in ticket): ${evidence}`
    );
    return null;
  }
  if (norm(oldText) === norm(suggestedText)) {
    console.warn(`ripple: judge: "${page.pageTitle}" dropped (no change suggested)`);
    return null;
  }

  console.log(`ripple: judge: "${page.pageTitle}" -> OUTDATED`);
  return {
    pageId: page.pageId,
    pageTitle: page.pageTitle,
    pageUrl: page.pageUrl,
    spaceName: page.spaceName,
    oldText: oldText.trim(),
    evidence: evidence.trim(),
    suggestedText: suggestedText.trim(),
    status: 'open',
  };
}

export async function judgePages(issue, pages) {
  const results = await Promise.all(pages.map((page) => judgePage(issue, page)));
  return results.filter(Boolean);
}