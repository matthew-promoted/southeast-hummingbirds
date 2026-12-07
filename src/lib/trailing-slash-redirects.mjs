import { readFile, writeFile } from 'node:fs/promises';

const START = '# canonical-trailing-slash:start';
const END = '# canonical-trailing-slash:end';

/**
 * Cloudflare's html_handling redirects (auto-trailing-slash) are 307s.
 * A 301 in _redirects is what tells Google the slash URL is permanent.
 * Exact rules are generated from the pages this build actually emitted.
 */
export function trailingSlashRedirects() {
  return {
    name: 'canonical-trailing-slash-redirects',
    hooks: {
      'astro:build:done': async ({ dir, pages }) => {
        const rules = redirectRules(pages.map((page) => page.pathname));
        const base = dir.href.endsWith('/') ? dir : new URL(`${dir.href}/`);
        const fileUrl = new URL('_redirects', base);

        let existing = '';
        try {
          existing = await readFile(fileUrl, 'utf8');
        } catch {
          existing = '';
        }

        existing = existing.replace(new RegExp(`${START}[\\s\\S]*?${END}\\n?`, 'g'), '').trim();

        const block = [
          START,
          '# Permanent redirects onto the trailing-slash URL. html_handling only sends 307.',
          ...rules,
          END,
        ].join('\n');

        const body = existing ? `${block}\n${existing}\n` : `${block}\n`;
        await writeFile(fileUrl, body);
      },
    },
  };
}

export function redirectRules(pathnames) {
  const seen = new Set();
  const rules = [];

  function add(source, destination) {
    if (!source || source === destination || seen.has(source)) return;
    seen.add(source);
    rules.push(`${source} ${destination} 301`);
  }

  for (const pathname of pathnames) {
    const canonical = canonicalPage(pathname);
    if (!canonical) continue;

    if (canonical === '/') {
      add('/index', '/');
      add('/index.html', '/');
      continue;
    }

    const bare = canonical.slice(0, -1);
    add(bare, canonical);
    add(`${bare}.html`, canonical);
    add(`${canonical}index`, canonical);
    add(`${canonical}index.html`, canonical);
  }

  rules.sort((a, b) => a.localeCompare(b));
  return rules;
}

function canonicalPage(pathname) {
  if (pathname == null) return null;

  let path = String(pathname).trim();
  // Astro's build:done hook reports the home page as an empty pathname.
  if (path === '' || path === '/' || path === 'index.html' || path === '/index.html') return '/';
  if (!path.startsWith('/')) path = `/${path}`;
  if (path.endsWith('/index.html')) path = path.slice(0, -'index.html'.length);
  if (/\.[a-z0-9]+$/i.test(path)) return null;
  if (path !== '/' && !path.endsWith('/')) path = `${path}/`;
  if (path === '/404/') return null;
  return path;
}
