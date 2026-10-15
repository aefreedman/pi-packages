#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const piDependency = /^@earendil-works\/pi-[a-z0-9-]+$/;
const readJSON = path => JSON.parse(readFileSync(path, "utf8"));

/** Offline inspection; each package manifest owns its exact validation pins. */
export function inspectBaseline(workspaceRoot, { installed = false } = {}) {
  const issues = [];
  const pins = new Map();
  let packages = 0;
  for (const entry of readdirSync(workspaceRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || !entry.name.startsWith("pi-")) continue;
    const root = join(workspaceRoot, entry.name);
    if (!existsSync(join(root, "package.json"))) continue;
    try {
      const manifest = readJSON(join(root, "package.json"));
      const dependencies = Object.entries(manifest.devDependencies ?? {}).filter(([name]) => piDependency.test(name));
      if (!dependencies.length) continue;
      packages++;
      const lock = readJSON(join(root, "package-lock.json"));
      for (const [name, version] of dependencies) {
        const label = `${entry.name}: ${name}`;
        if (typeof version !== "string" || !stableVersion.test(version)) {
          issues.push(`${label}: development dependency must select an exact stable version, found ${JSON.stringify(version)}`);
        }
        const values = pins.get(name) ?? new Set();
        values.add(version);
        pins.set(name, values);
        if (lock.packages?.[""]?.devDependencies?.[name] !== version) issues.push(`${label}: lockfile root declaration differs from manifest`);
        if (lock.packages?.[`node_modules/${name}`]?.version !== version) issues.push(`${label}: locked dependency version differs from manifest`);
        if (installed) {
          const dependencyManifest = join(root, "node_modules", name, "package.json");
          if (!existsSync(dependencyManifest)) issues.push(`${label}: local installation missing`);
          else if (readJSON(dependencyManifest).version !== version) issues.push(`${label}: installed dependency version differs from manifest`);
        }
      }
    } catch (error) {
      issues.push(`${entry.name}: cannot inspect baseline: ${error.message}`);
    }
  }
  if (!packages) issues.push("No child packages with Pi development dependencies found");
  for (const [name, versions] of pins) {
    if (versions.size !== 1) issues.push(`${name}: inconsistent workspace validation pins (${[...versions].join(", ")})`);
  }
  return { packages, pins, issues };
}

/** Opt-in network gate; never changes dependencies or substitutes a floating install. */
export async function checkLatest(report, fetchMetadata = async name => {
  const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`, {
    headers: { Accept: "application/json" }, signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`npm registry HTTP ${response.status}`);
  return response.json();
}) {
  for (const [name, pins] of report.pins) {
    try {
      const metadata = await fetchMetadata(name);
      const latest = metadata["dist-tags"]?.latest;
      if (typeof latest !== "string" || !stableVersion.test(latest)) throw new Error("latest tag does not identify a stable version");
      for (const pin of pins) {
        if (pin !== latest) report.issues.push(`${name}: validation pin ${pin} is not npm latest stable ${latest}`);
      }
    } catch (error) {
      report.issues.push(`${name}: cannot verify latest stable: ${error.message}`);
    }
  }
  return report;
}

async function main(args) {
  if (args.includes("--help")) {
    console.log("Usage: node tools/check-pi-validation-baseline.mjs [--latest] [--installed]\nDefault: offline manifest/lock consistency. --installed also verifies package-local installations.\n--latest explicitly checks npm's public registry; failures fail the gate. No files are changed.");
    return;
  }
  for (const arg of args) if (!["--latest", "--installed"].includes(arg)) throw new Error(`Unknown argument: ${arg}`);
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const report = inspectBaseline(root, { installed: args.includes("--installed") });
  if (args.includes("--latest")) await checkLatest(report);
  console.log(`Pi validation baseline: ${report.packages} child packages; ${args.includes("--latest") ? "latest-stable gate" : "offline consistency only"}${args.includes("--installed") ? "; installations checked" : ""}`);
  for (const [name, versions] of report.pins) console.log(`${name}: ${[...versions].join(", ")}`);
  for (const issue of report.issues) console.error(`FAIL: ${issue}`);
  if (report.issues.length) process.exitCode = 1;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
