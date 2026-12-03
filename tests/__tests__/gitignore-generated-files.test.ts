import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, expect, it } from 'vitest';

// A throwaway repository holding only the checked-in .gitignore, so that a
// developer's .git/info/exclude or global excludes cannot make this test pass.
const root = mkdtempSync(join(tmpdir(), 'xh-gitignore-'));
// Inherited GIT_* variables (e.g. GIT_DIR inside a hook) would point git back at
// the caller's repository, so drop them.
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
execFileSync('git', ['init', '-q', '--template='], { cwd: root, env });
copyFileSync(new URL('../../.gitignore', import.meta.url), join(root, '.gitignore'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const isIgnored = (path: string) => {
  try {
    execFileSync('git', ['-c', 'core.excludesFile=/dev/null', 'check-ignore', '--no-index', '-q', path], { cwd: root, env });
    return true;
  } catch (error: any) {
    if (error.status === 1) return false;
    throw error;
  }
};

it('ignores every file create-x-harness generates inside a checkout', () => {
  const skills = readdirSync(new URL('../../skills', import.meta.url));
  const generated = [
    '.x-harness-setup.json',
    '.x-harness-config.json',
    '.mcp.json',
    'apps/web/.env.production',
    ...skills.flatMap((name) => ['.claude', '.codex'].flatMap((dir) => [
      `${dir}/skills/${name}/SKILL.md`,
      `apps/web/${dir}/skills/${name}/SKILL.md`,
    ])),
  ];
  expect(skills.length).toBeGreaterThan(0);
  expect(generated.filter((path) => !isIgnored(path))).toEqual([]);
});
