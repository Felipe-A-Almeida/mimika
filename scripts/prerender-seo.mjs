import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const SITE_ORIGIN = 'https://mimika.com.br';

const routes = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'src', 'seo', 'routes.json'), 'utf8'),
);

function canonicalUrl(routePath) {
  return routePath === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${routePath}`;
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;');
}

function replaceTag(html, pattern, replacement) {
  return html.replace(pattern, replacement);
}

function upsertMeta(html, attr, name, content) {
  const pattern = new RegExp(`<meta ${attr}="${name}"[^>]*>`, 'i');
  const tag = `<meta ${attr}="${name}" content="${escapeHtml(content)}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function upsertLink(html, rel, href) {
  const pattern = new RegExp(`<link rel="${rel}"[^>]*>`, 'i');
  const tag = `<link rel="${rel}" href="${href}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function applySeo(html, route) {
  const url = canonicalUrl(route.path);
  let next = html;

  next = replaceTag(next, /<title>.*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`);
  next = upsertMeta(next, 'name', 'description', route.description);
  next = upsertLink(next, 'canonical', url);
  next = upsertMeta(next, 'property', 'og:title', route.title);
  next = upsertMeta(next, 'property', 'og:description', route.description);
  next = upsertMeta(next, 'property', 'og:url', url);
  next = upsertMeta(next, 'name', 'twitter:title', route.title);
  next = upsertMeta(next, 'name', 'twitter:description', route.description);

  return next;
}

function stripHomepageStructuredData(html) {
  return html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
}

const baseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

for (const route of routes) {
  if (route.path === '/') continue;

  let html = applySeo(baseHtml, route);
  html = stripHomepageStructuredData(html);

  const outputDir = path.join(distDir, route.path.slice(1));
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, 'index.html'), html);
  console.log(`prerender-seo: ${route.path} -> ${path.relative(rootDir, outputDir)}/index.html`);
}

console.log(`prerender-seo: ${routes.length - 1} route(s) generated`);
