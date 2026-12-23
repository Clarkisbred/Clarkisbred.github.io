import { cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const outputDirectory = path.join(projectRoot, 'dist');
const runtimeAssets = [
  'config.js',
  'BreDuck.png',
  'BreDucko.png',
  'shrimpy.jpg',
  'audio',
  ...Array.from({ length: 19 }, (_, index) => `${index + 1}.png`),
  'css',
  'js',
];

await Promise.all(
  runtimeAssets.map((asset) =>
    cp(
      path.join(projectRoot, asset),
      path.join(outputDirectory, asset),
      { recursive: true, force: true },
    ),
  ),
);
