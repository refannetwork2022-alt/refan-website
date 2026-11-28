import type { VercelRequest, VercelResponse } from '@vercel/node';

// robots.txt and sitemap.xml, built from the address the site is opened on (refan-website.vercel.app today, ReFAN's
// own domain later), so they never point at the wrong site. vercel.json sends /robots.txt and /sitemap.xml here.

const PAGES: Array<{ path: string; priority: string; changefreq: string }> = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/about', priority: '0.9', changefreq: 'monthly' },
  { path: '/about/overview', priority: '0.8', changefreq: 'monthly' },
  { path: '/programs', priority: '0.9', changefreq: 'monthly' },
  { path: '/stories', priority: '0.8', changefreq: 'weekly' },
  { path: '/blog', priority: '0.8', changefreq: 'weekly' },
  { path: '/gallery', priority: '0.7', changefreq: 'weekly' },
  { path: '/get-involved', priority: '0.8', changefreq: 'monthly' },
  { path: '/donate', priority: '0.9', changefreq: 'monthly' },
  { path: '/contact', priority: '0.7', changefreq: 'yearly' },
  { path: '/register', priority: '0.5', changefreq: 'yearly' },
];

export default function handler(req: VercelRequest, res: VercelResponse) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'refan-website.vercel.app');
  const site = `https://${host}`;
  res.setHeader('Cache-Control', 'public, max-age=3600');

  if (req.query.file === 'robots') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.status(200).send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /admin-login',
        'Disallow: /admin-access/',
        '',
        `Sitemap: ${site}/sitemap.xml`,
        '',
      ].join('\n'),
    );
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const urls = PAGES.map(
    (p) => `  <url>\n    <loc>${site}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`,
  ).join('\n');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
