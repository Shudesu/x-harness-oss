import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ensureRepo } from '../../packages/create-x-harness/src/steps/clone-repo';

describe('create-x-harness --repo-dir', () => {
  const dir = mkdtempSync(join(tmpdir(), 'x-harness-repo-dir-'));
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  const put = (path: string, content = '') => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  };

  it('never falls back to another checkout when the explicit path is unusable', async () => {
    // The test itself runs inside a checkout, which used to be picked up silently.
    await expect(ensureRepo(join(dir, 'typo'))).rejects.toThrow('--repo-dir is not an x-harness-oss checkout');
    await expect(ensureRepo(dir)).rejects.toThrow('--repo-dir');

    // An unrelated pnpm workspace, even one with the same layout, is rejected too.
    put('pnpm-workspace.yaml');
    await expect(ensureRepo(dir)).rejects.toThrow('--repo-dir');
    for (const path of ['packages/shared/package.json', 'packages/x-sdk/package.json', 'packages/mcp/package.json', 'apps/worker/src/index.ts', 'apps/web/package.json']) put(path);
    put('packages/db/package.json', JSON.stringify({ name: '@x-harness/db' }));
    // Right package name but no migrations: setup would fail after creating D1.
    await expect(ensureRepo(dir)).rejects.toThrow('--repo-dir');
    put('packages/db/bootstrap/000-baseline.sql');
    put('packages/db/package.json', JSON.stringify({ name: '@other/db' }));
    await expect(ensureRepo(dir)).rejects.toThrow('--repo-dir');

    put('packages/db/package.json', JSON.stringify({ name: '@x-harness/db' }));
    await expect(ensureRepo(dir)).resolves.toBe(dir);
  });

  it('accepts this repository', async () => {
    const root = join(__dirname, '../..');
    await expect(ensureRepo(root)).resolves.toBe(root);
  });
});
