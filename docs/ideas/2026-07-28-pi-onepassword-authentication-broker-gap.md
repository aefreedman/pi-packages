# Pi OnePassword Authentication Broker Gap

## Context

During preparation of Pi packages for GitHub and npm publication, Git commit signing failed because the globally configured `op-ssh-sign.exe` could not connect to the 1Password desktop agent socket. npm authentication was also unavailable.

The active `pi-onepassword` package correctly blocked direct `op` usage and stripped service-account credentials from generic Pi `bash` subprocesses. However, it provided no explicit integration through which Pi could inspect or perform the required authenticated operations.

## Current capability

`pi-onepassword` currently acts as a safety and policy layer:

- blocks raw `op` and `op://...` usage through generic `bash`;
- strips `OP_SERVICE_ACCOUNT_TOKEN*`, `OP_CONNECT_TOKEN`, and `OP_SESSION_*` values from bash subprocess environments;
- provides shared allow-listed read helpers for explicit integrations;
- intentionally exposes no general-purpose model-facing secret reader.

It does not currently provide:

- Git signing readiness or signer selection;
- a guarded signed-commit operation;
- SSH-agent or desktop signer diagnostics;
- GitHub authentication integration;
- npm authentication status or publication credentials;
- an automation/service-account identity for release operations.

## Capability gap

The package can deny unsafe credential access but cannot route an authorized Git or npm operation through a safe alternative. When desktop signing or registry authentication is unavailable, agents can only stop or bypass the intended security policy.

This leaves an incomplete boundary: generic secret access is correctly prohibited, but approved release workflows have no narrow authentication broker.

## Possible direction

Add purpose-built integrations rather than exposing arbitrary secret reads. Candidate capabilities include:

- inspect Git signing readiness without returning credentials;
- perform a guarded signed commit through an explicitly configured signer;
- distinguish personal desktop signing from an approved automation identity;
- inspect npm authentication and scope access without exposing tokens;
- provide a narrowly scoped npm publish authentication path;
- configure allow-listed account, vault, item, repository, and package-scope identities;
- return sanitized provenance explaining which identity and integration handled an operation.

The design should preserve current bash credential stripping and raw `op` blocking. Service-account tokens should not be reintroduced into generic shell environments.

## Open questions

- Should commit signing remain an interactive desktop-user operation or support a dedicated automation identity?
- Which operations belong in `pi-onepassword` versus Git/npm-specific packages?
- Can signing be delegated safely without making private key material model-visible?
- How should UI approval, non-interactive denial, audit logs, and credential expiry be represented?
- Should npm publication use short-lived trusted publishing/provenance rather than a stored token?
