// Replays every lab's reference CLI walkthrough against the simulator and
// checks that all grading objectives pass. Run: node tools/verify-labs.mjs
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, '..', 'scripts', 'lab-sim.js'), 'utf8');
const tmp = join(tmpdir(), `lab-sim-under-test-${Date.now()}.mjs`);
writeFileSync(tmp, `${source}\nexport { executeCommand };\n`);

// lab-sim.js touches localStorage and DOM only inside functions we do not call.
globalThis.localStorage = { getItem: () => null, setItem: () => {} };

const { CCNA_LABS, executeCommand } = await import(pathToFileURL(tmp).href);
rmSync(tmp);

let failures = 0;
for (const lab of CCNA_LABS) {
  const devices = lab.createDevices();
  let current = lab.defaultDevice;
  for (const raw of lab.solution) {
    const line = raw.trim();
    if (line.startsWith('!')) {
      const click = line.match(/click (\w+)/i);
      if (click && devices[click[1]]) current = click[1];
      const run = line.match(/run:\s*(.+)$/i);
      if (run) executeCommand(lab, devices, current, run[1]);
      continue;
    }
    executeCommand(lab, devices, current, raw);
  }
  const failed = lab.objectives.filter((o) => !o.check(devices));
  const status = failed.length === 0 ? 'PASS' : 'FAIL';
  console.log(`${status}  Lab ${lab.number}  ${lab.title}`);
  failed.forEach((o) => {
    failures++;
    console.log(`        missing: ${o.text}`);
  });
  // Every lab must also start incomplete, otherwise it is trivially "done".
  const fresh = lab.createDevices();
  const alreadyDone = lab.objectives.filter((o) => o.check(fresh)).length;
  if (alreadyDone === lab.objectives.length) {
    failures++;
    console.log('        starts fully complete (nothing to do)');
  }
}

console.log(failures === 0 ? '\nAll labs verified.' : `\n${failures} problem(s) found.`);
process.exit(failures === 0 ? 0 : 1);
