import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const rootHtml = await readFile(join(dist, 'index.html'), 'utf8');

function withPrivateMetadata(title) {
  let html = rootHtml;
  html = html.replace(/<title>[\\s\\S]*?<\\/title>/i, `<title>${title}</title>`);
  html = html.replace(
    /<meta name="robots" content="[^"]*"\\s*\\/>/i,
    '<meta name="robots" content="noindex,nofollow" />'
  );
  html = html.replace(/\\s*<link rel="canonical" href="[^"]*"\\s*\\/>/i, '');
  return html;
}

const routes = [
  { path: 'account', title: 'Account Login | Haroon Ibn Rasheed' },
  { path: 'admin', title: 'Admin Dashboard | Haroon Ibn Rasheed' },
  { path: 'admin/login', title: 'Admin Login | Haroon Ibn Rasheed' },
];

for (const route of routes) {
  const directory = join(dist, route.path);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), withPrivateMetadata(route.title), 'utf8');
}

// GitHub Pages uses this document for unknown paths. Keep it out of search.
await writeFile(join(dist, '404.html'), withPrivateMetadata('Page Not Found | Haroon Ibn Rasheed'), 'utf8');

console.log(`Generated ${routes.length} private GitHub Pages route documents and a noindex 404 page.`);
