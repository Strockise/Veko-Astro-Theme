// Content API for pages and components.
//
// With STRAPI_URL set, projects and blog posts are loaded from Strapi at build
// time. Without it, the theme falls back to the bundled demo content in
// src/data/ (the same data the Strapi seed script imports), so the theme can
// be previewed before a CMS is connected.

import type { Blog, Block, Media, Project } from './types';
import { fetchCollection, mediaUrl, strapiEnabled } from './strapi';
import demoProjects from '../data/projects.json';
import demoBlogs from '../data/blogs.json';

let warned = false;
function useDemo(): boolean {
  if (!strapiEnabled && !warned) {
    warned = true;
    console.warn('[content] STRAPI_URL is not set: using the demo content from src/data/.');
  }
  return !strapiEnabled;
}

function resolveMedia(m: Media | null | undefined, fallbackAlt: string): Media {
  return {
    url: mediaUrl(m?.url),
    alternativeText: m?.alternativeText || fallbackAlt,
    width: m?.width ?? null,
    height: m?.height ?? null,
  };
}

function resolveBlocks(blocks: Block[] | null | undefined): Block[] {
  return (blocks ?? []).map((b) => (b.type === 'image' ? { ...b, image: resolveMedia(b.image, '') } : b));
}

const cache = new Map<string, Promise<unknown>>();
function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, load());
  return cache.get(key) as Promise<T>;
}

/** All projects, in display order. */
export function getProjects(): Promise<Project[]> {
  return once('projects', async () => {
    const raw: Project[] = useDemo()
      ? (demoProjects as Project[])
      : await fetchCollection<Project>('projects', { populate: 'image', sort: 'order:asc' });
    return raw.map((p) => ({ ...p, image: resolveMedia(p.image, p.name), details: resolveBlocks(p.details) }));
  });
}

/** All blog posts, newest first. */
export function getBlogs(): Promise<Blog[]> {
  return once('blogs', async () => {
    const raw: Blog[] = useDemo()
      ? (demoBlogs as Blog[])
      : await fetchCollection<Blog>('blogs', { populate: 'image', 'sort[0]': 'publishedDate:desc', 'sort[1]': 'createdAt:asc' });
    return raw.map((b) => ({ ...b, image: resolveMedia(b.image, b.name), details: resolveBlocks(b.details) }));
  });
}

/** Projects whose category matches (case-insensitive), in display order. */
export async function getProjectsByCategory(category: string, limit?: number): Promise<Project[]> {
  const key = category.trim().toLowerCase();
  const list = (await getProjects()).filter((p) => p.category.trim().toLowerCase() === key);
  return limit ? list.slice(0, limit) : list;
}

/** "July 13, 2026" — the date format used by the original design. */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
