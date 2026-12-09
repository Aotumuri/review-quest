import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const [directory, variant] = process.argv.slice(2);
const root = pathToFileURL(resolve(directory) + sep);
const { cases } = await import(new URL('checks.ts', root));
const report = [];
for (const [id, check] of Object.entries(cases)) {
  try {
    await check((file) => import(new URL(variant + '/' + file, root)));
    report.push({ id, passed: true });
  } catch (error) {
    if (error?.code !== 'ERR_ASSERTION') throw error;
    report.push({ id, passed: false, detail: error.message });
  }
}
console.log(JSON.stringify(report));
