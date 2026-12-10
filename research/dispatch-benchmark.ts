import { readFileSync } from 'node:fs';
import { runDispatchBenchmark, scoreExternal } from '../apps/aps-demo/src/domain/dispatchBoundary.ts';

const args = process.argv.slice(2);
try {
  if (!args.length) console.log(JSON.stringify(runDispatchBenchmark(), null, 2));
  else if (args.length === 2 && args[0] === '--observed' && args[1] && !args[1].includes('://')) {
    const data = readFileSync(args[1], 'utf8');
    if (data.length > 32_000) throw new Error('Input file exceeds benchmark size limit.');
    console.log(JSON.stringify(scoreExternal(JSON.parse(data)), null, 2));
  } else throw new Error('Use no arguments, or --observed LOCAL_RESULTS.json.');
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Benchmark failed.');
  process.exitCode = 2;
}
