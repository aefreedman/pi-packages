import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const REGISTRY_KEY = "@aefree/pi-project-artifacts/profiles/v1";
const ROOT_PROTOCOL = "@aefree/pi-capability-registry/root";
const PROFILE_MARKER = "# Workspace Documentation Frontmatter Schema";
const VALID_STATUSES = new Set(["pending", "in_progress", "done"]);
const WORKSPACE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OWNER = Object.freeze({
  packageName: "@aefree/pi-packages",
  packageVersion: "local",
  packageRoot: WORKSPACE_ROOT,
  registeredBy: ".pi/extensions/plans-artifact-profile.ts",
});

type Profile = Readonly<Record<string, unknown>>;
type Token = Readonly<{ scope: object; ownerKey: string; id: string; nonce: number }>;
type StoredRecord = Readonly<{ nonce: number; record: Profile }>;
type ScopedState = { sequence: number; records: Map<string, StoredRecord> };
type RegistryRoot = { protocol: string; protocolVersion: number; registryKey: string; versions: Map<unknown, unknown> };
type VersionState = { version: 1; scopes: WeakMap<object, ScopedState> };

function issuesForExactSchema(frontmatter: Readonly<Record<string, unknown>>, fields: readonly string[], statusRequired: boolean) {
  const issues: Array<{ code: string; field?: string; summary: string }> = [];
  for (const key of Object.keys(frontmatter)) {
    if (!fields.includes(key)) issues.push({ code: "unexpected_field", field: key, summary: `Unexpected frontmatter field '${key}'.` });
  }
  for (const field of fields) {
    if (!(field in frontmatter)) issues.push({ code: "required_field_missing", field, summary: `Required frontmatter field '${field}' is missing.` });
  }
  if (typeof frontmatter.title !== "string" || frontmatter.title.trim() === "") {
    issues.push({ code: "title_invalid", field: "title", summary: "title must be a non-empty string." });
  }
  if (!Array.isArray(frontmatter.tags) || frontmatter.tags.some((tag) => typeof tag !== "string" || tag.trim() === "")) {
    issues.push({ code: "tags_invalid", field: "tags", summary: "tags must be a YAML list of non-empty strings; use [] when no tags apply." });
  }
  if (statusRequired && (typeof frontmatter.status !== "string" || !VALID_STATUSES.has(frontmatter.status))) {
    issues.push({ code: "status_invalid", field: "status", summary: "status must be one of: pending, in_progress, done." });
  }
  if (statusRequired && (!Array.isArray(frontmatter.packages) || frontmatter.packages.some((pkg) => typeof pkg !== "string" || pkg.trim() === ""))) {
    issues.push({ code: "packages_invalid", field: "packages", summary: "packages must be a YAML list of non-empty strings; use [] when no packages apply." });
  }
  return issues;
}

function validationProfile(id: string, artifactKinds: readonly string[], fields: readonly string[], statusRequired: boolean): Profile {
  return Object.freeze({
    contractVersion: 1,
    id,
    kind: "artifact-profile",
    owner: OWNER,
    artifactKinds: Object.freeze([...artifactKinds]),
    fields: Object.freeze(fields.map((name) => Object.freeze({
      name,
      type: name === "packages" || name === "tags" ? "string_list" : "string",
      indexed: true,
      filterable: true,
      ...(name === "status" ? { enumValues: Object.freeze([...VALID_STATUSES]) } : {}),
    }))),
    validators: Object.freeze([Object.freeze({
      id: `${id}.frontmatter`,
      async validate(_context: unknown, request: { signal: AbortSignal; artifact: { frontmatter: Readonly<Record<string, unknown>> } }) {
        if (request.signal.aborted) return { outcome: "unavailable", code: "aborted", retryable: true };
        const issues = issuesForExactSchema(request.artifact.frontmatter, fields, statusRequired);
        return issues.length === 0 ? { outcome: "valid" } : { outcome: "invalid", issues };
      },
    })]),
    async appliesTo(_context: unknown, request: { workspaceRoot: string; signal: AbortSignal }) {
      if (request.signal.aborted) return false;
      try {
        const schema = await readFile(join(request.workspaceRoot, "docs", "frontmatter-schema.md"), "utf8");
        return schema.includes(PROFILE_MARKER);
      } catch {
        return false;
      }
    },
  });
}

function registry() {
  const globalRecord = globalThis as typeof globalThis & Record<symbol, unknown>;
  const symbol = Symbol.for(REGISTRY_KEY);
  let candidate = globalRecord[symbol];
  if (candidate === undefined) {
    candidate = { protocol: ROOT_PROTOCOL, protocolVersion: 1, registryKey: REGISTRY_KEY, versions: new Map() } satisfies RegistryRoot;
    globalRecord[symbol] = candidate;
  }
  if (candidate === null || typeof candidate !== "object") throw new TypeError("Project artifacts profile registry is malformed.");
  const root = candidate as Partial<RegistryRoot>;
  if (root.protocol !== ROOT_PROTOCOL || root.protocolVersion !== 1 || root.registryKey !== REGISTRY_KEY || !(root.versions instanceof Map)) {
    throw new TypeError("Project artifacts profile registry is incompatible.");
  }
  let version = root.versions.get(1);
  if (version === undefined) {
    version = { version: 1, scopes: new WeakMap<object, ScopedState>() } satisfies VersionState;
    root.versions.set(1, version);
  }
  const state = version as Partial<VersionState>;
  if (state.version !== 1 || !(state.scopes instanceof WeakMap)) throw new TypeError("Project artifacts profile registry version is incompatible.");
  return {
    register(scope: object, record: Profile): Token {
      let scoped = state.scopes.get(scope);
      if (scoped === undefined) {
        scoped = { sequence: 0, records: new Map() };
        state.scopes.set(scope, scoped);
      }
      const ownerKey = `${OWNER.packageName}\0${OWNER.packageRoot}\0${String(record.id)}`;
      const nonce = scoped.sequence + 1;
      scoped.records.set(ownerKey, { nonce, record });
      scoped.sequence = nonce;
      return Object.freeze({ scope, ownerKey, id: String(record.id), nonce });
    },
    unregister(token: Token): boolean {
      const scoped = state.scopes.get(token.scope);
      const current = scoped?.records.get(token.ownerKey);
      if (current === undefined || current.nonce !== token.nonce || current.record.id !== token.id) return false;
      scoped!.records.delete(token.ownerKey);
      return true;
    },
  };
}

export default function registerPlansArtifactProfile(pi: ExtensionAPI) {
  const registrations = new WeakMap<object, Token[]>();
  pi.on("session_start", (_event, ctx: ExtensionContext) => {
    if (!pi.getActiveTools().includes("project_artifact_search")) return;
    const profiles = [
      validationProfile("pi-packages.plans.v1", ["plan"], ["title", "status", "packages", "tags"], true),
      validationProfile("pi-packages.docs.v1", ["doc", "solution", "memory"], ["title", "tags"], false),
    ];
    const sharedRegistry = registry();
    registrations.set(ctx.sessionManager, profiles.map((profile) => sharedRegistry.register(ctx.sessionManager, profile)));
  });
  pi.on("session_shutdown", (_event, ctx: ExtensionContext) => {
    const tokens = registrations.get(ctx.sessionManager) ?? [];
    const sharedRegistry = registry();
    for (const token of tokens) sharedRegistry.unregister(token);
    registrations.delete(ctx.sessionManager);
  });
}
