import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ensureRepo } from '../../packages/create-x-harness/src/steps/clone-repo';

describe('create-x-harness --repo-dir', () => {
  const dir = mkdtempSync(join(tmpdir(), 'x-harness-repo-dir-'));
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('never falls back to another checkout when the explicit path is unusable', async () => {
    // The test itself runs inside a checkout, which used to be picked up silently.
    await expect(ensureRepo(join(dir, 'typo'))).rejects.toThrow('--repo-dir is not an x-harness-oss checkout');
    await expect(ensureRepo(dir)).rejects.toThrow('--repo-dir');
    // An unrelated pnpm workspace, even one with the same layout, is rejected too.
    writeFileSync(join(dir, 'pnpm-workspace.yaml'), '');
    await expect(ensureRepo(dir)).rejects.toThrow('--repo-dir');
    mkdirSync(join(dir, 'packages/db'), { recursive: true });
    writeFileSync(join(dir, 'packages/db/package.json'), JSON.stringify({ name: '@other/db' }));
    await expect(ensureRepo(dir)).rejects.toThrow('--repo-dir');
    writeFileSync(join(dir, 'packages/db/package.json'), JSON.stringify({ name: '@x-harness/db' }));
    await expect(ensureRepo(dir)).resolves.toBe(dir);
  });
});
