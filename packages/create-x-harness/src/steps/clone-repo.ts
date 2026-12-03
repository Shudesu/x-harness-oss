import * as p from "@clack/prompts";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execa } from "execa";
import { ensurePnpm, runPnpm } from "../lib/pnpm.js";

const REPO_URL = "https://github.com/Shudesu/x-harness-oss.git";

/**
 * Clone the X Harness repo and install dependencies.
 * Returns the path to the cloned repo.
 */
export async function ensureRepo(repoDir: string | null): Promise<string> {
  // An explicit --repo-dir is used as is. Never fall back to another checkout:
  // setup would provision resources from code the user did not choose.
  if (repoDir) {
    if (!existsSync(join(repoDir, "pnpm-workspace.yaml"))) {
      throw new Error(
        `--repo-dir is not an x-harness-oss checkout (no pnpm-workspace.yaml): ${repoDir}`,
      );
    }
    return repoDir;
  }

  // Check if cwd is the repo
  if (existsSync(join(process.cwd(), "pnpm-workspace.yaml"))) {
    return process.cwd();
  }

  // Check standard install location
  const homeDir = join(
    process.env.HOME || process.env.USERPROFILE || tmpdir(),
    ".x-harness",
  );
  if (existsSync(join(homeDir, "pnpm-workspace.yaml"))) {
    // Pull latest
    const s = p.spinner();
    s.start("最新バージョンを取得中...");
    try {
      await execa("git", ["pull", "--ff-only"], { cwd: homeDir });
    } catch {
      // Non-critical, continue with existing
    }
    s.stop("リポジトリ更新完了");
    return homeDir;
  }

  // Clone fresh
  const s = p.spinner();
  s.start("X Harness をダウンロード中...");

  try {
    await execa("git", ["clone", "--depth", "1", REPO_URL, homeDir]);
  } catch (error: any) {
    s.stop("ダウンロード失敗");
    throw new Error(
      `git clone に失敗しました: ${error.message}\ngit がインストールされているか確認してください。`,
    );
  }
  s.stop("ダウンロード完了");

  // Install dependencies
  s.start("依存関係インストール中...");
  const pnpmRunner = await ensurePnpm();
  try {
    await runPnpm(pnpmRunner, ["install", "--frozen-lockfile"], {
      cwd: homeDir,
    });
  } catch {
    // Try without frozen lockfile
    await runPnpm(pnpmRunner, ["install"], { cwd: homeDir });
  }
  s.stop("依存関係インストール完了");

  return homeDir;
}
