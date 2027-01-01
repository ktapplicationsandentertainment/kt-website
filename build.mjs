// Builds the whole site from data/ and content/ into dist/. No packages needed: run `npm run build`.
import fs from 'node:fs';
import path from 'node:path';
const read = p => fs.readFileSync(p, 'utf8'), json = p => JSON.parse(read(p));
const apps = json('data/apps.json'), tools = json('data/tools.json'), policies = json('data/policies.json'), { contact, cloudflareCountToken: countToken } = json('data/site.json');
const SITE = 'https://www.ktapplicationsandentertainment.com', NAME = 'KT Applications and Entertainment';
const COMPANY_POLICY = 'kt-applications-and-entertainment-privacy-policy';
const OUT = 'dist', errors = [], notes = [], pages = new Map();
if (countToken && !/^[0-9a-f]{32}$/.test(countToken)) errors.push('cloudflareCountToken in data/site.json should be 32 letters and numbers');
// Counts visits to each page with Cloudflare Web Analytics: free, no cookies. Only on the site's own pages, not inside the games.
// "send" goes through our own address, because Cloudflare refuses the counts at its usual one (January 2027).
const COUNTER = countToken ? `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${countToken}", "send": {"to": "/cdn-cgi/rum"}}'></script>` : '';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const by = st => apps.filter(a => a.status === st), store = id => `https://play.google.com/store/apps/details?id=${id}`;

function page(slug, title, desc, body, nav = '', image = 'logo.webp') {
  if (pages.has(slug)) errors.push(`Two pages share the address /${slug}`);
  const url = `${SITE}/${slug === 'index' ? '' : slug}`;
  const link = (h, t) => `<a href="${h}"${nav === h ? ' aria-current="page"' : ''}>${t}</a>`;
  pages.set(slug, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}${slug === 'index' ? '' : ' | ' + NAME}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="icon" href="/img/logo.webp"><link rel="stylesheet" href="/style.css">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/img/${image}"><meta property="og:url" content="${url}">
</head><body><a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar"><a class="brand" href="/"><img src="/img/logo.webp" alt="" width="44" height="44"><span>${NAME}</span></a>
<nav aria-label="Main">${link('/games-and-apps', 'Games')}${link('/lab', 'The Lab')}${link('/developer-tools', 'Tools')}${link('/about', 'About')}${link('/contact', 'Contact')}</nav></div></header>
<main id="main" class="wrap">${body}</main>
<footer><div class="wrap"><p>&copy; ${new Date().getFullYear()} KT Applications and Entertainment LLC</p><p><a href="/privacy-policies">Privacy policies</a> <a href="/contact">Contact</a></p></div></footer>
${COUNTER}</body></html>`);
}
const card = a => `<a class="card" href="/${a.slug}">${a.image ? `<img src="/img/${a.image}" alt="" width="${a.imageSize?.[0] ?? 1200}" height="${a.imageSize?.[1] ?? 600}" loading="lazy">` : `<span class="plate" aria-hidden="true">${esc(a.name)}</span>`}<span class="cardtext"><strong>${esc(a.name)}</strong><span>${esc(a.card)}</span></span></a>`;
const grid = list => `<div class="grid">${list.map(card).join('')}</div>`;

// ---- apps
const seen = new Map();
for (const a of apps) {
  if (!['lab', 'web', 'play', 'retired'].includes(a.status)) errors.push(`${a.name}: unknown status "${a.status}"`);
  if (a.status === 'retired') continue;
  for (const id of [a.store, a.demo].filter(Boolean)) { if (seen.has(id)) errors.push(`${a.name} and ${seen.get(id)} share the store link ${id}`); seen.set(id, a.name); }
  if (a.status === 'play' && !a.store) errors.push(`${a.name} is marked "play" but has no store ID`);
  if (['lab', 'web'].includes(a.status) && !a.play) errors.push(`${a.name} is marked "${a.status}" but has no "play" address`);
  if (a.status === 'play' && !a.policy) errors.push(`${a.name} has no privacy policy`);
  const buttons = [a.store && `<a class="btn" href="${store(a.store)}">Get it on Google Play</a>`, a.demo && `<a class="btn alt" href="${store(a.demo)}">Try the free demo</a>`].filter(Boolean).join('');
  const f = `content/apps/${a.slug}.html`;
  if (!fs.existsSync(f)) { errors.push(`${a.name}: missing ${f}`); continue; }
  page(a.slug, a.name, a.card, `<article><h1>${esc(a.name)}</h1>${buttons ? `<p class="buttons">${buttons}</p>` : ''}
${a.play ? `<iframe class="game${a.wide ? ' wide' : ''}" src="${esc(a.play)}" title="${esc(a.name)}" allow="autoplay; fullscreen" loading="lazy"></iframe><p class="buttons play-touch"><a class="btn" href="${esc(a.play)}">Play now, full screen</a></p><p class="play-frame"><a href="${esc(a.play)}">Open the game on its own page</a></p>` : a.image ? `<img class="hero" src="/img/${a.image}" alt="${esc(a.name)} artwork" width="${a.imageSize?.[0]}" height="${a.imageSize?.[1]}">` : ''}
<div class="prose">${read(f)}</div>${a.policy ? `<p class="small"><a href="/${a.policy}">${esc(a.name)} privacy policy</a></p>` : ''}</article>`, a.status === 'lab' ? '/lab' : '/games-and-apps', a.image);
}
// ---- main pages
const play = by('play'), web = by('web'), lab = by('lab'), tryable = play.filter(a => a.play);
page('index', NAME, 'Low-cost Android games with no ads, no subscriptions and no data collection.', `<section class="intro"><h1>Buy it once. Play in peace.</h1><p>Small games and apps with no ads, no subscriptions and no data collection.</p><p class="buttons"><a class="btn" href="/games-and-apps">See the games</a></p></section><h2>Start with one of these</h2>${grid(play.slice(0, 6))}`);
page('games-and-apps', 'Games and Apps', 'Every KT game and app you can play today.', `<h1>Games and apps</h1><h2>On Google Play</h2>${grid(play)}${web.length ? `<h2>Free in your browser</h2>${grid(web)}` : ''}<h2>Websites</h2><ul class="links"><li><a href="https://history-map-afh.pages.dev/">History Map</a>: political boundaries through history.</li><li><a href="https://inspec-spc.pages.dev/">InSpec SPC</a>: statistical process control tools.</li></ul>`, '/games-and-apps');
page('lab', 'The Lab', 'New games and apps, free to try in your browser.', `<h1>The Lab</h1><p class="lead">New games and apps get tried out here first, free in your browser. The ones people like most become full Android apps.</p>${lab.length ? grid(lab) : '<p class="empty">Nothing in the Lab yet.</p>'}${tryable.length ? `<h2>Try before you buy</h2><p>These games are on Google Play. Play them here first.</p>${grid(tryable)}` : ''}`, '/lab');
page('developer-tools', 'Developer Tools', 'Free image tools that run in your browser.', `<h1>Developer tools</h1><p class="lead">Free image tools. Your files are processed in your browser and never uploaded.</p><ul class="toollist">${tools.map(t => `<li><a href="/${t.slug}">${esc(t.name)}</a><span>${esc(t.card)}</span></li>`).join('')}</ul>`, '/developer-tools');
for (const t of tools) page(t.slug, t.name, t.card, `<article><h1>${esc(t.name)}</h1><div class="tool">${read(`content/tools/${t.slug}.html`)}</div><div class="prose">${read(`content/tools/${t.slug}.about.html`)}</div></article>`, '/developer-tools');
page('about', 'About', 'Why KT Applications and Entertainment makes games without ads or tracking.', `<h1>Who we are</h1><div class="prose">${read('content/pages/about.html')}</div>`, '/about');
if (!countToken) notes.push('Visits are not being counted. Add cloudflareCountToken to data/site.json.');
if (!contact) notes.push('No contact address yet. Set "contact" in data/site.json.');
page('contact', 'Contact', 'Contact KT Applications and Entertainment.', `<h1>Contact us</h1><p class="lead">${contact ? `Email <a href="mailto:${esc(contact)}">${esc(contact)}</a>` : 'Contact details are coming soon.'}</p>`, '/contact');
// ---- privacy policies: never delete these, Google Play listings link to them
for (const p of policies) page(p.slug, `${p.name} Privacy Policy`, `Privacy policy for ${p.name}.`, `<article class="prose policy">${read(`content/policies/${p.slug}.html`)}</article>`);
page('privacy-policies', 'Privacy Policies', 'Privacy policies for this website and every KT app.', `<h1>Privacy policies</h1><ul class="links cols">${[...policies].sort((a, b) => (b.slug === COMPANY_POLICY) - (a.slug === COMPANY_POLICY) || a.name.localeCompare(b.name)).map(p => `<li><a href="/${p.slug}">${p.slug === COMPANY_POLICY ? 'This website' : esc(p.name)}</a></li>`).join('')}</ul>`);
page('404', 'Page not found', 'That page is not here.', `<h1>That page isn't here</h1><p class="lead"><a href="/games-and-apps">See the current games</a></p>`);

// ---- redirects for old addresses
const redirects = new Map([['/home', '/'], ['/cart', '/'], ['/about-1', '/about'], ['/coming-soon', '/lab'], ...by('retired').map(a => ['/' + a.slug, a.movedTo ?? '/games-and-apps'])]);
// ---- checks
const ok = h => { const p = h.split(/[?#]/)[0]; return p === '/' || pages.has(p.slice(1)) || redirects.has(p) || fs.existsSync('static' + p); };
for (const [slug, html] of pages) for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!ok(m[1])) errors.push(`/${slug} links to ${m[1]}, which doesn't exist`);
for (const old of read('data/old-addresses.txt').split(/\r?\n/).filter(Boolean)) if (!ok(old)) errors.push(`Old address ${old} no longer works`);
if (errors.length) { console.error('Not published. Fix these first:\n- ' + errors.join('\n- ')); process.exit(1); }
// ---- write
fs.rmSync(OUT, { recursive: true, force: true }); fs.cpSync('static', OUT, { recursive: true });
for (const [slug, html] of pages) fs.writeFileSync(path.join(OUT, slug + '.html'), html);
fs.writeFileSync(`${OUT}/_redirects`, [...redirects].map(([a, b]) => `${a} ${b} 302`).join('\n') + '\n');
fs.writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages.keys()].filter(s => s !== '404').map(s => `<url><loc>${SITE}/${s === 'index' ? '' : s}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${pages.size} pages: ${play.length} on Google Play, ${web.length} web, ${lab.length} in the Lab (plus ${tryable.length} to try before buying), ${by('retired').length} retired. All links OK.`);
for (const n of notes) console.log('Note: ' + n);
