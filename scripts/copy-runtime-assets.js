import { access, cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const outputDirectory = path.join(projectRoot, 'dist');
const runtimeAssets = [
  'config.js',
  'BreDuck.png',
  'BreDucko.png',
  'shrimpy.jpg',
  'Party Hat Duck.png',
  'Festive Duck.png',
  'GCASH.png',
  'MARIBANK.png',
  'BPI.png',
  'css',
  'js',
];

await Promise.all(
  runtimeAssets.map(async (asset) => {
    try {
      await access(path.join(projectRoot, asset));
      await cp(
        path.join(projectRoot, asset),
        path.join(outputDirectory, asset),
        { recursive: true, force: true },
      );
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }),
);
