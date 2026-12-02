import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const distDir = resolve("dist");
const outZip = resolve("knapsack-lab-offline.zip");

if (!existsSync(distDir)) {
  console.error("web/dist not found. Run `npm run build` first.");
  process.exit(1);
}

if (existsSync(outZip)) {
  rmSync(outZip);
}

if (process.platform === "win32") {
  execFileSync(
    "powershell",
    [
      "-NoProfile",
      "-Command",
      `Compress-Archive -Path '${distDir}\\*' -DestinationPath '${outZip}' -Force`,
    ],
    { stdio: "inherit" },
  );
} else {
  execFileSync("zip", ["-r", outZip, "."], { cwd: distDir, stdio: "inherit" });
}

console.log(`bundle:offline -> ${outZip}`);
