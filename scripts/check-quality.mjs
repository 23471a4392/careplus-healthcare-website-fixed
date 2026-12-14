import fs from 'fs';
import path from 'path';

const requiredFiles = [
  'README.md',
  'CONTRIBUTING.md',
  'Dockerfile',
  'docker-compose.yml',
  'server/example.env',
  'docs/openapi.yaml',
  'docs/ARCHITECTURE.md',
  'docs/API_REFERENCE.md',
  'docs/SECURITY.md',
  'docs/TESTING.md',
  'docs/DEPLOYMENT.md'
];

let missing = 0;
for (const rel of requiredFiles) {
  if (!fs.existsSync(path.resolve(process.cwd(), rel))) {
    console.error(`MISSING REQUIRED FILE: ${rel}`);
    missing += 1;
  }
}

for (const target of ['server/example.env', 'docker-compose.yml']) {
  const content = fs.readFileSync(path.resolve(process.cwd(), target), 'utf8');
  if (/(secret|token)\s*[=:]\s*["'][^"']{8,}["']/i.test(content)) {
    console.error(`SECURITY CHECK FAILED: ${target} contains a quoted credential pattern.`);
    process.exit(1);
  }
}

if (missing > 0) {
  process.exit(1);
}

console.log(`Quality hygiene check passed (${requiredFiles.length} required artifacts verified).`);
