# Veko: Creative Agency Astro Theme

Veko is a creative digital agency theme for [Astro](https://astro.build), with a split-screen layout, smooth GSAP-powered interactions, and a portfolio and blog managed in [Strapi](https://strapi.io).

**Live demo:** https://veko-astro-theme.vercel.app

## Features

- Astro 7, fully static output (no client framework)
- Pages: Home, About, Projects, Project details, Blog, Blog post, Contact, 404
- Projects and blog posts come from **Strapi 5** (REST API, Blocks rich text, media)
- Works out of the box with bundled demo content, so you can try it before connecting a CMS
- Home page services list the matching projects automatically (by project category)
- Scroll, text and hover animations, sticky sections, mobile menu, slider and FAQ accordion
- Contact form that posts to any form endpoint (Formspree, Basin, Getform, …)
- SEO: unique titles and descriptions, canonical URLs, Open Graph and Twitter cards
- Strapi MCP server enabled, so AI clients can manage projects and posts

## Quick start

```sh
npm install
npm run dev
```

Open http://localhost:4321. Without `STRAPI_URL`, the site uses the demo content in `src/data/`.

| Command           | Action                                  |
| :---------------- | :-------------------------------------- |
| `npm run dev`     | Start the dev server on localhost:4321  |
| `npm run build`   | Build the production site into `dist/`  |
| `npm run preview` | Preview the production build            |

## Connect Strapi

The Strapi project is in [`strapi/`](./strapi). It contains two collection types:

| Collection | Fields | Used on |
| :--------- | :----- | :------ |
| **Project** | name, slug, order, image, category, timeline, scope, details (Blocks) | Projects page, `/projects/[slug]`, home Services |
| **Blog** | name, slug, publishedDate, readTime, category, author, image, details (Blocks) | Blog page, `/blogs/[slug]` |

### 1. Run Strapi and import the demo content

```sh
cd strapi
npm install
cp .env.example .env   # then replace every "tobemodified" value with a random secret
npm run seed           # imports 8 projects, 6 posts and their images
npm run develop        # http://localhost:1337/admin
```

`npm run seed` also gives the **Public** role read access (`find`, `findOne`) to projects and blogs, so the site can read them without a token. Use `npm run seed -- --force` to replace existing entries.

### 2. Point Astro at Strapi

Create `.env` in the theme root (see `.env.example`):

```sh
STRAPI_URL=http://localhost:1337
# STRAPI_API_TOKEN=   only if you keep the Public role closed (use a read-only token)
```

Restart `npm run dev`. Pages are generated from Strapi at build time; if `STRAPI_URL` is set and Strapi can't be reached, the build stops with a clear error instead of publishing stale content.

### Content notes

- **Order:** projects are sorted by `order` (ascending), blog posts by `publishedDate` (newest first).
- **Home services:** each service in [`src/data/services.ts`](./src/data/services.ts) shows the projects whose `category` equals its `projectCategory` (2 on desktop, 1 in the mobile slider).
- **Rich text:** the `details` field uses Strapi Blocks. Headings, paragraphs, lists, quotes, images, links and bold/italic are rendered with the theme's existing styles.
- **Images:** media URLs from the local upload provider (`/uploads/...`) are prefixed with `STRAPI_URL`; absolute URLs (Strapi Cloud, S3, Cloudinary) are used as is.

## Strapi MCP server

The built-in [Strapi MCP server](https://docs.strapi.io/cms/features/strapi-mcp-server) is enabled with `MCP_ENABLED=true` in `strapi/.env` and listens at `POST /mcp`. It exposes tools such as `list_project`, `create_project`, `publish_project`, `update_blog` and the Media Library tools.

1. In the Strapi admin settings, create an **Admin token** (not a Content API token; see the [MCP docs](https://docs.strapi.io/cms/features/strapi-mcp-server)). Give it only the permissions it needs, for example Content Manager on Project and Blog.
2. Connect your MCP client, for example Claude Code:

   ```sh
   claude mcp add strapi-mcp --transport http http://localhost:1337/mcp -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
   ```

The MCP server can't create content types or upload new files; use the admin panel (or `npm run seed`) for those.

## Deploy

### Strapi

Deploy the `strapi/` folder to [Strapi Cloud](https://strapi.io/cloud) (`npm run deploy` inside `strapi/`) or to any Node host with a persistent database (PostgreSQL recommended in production). After deploying, run the seed once or add your own content, and keep the Public role's read access (or create a read-only API token).

### Astro on Vercel

1. Import the repository in Vercel (the framework is detected automatically).
2. Add environment variables: `STRAPI_URL`, optional `STRAPI_API_TOKEN`, `PUBLIC_FORM_ENDPOINT`, and `SITE_URL`.
3. Deploy.

Because the site is static, add a **Deploy Hook** in Vercel (Settings → Git → Deploy Hooks) and call it from a Strapi **Webhook** (Settings → Webhooks, events: entry publish / unpublish / delete) so the site rebuilds when content changes.

## Customize

| What | Where |
| :--- | :---- |
| Site name, default title and description, social links | [`src/config/site.ts`](./src/config/site.ts) |
| Navigation links | `navLinks` in [`src/config/site.ts`](./src/config/site.ts) |
| Home services | [`src/data/services.ts`](./src/data/services.ts) |
| Page sections | [`src/components/`](./src/components) (`home/`, `about/`, `layout/`, `cms/`) |
| Styles | [`src/styles/`](./src/styles) |
| Images and fonts | [`public/images/`](./public/images), [`public/fonts/`](./public/fonts) |

## Project structure

```text
/
├── public/              # images, fonts, interaction scripts
├── src/
│   ├── components/      # layout (nav, footer), cms (cards, rich text), page sections
│   ├── config/site.ts   # site settings
│   ├── data/            # demo content (also imported by the Strapi seed) + services
│   ├── layouts/         # BaseLayout (head/SEO) and SiteLayout (two-panel shell)
│   ├── lib/             # Strapi client and content API
│   ├── pages/           # routes, including projects/[slug] and blogs/[slug]
│   ├── scripts/         # contact form handler
│   └── styles/          # global CSS
└── strapi/              # Strapi 5 CMS (content types, seed script, MCP config)
```

## Credits

Design by [Glimix Studio](https://glimix.studio). Animations use [GSAP](https://gsap.com).
