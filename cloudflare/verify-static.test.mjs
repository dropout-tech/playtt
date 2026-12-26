import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const output=path.join(root,'test-results');
await mkdir(output,{recursive:true});
async function fixture(){
  const dir=await mkdtemp(path.join(output,'sitemap-'));
  await cp(path.join(root,'public'),dir,{recursive:true});
  return dir;
}
function check(dir){return spawnSync(process.execPath,[path.join(root,'verify-static.mjs'),dir],{encoding:'utf8'});}
async function sitemap(dir,edit){const file=path.join(dir,'sitemap.xml');await writeFile(file,edit(await readFile(file,'utf8')));}
test('current publication and sitemap agree',()=>{
  const r=check(path.join(root,'public'));assert.equal(r.status,0,r.stderr);
});
test('new page must be added to sitemap before publication',async()=>{
  const dir=await fixture();await mkdir(path.join(dir,'future'));
  const html=(await readFile(path.join(dir,'about/index.html'),'utf8')).replaceAll('https://playtt.tw/about/','https://playtt.tw/future/');
  await writeFile(path.join(dir,'future/index.html'),html);
  const missing=check(dir);assert.notEqual(missing.status,0);assert.match(missing.stderr,/Sitemap must contain exactly/);
  await sitemap(dir,s=>s.replace('</urlset>','<url><loc>https://playtt.tw/future/</loc></url></urlset>'));
  const duplicate = check(dir);
  assert.match(duplicate.stderr, /repeated title/);
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  const description = html.match(/name="description" content="([^"]+)"/)[1];
  await writeFile(path.join(dir,'future/index.html'), html
    .replaceAll(title, 'Future page').replaceAll(description, 'Future page description'));
  const included=check(dir);assert.equal(included.status,0,included.stderr);
});
test('duplicate sitemap entry is rejected',async()=>{
  const dir=await fixture();await sitemap(dir,s=>s.replace('</urlset>','<url><loc>https://playtt.tw/</loc></url></urlset>'));
  const r=check(dir);assert.notEqual(r.status,0);assert.match(r.stderr,/Duplicate sitemap URL/);
});
test('foreign or uncreated route cannot enter sitemap',async()=>{
  const dir=await fixture();await sitemap(dir,s=>s.replace('https://playtt.tw/coaches/','https://preview.example/coaches/'));
  const r=check(dir);assert.notEqual(r.status,0);assert.match(r.stderr,/Sitemap must contain exactly/);
});
test('sitewide robots disallow is rejected',async()=>{
  const dir=await fixture();await writeFile(path.join(dir,'robots.txt'),'User-agent: *\nDisallow: /\nSitemap: https://playtt.tw/sitemap.xml\n');
  const r=check(dir);assert.notEqual(r.status,0);assert.match(r.stderr,/Public site must allow crawling/);
});
