import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseArgs } from '../../packages/create-x-harness/src/lib/args';

describe('create-x-harness arguments', () => {
  it('defaults to setup', () => {
    expect(parseArgs([])).toMatchObject({ command: 'setup', repoDir: null, error: null });
    expect(parseArgs(['setup', '--repo-dir', './fork'])).toMatchObject({ repoDir: resolve('./fork'), error: null });
  });

  it('keeps accepting the documented --enable-scraper opt-in', () => {
    expect(parseArgs(['--enable-scraper'])).toMatchObject({ command: 'setup', error: null });
    expect(parseArgs(['setup', '--enable-scraper', '--repo-dir', './fork'])).toMatchObject({ repoDir: resolve('./fork'), error: null });
  });

  it('recognizes help and version flags', () => {
    for (const flag of ['-h', '--help']) expect(parseArgs([flag]).showHelp).toBe(true);
    for (const flag of ['-v', '-V', '--version']) expect(parseArgs([flag]).showVersion).toBe(true);
  });

  it.each([
    [['--bogus']],
    [['deploy']],
    [['setup', 'extra']],
    [['extra', 'setup']],
    [['--repo-dir']],
    [['--repo-dir', '--bogus']],
  ])('rejects %j', (args) => {
    expect(parseArgs(args).error).not.toBeNull();
  });

  it('accepts a dash-prefixed directory written as a relative path', () => {
    expect(parseArgs(['--repo-dir', './-fork'])).toMatchObject({ repoDir: resolve('-fork'), error: null });
  });

  it('does not consume a flag as the repo path', () => {
    expect(parseArgs(['--repo-dir', '--help'])).toMatchObject({ repoDir: null, showHelp: true });
    expect(parseArgs(['--bogus', '--version']).error).toBe('Unknown option: --bogus');
  });
});
