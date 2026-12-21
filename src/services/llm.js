import { chat } from '@forge/llm';

const MODEL = 'claude-sonnet-5-5';

export async function askClaude(system, user, maxTokens = 800) {
  const response = await chat({
    model: MODEL,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    max_completion_tokens: maxTokens,
  });
  const content = response.choices[0].message.content;
  return Array.isArray(content)
    ? content.map((part) => part.text ?? '').join('')
    : content;
}

export function parseJson(text) {
  const cleaned = String(text).replace(/```json|```/g, '').trim();
  const start = cleaned.search(/[[{]/);
  if (start === -1) return null;
  const close = cleaned[start] === '[' ? ']' : '}';
  const end = cleaned.lastIndexOf(close);
  if (end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch (e) {
    return null;
  }
}