// scripts/generateFishMeta.ts
import fs from 'fs';
import path from 'path';

const MODEL_DIR = path.join(process.cwd(), 'public', 'models', "fish");
const files = fs.readdirSync(MODEL_DIR).filter(f => f.endsWith('.glb'));

const meta = files.map(f => ({
  url: `/models/fish/${f}`,
  /** Default scale – rough initial value, later recalibrated with boundingBox */
  scale: 1,
  /** Radius – large fish use a smaller range, small fish a wider one */
  radius: 320,
}));

fs.writeFileSync(
  path.join(process.cwd(), 'generated_fish_meta.json'),
  JSON.stringify(meta, null, 2)
);
console.log('🗂  generated_fish_meta.json updated');
