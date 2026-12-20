import { load } from './scripts/content.mjs';
import { pathPrefix } from './scripts/paths.mjs';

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
  eleventy.addFilter('asset', file => '/assets/' + file);
  eleventy.addFilter('external', url => /^https?:\/\//.test(url));
  eleventy.setServerOptions({ showAllHosts:false });
  return {
    pathPrefix,
    dir:{ input:'src', includes:'_includes', output: mode === 'public' ? '_site' : '_' + mode },
    templateFormats:['njk','11ty.js']
  };
}
