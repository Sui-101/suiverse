import fs from 'node:fs/promises';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MODEL_DIR = path.join(process.cwd(), 'public', 'models', 'fish');

// Fish metadata interface
interface FishMeta {
  url: string;
  scale: number;
  radius: number;
  species: string;
  behavior: 'peaceful' | 'aggressive' | 'neutral';
  speed: number;
  schoolSize: number;
  depth: 'surface' | 'medium' | 'deep';
  rarity: 'common' | 'uncommon' | 'rare';
}

// Default fish config
const fishConfigurations: Record<string, Partial<FishMeta>> = {
  'koi': {
    species: 'Koi Fish',
    behavior: 'peaceful',
    speed: 0.8,
    schoolSize: 15,
    depth: 'surface',
    rarity: 'common',
    scale: 0.6,
    radius: 280
  },
  'fish': {
    species: 'Tropical Fish',
    behavior: 'neutral',
    speed: 1.0,
    schoolSize: 20,
    depth: 'medium',
    rarity: 'common',
    scale: 0.8,
    radius: 320
  },
  'shark': {
    species: 'Shark',
    behavior: 'aggressive',
    speed: 1.5,
    schoolSize: 3,
    depth: 'deep',
    rarity: 'rare',
    scale: 1.4,
    radius: 450
  },
  'tuna': {
    species: 'Tuna',
    behavior: 'neutral',
    speed: 1.3,
    schoolSize: 12,
    depth: 'medium',
    rarity: 'uncommon',
    scale: 1.0,
    radius: 380
  },
  'angelfish': {
    species: 'Angel Fish',
    behavior: 'peaceful',
    speed: 0.7,
    schoolSize: 8,
    depth: 'surface',
    rarity: 'uncommon',
    scale: 0.5,
    radius: 250
  }
};

export async function generateFishMeta() {
  try {
    if (!existsSync(MODEL_DIR)) {
      console.warn(`Fish model directory not found: ${MODEL_DIR}`);
      return;
    }

    const files = (await fs.readdir(MODEL_DIR)).filter(f => f.endsWith('.glb'));

    if (files.length === 0) {
      console.warn('No GLB files found in fish models directory');
      return;
    }

    const meta: FishMeta[] = files.map(file => {
      const baseName = path.basename(file, '.glb').toLowerCase();
      let config = fishConfigurations['fish']; // default fallback
      for (const [key, value] of Object.entries(fishConfigurations)) {
        if (baseName.includes(key)) {
          config = value;
          break;
        }
      }
      return {
        url: `/models/fish/${file}`,
        scale: config.scale ?? 1,
        radius: config.radius ?? 320,
        species: config.species ?? 'Unknown Fish',
        behavior: config.behavior ?? 'neutral',
        speed: config.speed ?? 1.0,
        schoolSize: config.schoolSize ?? 15,
        depth: config.depth ?? 'medium',
        rarity: config.rarity ?? 'common'
      };
    });

    const outputPath = path.join(process.cwd(), 'src', 'generated_fish_meta.json');
    const legacyOutputPath = path.join(process.cwd(), 'generated_fish_meta.json');

    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, JSON.stringify(meta, null, 2));
    await fs.writeFile(legacyOutputPath, JSON.stringify(meta, null, 2));

    console.log(`Fish metadata generated for ${files.length} models:`);
    meta.forEach(f => {
      console.log(`  - ${f.species} (${f.behavior}, ${f.rarity})`);
    });
  } catch (err) {
    console.error('Error generating fish metadata:', err);
  }
}

// Equivalent to: if (require.main === module)
const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  generateFishMeta();
}
