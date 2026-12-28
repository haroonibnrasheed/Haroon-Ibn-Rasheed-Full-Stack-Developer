import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const rootHtml = await readFile(join(dist, 'index.html'), 'utf8');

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

await writeFile(join(dist, '404.html'), withPrivateMetadata('Page Not Found | Haroon Ibn Rasheed'), 'utf8');

console.log(`Generated ${routes.length} private GitHub Pages route documents and a noindex 404 page.`);
