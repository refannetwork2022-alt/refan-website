import type { VercelRequest, VercelResponse } from '@vercel/node';
import { moveImages } from './_lib/imageMoves.js';
import { sized } from './_lib/imageSize.js';

// Link previews for shared items: /?voice=3, /?story=ID, /?announcement=ID, /?program=1, /?blog=ID (and /share?...).
// WhatsApp, Facebook, LinkedIn... don't run the site's JavaScript, so they only see index.html's generic
// title and no picture. vercel.json sends those URLs here; we serve the normal site page (index.html) with the
// item's own title, text and photo in its Open Graph tags, so previews are right and visitors see the site as usual.

type Fields = Record<string, any>;

const projectId = () => process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '';
const apiKey = () => process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || '';

// Firestore REST values -> plain JS
const plain = (v: any): any => {
  if (!v || typeof v !== 'object') return v;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(plain);
  if ('mapValue' in v) return fieldsToObject(v.mapValue.fields || {});
  return null;
};
const fieldsToObject = (fields: Fields) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, plain(v)]));

async function getDoc(path: string): Promise<Record<string, any> | null> {
  const id = projectId();
  if (!id) return null;
  const key = apiKey();
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${id}/databases/(default)/documents/${path}${key ? `?key=${encodeURIComponent(key)}` : ''}`);
  if (!res.ok) return null;
  const json = await res.json();
  return json?.fields ? fieldsToObject(json.fields) : null;
}

const stripHtml = (html: string) =>
  String(html || '')
    .replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

// Blog posts written in blocks keep their content as JSON ([{ type: 'text', value }, { type: 'image', url }...]);
// the preview uses the text blocks only.
const blogText = (content: string) => {
  try {
    const blocks = JSON.parse(content);
    if (Array.isArray(blocks)) return blocks.filter((b) => b?.type !== 'image' && b?.type !== 'video').map((b) => String(b?.value || '')).join(' ');
  } catch { /* plain HTML/text */ }
  return content;
};

// A post without a cover photo uses the first photo inside it for the preview (instead of the ReFAN logo).
const blogFirstImage = (content: string): string => {
  try {
    const blocks = JSON.parse(content);
    if (Array.isArray(blocks)) return String(blocks.find((b) => b?.type === 'image' && b?.url)?.url || '');
  } catch { /* plain HTML/text */ }
  return (String(content || '').match(/<img[^>]+src="([^"]+)"/i) || [])[1] || '';
};

// Cloudinary photos are sent as a 1200px JPEG: link previews (WhatsApp especially) skip big or WebP/AVIF images.
const previewImage = (url: string): string =>
  /res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(url)
    ? url.replace(/\/image\/upload\/(?:(?:[a-z]{1,3}_[^/,]+,?)+\/)?/, '/image/upload/f_jpg,q_auto,w_1200,c_limit/')
    : url;

// Home page: the settings its first screen needs (hero, top message, texts, maintenance) go into the page as
// window.__REFAN_BOOT__ (read by src/lib/boot.ts), and the hero photo starts downloading at once. A slow database
// never holds the page up: after 1.5 s the page goes out without them and loads them itself, as before.
async function homeBoot(): Promise<{ script: string; preload: string }> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500));
  const data = await Promise.race([
    Promise.all([getDoc('settings/home'), getDoc('settings/hero'), getDoc('settings/site')]),
    timeout,
  ]).catch(() => null);
  if (!data) return { script: '', preload: '' };
  const [home, hero, site] = data;
  const boot = moveImages({ home: home || undefined, hero: hero || undefined, site: site || undefined });
  const json = JSON.stringify(boot).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const heroImage = sized(String(boot.hero?.heroImage || '/holi.jpg'), 1600);
  return {
    script: `<script>window.__REFAN_BOOT__=${json};</script>`,
    preload: `<link rel="preload" as="image" href="${esc(heroImage)}" fetchpriority="high" />`,
  };
}

const shorten = (text: string, max = 200) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

const esc = (s: string) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const DEFAULT_TITLE = 'ReFAN - From Loss to Legacy in Dzaleka Refugee Camp';
const DEFAULT_DESCRIPTION = 'Self-funded by refugees, powered by hope. Join us in turning grief into resilience for orphaned children and widows in Dzaleka Refugee Camp.';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'refan-website.vercel.app');
  const site = `https://${host}`;
  const q = req.query;
  const one = (v: unknown) => (Array.isArray(v) ? v[0] : v) as string | undefined;

  let title = DEFAULT_TITLE;
  let description = DEFAULT_DESCRIPTION;
  let image = '';
  let target = '/';

  try {
    const voice = one(q.voice);
    const story = one(q.story);
    const announcement = one(q.announcement);
    const program = one(q.program);
    const blog = one(q.blog);

    if (voice !== undefined && /^\d+$/.test(voice)) {
      target = `/?voice=${voice}`;
      const home = await getDoc('settings/home');
      const t = home?.testimonials?.[Number(voice)];
      if (t) {
        title = `${stripHtml(t.name) || 'A voice'} — Voices from ReFAN`;
        description = shorten(stripHtml(t.quote)) || description;
        image = t.image || '';
      }
    } else if (story && /^[\w-]{1,100}$/.test(story)) {
      target = `/?story=${encodeURIComponent(story)}`;
      const s = await getDoc(`stories/${story}`);
      if (s) {
        title = stripHtml(s.title) || title;
        description = shorten(stripHtml(s.subtitle || s.excerpt || s.content)) || description;
        image = s.image || '';
      }
    } else if (announcement && /^[\w-]{1,100}$/.test(announcement)) {
      target = `/?announcement=${encodeURIComponent(announcement)}`;
      const a = await getDoc(`announcements/${announcement}`);
      if (a) {
        title = stripHtml(a.title) || title;
        description = shorten(stripHtml(a.subtitle || a.content)) || description;
        image = a.image || '';
      }
    } else if (program !== undefined && /^\d+$/.test(program)) {
      target = `/?program=${program}`;
      const settings = await getDoc('settings/programs');
      const p = settings?.programs?.[Number(program)];
      if (p) {
        title = `${stripHtml(p.title)} — ReFAN Programs`;
        description = shorten(stripHtml(p.description)) || description;
        image = p.image || '';
      }
    } else if (blog && /^[\w-]{1,100}$/.test(blog)) {
      target = `/?blog=${encodeURIComponent(blog)}`;
      const b = await getDoc(`blog_posts/${blog}`);
      if (b) {
        title = stripHtml(b.title) || title;
        description = shorten(stripHtml(b.excerpt || blogText(b.content))) || description;
        image = b.image || blogFirstImage(b.content);
      }
    }
  } catch (error) {
    console.error('share preview:', error);
  }

  // Link previews need a full URL; site-relative images ("/photo.jpg") get the site address in front.
  image = moveImages(image); // old ImgBB links -> their Cloudinary copies
  if (image && image.startsWith('/')) image = site + encodeURI(image);
  if (!/^https?:\/\//i.test(image)) image = `${site}/logo.png`;
  image = previewImage(image);
  const url = `${site}${target}`;

  const meta = `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="ReFAN" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${esc(image)}" />
    <meta property="og:url" content="${esc(url)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${esc(image)}" />`;

  const isHome = target === '/';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // index.html points at this deployment's script files; Vercel's CDN cache is per deployment, so the home page
  // can be kept for a minute (and refreshed in the background) without ever pointing at old files.
  res.setHeader('Cache-Control', isHome ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=600' : 'no-cache');

  try {
    const [page, boot] = await Promise.all([
      fetch(`${site}/index.html`),
      isHome ? homeBoot() : Promise.resolve({ script: '', preload: '' }),
    ]);
    if (!page.ok) throw new Error(`index.html ${page.status}`);
    const html = (await page.text())
      .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
      .replace(/<meta\s+(name|property)="(description|og:[^"]+|twitter:[^"]+)"[^>]*>\s*/gi, '')
      .replace(/<\/head>/i, `    ${meta}
    ${boot.preload}
    ${boot.script}
  </head>`);
    res.status(200).send(html);
    return;
  } catch (error) {
    console.error('share page: could not load index.html', error);
  }

  // Fallback: a small page with the preview tags that forwards to the site home.
  res.status(200).send(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${meta}
<meta http-equiv="refresh" content="0; url=${esc(site)}/" />
</head>
<body><p><a href="${esc(site)}/">Continue to ReFAN</a></p></body>
</html>`);
}
