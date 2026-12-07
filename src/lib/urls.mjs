/** Root-relative page paths use a trailing slash, matching the sitemap. */
export function withTrailingSlash(input) {
  if (typeof input !== 'string' || input.length === 0) return input;
  if (!input.startsWith('/') || input.startsWith('//')) return input;

  const hashIndex = input.indexOf('#');
  const hash = hashIndex === -1 ? '' : input.slice(hashIndex);
  const beforeHash = hashIndex === -1 ? input : input.slice(0, hashIndex);
  const queryIndex = beforeHash.indexOf('?');
  const query = queryIndex === -1 ? '' : beforeHash.slice(queryIndex);
  let path = queryIndex === -1 ? beforeHash : beforeHash.slice(0, queryIndex);

  if (path !== '/' && !path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path)) {
    path = `${path}/`;
  }

  return `${path}${query}${hash}`;
}

export function canonicalHref(pathname, site) {
  return new URL(withTrailingSlash(pathname), site).href;
}

export function guideCrumbs(name, path) {
  return [
    { name: 'Home', path: '/' },
    { name, path: withTrailingSlash(path) },
  ];
}
