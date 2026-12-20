import { load } from './scripts/content.mjs';
import { pathPrefix } from './scripts/paths.mjs';
import { parse, serialize } from 'parse5';

// Apply to rendered pages so links from YAML and templates behave alike,
// including when the visitor has JavaScript disabled.
const site = new URL('https://resbazqld.org/');
function externalLinks(html, outputPath) {
  if (typeof outputPath !== 'string' || !outputPath.endsWith('.html')) return html;
  const document = parse(html);

  function visit(node) {
    if (node.tagName === 'a') {
      const attrs = node.attrs;
      const get = name => attrs.find(attr => attr.name === name);
      const href = get('href')?.value;
      const url = href && URL.parse(href, site);
      if (url && ['http:', 'https:'].includes(url.protocol) &&
          url.hostname !== site.hostname && url.hostname !== 'www.' + site.hostname) {
        const rel = (get('rel')?.value || '').split(/\s+/)
          .filter(token => token && !/^(opener|noopener)$/i.test(token));
        node.attrs = attrs.filter(attr => !['target', 'rel'].includes(attr.name));
        node.attrs.push({name: 'target', value: '_blank'},
                        {name: 'rel', value: [...rel, 'noopener'].join(' ')});
        if (!get('title') && !get('aria-label')) {
          node.attrs.push({name: 'title', value: 'Opens in a new tab or window'});
        }
      }
    }
    for (const child of node.childNodes || []) visit(child);
  }

  visit(document);
  return serialize(document);
}

export default function configure(eleventy) {
  // npm supplies this name on Windows, macOS and Linux. "build" always uses public data.
  const task = process.env.npm_lifecycle_event;
  const mode = ['demo','preview'].includes(task) ? task : 'public';
  eleventy.setNunjucksEnvironmentOptions({autoescape:true, dev:true});
  eleventy.addWatchTarget('./_config.yml');
  eleventy.addWatchTarget('./_data/');
  if (mode === 'demo') eleventy.addWatchTarget('./examples/program/');
  eleventy.addPassthroughCopy({'src/assets':'assets'});
  eleventy.addGlobalData('event', () => load(mode));
  eleventy.addTransform('external-links', externalLinks);
  eleventy.addFilter('asset', file => '/assets/' + file);
  eleventy.addFilter('external', url => /^https?:\/\//.test(url));
  eleventy.setServerOptions({ showAllHosts:false });
  return {
    pathPrefix,
    dir:{ input:'src', includes:'_includes', output: mode === 'public' ? '_site' : '_' + mode },
    templateFormats:['njk','11ty.js']
  };
}
