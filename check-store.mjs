// Lists apps whose Google Play page has disappeared. Run on your own computer: npm run check-store
import fs from 'node:fs';
let bad = 0;
for (const a of JSON.parse(fs.readFileSync('data/apps.json', 'utf8')).filter(a => a.status !== 'retired')) for (const id of [a.store, a.demo].filter(Boolean)) {
  const r = await fetch(`https://play.google.com/store/apps/details?id=${id}&hl=en_US&gl=US`).catch(() => ({ status: 'no connection' }));
  if (r.status !== 200) { bad++; console.log(`${a.name} (${id}): ${r.status === 404 ? 'not on Google Play' : 'could not check, ' + r.status}`); }
}
console.log(bad ? `${bad} to look at.` : 'Every store link works.');
