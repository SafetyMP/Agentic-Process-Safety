import { closeSync, constants, fstatSync, openSync, readSync } from 'node:fs';
import { compareDispatch, examplePair } from '../apps/aps-demo/src/domain/dispatchReview.ts';

function readPair(file: string) {
  if (file.includes('://')) throw new Error('Supply a local JSON file.');
  const fd = openSync(file, constants.O_RDONLY | constants.O_NONBLOCK);
  const buffer = Buffer.alloc(32_001);
  let length = 0;
  try {
    if (!fstatSync(fd).isFile()) throw new Error('Expected a regular file.');
    while (length < buffer.length) {
      const n = readSync(fd, buffer, length, buffer.length - length, null);
      if (!n) break;
      length += n;
    }
  } finally { closeSync(fd); }
  if (length === buffer.length) throw new Error('The pair exceeds 32,000 bytes.');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, length));
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error('Invalid JSON.'); }
  // After syntax validation, count property names per object before relying on
  // JSON.parse's last-value behavior. Decode escapes before comparing names.
  const keys: Set<string>[] = [];
  for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)) {
    if (token === '{') keys.push(new Set());
    else if (token === '}') keys.pop();
    else if (token.endsWith(':')) {
      const name = JSON.parse(token.slice(0, -1));
      const current = keys.at(-1)!;
      if (current.has(name)) throw new Error('Duplicate JSON member.');
      current.add(name);
    }
  }
  return parsed;
}

try {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--example') {
    console.log(JSON.stringify(examplePair('moved'), null, 2));
  } else {
    const gate = args.length === 2 && args[1] === '--gate';
    if (!args[0] || args[0].startsWith('--') || (!gate && args.length !== 1))
      throw new Error('Use --example or FILE.json [--gate].');
    const result = compareDispatch(readPair(args[0]));
    console.log(JSON.stringify(result, null, 2));
    if (gate && result.gate !== 'pass') process.exitCode = 2;
  }
} catch (error) {
  console.error(error instanceof Error && !('code' in error) ? error.message : 'Cannot read the comparison.');
  process.exitCode = 1;
}
