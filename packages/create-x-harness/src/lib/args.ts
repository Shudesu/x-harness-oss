import { resolve } from "node:path";

export interface ParsedArgs {
  command: string;
  repoDir: string | null;
  showHelp: boolean;
  showVersion: boolean;
  /** Set when the arguments are invalid; setup must not run. */
  error: string | null;
}

export function parseArgs(args: string[]): ParsedArgs {
  const commands: string[] = [];
  let repoDir: string | null = null;
  let showHelp = false;
  let showVersion = false;
  let error: string | null = null;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--repo-dir") {
      const value = args[i + 1];
      // Never consume a following flag as the path.
      if (!value || value.startsWith("-")) {
        error ??= "--repo-dir requires a path (write ./-name if it starts with a dash)";
      } else {
        repoDir = resolve(value);
        i++;
      }
    } else if (arg === "--enable-scraper") {
      // Opt-in documented in the README; runSetup reads it from process.argv.
    } else if (arg === "-h" || arg === "--help") {
      showHelp = true;
    } else if (arg === "-v" || arg === "-V" || arg === "--version") {
      showVersion = true;
    } else if (arg.startsWith("-")) {
      error ??= `Unknown option: ${arg}`;
    } else {
      commands.push(arg);
    }
  }

  const [command = "setup", ...extra] = commands;
  if (command !== "setup") error ??= `Unknown command: ${command}`;
  if (extra.length > 0) error ??= `Unexpected argument: ${extra[0]}`;

  return { command, repoDir, showHelp, showVersion, error };
}
