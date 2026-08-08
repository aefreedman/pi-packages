#!/usr/bin/env node

import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { join } from "node:path";
import { spawn } from "node:child_process";

const workspaceRoot = process.cwd();
const requestedPort = readPort(process.argv.slice(2));

function readPort(args) {
  const portIndex = args.indexOf("--port");
  if (portIndex === -1) return 4173;

  const port = Number(args[portIndex + 1]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error("Usage: node tools/npm-publication-dashboard.mjs [--port 4173] [--no-open]");
    process.exit(1);
  }
  return port;
}

async function getChildRepositories() {
  const entries = await readdir(workspaceRoot, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory() && existsSync(join(workspaceRoot, entry.name, ".git")))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

async function inspectRepository(repository) {
  const manifestPath = join(workspaceRoot, repository, "package.json");
  if (!existsSync(manifestPath)) {
    return {
      repository,
      packageName: null,
      localVersion: null,
      packageSetting: "—",
      status: "not-npm",
      statusLabel: "Not an npm package",
      latestVersion: null,
      publishedAt: null,
      deprecated: null,
    };
  }

  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch (error) {
    return errorRow(repository, null, `Invalid package.json: ${error.message}`);
  }

  const packageName = typeof manifest.name === "string" ? manifest.name : null;
  const localVersion = typeof manifest.version === "string" ? manifest.version : null;
  const packageSetting = manifest.private === true ? "Private" : "Public";

  if (!packageName) {
    return errorRow(repository, null, "package.json has no package name", localVersion, packageSetting);
  }

  try {
    const registryUrl = `https://registry.npmjs.org/${encodeURIComponent(packageName)}`;
    const response = await fetch(registryUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15_000),
    });

    if (response.status === 404) {
      return {
        repository,
        packageName,
        localVersion,
        packageSetting,
        status: "unpublished",
        statusLabel: "Unpublished",
        latestVersion: null,
        publishedAt: null,
        deprecated: null,
      };
    }

    if (!response.ok) {
      return errorRow(
        repository,
        packageName,
        `npm registry returned HTTP ${response.status}`,
        localVersion,
        packageSetting,
      );
    }

    const metadata = await response.json();
    const latestVersion = metadata["dist-tags"]?.latest ?? null;
    const publishedAt = latestVersion ? metadata.time?.[latestVersion] ?? null : null;
    const deprecated = latestVersion ? metadata.versions?.[latestVersion]?.deprecated ?? null : null;
    const versionsMatch = latestVersion === localVersion;

    return {
      repository,
      packageName,
      localVersion,
      packageSetting,
      status: versionsMatch ? "published-current" : "published-mismatch",
      statusLabel: versionsMatch ? "Published · current" : "Published · local differs",
      latestVersion,
      publishedAt,
      deprecated,
    };
  } catch (error) {
    return errorRow(repository, packageName, error.message, localVersion, packageSetting);
  }
}

function errorRow(repository, packageName, message, localVersion = null, packageSetting = "—") {
  return {
    repository,
    packageName,
    localVersion,
    packageSetting,
    status: "error",
    statusLabel: "Check failed",
    latestVersion: null,
    publishedAt: null,
    deprecated: null,
    error: message,
  };
}

async function collectStatus() {
  const repositories = await getChildRepositories();
  const rows = await Promise.all(repositories.map(inspectRepository));
  return { checkedAt: new Date().toISOString(), rows };
}

const page = String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pi package publication status</title>
  <style>
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
    body { margin: 0 auto; max-width: 1400px; padding: 2rem; }
    header { align-items: end; display: flex; flex-wrap: wrap; gap: 1rem; justify-content: space-between; }
    h1 { margin: 0; }
    .subtle { color: color-mix(in srgb, currentColor 65%, transparent); }
    button { cursor: pointer; font: inherit; padding: .55rem .9rem; }
    .summary { display: flex; flex-wrap: wrap; gap: .6rem; margin: 1.25rem 0; }
    .summary span { background: color-mix(in srgb, currentColor 8%, transparent); border-radius: 999px; padding: .35rem .7rem; }
    .table-wrap { overflow-x: auto; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent); padding: .7rem; text-align: left; white-space: nowrap; }
    th button { background: none; border: 0; color: inherit; font-weight: 650; padding: 0; }
    tbody tr:hover { background: color-mix(in srgb, currentColor 5%, transparent); }
    code { font-size: .92em; }
    a { color: inherit; }
    .badge { border-radius: .35rem; display: inline-block; padding: .2rem .45rem; }
    .published-current { background: color-mix(in srgb, #28a745 22%, transparent); }
    .published-mismatch { background: color-mix(in srgb, #e6a700 25%, transparent); }
    .unpublished, .not-npm { background: color-mix(in srgb, currentColor 10%, transparent); }
    .error { background: color-mix(in srgb, #d73a49 25%, transparent); }
    #message { min-height: 1.4em; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>npm publication status</h1>
      <div id="checked" class="subtle">Loading…</div>
    </div>
    <button id="refresh" type="button">Refresh</button>
  </header>
  <div id="summary" class="summary"></div>
  <div id="message" role="status"></div>
  <div class="table-wrap">
    <table>
      <thead><tr>
        <th><button data-key="repository">Repository <span></span></button></th>
        <th><button data-key="packageName">npm package <span></span></button></th>
        <th><button data-key="statusLabel">Publication status <span></span></button></th>
        <th><button data-key="localVersion">Local <span></span></button></th>
        <th><button data-key="latestVersion">npm latest <span></span></button></th>
        <th><button data-key="packageSetting">Setting <span></span></button></th>
        <th><button data-key="publishedAt">Latest publication <span></span></button></th>
      </tr></thead>
      <tbody id="rows"></tbody>
    </table>
  </div>
<script>
  let data = [];
  let sortKey = "repository";
  let sortDirection = 1;
  const rowsElement = document.querySelector("#rows");
  const messageElement = document.querySelector("#message");
  const refreshButton = document.querySelector("#refresh");

  const escapeHtml = (value) => String(value ?? "—")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  function render() {
    const sorted = [...data].sort((a, b) => {
      const left = a[sortKey] ?? "";
      const right = b[sortKey] ?? "";
      return String(left).localeCompare(String(right), undefined, { numeric: true }) * sortDirection;
    });

    rowsElement.innerHTML = sorted.map((row) => {
      const packageCell = row.packageName
        ? '<a href="https://www.npmjs.com/package/' + encodeURIComponent(row.packageName) + '" target="_blank" rel="noreferrer"><code>' + escapeHtml(row.packageName) + '</code></a>'
        : "—";
      const date = row.publishedAt ? new Date(row.publishedAt).toLocaleString() : "—";
      const detail = row.error ?? row.deprecated;
      const title = detail ? ' title="' + escapeHtml(detail) + '"' : "";
      return '<tr><td><code>' + escapeHtml(row.repository) + '</code></td>'
        + '<td>' + packageCell + '</td>'
        + '<td><span class="badge ' + escapeHtml(row.status) + '"' + title + '>' + escapeHtml(row.statusLabel) + '</span></td>'
        + '<td>' + escapeHtml(row.localVersion) + '</td>'
        + '<td>' + escapeHtml(row.latestVersion) + '</td>'
        + '<td>' + escapeHtml(row.packageSetting) + '</td>'
        + '<td>' + escapeHtml(date) + '</td></tr>';
    }).join("");

    document.querySelectorAll("th button").forEach((button) => {
      button.querySelector("span").textContent = button.dataset.key === sortKey
        ? (sortDirection === 1 ? "▲" : "▼") : "";
    });
  }

  function renderSummary() {
    const published = data.filter((row) => row.status.startsWith("published")).length;
    const unpublished = data.filter((row) => row.status === "unpublished").length;
    const notNpm = data.filter((row) => row.status === "not-npm").length;
    const errors = data.filter((row) => row.status === "error").length;
    document.querySelector("#summary").innerHTML = [
      data.length + " repositories", published + " published",
      unpublished + " unpublished", notNpm + " not npm",
      ...(errors ? [errors + " failed"] : []),
    ].map((text) => "<span>" + text + "</span>").join("");
  }

  async function refresh() {
    refreshButton.disabled = true;
    messageElement.textContent = "Checking local manifests and npm…";
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error("Status request failed: HTTP " + response.status);
      const result = await response.json();
      data = result.rows;
      document.querySelector("#checked").textContent = "Checked " + new Date(result.checkedAt).toLocaleString();
      messageElement.textContent = "";
      renderSummary();
      render();
    } catch (error) {
      messageElement.textContent = error.message;
    } finally {
      refreshButton.disabled = false;
    }
  }

  document.querySelectorAll("th button").forEach((button) => {
    button.addEventListener("click", () => {
      const nextKey = button.dataset.key;
      sortDirection = nextKey === sortKey ? -sortDirection : 1;
      sortKey = nextKey;
      render();
    });
  });
  refreshButton.addEventListener("click", refresh);
  refresh();
</script>
</body>
</html>`;

const server = createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    response.end(page);
    return;
  }

  if (request.method === "GET" && request.url === "/api/status") {
    try {
      const result = await collectStatus();
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      response.end(JSON.stringify(result));
    } catch (error) {
      response.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: error.message }));
    }
    return;
  }

  response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  response.end("Not found");
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${requestedPort} is already in use. Pass another port with --port.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

server.listen(requestedPort, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${requestedPort}/`;
  console.log(`npm publication dashboard: ${url}`);
  console.log("Press Ctrl+C to stop.");
  if (!process.argv.includes("--no-open")) openBrowser(url);
});

function openBrowser(url) {
  const command = process.platform === "win32" ? "cmd" : process.platform === "darwin" ? "open" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  const child = spawn(command, args, { detached: true, stdio: "ignore" });
  child.on("error", () => {});
  child.unref();
}
