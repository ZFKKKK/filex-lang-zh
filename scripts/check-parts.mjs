import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(fs.readFileSync(path.join(base, name), 'utf8'));
const source = read('translations/zh.json');
const manifest = read('filex-app.json').ui_locales.zh;
const merged = {};
for (const name of fs.readdirSync(path.join(base, 'parts')).filter(f => /^zh-\d+\.json$/.test(f)).sort()) {
  for (const [key, value] of Object.entries(read(`parts/${name}`))) {
    if (Object.hasOwn(merged, key)) throw new Error(`Duplicate key: ${key} (${name})`);
    if (typeof value !== 'string' || !value.trim()) throw new Error(`Empty part entry: ${key} (${name})`);
    merged[key] = value;
  }
}
const expected = Object.fromEntries(Object.entries(source).filter(([, v]) => typeof v === 'string' && v.trim()));
for (const [label, actual] of [['parts', merged], ['manifest', manifest]]) {
  const keys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
  const differences = [...keys].filter(k => actual[k] !== expected[k]);
  if (differences.length) throw new Error(`${label}: ${differences.length} differences: ${differences.slice(0, 10).join(', ')}`);
}
console.log(`Parts, translation and install manifest match: ${Object.keys(expected).length} values.`);
