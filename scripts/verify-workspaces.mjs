import { spawnSync } from 'child_process';

const steps = [
  { name: 'Root Unit Tests', cmd: 'npm', args: ['test'] },
  { name: 'Server TypeScript Build', cmd: 'npm', args: ['--prefix', 'server', 'run', 'build'] },
  { name: 'Server Integration & Unit Tests', cmd: 'npm', args: ['--prefix', 'server', 'test'] },
  { name: 'Client Production Build', cmd: 'npm', args: ['--prefix', 'client', 'run', 'build'] },
  { name: 'Client Unit Tests', cmd: 'npm', args: ['--prefix', 'client', 'test'] }
];

for (const step of steps) {
  console.log(`\n=== Running: ${step.name} ===`);
  const result = spawnSync(step.cmd, step.args, {
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  if (result.status !== 0) {
    console.error(`FAILED: ${step.name} exited with code ${result.status}`);
    process.exit(result.status || 1);
  }
}

console.log('\nALL CAREPLUS WORKSPACE VERIFICATIONS PASSED!');
