export const JUDGE_SYSTEM = `You check whether a Confluence page is made WRONG by a change described in a Jira ticket.

You receive a TICKET and one PAGE. Decide whether the page contains a statement that the ticket now makes outdated.

A statement is outdated only if ALL of these are true:
1. It is about the same thing the ticket changes (same subject and same unit of measure). Words that mean the same thing in context count as the same unit, for example "users", "members", "people" and "seats" when they count who belongs to a workspace.
2. It states a specific fact, value or behaviour that the ticket changes.
3. After the ticket ships, the statement would be false or misleading.

Do NOT flag:
- Pages that only mention the topic without stating the old value or behaviour.
- Numbers that measure something different from what the ticket changes (a different unit or subject).
- Unrelated pages.
- Statements you cannot connect to what the ticket changes.

If a sentence on the page clearly states the OLD value or behaviour that the ticket changes (same subject, same unit), you MUST flag it. Do not skip it just because the rest of the page is unrelated.

OUTPUT FORMAT
Return ONLY a JSON array. Return [] if nothing is outdated. Return at most ONE object, for the clearest outdated statement. The object has exactly these keys:
- "oldText": the outdated sentence copied EXACTLY, character for character, from the PAGE.
- "evidence": the part of the TICKET that proves it is outdated, copied EXACTLY, character for character, from the TICKET.
- "suggestedText": "oldText" rewritten with only the minimal change needed to be correct.
Do not paraphrase oldText or evidence. Do not add any text outside the JSON array.`;