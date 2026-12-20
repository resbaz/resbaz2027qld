import { parse } from 'parse5';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathPrefix } from './paths.mjs';

const root = process.argv[2] || '_site';
const built = new Map(), links = [], failures = [];
const origin = 'https://pages.invalid';
function walk(node, fn) {
  if (node.tagName) fn(node);
  for (const child of node.childNodes || []) walk(child,fn);
}
function scan(folder) {
  for (const name of readdirSync(folder)) {
    const path = join(folder,name);
    if (statSync(path).isDirectory()) {scan(path); continue;}
    const key = pathPrefix + relative(root,path).split(sep).join('/');
    const ids = new Set();
    built.set(key, ids);
    if (!name.endsWith('.html')) continue;
    const html = readFileSync(path,'utf8');
    if (root === '_site' && html.includes('data-preview')) failures.push('Preview data in production: ' + path);
    walk(parse(html), node => {
      for (const {name,value} of node.attrs || []) {
        if (name === 'id') {
          if (ids.has(value)) failures.push('Duplicate id ' + value + ' in ' + path);
          ids.add(value);
        }
        if (name==='href' || name==='src') links.push([key,value]);
      }
    });
  }
}
scan(root);
for (const name of ['index.html','speakers/index.html','sessions/index.html','schedule/index.html']) {
  if(!built.has(pathPrefix+name)) failures.push('Missing '+name);
}
for (const [from,ref] of links) {
  const dest = new URL(ref, origin + from);
  if (dest.origin!==origin) continue;
  const target = decodeURIComponent(dest.pathname) + (dest.pathname.endsWith('/') ? 'index.html' : '');
  const fragment = decodeURIComponent(dest.hash.slice(1));
  if (!built.has(target) || (fragment && !built.get(target).has(fragment))) failures.push(from+' → '+ref);
}
if (failures.length) throw new Error('Site check failed:\n'+failures.join('\n'));
console.log('Checked ' + links.length + ' link and asset references in ' + root + ' at ' + pathPrefix);
