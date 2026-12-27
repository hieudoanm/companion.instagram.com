import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const readPackageFile = (path: string): string =>
  readFileSync(resolve(process.cwd(), path), 'utf8');

describe('build packaging configuration', () => {
  it('runs webpack and artifact packaging directly in the build script', () => {
    const packageJson = JSON.parse(readPackageFile('package.json')) as {
      scripts: Record<string, string | undefined>;
    };

    expect(packageJson.scripts.build).toContain(
      'webpack --config webpack.config.ts'
    );
    expect(packageJson.scripts.build).toContain('make build');
    expect(packageJson.scripts.prebuild).toBeUndefined();
    expect(packageJson.scripts.postbuild).toBeUndefined();
  });

  it('recreates zip artifacts instead of updating stale archives', () => {
    const makefile = readPackageFile('Makefile');

    expect(makefile).toContain('rm -f $(ZIP_FILE_V2) $(ZIP_FILE_V3)');
  });

  it('uses the Instagram Companion product and artifact names', () => {
    const makefile = readPackageFile('Makefile');
    expect(makefile).toContain('EXTENSION_NAME := instagram-companion');

    for (const version of ['v2', 'v3']) {
      const manifest = JSON.parse(
        readPackageFile(`public/manifest/${version}/manifest.json`)
      ) as {
        name?: string;
        browser_specific_settings?: { gecko?: { id?: string } };
      };
      expect(manifest.name).toBe('Instagram Companion');
      expect(manifest.browser_specific_settings?.gecko?.id).toBe(
        'instagram-companion@hieudoanm.github.io'
      );
    }
  });
});
