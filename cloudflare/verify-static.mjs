import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root=path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)),'public'));
async function walk(dir){return (await Promise.all((await readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.join(dir,e.name)):path.join(dir,e.name)))).flat();}
const files=await walk(root);
assert.ok(files.length>30);
for(const file of files){
  assert.ok(!/\.(php|sqlite|sql|zip|env|toml|ya?ml)$/i.test(file),'Private/server file: '+file);
  if(!/\.(html|css|js|xml|txt)$/.test(file))continue;
  const text=await readFile(file,'utf8');
  assert.ok(!text.includes('127.0.0.1:')&&!text.includes('localhost:'),'Local address: '+file);
  if(!file.endsWith('.html'))continue;
  assert.ok(!text.includes('id="wpadminbar"'),'Admin session content');
  assert.ok(!text.includes('PLAYTT_PRIVATE_DRAFT'),'Draft leak');
  for (const image of text.matchAll(/<img\b[^>]*>/g)) {
    const src=image[0].match(/\bsrc="([^"]+)"/)?.[1];
    // Native core/image SVG blocks use the artwork's intrinsic viewBox ratio.
    // Raster images still require both explicit dimensions.
    if (src?.startsWith('/') && /\.svg(?:\?|$)/.test(src) && !/\b(?:width|height)=/.test(image[0])) {
      const svgPath=path.resolve(root,decodeURIComponent(new URL(src,'https://playtt.tw').pathname).slice(1));
      assert.ok(svgPath.startsWith(root+path.sep), 'SVG outside publication');
      const svg=await readFile(svgPath,'utf8');
      const viewBox=svg.match(/\bviewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
      assert.ok(viewBox?.length===4 && viewBox.every(Number.isFinite) && viewBox[2]>0 && viewBox[3]>0, 'SVG intrinsic dimensions missing: '+src);
      continue;
    }
    assert.match(image[0], /\bwidth="[1-9]\d*"/, 'Image width missing: '+file);
    assert.match(image[0], /\bheight="[1-9]\d*"/, 'Image height missing: '+file);
  }
  for(const match of text.matchAll(/(?:src|href)=["'](\/[^"']*)["']/g)){
    const url=new URL(match[1],'https://playtt.tw');
    const relative=decodeURIComponent(url.pathname).replace(/^\//,'');
    const resolved=path.resolve(root,relative);assert.ok(resolved===root||resolved.startsWith(root+path.sep));
    const target=await stat(resolved);if(target.isDirectory())await stat(path.join(resolved,'index.html'));
  }
}
for(const slug of ['','about/','class/','coaches/','locations/','partner/','luzhou/','linkou/']){
  const html=await readFile(path.join(root,slug,'index.html'),'utf8');
  assert.match(html,/<html lang="zh-TW"/);
  assert.match(html,/name="description"/);
  assert.ok(html.includes('https://playtt.tw'+('/'+slug)), 'Canonical');
  assert.ok(!/name=['"]robots['"][^>]*noindex/.test(html));
  for (const account of ['RrskQMk', '330apKT', 'oS2hbAb']) {
    assert.ok(html.includes(`href="https://lin.ee/${account}"`), `Missing LINE contact ${account} on published page`);
  }
}
// Discover published pages so future routes cannot silently miss the sitemap.
const canonicalOrigin='https://playtt.tw';
const publicUrls=[];
const seoPages = [];
const pageTitles = new Set();
const descriptions = new Set();
for(const file of files.filter(file=>path.basename(file)==='index.html')){
  const html=await readFile(file,'utf8');
  if(/<meta\b[^>]*name=['"]robots['"][^>]*content=['"][^'"]*\bnoindex\b/i.test(html))continue;
  const relative=path.relative(root,path.dirname(file)).split(path.sep).join('/');
  const expected=canonicalOrigin+'/'+(relative?relative+'/':'');
  seoPages.push({html, file, relative, expected});
  const canonical=html.match(/<link\b[^>]*rel=['"]canonical['"][^>]*href=['"]([^'"]+)/i)?.[1];
  assert.equal(canonical,expected,'Canonical URL must match published route: '+file);
  publicUrls.push(expected);
}
const sitemap=await readFile(path.join(root,'sitemap.xml'),'utf8');
assert.match(sitemap,/<urlset\b[^>]*xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9"/);
const sitemapUrls=[...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m=>m[1]);
assert.equal(sitemapUrls.length,new Set(sitemapUrls).size,'Duplicate sitemap URL');
assert.deepEqual([...sitemapUrls].sort(),publicUrls.sort(),'Sitemap must contain exactly the published canonical pages');
for (const {html, file, relative, expected} of seoPages) {
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !pageTitles.has(title), 'Missing or repeated title: ' + file);
  assert.ok(description && !descriptions.has(description), 'Missing or repeated description: ' + file);
  pageTitles.add(title);
  descriptions.add(description);
  assert.equal(html.match(/<h1\b/g)?.length, 1, file);
  assert.ok(html.includes('property="og:title" content="' + title + '"'), file);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
  assert.ok(graph.some(item => item.url === expected && item.name === title), file);
  if (relative) assert.ok(graph.some(item => item['@type'] === 'BreadcrumbList'), file);
  if (['luzhou', 'linkou'].includes(relative)) {
    const venue = graph.find(item => item['@type'] === 'SportsActivityLocation');
    assert.equal(venue?.url, expected);
    assert.ok(html.includes('tel:' + venue.telephone));
    assert.equal((html.match(/<summary>週/g) || []).length, 7);
    assert.ok(html.includes('id="schedule"'));
    for (const from of ['', 'class', 'locations']) {
      const source = await readFile(path.join(root, from, 'index.html'), 'utf8');
      assert.ok(source.includes('href="/' + relative + '/"'));
    }
  }
  if (relative === 'locations') {
    const venues = graph.filter(item => item['@type'] === 'SportsActivityLocation');
    assert.equal(venues.length, 2);
    for (const venue of venues) {
      assert.ok(html.includes('id="' + venue['@id'].split('#')[1] + '"'));
      assert.ok(html.includes('tel:' + venue.telephone));
      await stat(path.join(root, new URL(venue.image).pathname));
    }
  }
}
const robots=await readFile(path.join(root,'robots.txt'),'utf8');
assert.match(robots,/^Sitemap:\s*https:\/\/playtt\.tw\/sitemap\.xml\s*$/m);
assert.ok(!/^Disallow:\s*\/\s*$/m.test(robots),'Public site must allow crawling');
console.log(JSON.stringify({result:'pass',pages:publicUrls.length,sitemapUrls:sitemapUrls.length,files:files.length,scope:'Static publication integrity'}));
