import { readFileSync } from 'node:fs';

const [manifestPath, ...requiredPaths] = process.argv.slice(2);

function main() {
  if (!manifestPath || requiredPaths.length === 0 || requiredPaths.some(path => !path.trim())) {
    console.error('Usage: node check-pack.mjs <npm-pack-preview.json> <required-path> [...]');
    return 2;
  }

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    const detail = error instanceof SyntaxError ? 'invalid JSON' : (error.code ?? error.name);
    console.error(`Cannot read npm pack preview: ${detail}`);
    return 2;
  }

  const files = manifest?.[0]?.files;
  if (!Array.isArray(manifest) || manifest.length !== 1 ||
      !Array.isArray(files) || files.some(file => typeof file?.path !== 'string' || !file.path)) {
    console.error('Expected an npm pack preview for one package with a valid files array.');
    return 2;
  }

  const shippedPaths = new Set(files.map(file => file.path));
  const missingPaths = [...new Set(requiredPaths)].filter(path => !shippedPaths.has(path));
  if (missingPaths.length > 0) {
    for (const path of missingPaths) console.error(`Missing from package: ${path}`);
    return 1;
  }

  console.log('All required files are included in the npm package preview.');
  return 0;
}

process.exitCode = main();
