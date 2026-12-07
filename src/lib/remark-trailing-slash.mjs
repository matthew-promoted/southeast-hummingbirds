import { withTrailingSlash } from './urls.mjs';

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  visit(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child, visit);
  }
}

/** Point markdown links at the trailing-slash URL the sitemap publishes. */
export function remarkTrailingSlash() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type === 'link' && typeof node.url === 'string') {
        node.url = withTrailingSlash(node.url);
      }
    });
  };
}
