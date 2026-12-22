import api, { route } from '@forge/api';

function htmlToText(html = '') {
  return html
    // Code blocks keep their text inside CDATA. Unwrap it before tags are
    // stripped, otherwise the whole block is deleted.
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_, inner) =>
      inner.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    )
    .replace(/<\/ac:structured-macro>/gi, '\n')
    .replace(/<\/(p|h[1-6]|li|tr|div)>/gi, '\n')
    .replace(/<\/(td|th)>/gi, ' | ')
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

// export async function searchPages(phrases, perQuery = 5, cap = 10) {
//   const found = new Map();
//   for (const phrase of phrases) {
//     const safe = phrase.replace(/["\\]/g, ' ').trim();
//     if (!safe) continue;
//     const cql = `type = page AND text ~ "${safe}"`;
//     const res = await api
//       .asApp()
//       .requestConfluence(route`/wiki/rest/api/search?cql=${cql}&limit=${perQuery}`);
//     if (!res.ok) {
//       console.warn(`ripple: search failed for "${safe}": HTTP ${res.status}`);
//       continue;
//     }
//     const data = await res.json();
//     for (const hit of data.results || []) {
//       const id = hit.content?.id;
//       if (id && !found.has(id)) found.set(id, hit.content.title || hit.title);
//     }
//     if (found.size >= cap) break;
//   }
//   return [...found.entries()].slice(0, cap).map(([id, title]) => ({ id, title }));
// }

// Runs one CQL text search per term and merges the results. A page that matches
// more terms ranks higher. Returns the top `cap` as [{ id, title, score }].
// Recall matters more than precision here: the judge step removes wrong pages.
export async function searchPages(terms, perQuery = 10, cap = 12) {
  const found = new Map();

  for (const term of terms) {
    const safe = term.replace(/["\\]/g, ' ').trim();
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
    console.log(
      `ripple: term "${safe}" matched`,
      JSON.stringify((data.results || []).map((h) => h.content?.title || h.title))
    );
    for (const hit of data.results || []) {
      const id = hit.content?.id;
      if (!id) continue;
      const entry = found.get(id) || {
        id,
        title: hit.content.title || hit.title,
        score: 0,
      };
      entry.score += 1;
      found.set(id, entry);
    }
  }

  return [...found.values()].sort((a, b) => b.score - a.score).slice(0, cap);
}

export async function getPage(pageId) {
  const res = await api
    .asApp()
    .requestConfluence(route`/wiki/api/v2/pages/${pageId}?body-format=storage`);
  if (!res.ok) throw new Error(`Could not read page ${pageId}: HTTP ${res.status}`);
  const page = await res.json();
    // Look up the space name so people can tell same-titled pages apart.
    // Space key from the page address, e.g. /spaces/RT/pages/123/Title
  const spaceKey = page._links?.webui?.match(/\/spaces\/([^/]+)\//)?.[1] || '';

  // Try for the friendly space name, and fall back to the key.
  let spaceName = '';
  try {
    const spaceRes = await api
      .asApp()
      .requestConfluence(route`/wiki/api/v2/spaces/${page.spaceId}`);
    if (spaceRes.ok) {
      spaceName = (await spaceRes.json()).name || '';
    } else {
      console.warn(`ripple: space lookup for page ${pageId} failed: HTTP ${spaceRes.status}`);
    }
  } catch (e) {
    console.warn(`ripple: could not read space for page ${pageId}: ${e.message}`);
  }
  const base = page._links?.base;
  const webui = page._links?.webui;
  return {
    pageId,
    pageTitle: page.title,
    spaceName: spaceName || spaceKey,
    pageUrl: base && webui ? `${base}${webui}` : '',
    text: htmlToText(page.body?.storage?.value),
  };
}

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Replaces one sentence in a page and saves it as a new version.
export async function replaceInPage(pageId, oldText, newText) {
  const res = await api
    .asUser()
    .requestConfluence(route`/wiki/api/v2/pages/${pageId}?body-format=storage`);
  if (!res.ok) throw new Error(`Could not read page ${pageId}: HTTP ${res.status}`);
  const page = await res.json();
  const html = page.body?.storage?.value ?? '';

  // The page body is HTML, so try the plain sentence and the escaped one.
  let from = oldText;
  let to = newText;
  if (!html.includes(from)) {
    from = escapeHtml(oldText);
    to = escapeHtml(newText);
  }
  if (!html.includes(from)) {
    throw new Error(
      'Ripple could not find that sentence on the page. It may have been edited already.'
    );
  }
  const updated = html.replace(from, () => to);

  const put = await api.asUser().requestConfluence(
    route`/wiki/api/v2/pages/${pageId}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: pageId,
        status: 'current',
        title: page.title,
        body: { representation: 'storage', value: updated },
        version: {
          number: page.version.number + 1,
          message: 'Updated by Ripple',
        },
      }),
    }
  );
  if (!put.ok) {
    throw new Error(`Could not update page ${pageId}: HTTP ${put.status}`);
  }
}