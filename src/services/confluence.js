import api, { route } from '@forge/api';

function htmlToText(html = '') {
  return html
    .replace(/<\/(p|h[1-6]|li|tr|div)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function searchPages(phrases, perQuery = 5, cap = 10) {
  const found = new Map();
  for (const phrase of phrases) {
    const safe = phrase.replace(/["\\]/g, ' ').trim();
    if (!safe) continue;
    const cql = `type = page AND text ~ "${safe}"`;
    const res = await api
      .asApp()
      .requestConfluence(route`/wiki/rest/api/search?cql=${cql}&limit=${perQuery}`);
    if (!res.ok) {
      console.warn(`ripple: search failed for "${safe}": HTTP ${res.status}`);
      continue;
    }
    const data = await res.json();
    for (const hit of data.results || []) {
      const id = hit.content?.id;
      if (id && !found.has(id)) found.set(id, hit.content.title || hit.title);
    }
    if (found.size >= cap) break;
  }
  return [...found.entries()].slice(0, cap).map(([id, title]) => ({ id, title }));
}

export async function getPage(pageId) {
  const res = await api
    .asApp()
    .requestConfluence(route`/wiki/api/v2/pages/${pageId}?body-format=storage`);
  if (!res.ok) throw new Error(`Could not read page ${pageId}: HTTP ${res.status}`);
  const page = await res.json();
  const base = page._links?.base;
  const webui = page._links?.webui;
  return {
    pageId,
    pageTitle: page.title,
    pageUrl: base && webui ? `${base}${webui}` : '',
    text: htmlToText(page.body?.storage?.value),
  };
}