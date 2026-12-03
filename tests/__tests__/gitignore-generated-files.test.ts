import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const root = fileURLToPath(new URL('../..', import.meta.url));
// Check the repository's own .gitignore only, not the developer's global excludes.
const isIgnored = (path: string) => {
  try {
    execFileSync('git', ['-c', 'core.excludesFile=/dev/null', 'check-ignore', '--no-index', '-q', path], { cwd: root });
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
