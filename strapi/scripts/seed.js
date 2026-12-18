'use strict';

/**
 * Imports the Veko demo content into Strapi.
 *
 *   npm run seed            # only when the collections are empty
 *   npm run seed -- --force # delete existing projects/blogs first
 *
 * Source data is the theme's demo content:
 *   ../src/data/projects.json, ../src/data/blogs.json  (rich text already in Blocks format)
 *   ../public/images/cms/*                              (images)
 *
 * It also gives the Public role read access ("find", "findOne") to both
 * collection types, so the Astro site can fetch them without a token.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const THEME_ROOT = path.resolve(__dirname, '..', '..');
const DATA_DIR = path.join(THEME_ROOT, 'src', 'data');
const IMAGE_DIR = path.join(THEME_ROOT, 'public');
const FORCE = process.argv.includes('--force');

const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.avif': 'image/avif' };

const uploaded = new Map();

/** Uploads a theme image (e.g. "/images/cms/x.webp") once and returns the file entity. */
async function uploadImage(strapi, publicPath, alternativeText) {
  if (uploaded.has(publicPath)) return uploaded.get(publicPath);
  const source = path.join(IMAGE_DIR, publicPath);
  const name = path.basename(source);
  const ext = path.extname(name).toLowerCase();

  const existing = await strapi.db.query('plugin::upload.file').findOne({ where: { name } });
  if (existing) {
    uploaded.set(publicPath, existing);
    return existing;
  }

  // Work on a copy so the original theme file is never touched.
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'veko-seed-')), name);
  fs.copyFileSync(source, tmp);
  const [file] = await strapi
    .plugin('upload')
    .service('upload')
    .upload({
      files: { filepath: tmp, originalFilename: name, mimetype: MIME[ext] || 'application/octet-stream', size: fs.statSync(tmp).size },
      data: { fileInfo: { name, alternativeText: alternativeText || '', caption: '' } },
    });
  fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
  uploaded.set(publicPath, file);
  return file;
}

/** Replaces local image URLs inside Blocks with the uploaded Strapi file objects. */
async function withUploadedImages(strapi, blocks) {
  const out = [];
  for (const block of blocks) {
    if (block.type === 'image') {
      const file = await uploadImage(strapi, block.image.url, block.image.alternativeText);
      out.push({
        ...block,
        image: {
          name: file.name,
          alternativeText: file.alternativeText,
          url: file.url,
          caption: file.caption,
          width: file.width,
          height: file.height,
          formats: file.formats,
          hash: file.hash,
          ext: file.ext,
          mime: file.mime,
          size: file.size,
          previewUrl: file.previewUrl,
          provider: file.provider,
          createdAt: file.createdAt,
          updatedAt: file.updatedAt,
        },
        children: block.children ?? [{ type: 'text', text: '' }],
      });
    } else out.push(block);
  }
  return out;
}

async function setPublicPermissions(strapi) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  const actions = ['api::project.project.find', 'api::project.project.findOne', 'api::blog.blog.find', 'api::blog.blog.findOne'];
  for (const action of actions) {
    const exists = await strapi.db.query('plugin::users-permissions.permission').findOne({ where: { action, role: role.id } });
    if (!exists) await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
  }
  console.log('Public role: read access to projects and blogs');
}

async function seedCollection(strapi, uid, file, toData) {
  const items = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
  const docs = strapi.documents(uid);
  const count = await docs.count({});
  if (count > 0 && !FORCE) {
    console.log(`${uid}: ${count} entries already exist, skipping (use --force to replace)`);
    return;
  }
  if (FORCE) {
    for (const d of await docs.findMany({ fields: ['documentId'] })) await docs.delete({ documentId: d.documentId });
  }
  for (const item of items) {
    const image = await uploadImage(strapi, item.image.url, item.image.alternativeText);
    const details = await withUploadedImages(strapi, item.details);
    await docs.create({ data: { ...toData(item), image: image.id, details }, status: 'published' });
    console.log(`  + ${item.slug}`);
  }
  console.log(`${uid}: imported ${items.length} entries`);
}

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    await setPublicPermissions(app);
    await seedCollection(app, 'api::project.project', 'projects.json', (p) => ({
      name: p.name, slug: p.slug, order: p.order, category: p.category, timeline: p.timeline, scope: p.scope,
    }));
    await seedCollection(app, 'api::blog.blog', 'blogs.json', (b) => ({
      name: b.name, slug: b.slug, publishedDate: b.publishedDate, readTime: b.readTime, category: b.category, author: b.author,
    }));
  } finally {
    await app.destroy();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
