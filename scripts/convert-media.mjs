import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import convert from 'heic-convert';

const rawDir = path.resolve('.assets-raw');
const midDir = path.resolve('.assets-raw/converted');
await mkdir(midDir, { recursive: true });

const entries = await readdir(rawDir);
const heicFiles = entries.filter((name) => name.toLowerCase().endsWith('.heic')).sort();

for (const name of heicFiles) {
  const inputPath = path.join(rawDir, name);
  const outName = name.replace(/\.heic$/i, '.jpg');
  const outPath = path.join(midDir, outName);
  const inputBuffer = await readFile(inputPath);
  const outputBuffer = await convert({
    buffer: inputBuffer,
    format: 'JPEG',
    quality: 0.92,
  });
  await writeFile(outPath, outputBuffer);
  console.log(`Converted ${name} -> ${outName} (${Math.round(outputBuffer.byteLength / 1024)} KB)`);
}
console.log(`Done converting ${heicFiles.length} HEIC files.`);
