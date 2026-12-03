import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runSetup } from "./commands/setup.js";
import { ensureRepo } from "./steps/clone-repo.js";
import { parseArgs } from "./lib/args.js";

const HELP_TEXT = `create-x-harness — set up X Harness with one command.

Usage:
  npx create-x-harness [command] [options]

Commands:
  setup    Run first-time setup (default). Clones the repo to ~/.x-harness
           if missing, then provisions Cloudflare + X credentials.

Options:
  --repo-dir <path>    Use an existing checkout of x-harness-oss instead of
                       cloning to ~/.x-harness. Write a path that starts
                       with a dash as ./-name.
  --enable-scraper     Opt in to scraper installation during setup.
  -h, --help           Show this help and exit.
  -v, -V, --version    Print the version and exit.

Examples:
  npx create-x-harness
  npx create-x-harness --repo-dir ./my-fork
`;

function readPackageVersion(): string {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    // dist/index.js → ../package.json
    const pkg = JSON.parse(
      readFileSync(join(here, "..", "package.json"), "utf-8"),
    ) as { version?: string };
    return pkg.version ?? "unknown";
  } catch {
    return "unknown";
  }
}

async function main(): Promise<void> {
  const parsed = parseArgs(process.argv.slice(2));

  // Reject invalid arguments, then handle --help / --version, all BEFORE
  // touching the network or filesystem. Cloning ~/.x-harness or running
  // wrangler auth on `--help` is a setup side-effect users don't expect.
  if (parsed.error) {
    console.error(parsed.error);
    console.error("Run `npx create-x-harness --help` for usage.");
    process.exit(1);
  }
  if (parsed.showHelp) {
    process.stdout.write(HELP_TEXT);
    return;
  }
  if (parsed.showVersion) {
    console.log(readPackageVersion());
    return;
  }

  // Ensure repo is available (clone if needed)
  const repoDir = await ensureRepo(parsed.repoDir);
  await runSetup(repoDir);
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exit(1);
});
