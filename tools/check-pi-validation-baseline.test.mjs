import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { checkLatest, inspectBaseline } from "./check-pi-validation-baseline.mjs";

const name = "@earendil-works/pi-coding-agent";
// Deliberately synthetic versions: these are not runtime-selection pins.
const version = "9.8.7";
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "pi-baseline-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}
function writePackage(root, directory, { declared = version, locked = declared, lockRoot = declared, installed = declared } = {}) {
  const path = join(root, directory);
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, "package.json"), JSON.stringify({ devDependencies: { [name]: declared }, peerDependencies: { [name]: "*" } }));
  writeFileSync(join(path, "package-lock.json"), JSON.stringify({ packages: { "": { devDependencies: { [name]: lockRoot } }, [`node_modules/${name}`]: { version: locked } } }));
  if (installed !== null) {
    mkdirSync(join(path, "node_modules", name), { recursive: true });
    writeFileSync(join(path, "node_modules", name, "package.json"), JSON.stringify({ version: installed }));
  }
}

test("manifest owns exact pins; wildcard peers and unrelated folders are not validation inputs", t => {
  const root = fixture(t);
  writePackage(root, "pi-example");
  mkdirSync(join(root, "worktrees"));
  writeFileSync(join(root, "worktrees", "package.json"), "invalid");
  const report = inspectBaseline(root, { installed: true });
  assert.equal(report.packages, 1);
  assert.deepEqual([...report.pins.get(name)], [version]);
  assert.deepEqual(report.issues, []);
});

test("lock root, locked dependency, installed mismatch and missing install fail independently", t => {
  const root = fixture(t);
  writePackage(root, "pi-lock-root", { lockRoot: "1.0.0" });
  writePackage(root, "pi-lock-dependency", { locked: "1.0.0" });
  writePackage(root, "pi-install", { installed: "1.0.0" });
  writePackage(root, "pi-missing", { installed: null });
  const report = inspectBaseline(root, { installed: true });
  assert.equal(report.issues.length, 4);
  for (const text of ["lockfile root declaration", "locked dependency version", "installed dependency version", "local installation missing"]) assert(report.issues.some(issue => issue.includes(text)));
  assert.equal(inspectBaseline(root).issues.length, 2, "ordinary offline checking does not require an installation");
});

test("floating ranges, prereleases, inconsistent pins, missing locks and empty scope fail", t => {
  const root = fixture(t);
  assert(inspectBaseline(root).issues.some(issue => issue.includes("No child packages")));
  writePackage(root, "pi-range", { declared: "^9.8.7" });
  writePackage(root, "pi-prerelease", { declared: "9.8.7-beta.1" });
  writePackage(root, "pi-missing-lock");
  rmSync(join(root, "pi-missing-lock", "package-lock.json"));
  const report = inspectBaseline(root);
  assert.equal(report.issues.filter(issue => issue.includes("exact stable version")).length, 2);
  assert(report.issues.some(issue => issue.includes("inconsistent workspace")));
  assert(report.issues.some(issue => issue.includes("cannot inspect baseline")));
});

test("latest is queried once per distinct dependency and detects stale but consistent pins", async t => {
  const root = fixture(t);
  writePackage(root, "pi-first");
  writePackage(root, "pi-second");
  const report = inspectBaseline(root);
  assert.deepEqual(report.issues, []);
  let calls = 0;
  await checkLatest(report, async dependency => { assert.equal(dependency, name); calls++; return { "dist-tags": { latest: "9.8.8" } }; });
  assert.equal(calls, 1);
  assert(report.issues.some(issue => issue.includes("not npm latest stable 9.8.8")));
});

test("matching latest passes; network errors and malformed or prerelease tags fail closed", async t => {
  const root = fixture(t);
  writePackage(root, "pi-example");
  const matching = await checkLatest(inspectBaseline(root), async () => ({ "dist-tags": { latest: version } }));
  assert.deepEqual(matching.issues, []);
  for (const latest of [undefined, 123, "9.9.0-beta.1"]) {
    const report = await checkLatest(inspectBaseline(root), async () => ({ "dist-tags": { latest } }));
    assert(report.issues.some(issue => issue.includes("cannot verify latest stable")));
  }
  const failed = await checkLatest(inspectBaseline(root), async () => { throw new Error("registry unavailable"); });
  assert(failed.issues.some(issue => issue.includes("registry unavailable")));
});
