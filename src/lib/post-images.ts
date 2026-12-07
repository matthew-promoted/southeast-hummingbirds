import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const images = import.meta.glob<ImageMetadata>('../images/**/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  import: 'default',
});

/** Absolute URLs for images embedded in a post, in document order. */
export async function postImageUrls(body: string | undefined, site: URL | string): Promise<string[]> {
  if (!body) return [];

  const urls: string[] = [];
  const seen = new Set<string>();
  const pattern = /!\[[^\]]*]\(([^)\s]+)(?:\s+[^)]*)?\)/g;

  for (const match of body.matchAll(pattern)) {
    const target = decodeURI(match[1].replace(/^<|>$/g, ''));
    if (/^https?:\/\//i.test(target)) continue;

    const image = lookup(target);
    if (!image) continue;

    const optimized = await getImage({
      src: image,
      width: Math.min(1200, image.width),
      format: 'webp',
    });
    const url = new URL(optimized.src, site).href;
    if (seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
  }

  return urls;
}

function lookup(markdownPath: string): ImageMetadata | undefined {
  const key = globKey(markdownPath);
  if (!key) return undefined;
  if (images[key]) return images[key];

  const suffix = key.replace(/^\.\.\//, '');
  const found = Object.keys(images).find(
    (candidate) => candidate === key || candidate.endsWith(`/${suffix}`) || candidate.endsWith(suffix),
  );
  return found ? images[found] : undefined;
}

/** Markdown image paths are relative to src/content/blog. Glob keys are relative to src/lib. */
function globKey(markdownPath: string): string | undefined {
  if (!markdownPath.startsWith('.')) return undefined;

  const stack = ['content', 'blog'];
  for (const part of markdownPath.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }

  if (stack[0] !== 'images') return undefined;
  return `../${stack.join('/')}`;
}
