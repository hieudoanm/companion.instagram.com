import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const readPackageFile = (path: string): string =>
  readFileSync(resolve(process.cwd(), path), 'utf8');

describe('build packaging configuration', () => {
  it('delegates package scripts to the TypeScript Makefile', () => {
    const packageJson = JSON.parse(readPackageFile('package.json')) as {
      scripts: Record<string, string | undefined>;
      devDependencies: Record<string, string | undefined>;
    };

    expect(packageJson.scripts.build).toBe('make build');
    expect(packageJson.scripts.package).toBe('make package');
    expect(packageJson.scripts.prebuild).toBeUndefined();
    expect(packageJson.scripts.postbuild).toBeUndefined();
    expect(packageJson.devDependencies.vite).toBeDefined();
    expect(packageJson.devDependencies.webpack).toBeUndefined();
  });

  it('builds content and background bundles with Vite', () => {
    const makefile = readPackageFile('Makefile');
    const viteConfig = readPackageFile('vite.config.mts');

    expect(makefile).toContain('ENTRY=content pnpm exec vite build');
    expect(makefile).toContain('ENTRY=background pnpm exec vite build');
    expect(viteConfig).toContain("formats: ['iife' as const]");
    expect(viteConfig).toContain("'@': resolve(ROOT, 'src')");
    expect(viteConfig).toContain(
      "'process.env.NODE_ENV': JSON.stringify(mode)"
    );
  });

  it('packages release-ready versioned artifacts in the shared download directory', () => {
    const makefile = readPackageFile('Makefile');

    expect(makefile).toContain('ARTIFACTS = ../download');
    expect(makefile).toContain('rm -f $(ARTIFACTS)/$(NAME)-v2.zip');
    expect(makefile).toContain('$(NAME)-v3.xpi');
    expect(makefile).toContain('$(NAME)-v2.crx');
  });

  it('keeps Safari packaging owned by the Swift wrapper', () => {
    const rootMakefile = readPackageFile('../Makefile');
    const swiftMakefile = readPackageFile('../swift/Makefile');

    expect(rootMakefile).toContain('$(MAKE) -C $(TYPESCRIPT_DIR) build');
    expect(rootMakefile).toContain('$(MAKE) -C $(SWIFT_DIR) safari');
    expect(swiftMakefile).toContain('$(MAKE) -C $(TYPESCRIPT_DIR) build');
    expect(swiftMakefile).toContain('rsync -a --delete --exclude .gitkeep');
    expect(swiftMakefile).toContain('$(NAME)-safari.zip');
  });

  it('uses the Instagram Companion product and Gecko identity', () => {
    for (const version of ['v2', 'v3']) {
      const manifest = JSON.parse(
        readPackageFile(`public/manifest/${version}/manifest.json`)
      ) as {
        name?: string;
        browser_specific_settings?: { gecko?: { id?: string } };
      };
      expect(manifest.name).toBe('Instagram Companion');
      expect(manifest.browser_specific_settings?.gecko?.id).toBe(
        '@companion.instagram.com/browser@hieudoanm.github.io'
      );
    }
  });
});
