import { z } from 'zod';
import { mkdirSync, writeFileSync } from 'node:fs';
import { schemas } from './schema.mjs';
mkdirSync('schemas', { recursive:true });
for (const [key,value] of Object.entries(schemas)) {
  const schema = z.toJSONSchema(value, { target:'draft-7', io:'input' });
  writeFileSync('schemas/' + key + '.json', JSON.stringify(schema,null,2) + '\n');
}
