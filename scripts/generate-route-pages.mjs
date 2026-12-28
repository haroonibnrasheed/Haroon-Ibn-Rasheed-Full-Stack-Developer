import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const rootHtml = await readFile(join(dist, 'index.html'), 'utf8');
const siteBase = 'https://haroonibnrasheed.github.io/Haroon-Ibn-Rasheed-Full-Stack-Developer/';
const relativeBase = '/Haroon-Ibn-Rasheed-Full-Stack-Developer/';

function replaceElement(html, startToken, endToken, replacement) {
  const start = html.indexOf(startToken);
  if (start < 0) throw new Error(`Could not find ${startToken} in built index.html`);
  const end = html.indexOf(endToken, start);
  if (end < 0) throw new Error(`Could not find ${endToken} after ${startToken}`);
  return html.slice(0, start) + replacement + html.slice(end + endToken.length);
}

function withPrivateMetadata(title) {
  let html = replaceElement(rootHtml, '<title>', '</title>', `<title>${title}</title>`);
  html = replaceElement(
    html,
    '<meta name="robots"',
    '/>',
    '<meta name="robots" content="noindex,nofollow" />'
  );
  html = replaceElement(html, '<link rel="canonical"', '/>', '');
  return html;
}

const privateRoutes = [
  { path: 'account', title: 'Account Login | Haroon Ibn Rasheed' },
  { path: 'admin', title: 'Admin Dashboard | Haroon Ibn Rasheed' },
  { path: 'admin/login', title: 'Admin Login | Haroon Ibn Rasheed' },
];

for (const route of privateRoutes) {
  const directory = join(dist, route.path);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), withPrivateMetadata(route.title), 'utf8');
}
await writeFile(join(dist, '404.html'), withPrivateMetadata('Page Not Found | Haroon Ibn Rasheed'), 'utf8');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function safeHttpUrl(value) {
  try {
    const url = new URL(String(value ?? ''));
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

const fallbackProjects = [
  {
    slug: 'haroon-ibn-rasheed-online-quran-academy',
    title: 'Haroon Ibn Rasheed Online Quran Academy',
    category: 'Quran Academy Platforms',
    description: 'A website for an online Quran academy. It lists one-to-one lessons for children and adults. Courses include Noorani Qaida, Quran reading, Tajweed, Hifz and Islamic Studies. Visitors can read about course options and send an enquiry to the academy.',
    live_demo_url: 'https://haroonibnrasheedonlinequranacadmey.github.io/Haroon-Ibn--Rasheed-Online-Quran-Acadmey/',
    technology_stack: [],
  },
  {
    slug: 'meeqan-travel-tours',
    title: 'Meeqan Travel & Tours',
    category: 'Websites',
    description: 'A travel website for Hajj and Umrah enquiries. It also lists hotels in Makkah and Madinah, flight enquiries and holiday tours. The site groups travel information so visitors can review options before contacting the team.',
    live_demo_url: 'https://haroonibnrasheedonlinequranacadmey.github.io/meeqan-travel-tours/index.html',
    technology_stack: [],
  },
  {
    slug: 'ahsecomx',
    title: 'AHSecomX',
    category: 'Websites',
    description: 'A business website for e-commerce growth and marketplace support. It covers Amazon, Walmart, eBay, Etsy, Shopify, TikTok Shop and Temu. Its service pages describe help with marketplace accounts, store operations, product listings and advertising.',
    live_demo_url: 'https://ahsecomx.github.io/AHSecomX/',
    technology_stack: [],
  },
  {
    slug: 'hifznexa',
    title: 'HifzNexa',
    category: 'Quran Academy Platforms',
    description: 'A Quran reading and Hifz app. It includes ayah tracking, revision plans, bookmarks and recitation practice. It supports Urdu, Arabic and English. Its tools help users review lessons and keep a record of revision.',
    live_demo_url: 'https://hifznexa.github.io/HifzNexa/',
    technology_stack: [],
  },
  {
    slug: 'kwishiqbal',
    title: 'KwishIqbal',
    category: 'Websites',
    description: 'A web developer portfolio with a skills list, project examples, service details, custom quote options and a contact form. It highlights frontend, backend, database and delivery tools, with example websites for education, travel and professional services.',
    live_demo_url: 'https://haroonibnrasheedonlinequranacadmey.github.io/KwishIqbal/',
    technology_stack: [],
  },
];

async function readPublishedProjects() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    console.warn('Supabase build credentials are missing; using the verified project fallback list.');
    return fallbackProjects;
  }

  try {
    const endpoint = new URL('/rest/v1/projects', supabaseUrl);
    endpoint.searchParams.set('select', 'slug,title,description,category,live_demo_url,thumbnail_url,technology_stack,is_published,sort_order,created_at');
    endpoint.searchParams.set('is_published', 'eq.true');
    endpoint.searchParams.set('order', 'sort_order.asc,created_at.desc');
    const response = await fetch(endpoint, { headers: { apikey: publishableKey } });
    if (!response.ok) throw new Error(`Supabase returned HTTP ${response.status}`);
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error('Supabase returned an unexpected projects response.');
    const projects = rows.filter(project =>
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(project.slug ?? '')) &&
      String(project.title ?? '').trim() &&
      String(project.description ?? '').trim()
    );
    if (!projects.length) throw new Error('No published projects with descriptions were returned.');
    console.log(`Loaded ${projects.length} published projects from Supabase for the SEO projects page.`);
    return projects;
  } catch (error) {
    console.warn('Could not load projects from Supabase during the build; using the verified fallback list.', error);
    return fallbackProjects;
  }
}

const projects = await readPublishedProjects();
const projectsUrl = new URL('web-development-projects/', siteBase).href;
const projectsDescription = 'Web development projects by Haroon Ibn Rasheed. See Quran learning, travel, e-commerce and developer websites.';
const defaultShareImage = new URL('images/Modern%20Studio%20Portrait%20with%20MacBook%20and%20Plants.png', siteBase).href;
const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': projectsUrl + '#page',
  url: projectsUrl,
  name: 'Web Development Projects | Haroon Ibn Rasheed Portfolio',
  description: projectsDescription,
  isPartOf: { '@type': 'WebSite', '@id': siteBase + '#website', url: siteBase, name: 'Haroon Ibn Rasheed' },
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        name: project.title,
        description: project.description,
        url: safeHttpUrl(project.live_demo_url) || projectsUrl,
        genre: project.category,
      },
    })),
  },
}).replaceAll('<', '\\u003c');

const cards = projects.map(project => {
  const technologies = Array.isArray(project.technology_stack) ? project.technology_stack : [];
  const demoUrl = safeHttpUrl(project.live_demo_url);
  return `<article class="project-card">
    <p class="category">${escapeHtml(project.category || 'Selected project')}</p>
    <h2>${escapeHtml(project.title)}</h2>
    <p>${escapeHtml(project.description)}</p>
    ${technologies.length ? `<ul class="stack" aria-label="Technologies">${technologies.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}
    ${demoUrl ? `<p class="actions"><a href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer">Open live project <span aria-hidden="true">↗</span></a></p>` : ''}
  </article>`;
}).join('');

const projectsHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#080b14">
<meta name="author" content="Haroon Ibn Rasheed">
<meta name="robots" content="index,follow,max-image-preview:large">
<title>Web Development Projects | Haroon Ibn Rasheed Portfolio</title>
<meta name="description" content="${escapeHtml(projectsDescription)}">
<link rel="canonical" href="${projectsUrl}">
<link rel="icon" type="image/svg+xml" href="${relativeBase}logos/hir-favicon.svg">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Haroon Ibn Rasheed">
<meta property="og:title" content="Web Development Projects | Haroon Ibn Rasheed Portfolio">
<meta property="og:description" content="${escapeHtml(projectsDescription)}">
<meta property="og:url" content="${projectsUrl}">
<meta property="og:image" content="${defaultShareImage}">
<meta property="og:image:alt" content="Haroon Ibn Rasheed portfolio">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${defaultShareImage}">
<script type="application/ld+json">${jsonLd}</script>
<style>
:root{color-scheme:dark;--bg:#080b14;--panel:#101827;--line:rgba(255,255,255,.11);--text:#f4f5fb;--muted:#a8b0c2;--gold:#d6ae72;--cyan:#36d9d0}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 82% 0%,rgba(54,217,208,.09),transparent 36%),var(--bg);color:var(--text);font:16px/1.7 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
main{width:min(1120px,calc(100% - 40px));margin:0 auto;padding:44px 0 80px}
a{color:var(--gold);text-decoration:none}a:hover{color:var(--cyan)}
.back{display:inline-flex;gap:9px;align-items:center;margin-bottom:42px;font-size:14px}
.eyebrow,.category{color:var(--cyan);font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
h1{max-width:820px;font-size:clamp(44px,7vw,76px);line-height:1.03;letter-spacing:-.045em;margin:12px 0 18px}
.intro{max-width:760px;color:var(--muted);font-size:18px;margin:0 0 44px}
.project-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px}
.project-card{display:flex;flex-direction:column;min-height:250px;padding:26px;border:1px solid var(--line);border-radius:22px;background:linear-gradient(145deg,rgba(255,255,255,.045),rgba(255,255,255,.012));}
.project-guidance{margin-top:54px;max-width:800px}.project-guidance h2{font-size:clamp(24px,4vw,34px);line-height:1.2;margin:0 0 14px}.project-guidance p{color:var(--muted);margin:0 0 12px}.project-card h2{font-size:24px;line-height:1.22;margin:6px 0 12px;letter-spacing:-.025em}
.project-card p{color:var(--muted);margin:0 0 14px}
.project-card .category{margin:0;font-size:11px;letter-spacing:.12em}
.stack{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:4px 0 18px}
.stack li{font-size:12px;border:1px solid var(--line);border-radius:999px;padding:3px 10px;color:var(--muted)}
.actions{margin-top:auto!important;padding-top:10px}
.actions a{display:inline-flex;gap:8px;align-items:center;font-weight:650}
.footer{display:flex;flex-wrap:wrap;gap:18px;margin-top:48px;padding-top:24px;border-top:1px solid var(--line);font-size:14px;color:var(--muted)}
@media(max-width:600px){main{padding-top:26px}.project-card{padding:21px}}
</style>
</head>
<body>
<main>
<a class="back" href="${relativeBase}">← Back to HIR Portfolio</a>
<p class="eyebrow">HAROON IBN RASHEED / SELECTED WORK</p>
<h1>Selected Web Development Projects</h1>
<p class="intro">${escapeHtml(projectsDescription)}</p>
<section class="project-grid" aria-label="Selected projects">${cards}</section>
<section class="project-guidance" aria-labelledby="project-guidance-title">
  <h2 id="project-guidance-title">How to explore these projects</h2>
  <p>These examples cover several kinds of digital work. They include Quran learning, travel services, e-commerce support and developer websites. Each summary gives a quick view of the public site and its main purpose.</p>
  <p>Open a live project to review its pages and features. This list is built from projects marked as published in the HIR portfolio manager, so new published work can appear here after the next site deployment.</p>
</section>
<nav class="footer" aria-label="More portfolio pages">
<a href="${relativeBase}#services">Development services</a>
<a href="${relativeBase}#contact">Contact</a>
<a href="${relativeBase}">Portfolio home</a>
</nav>
</main>
</body>
</html>`;

const projectsDirectory = join(dist, 'web-development-projects');
await mkdir(projectsDirectory, { recursive: true });
await writeFile(join(projectsDirectory, 'index.html'), projectsHtml, 'utf8');

// Keep the former short URL working while pointing search engines to the new canonical URL.
const legacyProjectsDirectory = join(dist, 'projects');
await mkdir(legacyProjectsDirectory, { recursive: true });
const legacyRedirect = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="${projectsUrl}">
<meta http-equiv="refresh" content="0;url=${projectsUrl}">
<title>Projects moved | Haroon Ibn Rasheed</title>
</head>
<body><p>The projects page has moved. <a href="${projectsUrl}">Open Web Development Projects</a>.</p></body>
</html>`;
await writeFile(join(legacyProjectsDirectory, 'index.html'), legacyRedirect, 'utf8');

const sitemapPath = join(dist, 'sitemap.xml');
let sitemap = await readFile(sitemapPath, 'utf8');
const sitemapLoc = '<loc>' + projectsUrl + '</loc>';
if (!sitemap.includes(sitemapLoc)) {
  sitemap = sitemap.replace(
    '</urlset>',
    `  <url><loc>${projectsUrl}</loc><lastmod>2026-12-29</lastmod></url>\n</urlset>`
  );
  await writeFile(sitemapPath, sitemap, 'utf8');
}

console.log(`Generated ${privateRoutes.length} private routes, the projects index with ${projects.length} items, and refreshed the sitemap.`);
