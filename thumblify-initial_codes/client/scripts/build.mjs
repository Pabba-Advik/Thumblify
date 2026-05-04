import fs from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

function chmodIfExists(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.chmodSync(filePath, 0o755);
    }
  } catch {
    // Intentionally ignore: the build will fail later if permissions still aren't sufficient.
  }
}

const rootDir = path.resolve(import.meta.dirname, "..", "..");
const viteBinPath = path.join(rootDir, "client", "node_modules", "vite", "bin", "vite.js");

const esbuildLinuxX64BinPath = path.join(
  rootDir,
  "client",
  "node_modules",
  "@esbuild",
  "linux-x64",
  "bin",
  "esbuild"
);

// Vite/esbuild typically uses the platform-specific @esbuild package.
// Some environments may use a different esbuild layout, but this covers the reported path.
chmodIfExists(esbuildLinuxX64BinPath);

// Run Vite build
const result = spawnSync(process.execPath, [viteBinPath, "build"], {
  stdio: "inherit",
  cwd: path.join(rootDir, "client"),
  env: process.env
});

process.exit(result.status ?? 1);
