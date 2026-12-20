import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

function run(args, mode) {
  const env = { ...process.env, npm_lifecycle_event: mode, PAGES_BASE_PATH:'/ResBazQLD2027' };
  const result = spawnSync(process.execPath,args,{stdio:'inherit',env});
  if(result.error) throw result.error;
  if(result.status !== 0) process.exit(result.status ?? 1);
}
for (const [mode, folder] of [['demo','_demo'],['preview','_preview'],['build','_site']]) {
  rmSync(folder,{recursive:true,force:true});
  run(['node_modules/@11ty/eleventy/cmd.cjs'], mode);
  run(['scripts/check-site.mjs',folder],mode);
}
