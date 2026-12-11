# GitHub Playground

Small, dependency-free utilities for maintaining JavaScript packages. The first tool checks that an npm package includes files its consumers need before publication.

## Check a package preview

Requires Node.js 18 or newer. From the npm package directory, preview the tarball's contents and pass the resulting manifest to this tool:

```sh
npm pack --dry-run --json > /tmp/npm-pack-preview.json
node /path/to/github-playground/check-pack.mjs /tmp/npm-pack-preview.json README.md dist/index.js dist/index.d.ts
```

Use paths relative to the package root and choose the files your package actually promises to ship. Write the preview outside the package directory so it cannot accidentally be included in a later pack. The command expects a single package preview. For a monorepo, run it separately for each package.

Exit status is 0 when every requested file ships, 1 when any are missing, and 2 for usage errors or unreadable or invalid manifests.

## Run the tests

From this repository's root, run:

```sh
node --test test/check-pack.test.mjs
```
